// Motor da Série: liga tudo. Carrega série, elenco, falas e palavras do episódio,
// carrega o cenas.js do episódio e expõe window.renderFrame(t), renderCapa() e renderLook().
//
// No cenas.js do episódio:
//   episodio({
//     hud: (t) => ({ progresso: 10, alerta: false }),   // opcional: muda o HUD no tempo
//     cenas: [
//       cena('l01', (g, t) => { ... }),                  // começa na fala l01
//       cena(12.5, (g, t) => { ... }),                    // ou num segundo exato
//     ],
//     depois: (g, t) => { ... },                         // opcional: por cima da legenda (CTA)
//     capa: (g) => { ... },                              // opcional: capa do Reel
//   });
// Atalhos dentro das cenas: F.l03.t0 (início da fala l03), F.l03.t1 (fim), M.* (biblioteca).
(function () {
  const M = window.M;
  const W = 1080, H = 1920;
  let DEF = null;
  window.cena = (inicio, desenha, opcoes = {}) => ({ inicio, desenha, ...opcoes });
  window.episodio = (def) => { DEF = def; };

  const carregarScript = (src) => new Promise((ok, falha) => {
    const s = document.createElement('script'); s.src = src;
    s.onload = ok; s.onerror = () => falha(new Error('não carregou ' + src)); document.head.appendChild(s);
  });
  const fontes = async (extras = []) => {
    const fs = [
      new FontFace('Fredoka', 'url(/Sistema/motor-2d/fontes/Fredoka.ttf)', { weight: '300 700' }),
      new FontFace('Nunito', 'url(/Sistema/motor-2d/fontes/Nunito.ttf)', { weight: '200 1000' }),
      // estilo "contorno": Anton (legenda condensada) e Archivo Black (títulos e cartões), as duas OFL
      new FontFace('Anton', 'url(/Sistema/motor-2d/fontes/Anton.ttf)', { weight: '100 900' }),
      new FontFace('Archivo Black', 'url(/Sistema/motor-2d/fontes/ArchivoBlack.ttf)', { weight: '100 900' }),
      // fontes próprias dos estilos novos (Minha Serie/estilos/<arquivo>.ttf)
      ...extras.map((f) => new FontFace(f.familia, `url(${f.url})`)),
    ];
    for (const f of fs) { await f.load(); document.fonts.add(f); }
    await document.fonts.ready;
  };

  const tempoDe = (x) => {
    if (typeof x === 'number') return x;
    const m = /^(l\d+)(?:\.(t0|t1))?([+-][\d.]+)?$/.exec(String(x));
    if (!m || !M.F_[m[1]]) throw new Error(`Tempo "${x}" não existe (use um número ou o id de uma fala, como l03)`);
    const base = m[2] === 't1' ? M.F_[m[1]].t1 : M.F_[m[1]].t0 - (m[2] || m[3] ? 0 : 0.05);
    return base + (m[3] ? parseFloat(m[3]) : 0);
  };
  M.tempoDe = tempoDe;

  function estadoHud(t) {
    const s = M.serie, e = M.ep || {}, h = s.hud || {};
    const total = s.totalDias || 30, dia = e.dia || 1;
    const base = {
      nome: (h.nome || s.nome || '').toUpperCase(), dia, totalDias: total,
      caixa: e.caixa !== undefined ? e.caixa : s.caixaInicial,
      prazo: e.prazo || (h.prazo === false ? null : `FALTAM ${Math.max(0, total - dia)} DIAS`),
      progresso: e.progresso !== undefined ? e.progresso : (s.meta && s.meta.valor ? 100 * (e.caixa || 0) / s.meta.valor : undefined),
      rotuloBarra: h.rotuloBarra || (s.meta && s.meta.rotulo) || 'META', rotuloCaixa: h.rotuloCaixa,
      rotuloDias: h.rotuloDias, diasRestantes: Math.max(0, total - dia + 1), caixaBaixo: h.caixaBaixo,
      mostrarCaixa: h.mostrarCaixa, mostrarPrazo: h.mostrarPrazo, mostrarBarra: h.mostrarBarra, y: h.y,
      alerta: false, mostrar: h.mostrar !== false && M.ESTILO.hud !== 'nenhum' && M.ehSerie(),
    };
    // caixaPorFala: dinheiro só entra no HUD quando o evento acontece naquela fala.
    // Vem de "caixa.mjs aplicar" (Minha Serie/caixa.json). Sem ele, o HUD continua no número fixo.
    const cp = e.caixaPorFala;
    if (cp && cp.inicial !== undefined) {
      let caixa = Number(cp.inicial) || 0;
      const dur = Math.max(0, Number(cp.animacao) || 0);
      for (const ev of cp.eventos || []) {
        const f = M.F_ && M.F_[ev.fala];
        const quando = f ? f.t0 : Number(ev.em);
        const soma = Number(ev.soma) || 0;
        if (!Number.isFinite(quando)) continue;
        if (t >= quando) caixa += dur > 0 ? soma * Math.min(1, (t - quando) / dur) : soma;
      }
      base.caixa = Math.round((caixa + Number.EPSILON) * 100) / 100;
    }
    return { ...base, ...(e.hud || {}), ...(DEF.hud ? DEF.hud(t) || {} : {}) };
  }

  function desenhar(g, t) {
    // estilos "em dois" (stop motion, papel): a cena só muda N vezes por segundo; legenda e HUD seguem a voz
    const E = M.ESTILO, q = E.quadrosPorSegundo;
    const tl = q ? Math.floor(t * q + 1e-6) / q : t; // tempo absoluto da cena (as cenas usam F.lxx.t0)
    M.tempo = tl;
    g.save(); g.clearRect(0, 0, W, H); g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
    const cenas = M.CENAS_;
    let atual = cenas[0];
    for (const c of cenas) if (t >= c.t) atual = c;
    g.save();
    if (E.tremor) { // traço vivo: a cena treme uns pixels a cada quadro desenhado
      const r = M.RNG(Math.round(tl * 1000) + 7), k = E.tremor;
      g.translate(W / 2 + (r() - 0.5) * 2 * k, H / 2 + (r() - 0.5) * 2 * k); g.rotate((r() - 0.5) * 0.0016 * k); g.scale(1.006, 1.006); g.translate(-W / 2, -H / 2);
    }
    atual.desenha(g, tl); g.restore();
    if (E.textura && !atual.semTextura) M.textura(g, E.textura, E.texturaForca === undefined ? 0.5 : E.texturaForca);
    if (!atual.semHud) { g.save(); M.hud(g, estadoHud(t), t); g.restore(); }
    if (!atual.semLegenda) { g.save(); M.legenda(g, t, M.palavras, { ...(M.serie.legenda || {}), ...(M.ep.legenda || {}) }); g.restore(); }
    if (DEF.depois) { g.save(); DEF.depois(g, t); g.restore(); }
    g.restore();
  }

  // capa padrão: protagonista grande, selos de dia e título, caixa
  function capaPadrao(g) {
    const s = M.serie, e = M.ep || {};
    if (!M.ehSerie()) return capaAvulso(g);
    if (M.familia() === 'contorno') { // fundo da série escurecido, protagonista grande, título condensado
      const c = M.ESTILO.centro || 500;
      M.cenario(g, (e.capa && e.capa.cenario) || (s.cenarios && s.cenarios[0]) || 'liso', {}, 0); M.escurece(g, 0.38);
      const prota = (e.capa && e.capa.personagem) || s.protagonista;
      if (prota && M.elenco[prota]) M.personagem(g, prota, c, 1560, 0.95, { expressao: 'preocupado', t: 0.5, piscar: false });
      M.rr(g, c - 410, 290, 390, 82, 41); M.fs(g, M.COR.amarelo, 8); M.textoAjustado(g, `DIA ${e.dia || 1} DE ${s.totalDias || 30}`, c - 215, 345, 350, 42, M.COR.tinta, { peso: 900 });
      M.rr(g, c + 5, 290, 405, 82, 41); M.fs(g, M.COR.vermelho, 8); M.textoAjustado(g, (s.hud && s.hud.nome) || s.nome || '', c + 207, 344, 370, 32, '#fff', { peso: 900 });
      M.textoAjustado(g, (e.titulo || '').toUpperCase() + (e.titulo ? '!' : ''), c, 540, 860, 94, M.COR.amarelo, { peso: 400, fam: 'legenda', stroke: 0.23, corStroke: '#000' });
      if (e.caixa !== undefined) M.textoAjustado(g, M.dinheiro(e.caixa), c, 660, 700, 80, '#fff', { peso: 400, fam: 'legenda', stroke: 0.23, corStroke: '#000' });
      return;
    }
    M.cenario(g, (e.capa && e.capa.cenario) || 'azulejo', {}, 0);
    const prota = (e.capa && e.capa.personagem) || s.protagonista;
    if (prota && M.elenco[prota]) M.personagem(g, prota, 540, 1720, 0.92, { expressao: 'surpreso', t: 0.5, piscar: false, pose: 'comemorando' });
    M.cartao(g, 110, 300, 400, 84, 42, M.COR.amarelo, 8, 8); M.textoAjustado(g, `DIA ${e.dia || 1} DE ${s.totalDias || 30}`, 310, 358, 360, 44, M.COR.tinta);
    M.cartao(g, 530, 300, 440, 84, 42, M.COR.vermelho, 8, 8); M.textoAjustado(g, (s.hud && s.hud.nome) || s.nome || '', 750, 356, 400, 36, '#fff');
    if (e.caixa !== undefined) M.txt(g, M.dinheiro(e.caixa), 540, 510, M.F(700, 116), '#fff', 'center', 26);
    M.textoAjustado(g, (e.titulo || '').toUpperCase() + (e.titulo ? '!' : ''), 540, 628, 940, 94, M.COR.amarelo, { stroke: 0.25 });
  }

  // capa de vídeo avulso (sem DIA N, sem caixa): cenário, protagonista (se tiver) e o título grande
  function capaAvulso(g) {
    const s = M.serie, e = M.ep || {}, c = M.ESTILO.centro || 540, cp = e.capa || {};
    M.cenario(g, cp.cenario || (s.cenarios && s.cenarios[0]) || 'liso', cp.opcoes || {}, 0);
    const prota = cp.personagem !== undefined ? cp.personagem : s.protagonista;
    if (prota && M.elenco[prota]) M.personagem(g, prota, c, 1640, 0.9, { expressao: cp.expressao || 'surpreso', t: 0.5, piscar: false });
    if (M.ESTILO.textura) M.textura(g, M.ESTILO.textura, M.ESTILO.texturaForca === undefined ? 0.5 : M.ESTILO.texturaForca);
    const titulo = (cp.titulo || e.titulo || s.nome || '').toUpperCase();
    if (titulo) M.manchete(g, titulo, c, 520, { largura: 860, tam: 104, cor: M.COR.amarelo });
    if (cp.subtitulo) M.selo(g, c, 820, cp.subtitulo.toUpperCase(), M.COR.vermelho, -0.03, 1);
  }

  // painel de "look": um personagem em 4 expressões, ou um cenário com HUD e legenda de exemplo
  function renderLook(g, tipo, nome) {
    g.clearRect(0, 0, W, H);
    const contorno = M.familia() === 'contorno';
    if (tipo === 'amostra') return amostraEstilo(g);
    if (tipo === 'personagem') {
      const [fundo, opFundo] = M.ESTILO.fundoLook || ['azulejo', {}];
      M.cenario(g, fundo, opFundo);
      const sp = M.specPersonagem(nome);
      M.cartao(g, 140, 80, 800, 110, 55, M.COR.amarelo, 8, 7); M.textoAjustado(g, sp.nome || nome, 540, 158, 720, 64, M.COR.tinta);
      const ex = contorno
        ? [['feliz', 'sorriso'], ['preocupado', 'triste'], ['bravo', 'brava'], ['surpreso', { abre: 0.8 }]]
        : [['feliz', 'sorriso'], ['triste', 'triste'], ['bravo', 'brava'], ['surpreso', { abre: 0.8 }]];
      const esc = (sp.corpo === 'crianca' ? 1.05 : 0.7) / (sp.altura || 1);
      ex.forEach(([e, b], i) => {
        const x = 275 + (i % 2) * 530, y = 1000 + Math.floor(i / 2) * 800;
        M.personagem(g, nome, x, y, esc, { expressao: e, boca: b, t: 1, piscar: false, pose: i === 0 ? 'acenando' : i === 3 ? 'comemorando' : 'normal' });
        M.txt(g, e.toUpperCase(), x, y + 52, M.F(700, 44), contorno ? '#fff' : M.COR.tinta);
      });
    } else {
      M.cenario(g, nome, {}, 1);
      const prota = M.serie.protagonista;
      if (prota && M.elenco[prota]) M.personagem(g, prota, contorno ? 330 : 380, contorno ? 1380 : 1700, contorno ? 0.88 : 0.95, { expressao: 'feliz', t: 1, piscar: false });
      M.hud(g, estadoHud(1), 1);
      if (M.ESTILO.textura) M.textura(g, M.ESTILO.textura, M.ESTILO.texturaForca === undefined ? 0.5 : M.ESTILO.texturaForca);
      M.legenda(g, 1, [['OLHA', 0.5, 1.2, 'x'], ['A', 1.25, 1.3, 'x'], ['LEGENDA', 1.35, 1.5, 'x']], M.serie.legenda || {});
      M.selo(g, 540, 1800, 'CENÁRIO: ' + nome.toUpperCase(), M.COR.tinta, -0.02, 0.8);
    }
  }

  // amostra do estilo: título, selo, balão, número, paleta e legenda, para aprovar o "look" sem episódio
  function amostraEstilo(g) {
    const E = M.ESTILO, c = E.centro || 540;
    const [fundo, opFundo] = E.fundoLook || ['liso', { cor: '#1e293b' }];
    M.cenario(g, fundo, opFundo, 1);
    M.manchete(g, (E.titulo || E.nome).toUpperCase(), c, 330, { largura: 860, tam: 76, cor: M.COR.amarelo });
    M.selo(g, c, 610, 'SELO DE MANCHETE', M.COR.vermelho, -0.04, 1);
    M.balao(g, c - 40, 820, 'Assim fica um balão de fala.', { largura: 640, lado: 'esq' });
    M.contador(g, c, 1050, { ate: 1234, rotulo: 'NÚMERO GRANDE', t: 9, t0: 0 });
    ['tinta', 'amarelo', 'vermelho', 'verde', 'azul', 'rosa', 'roxo', 'laranja'].forEach((k, i) => { M.ell(g, c - 350 + i * 100, 1250, 38, 38); M.fs(g, M.COR[k], 5); });
    if (E.textura) M.textura(g, E.textura, E.texturaForca === undefined ? 0.5 : E.texturaForca);
    M.legenda(g, 1, [['OLHA', 0.5, 1.2, 'x'], ['A', 1.25, 1.3, 'x'], ['LEGENDA', 1.35, 1.5, 'x']], M.serie.legenda || {});
  }

  // formato do vídeo: "serie" (HUD, placar, voto) ou avulso (curiosidade, historia, esquete, explicacao, humor...)
  M.formato = () => String((M.ep && M.ep.formato) || (M.serie && M.serie.formato) || 'serie').toLowerCase();
  M.ehSerie = () => M.formato() === 'serie';

  // estilos novos (Minha Serie/estilos/*.json) e o estilo que vale (o episódio pode trocar com "estilo")
  function aplicarEstilo(d, pedido) {
    for (const [id, def] of Object.entries(d.estilos || {})) M.registrarEstilo(id, def);
    M.usarEstilo(pedido || d.serie.estilo || 'chapado');
    if (d.serie.cores) Object.assign(M.COR, d.serie.cores);
  }
  const fontesDosEstilos = (d) => Object.values(d.estilos || {}).flatMap((e) => e.fontesArquivos || []).filter((f) => f.url);

  (async () => {
    try {
      const q = new URLSearchParams(location.search);
      if (q.get('serie')) { // modo look da série (sem episódio)
        const d = await fetch('/api/serie?serie=' + encodeURIComponent(q.get('serie'))).then((r) => r.json());
        await fontes(fontesDosEstilos(d));
        M.serie = d.serie; M.elenco = d.personagens; M.ep = {}; M.falas = []; M.palavras = [];
        aplicarEstilo(d, q.get('estilo'));
        // sem personagem ainda: um modelo só para mostrar o estilo
        if (!Object.keys(M.elenco).length) M.elenco = { modelo: { id: 'modelo', nome: 'Modelo', pele: '#c68642', cabelo: { estilo: 'cacheado', cor: '#2b1d14' }, roupa: { tipo: 'camisa', cor: M.COR.azul } } };
        if (!M.serie.protagonista || !M.elenco[M.serie.protagonista]) M.serie.protagonista = Object.keys(M.elenco)[0];
        DEF = {};
      } else {
        const ep = q.get('ep');
        const d = await fetch('/api/episodio?ep=' + encodeURIComponent(ep)).then((r) => r.json());
        await fontes(fontesDosEstilos(d));
        M.dados = d; M.serie = d.serie; M.elenco = d.personagens; M.ep = d.episodio || {};
        M.falas = d.falas; M.palavras = d.palavras;
        aplicarEstilo(d, M.ep.estilo);
        M.F_ = Object.fromEntries(d.falas.map((f) => [f.id, f])); window.F = M.F_;
        await carregarScript('/' + d.pasta.split('/').map(encodeURIComponent).join('/') + '/cenas.js');
        if (!DEF) throw new Error('o cenas.js não chamou episodio({...})');
        M.CENAS_ = DEF.cenas.map((c) => ({ ...c, t: tempoDe(c.inicio) })).sort((a, b) => a.t - b.t);
        M.CENAS_[0].t = -1;
        const dur = Math.ceil(d.duracao * 10) / 10;
        window.TIMELINE = { width: W, height: H, fps: 30, duration: dur, frames: Math.round(dur * 30), estimado: d.estimado };
      }
      const cv = document.getElementById('c'), g = cv.getContext('2d');
      window.renderFrame = (t) => desenhar(g, t);
      window.estadoHud = (t) => estadoHud(t);
      window.renderCapa = () => { g.save(); g.clearRect(0, 0, W, H); (DEF.capa || capaPadrao)(g); g.restore(); };
      window.renderLook = (tipo, nome) => renderLook(g, tipo, nome);
      // folha de contato: n quadros em grade, cada um com o tempo escrito
      window.folhaDeContato = (tempos, colunas = 4) => {
        const lw = 360, lh = 640, linhas = Math.ceil(tempos.length / colunas);
        const fc = document.createElement('canvas'); fc.width = lw * colunas; fc.height = lh * linhas;
        const fg = fc.getContext('2d'); fg.fillStyle = '#111'; fg.fillRect(0, 0, fc.width, fc.height);
        tempos.forEach((t, i) => {
          if (typeof t === 'number') desenhar(g, t); else renderLook(g, t[0], t[1]);
          const x = (i % colunas) * lw, y = Math.floor(i / colunas) * lh;
          fg.drawImage(cv, x, y, lw, lh);
          if (typeof t === 'number') { fg.fillStyle = 'rgba(0,0,0,0.6)'; fg.fillRect(x + 6, y + 6, 92, 34); fg.fillStyle = '#fff'; fg.font = '700 24px Fredoka'; fg.textAlign = 'left'; fg.fillText(t.toFixed(1) + 's', x + 14, y + 32); }
          fg.strokeStyle = '#111'; fg.lineWidth = 4; fg.strokeRect(x, y, lw, lh);
        });
        return fc.toDataURL('image/png');
      };
      window.quadro = (t, tipo = 'image/jpeg', q = 0.95) => { desenhar(g, t); return cv.toDataURL(tipo, q); };
      window.PRONTO = true;
      if (q.get('ver')) { // prévia ao vivo no navegador
        const t0 = performance.now(); const loop = () => { desenhar(g, ((performance.now() - t0) / 1000) % window.TIMELINE.duration); requestAnimationFrame(loop); }; loop();
      }
    } catch (e) { window.ERRO = e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : String(e); console.error(e); }
  })();
})();
