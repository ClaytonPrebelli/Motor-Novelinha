// Motor da Série: o HUD (placar fixo no alto do vídeo). Dois jeitos, conforme o estilo da série:
// "paineis" (contorno): DIAS RESTANTES · barra VIRADA % · CONTA R$ (ver paineis abaixo)
// "pilulas" (chapado):
// Linha 1: [NOME DA SÉRIE · DIA N DE 30]
// Linha 2: [CAIXA R$ ...] (verde)  [FALTAM N DIAS] (vermelho)  [barra META N%]
// Tudo vem de SERIE.md (campo "hud") + episodio.json + o que a cena mudar no tempo.
(function () {
  const M = window.M;
  const { rr, fs } = M;

  function pilula(g, x, y, w, h, fundo, texto, corTexto, tam, sombra = 6) {
    rr(g, x, y + sombra, w, h, h / 2); g.fillStyle = M.COR.tinta; g.fill();
    rr(g, x, y, w, h, h / 2); fs(g, fundo, 6);
    M.txt(g, texto, x + w / 2, y + h / 2 + tam * 0.36, M.F(700, tam), corTexto);
  }

  // ---------- HUD de painéis (estilo "contorno", o do Imagenópolis) ----------
  // [DIAS RESTANTES 30]  [VIRADA ████░░ 0%]  [CONTA R$ 4,50]   (x 64 a 936, y 250 a 352)
  function paineis(g, e, t) {
    const y = e.y || 250, h = 102, x0 = 64, x1 = 936, gap = 16;
    const tinta = M.COR.painel || M.COR.tinta;
    const itens = [];
    if (e.mostrarPrazo !== false) itens.push('dias');
    if (e.mostrarBarra !== false && e.progresso !== undefined && e.progresso !== null) itens.push('barra');
    if (e.mostrarCaixa !== false && e.caixa !== undefined && e.caixa !== null) itens.push('caixa');
    if (!itens.length) return;
    const pesos = { dias: 232, barra: 376, caixa: 232 };
    const soma = itens.reduce((s, k) => s + pesos[k], 0), esc = (x1 - x0 - gap * (itens.length - 1)) / soma;
    let x = x0;
    itens.forEach((k) => {
      const w = pesos[k] * esc, cx = x + w / 2;
      let sc = 1;
      if (k === 'dias' && e.alerta) sc = 1 + 0.05 * Math.max(0, Math.sin(t * 9));
      g.save(); g.translate(cx, y + h / 2); g.scale(sc, sc); g.translate(-cx, -(y + h / 2));
      rr(g, x, y, w, h, 22); fs(g, tinta, 6);
      if (k === 'dias') {
        M.textoAjustado(g, e.rotuloDias || 'DIAS RESTANTES', cx, y + 34, w - 24, 18, e.alerta ? '#fecaca' : '#fca5a5', { peso: 900, min: 12 });
        M.txt(g, String(e.diasRestantes), cx, y + 86, M.F(400, 50, 'legenda'), e.alerta ? M.COR.vermelho : '#fff');
      } else if (k === 'barra') {
        M.textoAjustado(g, e.rotuloBarra || 'VIRADA', cx, y + 34, w - 24, 20, '#cbd5e1', { peso: 900, min: 12 });
        const bw = w - 52, bx = x + 26, p = M.clamp(e.progresso / 100);
        rr(g, bx, y + 52, bw, 34, 17); g.fillStyle = '#334155'; g.fill();
        if (p > 0) { rr(g, bx, y + 52, Math.max(34, bw * p), 34, 17); g.fillStyle = e.alerta ? M.COR.vermelho : M.COR.verde; g.fill(); }
        M.txt(g, `${Math.round(e.progresso)}%`, cx, y + 78, M.F(900, 24), '#fff', 'center', 5, '#000');
      } else {
        M.textoAjustado(g, e.rotuloCaixa || 'CONTA', cx, y + 34, w - 24, 18, '#cbd5e1', { peso: 900, min: 12 });
        const baixo = e.caixa < (e.caixaBaixo !== undefined ? e.caixaBaixo : 10);
        M.textoAjustado(g, M.dinheiro(e.caixa), cx, y + 84, w - 24, 34, baixo ? '#fca5a5' : '#86efac', { peso: 900, min: 12 });
      }
      g.restore();
      x += w + gap;
    });
  }

  // e = { nome, dia, totalDias, caixa, prazo, progresso, rotuloBarra, alerta, mostrarCaixa, mostrarPrazo, mostrarBarra, y }
  M.hud = (g, e, t = 0) => {
    if (!e || e.mostrar === false) return;
    if ((e.tipo || M.ESTILO.hud) === 'paineis') return paineis(g, e, t);
    const y1 = e.y || 168, h1 = 66, y2 = y1 + 84, h2 = 70;
    // linha 1: nome + dia
    const dia = `DIA ${e.dia} DE ${e.totalDias}`;
    const tamN = 34;
    const wNome = M.larguraTexto(g, e.nome, M.F(700, tamN)), wDia = M.larguraTexto(g, dia, M.F(700, tamN));
    const wTot = Math.min(960, wNome + wDia + 120);
    const x1 = 540 - wTot / 2;
    rr(g, x1, y1 + 6, wTot, h1, h1 / 2); g.fillStyle = M.COR.tinta; g.fill();
    rr(g, x1, y1, wTot, h1, h1 / 2); fs(g, M.COR.creme, 6);
    M.txt(g, e.nome, x1 + 34, y1 + h1 / 2 + 12, M.F(700, tamN), M.COR.tinta, 'left');
    const wd = wDia + 44, xd = x1 + wTot - wd - 8;
    rr(g, xd, y1 + 8, wd, h1 - 16, (h1 - 16) / 2); fs(g, M.COR.amarelo, 5);
    M.txt(g, dia, xd + wd / 2, y1 + h1 / 2 + 12, M.F(700, tamN), M.COR.tinta);

    // linha 2
    let x = 60; const fim = 1020, tam2 = 32, gap = 14;
    const itens = [];
    if (e.mostrarCaixa !== false && e.caixa !== undefined && e.caixa !== null) itens.push(['caixa', `${e.rotuloCaixa || 'CAIXA'} ${M.dinheiro(e.caixa)}`, M.COR.verde, '#fff']);
    if (e.mostrarPrazo !== false && e.prazo) itens.push(['prazo', e.prazo, M.COR.vermelho, '#fff']);
    itens.forEach(([tipo, texto, cor, ct]) => {
      const w = M.larguraTexto(g, texto, M.F(700, tam2)) + 52;
      let sc = 1;
      if (tipo === 'prazo' && e.alerta) sc = 1 + 0.06 * Math.max(0, Math.sin(t * 9));
      g.save(); g.translate(x + w / 2, y2 + h2 / 2); g.scale(sc, sc); g.translate(-(x + w / 2), -(y2 + h2 / 2));
      pilula(g, x, y2, w, h2, cor, texto, ct, tam2);
      g.restore();
      x += w + gap;
    });
    if (e.mostrarBarra !== false && e.progresso !== undefined && e.progresso !== null) {
      const w = fim - x; if (w < 200) return;
      const p = M.clamp(e.progresso / 100);
      rr(g, x, y2 + 6, w, h2, h2 / 2); g.fillStyle = M.COR.tinta; g.fill();
      rr(g, x, y2, w, h2, h2 / 2); fs(g, '#3b3a52', 6);
      if (p > 0) { rr(g, x + 7, y2 + 7, Math.max(h2 - 14, (w - 14) * p), h2 - 14, (h2 - 14) / 2); g.fillStyle = e.alerta ? M.COR.vermelho : M.COR.verde; g.fill(); }
      const rot = `${e.rotuloBarra || 'META'} ${Math.round(e.progresso)}%`;
      let tb = 28; while (M.larguraTexto(g, rot, M.F(700, tb)) > w - 30 && tb > 18) tb -= 2;
      M.txt(g, rot, x + w / 2, y2 + h2 / 2 + tb * 0.36, M.F(700, tb), '#fff', 'center', 6);
    }
  };
})();
