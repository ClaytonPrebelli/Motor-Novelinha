// Motor da Série: cartões de UI (selo, extrato, celular, comentário, placar do voto,
// tabela do placar, pergunta do voto, tela dividida A x B, chamada para comentar).
// Todos aparecem com "pop" a partir de um tempo t0 e são funções puras de t.
(function () {
  const M = window.M;
  const { rr, ell, fs } = M;
  const W = 1080;

  // selo inclinado com texto (manchete da cena)
  const contorno = () => M.familia() === 'contorno';
  M.selo = (g, x, y, texto, cor = M.COR.vermelho, rot = -0.05, sc = 1, corTexto = '#fff') => {
    if (!sc) return;
    g.save(); g.translate(x, y); g.rotate(rot); g.scale(sc, sc);
    if (contorno()) { // retângulo chapado, texto pesado com contorno
      let tam = 38; while (M.larguraTexto(g, texto, M.F(900, tam)) > 800 && tam > 24) tam -= 2;
      const w = Math.max(340, M.larguraTexto(g, texto, M.F(900, tam)) + 72);
      rr(g, -w / 2, -44, w, 88, 22); fs(g, cor, 8);
      M.txt(g, texto, 0, tam * 0.36, M.F(900, tam), corTexto, 'center', 7);
      g.restore(); return;
    }
    let tam = 46; while (M.larguraTexto(g, texto, M.F(700, tam)) > 860 && tam > 26) tam -= 2;
    const w = Math.max(360, M.larguraTexto(g, texto, M.F(700, tam)) + 96);
    rr(g, -w / 2, -44, w, 104, 26); g.fillStyle = M.COR.tinta; g.fill();
    rr(g, -w / 2, -52, w, 104, 26); fs(g, cor, 8); M.txt(g, texto, 0, 16, M.F(700, tam), corTexto); g.restore();
  };

  // celular com perfil e linhas de métrica (+2 SEGUIDORES...)
  // o = { inicial, nome, linhas: [[texto, cor, t0]], t, corAvatar, rostoDe: 'id do personagem' }
  M.celular = (g, x, y, s = 1, o = {}) => {
    g.save(); g.translate(x, y); g.scale(s, s);
    rr(g, -230, -412, 460, 840, 60); g.fillStyle = M.COR.tinta; g.fill();
    rr(g, -230, -420, 460, 840, 60); fs(g, '#24233a', 8); rr(g, -200, -370, 400, 740, 30); fs(g, M.COR.creme, 5);
    rr(g, -60, -400, 120, 16, 8); g.fillStyle = '#555'; g.fill();
    if (o.rostoDe) { g.save(); rr(g, -200, -370, 400, 200, [30, 30, 0, 0]); g.clip(); M.rostoPersonagem(g, o.rostoDe, 0, -250, 0.42, { expressao: 'feliz' }); g.restore(); }
    else { ell(g, 0, -270, 64, 64); fs(g, o.corAvatar || M.COR.amarelo, 6); M.txt(g, o.inicial || '★', 0, -248, M.F(700, 64), M.COR.tinta); }
    if (o.nome) M.textoAjustado(g, o.nome, 0, -150, 360, 34, M.COR.tinta);
    (o.linhas || []).forEach(([texto, cor, t0], i) => {
      const sc = t0 === undefined ? 1 : M.pop(o.t || 0, t0); if (!sc) return;
      g.save(); g.translate(0, -70 + i * 92); g.scale(sc, sc);
      rr(g, -165, -36, 330, 72, 16); fs(g, cor || M.COR.azul, 5);
      M.textoAjustado(g, texto, 0, 12, 300, 30, cor === M.COR.amarelo || cor === 'amarelo' ? M.COR.tinta : '#fff');
      g.restore();
    });
    g.restore();
  };

  // extrato do dia: caixa anterior + ganhos por ação = caixa novo (dinheiro fictício)
  // o = { titulo, anterior, linhas: [[rotulo, valor]], total, t, t0, passo }
  M.extrato = (g, x, y, s = 1, o = {}) => {
    const t = o.t || 0, t0 = o.t0 || 0, passo = o.passo || 0.45;
    const sc = M.pop(t, t0); if (!sc) return;
    const linhas = o.linhas || [];
    const h = 250 + linhas.length * 74;
    g.save(); g.translate(x, y); g.scale(s * sc, s * sc);
    M.cartao(g, -400, -h / 2, 800, h, 36, '#fff', 10, 8);
    rr(g, -400, -h / 2, 800, 96, [36, 36, 0, 0]); fs(g, M.COR.amarelo, 8);
    M.textoAjustado(g, o.titulo || 'EXTRATO DO DIA', 0, -h / 2 + 64, 720, 46, M.COR.tinta);
    let yy = -h / 2 + 150;
    if (o.anterior !== undefined) { M.txt(g, 'CAIXA ONTEM', -350, yy, M.F(700, 34), '#64748b', 'left'); M.txt(g, M.dinheiro(o.anterior), 350, yy, M.F(700, 38), M.COR.tinta, 'right'); }
    linhas.forEach(([rot, val], i) => {
      const a = M.entra(t, t0 + 0.3 + i * passo, 0.25); if (!a) return;
      g.globalAlpha = a; const ly = yy + 74 * (i + 1);
      M.txt(g, rot, -350, ly, M.F(700, 34), M.COR.tinta, 'left');
      M.txt(g, (val >= 0 ? '+' : '') + M.dinheiro(val), 350, ly, M.F(700, 38), val >= 0 ? M.COR.verdeEscuro : M.COR.vermelho, 'right');
      g.globalAlpha = 1;
    });
    if (o.total !== undefined) {
      const tt = t0 + 0.4 + linhas.length * passo, a = M.pop(t, tt);
      if (a) {
        const v = M.lerp(o.anterior || 0, o.total, (t - tt) / 0.8);
        g.save(); g.translate(0, h / 2 - 56); g.scale(a, a);
        rr(g, -370, -40, 740, 80, 22); fs(g, M.COR.verde, 6);
        M.txt(g, 'CAIXA', -330, 18, M.F(700, 38), '#e8ffe8', 'left'); M.txt(g, M.dinheiro(v), 330, 20, M.F(700, 48), '#fff', 'right');
        g.restore();
      }
    }
    g.restore();
  };

  // comentário de quem assiste (use nome inventado; nunca arroba de pessoa real sem autorização)
  M.comentario = (g, x, y, s = 1, o = {}) => {
    const sc = o.t0 === undefined ? 1 : M.pop(o.t || 0, o.t0); if (!sc) return;
    g.save(); g.translate(x, y); g.scale(s * sc, s * sc);
    M.cartao(g, -420, -150, 840, 300, 44, '#fff', 10, 9);
    ell(g, -300, 0, 76, 76); fs(g, o.cor || M.COR.rosa, 7); M.txt(g, (o.inicial || o.nome || '?').slice(0, 1).toUpperCase(), -300, 26, M.F(700, 68), '#fff');
    M.textoAjustado(g, o.nome || 'seguidora', -190, -34, 400, 40, '#64748b', { align: 'left' });
    M.textoAjustado(g, o.texto || '', -190, 54, o.vezes ? 400 : 580, 62, M.COR.tinta, { align: 'left' });
    if (o.vezes) { rr(g, 220, -56, 150, 112, 28); fs(g, M.COR.amarelo, 7); M.txt(g, `x${o.vezes}`, 295, 22, M.F(700, 56), M.COR.tinta); }
    g.restore();
  };

  // placar do voto: barras A x B que crescem até os números reais
  // o = { a: {nome, votos, cor}, b: {...}, t, t0, titulo }
  M.placarVoto = (g, x, y, s = 1, o = {}) => {
    const t = o.t || 0, t0 = o.t0 || 0, sc = M.pop(t, t0); if (!sc) return;
    const A = o.a || { nome: 'A', votos: 0 }, B = o.b || { nome: 'B', votos: 0 };
    const tot = Math.max(1, A.votos + B.votos), k = M.ease((t - t0 - 0.3) / 1.2);
    g.save(); g.translate(x, y); g.scale(s * sc, s * sc);
    M.cartao(g, -420, -260, 840, 520, 40, '#fff', 10, 9);
    rr(g, -420, -260, 840, 100, [40, 40, 0, 0]); fs(g, M.COR.tinta, 9);
    M.textoAjustado(g, o.titulo || 'RESULTADO DO VOTO', 0, -192, 760, 46, '#fff');
    [[A, M.cor(A.cor || M.COR.verde), -60], [B, M.cor(B.cor || M.COR.vermelho), 110]].forEach(([op, cor, yy]) => {
      const p = op.votos / tot, w = Math.max(40, 720 * p * k);
      M.txt(g, op.nome, -360, yy - 26, M.F(700, 40), M.COR.tinta, 'left');
      M.txt(g, `${Math.round(op.votos * k)} votos`, 360, yy - 26, M.F(700, 34), '#64748b', 'right');
      rr(g, -360, yy, 720, 64, 32); g.fillStyle = '#e5e7eb'; g.fill();
      rr(g, -360, yy, w, 64, 32); fs(g, cor, 6);
      if (720 * p * k > 150) M.txt(g, `${Math.round(p * 100 * k)}%`, -360 + w - 20, yy + 46, M.F(700, 36), '#fff', 'right');
    });
    g.restore();
  };

  // tabela do placar (quanto vale cada ação de quem assiste)
  // itens: [[rotulo, valor, cor, t0]]
  // itens: [[rotulo, valor, cor, t0, selo]] · "selo" (ex.: 'VALE MAIS!') destaca a linha com halo e pulso
  M.tabelaPlacar = (g, x, y, s = 1, o = {}) => {
    const t = o.t || 0, sc = M.pop(t, o.t0 || 0); if (!sc) return;
    const itens = o.itens || [];
    if (contorno()) {
      const h = 318 + Math.max(0, itens.length - 1) * 148;
      g.save(); g.translate(x, y); g.scale(s * sc, s * sc);
      rr(g, -415, -h / 2, 830, h, 40); fs(g, '#fff', 9);
      rr(g, -415, -h / 2, 830, 114, [40, 40, 0, 0]); fs(g, M.COR.amarelo, 9);
      M.textoAjustado(g, o.titulo || 'TABELA DO PLACAR', 0, -h / 2 + 71, 760, 36, M.COR.tinta, { peso: 900, min: 20 });
      itens.forEach(([k, v, cor, t0, selo], i) => {
        const dest = Boolean(selo);
        const si = (t0 === undefined ? 1 : M.pop(t, t0, 0.24)) * (dest ? 1 + 0.025 * Math.sin(t * 8 + i) : 1); if (!si) return;
        g.save(); g.translate(0, -h / 2 + 200 + i * 148); g.scale(si, si);
        if (dest) { rr(g, -378, -58, 756, 116, 26); g.fillStyle = M.COR.amarelo; g.fill(); }
        rr(g, -368, -50, 736, 100, 22); fs(g, cor || M.COR.azul, dest ? 7 : 5);
        M.textoAjustado(g, k, -342, 13, dest ? 300 : 420, k.length > 9 ? 29 : 34, '#fff', { align: 'left', peso: 900, min: 18, stroke: 0.15, corStroke: M.COR.tinta });
        if (selo) { rr(g, -26, -21, 146, 42, 14); fs(g, '#0f172a', 4); M.textoAjustado(g, selo, 47, 7, 132, 18, M.COR.amarelo, { peso: 900, min: 12 }); }
        M.txt(g, typeof v === 'number' ? M.dinheiro(v) : v, 342, 15, M.F(900, dest ? 42 : 40), dest ? '#fef08a' : '#fff', 'right', 6);
        g.restore();
      });
      g.restore(); return;
    }
    const h = 170 + itens.length * 165;
    g.save(); g.translate(x, y); g.scale(s * sc, s * sc);
    M.cartao(g, -430, -h / 2, 860, h, 40, '#fff', 10, 10);
    rr(g, -430, -h / 2, 860, 120, [40, 40, 0, 0]); fs(g, M.COR.amarelo, 10);
    M.textoAjustado(g, o.titulo || 'TABELA DO PLACAR', 0, -h / 2 + 78, 780, 48, M.COR.tinta);
    itens.forEach(([k, v, cor, t0], i) => {
      const si = t0 === undefined ? 1 : M.pop(t, t0, 0.25); if (!si) return;
      g.save(); g.translate(0, -h / 2 + 220 + i * 165); g.scale(si, si);
      rr(g, -370, -60, 740, 120, 26); fs(g, cor || M.COR.azul, 7);
      M.textoAjustado(g, k, -330, 18, 420, 44, '#fff', { align: 'left' });
      M.txt(g, typeof v === 'number' ? M.dinheiro(v) : v, 330, 20, M.F(700, 54), M.COR.amarelo, 'right', 8);
      g.restore();
    });
    g.restore();
  };

  // pergunta do voto ("COMO A JÉ VIRA NO DIA 4?")
  M.pergunta = (g, x, y, linha1, linha2, t, t0, s = 1) => {
    const p = M.pop(t, t0); if (!p) return;
    g.save(); g.translate(x, y); g.scale(s * p, s * p);
    if (contorno()) {
      rr(g, -400, -108, 800, 216, 36); fs(g, M.COR.amarelo, 9);
      M.textoAjustado(g, linha1, 0, -18, 740, 44, M.COR.tinta, { peso: 900 });
      M.textoAjustado(g, linha2, 0, 58, 740, 68, M.COR.vermelho, { peso: 900 });
      g.restore(); return;
    }
    M.cartao(g, -420, -110, 840, 220, 36, M.COR.amarelo, 10, 8);
    M.textoAjustado(g, linha1, 0, -16, 760, 56, M.COR.tinta);
    M.textoAjustado(g, linha2, 0, 68, 760, 72, M.COR.vermelho);
    g.restore();
  };

  // chamada final: "COMENTA A OU B" pulsando
  M.cta = (g, texto, t, t0, y) => {
    const p = M.pop(t, t0); if (!p) return;
    if (y === undefined) y = (M.ESTILO.cta && M.ESTILO.cta.y) || 1760;
    if (contorno()) {
      const pulso = p * (1 + 0.02 * Math.sin((t - t0) * 9));
      g.save(); g.translate(M.ESTILO.centro || W / 2, y); g.scale(pulso, pulso);
      let tam = 38; while (M.larguraTexto(g, texto, M.F(900, tam)) > 690 && tam > 22) tam -= 2;
      rr(g, -375, -52, 750, 104, 34); fs(g, M.COR.amarelo, 9);
      M.txt(g, texto, 0, tam * 0.42, M.F(900, tam), M.COR.tinta); g.restore();
      return;
    }
    const pulso = p * (1 + 0.04 * Math.sin((t - t0) * 9));
    g.save(); g.translate(W / 2, y); g.scale(pulso, pulso);
    let tam = 52; while (M.larguraTexto(g, texto, M.F(700, tam)) > 800 && tam > 28) tam -= 2;
    M.cartao(g, -450, -70, 900, 140, 40, M.COR.amarelo, 8, 8);
    M.txt(g, texto, 0, tam * 0.36, M.F(700, tam), M.COR.tinta); g.restore();
  };

  // tela dividida A x B (o voto do dia). A esquerda e B direita.
  // o = { a: {titulo, risco, cor, desenha(g,t,foco)}, b: {...}, foco: 0 (A) | 1 (B) | -1 (os dois), t, tFoco }
  // No estilo "contorno" (ou com tipo: 'metades'): duas metades coloridas paradas, brilho atrás do lado
  // em foco, título grande e subtítulo em pílula. Cada lado pode ter cenario: 'barbearia' (fundo) e
  // desenha(g, t, ativo) (personagens por cima do brilho).
  M.telaDividida = (g, o) => {
    const t = o.t || 0, foco = o.foco === undefined ? -1 : o.foco;
    if ((o.tipo || M.ESTILO.tela) === 'metades') {
      const cxs = [W / 4 + 15, 3 * W / 4 + 8];
      [[0, o.a, 0, W / 2], [1, o.b, W / 2, W / 2]].forEach(([i, lado, x0, w]) => {
        g.save(); g.beginPath(); g.rect(x0, 0, w, M.H); g.clip();
        if (lado.cenario) M.cenario(g, lado.cenario, lado.opcoes || {}, t);
        else if (lado.fundo) { g.fillStyle = M.cor(lado.fundo); g.fillRect(x0, 0, w, M.H); }
        if (foco === i && lado.cenario) M.brilhoFoco(g, lado.xBrilho || cxs[i], 920);
        if (lado.desenha) lado.desenha(g, t, foco === i);
        g.restore();
      });
      [[0, o.a], [1, o.b]].forEach(([i, lado]) => {
        const cx = cxs[i];
        M.textoAjustado(g, lado.titulo, cx, 454, 420, foco === i ? 94 : 80, '#fff', { peso: 400, fam: 'legenda', stroke: 0.21, corStroke: '#000' });
        if (lado.risco) { rr(g, cx - 175, 492, 350, 68, 20); fs(g, lado.cor || M.COR.verde, 7); M.textoAjustado(g, lado.risco, cx, 536, 320, 26, '#fff', { peso: 900, min: 16 }); }
      });
      g.fillStyle = M.COR.tinta; g.fillRect(W / 2 - 7, 0, 14, M.H);
      return;
    }
    const k = M.ease((t - (o.tFoco || 0)) / 0.4);
    // a câmera aproxima do lado em foco, girando em volta do centro daquele lado (sem sobrar borda preta)
    const piv = (f) => (f === 0 ? W / 4 : f === 1 ? 3 * W / 4 : W / 2);
    const px = M.lerp(piv(o.focoAnterior), piv(foco), k), zs = 1 + 0.14 * Math.abs(px - W / 2) / (W / 4);
    g.save(); g.translate(px, 1040); g.scale(zs, zs); g.translate(-px, -1040);
    [[0, o.a, -200, W / 2 + 194], [1, o.b, W / 2 + 6, W + 200]].forEach(([i, lado, x0, w]) => {
      g.save(); g.beginPath(); g.rect(x0, -200, w, M.H + 400); g.clip();
      lado.desenha(g, t, foco === i);
      const cx = W / 4 + i * W / 2;
      M.textoAjustado(g, lado.titulo, cx, 520, 440, foco === i ? 104 : 84, '#fff', { stroke: 0.2 });
      if (lado.risco) { rr(g, cx - 210, 566, 420, 74, 20); fs(g, lado.cor || M.COR.verde, 6); M.textoAjustado(g, lado.risco, cx, 614, 390, 32, '#fff'); }
      g.restore();
    });
    g.fillStyle = M.COR.tinta; g.fillRect(W / 2 - 6, -200, 12, M.H + 400);
    g.restore();
  };

  // ---------- cartões que vieram do Imagenópolis (funcionam nos dois estilos) ----------

  // retrato redondo de um personagem (avatar grande): mostra rosto e ombros
  // o = { borda, fundo, ...opções do personagem (expressao, variante...) }
  M.retrato = (g, id, x, y, r = 116, o = {}) => {
    const s = M.specPersonagem(id, o), crianca = s.corpo === 'crianca';
    ell(g, x, y, r, r); fs(g, o.fundo || '#e0f2fe', 8, o.borda || M.COR.tinta);
    g.save(); ell(g, x, y, r - 8, r - 8); g.clip();
    const esc = (r / 116) * (crianca ? 0.88 : 0.74), topo = crianca ? 510 : 800;
    M.personagem(g, id, x, y + topo * esc - r * 0.08, esc / (s.altura || 1), { ...o, andar: undefined });
    g.restore();
  };

  // janela de conversa (mensagem ou áudio de alguém no celular)
  // o = { nome, status, corStatus, inicial, cor, linhas: ['texto', ['texto', cor]...], tam, corBalao, bordaBalao,
  //       audio: '#cor das ondas' (opcional), t, t0, y (centro do balão) }
  M.conversa = (g, o = {}) => {
    const t = o.t || 0;
    rr(g, 74, 376, 852, 925, 48); fs(g, '#0b141a', 10, '#334155');
    rr(g, 74, 376, 852, 118, [48, 48, 0, 0]); fs(g, '#1f2c34', 8, '#334155');
    ell(g, 158, 435, 38, 38); fs(g, o.cor || M.COR.rosa, 5); M.txt(g, (o.inicial || o.nome || '?').slice(0, 1).toUpperCase(), 158, 448, M.F(900, 32), '#fff');
    M.textoAjustado(g, o.nome || '', 216, 430, 640, 30, '#fff', { align: 'left', peso: 900, min: 18 });
    if (o.status) M.txt(g, o.status, 216, 464, M.F(700, 20), o.corStatus || M.COR.verde, 'left');
    const p = M.pop(t, o.t0 || 0); if (!p) return;
    const linhas = (o.linhas || []).map((l) => (Array.isArray(l) ? l : [l]));
    const tam = o.tam || 32, lh = tam * 1.55, audioH = o.audio ? 92 : 0;
    const h = 70 + linhas.length * lh + audioH;
    g.save(); g.translate(M.ESTILO.centro || 540, o.y || 710); g.scale(p, p);
    rr(g, -385, -h / 2, 770, h, 30); fs(g, o.corBalao || '#1f2c34', 7, o.bordaBalao || '#475569');
    linhas.forEach(([texto, cor], i) => {
      const ultima = i === linhas.length - 1 && linhas.length > 1;
      M.textoAjustado(g, texto, -345, -h / 2 + 52 + tam * 0.6 + i * lh, 690, tam, cor || (ultima && o.destaqueUltima !== false ? M.COR.amarelo : '#f8fafc'), { align: 'left', peso: 900, min: 18 });
    });
    if (o.audio) {
      const ya = h / 2 - 30 - 62;
      rr(g, -345, ya, 690, 62, 20); fs(g, 'rgba(0,0,0,0.35)', 5);
      for (let i = 0; i < 23; i++) { const bh = 12 + 24 * Math.abs(Math.sin(t * 15 + i * 0.65)); g.fillStyle = M.cor(o.audio); g.fillRect(-302 + i * 26, ya + 31 - bh / 2, 12, bh); }
    }
    g.restore();
  };

  // cartão escuro de informação com 2 linhas (convite, aviso, resumo)
  M.cartaoInfo = (g, x, y, w, h, o = {}) => {
    const sc = o.t0 === undefined ? 1 : M.pop(o.t || 0, o.t0); if (!sc) return;
    g.save(); g.translate(x + w / 2, y + h / 2); g.scale(sc, sc);
    rr(g, -w / 2, -h / 2, w, h, 24); fs(g, o.fundo || '#1e293b', 6, o.borda || M.COR.rosa);
    if (o.linha1) M.textoAjustado(g, o.linha1, 0, -h / 2 + h * 0.37, w - 36, o.tam1 || 23, o.cor1 || '#fda4af', { peso: 900, min: 14 });
    if (o.linha2) M.textoAjustado(g, o.linha2, 0, -h / 2 + h * 0.68, w - 36, o.tam2 || 28, o.cor2 || '#fff', { peso: 900, min: 14 });
    g.restore();
  };

  // celular vibrando com notificação: cresce e treme a partir de t0
  // o = { nome, texto, inicial, cor, t, t0 }
  M.notificacao = (g, x, y, o = {}) => {
    const t = o.t || 0, a = o.t0 || 0; if (t < a) return;
    const k = M.ease((t - a) / 0.35);
    const sc = Math.max(0.25, M.pop(t, a, 0.28) * k + (1 - k) * 0.25);
    const vib = Math.sin(t * 58) * 14 * (1 - k * 0.35);
    g.save(); g.translate(x + vib, y); g.scale(sc, sc); g.rotate(Math.sin(t * 42) * 0.04);
    rr(g, -230, -400, 460, 800, 56); fs(g, '#0f172a', 10);
    rr(g, -204, -358, 408, 716, 36); fs(g, '#0b141a', 6);
    rr(g, -184, -106, 368, 174, 24); fs(g, '#fff', 7);
    ell(g, -126, -20, 36, 36); fs(g, o.cor || M.COR.rosa, 5);
    M.txt(g, (o.inicial || o.nome || '?').slice(0, 1).toUpperCase(), -126, -8, M.F(900, 32), '#fff');
    M.textoAjustado(g, o.nome || '', -74, -34, 240, 27, M.COR.tinta, { align: 'left', peso: 900, min: 16 });
    M.textoAjustado(g, o.texto || 'Nova mensagem...', -74, 12, 240, 22, '#475569', { align: 'left', peso: 700, min: 14 });
    g.restore();
  };

  // saldo do banco (ou qualquer número grande num cartão escuro)
  // o = { titulo, valor (número ou texto), cor, t, t0 }
  M.saldo = (g, x, y, s = 1, o = {}) => {
    const p = o.t0 === undefined ? 1 : M.pop(o.t || 0, o.t0); if (!p) return;
    g.save(); g.translate(x, y); g.scale(s * p, s * p);
    rr(g, -215, -135, 430, 270, 30); fs(g, '#0f172a', 9);
    rr(g, -190, -108, 380, 68, 16); fs(g, '#1e293b', 4);
    M.textoAjustado(g, o.titulo || 'SALDO NO BANCO', 0, -66, 350, 23, '#94a3b8', { peso: 900, min: 14 });
    M.textoAjustado(g, typeof o.valor === 'number' ? M.dinheiro(o.valor) : String(o.valor || ''), 0, 54, 390, 84, o.cor || M.COR.vermelho, { peso: 400, fam: 'legenda', stroke: 0.08 });
    g.restore();
  };

  // quadro com uma cena dentro e legenda embaixo ("enquanto isso, na mansão...")
  // o = { legenda, corLegenda, fundo, desenha(g) (0,0 = centro do quadro), t, t0 }
  M.quadro = (g, x, y, w, h, o = {}) => {
    const p = o.t0 === undefined ? 1 : M.pop(o.t || 0, o.t0); if (!p) return;
    g.save(); g.translate(x, y); g.scale(p, p);
    rr(g, -w / 2, -h / 2, w, h, 30); fs(g, '#fff', 9);
    const ix = -w / 2 + 18, iy = -h / 2 + 19, iw = w - 36, ih = h - 108;
    rr(g, ix, iy, iw, ih, 20); fs(g, o.fundo || '#e0f2fe', 5);
    if (o.desenha) { g.save(); rr(g, ix, iy, iw, ih, 20); g.clip(); o.desenha(g); g.restore(); }
    if (o.legenda) M.textoAjustado(g, o.legenda, 0, h / 2 - 39, w - 40, 27, o.corLegenda || M.COR.vermelho, { peso: 900, min: 16 });
    g.restore();
  };

  // ---------- cartões para vídeo avulso (curiosidade, história, esquete, explicação) ----------
  // título grande em cartão, quebra em até 3 linhas ("VOCÊ SABIA?", "O POLVO TEM 3 CORAÇÕES")
  // o = { largura, tam, cor (fundo), corTexto, rot, t, t0 }
  M.manchete = (g, texto, x, y, o = {}) => {
    const p = o.t0 === undefined ? 1 : M.pop(o.t || 0, o.t0); if (!p) return;
    const larg = o.largura || 860, peso = M.familia() === 'contorno' ? 900 : 700;
    let tam = o.tam || 96, linhas;
    for (;;) { linhas = M.quebrar(g, texto, larg - 80, M.F(peso, tam)); if (linhas.length <= 3 || tam <= 40) break; tam -= 6; }
    while (linhas.some((l) => M.larguraTexto(g, l, M.F(peso, tam)) > larg - 80) && tam > 36) tam -= 4;
    const lh = tam * 1.08, h = linhas.length * lh + tam * 0.75;
    g.save(); g.translate(x, y); g.rotate(o.rot === undefined ? -0.02 : o.rot); g.scale(p, p);
    if (M.familia() === 'contorno') { rr(g, -larg / 2, -h / 2, larg, h, 28); fs(g, o.cor || M.COR.amarelo, 9); }
    else M.cartao(g, -larg / 2, -h / 2, larg, h, 34, o.cor || M.COR.amarelo, 10, 8);
    linhas.forEach((l, i) => M.txt(g, l, 0, -h / 2 + tam * 0.38 + lh * (i + 0.5) + tam * 0.3, M.F(peso, tam), o.corTexto || M.COR.tinta));
    g.restore();
  };

  // balão de fala (esquete, diálogo). lado: 'esq' | 'dir' (para onde aponta o rabinho) | 'baixo'
  // o = { largura, tam, cor, corTexto, lado, t, t0 }
  M.balao = (g, x, y, texto, o = {}) => {
    const p = o.t0 === undefined ? 1 : M.pop(o.t || 0, o.t0); if (!p) return;
    const larg = o.largura || 600, tam = o.tam || 46, font = M.F(700, tam, 'texto');
    const linhas = M.quebrar(g, texto, larg - 70, font), lh = tam * 1.2, h = linhas.length * lh + 56;
    const lado = o.lado || 'esq', d = lado === 'dir' ? 1 : -1;
    g.save(); g.translate(x, y); g.scale(p, p);
    // um caminho só (caixa + rabinho), para o contorno não cortar a emenda
    const L = -larg / 2, R = larg / 2, T = -h / 2, B = h / 2, r = 40;
    const [a1, a2, tx] = lado === 'baixo' ? [-32, 32, 0] : d > 0 ? [larg * 0.04, larg * 0.2, larg * 0.36] : [-larg * 0.2, -larg * 0.04, -larg * 0.36];
    g.beginPath(); g.moveTo(L + r, T); g.lineTo(R - r, T); g.arcTo(R, T, R, T + r, r); g.lineTo(R, B - r); g.arcTo(R, B, R - r, B, r);
    g.lineTo(a2, B); g.lineTo(tx, B + 64); g.lineTo(a1, B); g.lineTo(L + r, B); g.arcTo(L, B, L, B - r, r); g.lineTo(L, T + r); g.arcTo(L, T, L + r, T, r); g.closePath();
    fs(g, o.cor || '#fff', 7);
    linhas.forEach((l, i) => M.txt(g, l, 0, -h / 2 + 28 + lh * (i + 0.5) + tam * 0.36, font, o.corTexto || M.COR.tinta));
    g.restore();
  };

  // número grande que conta até o valor ("3 CORAÇÕES", "1.234 KM")
  // o = { de, ate, t, t0, dur, prefixo, sufixo, rotulo, cor, tam, decimais }
  M.contador = (g, x, y, o = {}) => {
    const t = o.t || 0, t0 = o.t0 || 0, p = M.pop(t, t0); if (!p) return;
    const v = M.lerp(o.de || 0, o.ate || 0, M.ease((t - t0) / (o.dur || 1.2)));
    const dec = o.decimais || 0;
    const num = v.toFixed(dec).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    const texto = (o.prefixo || '') + num + (o.sufixo || '');
    g.save(); g.translate(x, y); g.scale(p, p);
    M.textoAjustado(g, texto, 0, 0, 900, o.tam || 170, o.cor || M.COR.amarelo, { peso: M.familia() === 'contorno' ? 400 : 700, fam: M.familia() === 'contorno' ? 'legenda' : 'titulo', stroke: M.ESTILO.traco < 0.5 ? 0.06 : 0.12, corStroke: M.COR.tinta });
    if (o.rotulo) M.textoAjustado(g, o.rotulo, 0, (o.tam || 170) * 0.48, 800, 50, o.corRotulo || '#fff', { peso: 900, stroke: 0.18, corStroke: M.COR.tinta });
    g.restore();
  };

  // seta que cresce de (x1, y1) até (x2, y2) para apontar algo
  M.seta = (g, x1, y1, x2, y2, o = {}) => {
    const k = o.t0 === undefined ? 1 : M.ease(((o.t || 0) - o.t0) / 0.35); if (k <= 0) return;
    const xe = M.lerp(x1, x2, k), ye = M.lerp(y1, y2, k), a = Math.atan2(ye - y1, xe - x1), lw = o.lw || 16, cor = M.cor(o.cor || M.COR.vermelho);
    g.save(); M.linha(g, [[x1, y1], [xe, ye]], lw, cor);
    g.translate(xe, ye); g.rotate(a); g.beginPath(); g.moveTo(lw * 1.4, 0); g.lineTo(-lw * 1.6, -lw * 1.7); g.lineTo(-lw * 1.6, lw * 1.7); g.closePath(); fs(g, cor, 0);
    g.restore();
  };
})();
