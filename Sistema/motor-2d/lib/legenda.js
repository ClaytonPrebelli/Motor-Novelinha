// Motor da Série: legenda palavra por palavra.
// Blocos de 3 palavras, branco com contorno escuro, a palavra falada agora em destaque.
// O estilo da série decide fonte, tamanho, posição e cores (lib/estilos.js, campo "legenda"):
//   chapado: Fredoka, y 1590, destaque amarelo
//   contorno: Anton condensada e grande, y 1456, destaque amarelo no narrador e azul nos personagens
// Os tempos vêm de audio/palavras.json: [[palavra, inicio_s, fim_s, id_da_fala], ...]
(function () {
  const M = window.M;
  const limpa = (w) => String(w).toUpperCase().replace(/[.,:;!?"“”…()]/g, '');

  // o = { y, tam, porBloco, cor, destaque, destaqueFala, largura, x, fundo (faixa atrás), contorno (null tira) } (o SERIE.md e o episodio.json podem mudar)
  M.legenda = (g, t, palavras, o = {}) => {
    const ws = palavras || M.palavras || [];
    if (!ws.length || o.mostrar === false) return;
    const E = M.ESTILO.legenda || {};
    o = { ...E, ...o };
    let i = ws.findIndex((w) => t >= w[1] - 0.05 && t < w[2] + 0.12);
    if (i < 0) { i = ws.findIndex((w) => w[1] > t) - 1; if (i < -1) i = ws.length - 1; if (i < 0) return; if (t - ws[i][2] > 0.35) return; }
    const n = o.porBloco || 3;
    // blocos não atravessam a troca de fala (cada fala começa bloco novo)
    let k0 = i;
    while (k0 > 0 && ws[k0 - 1][3] === ws[i][3]) { k0--; }
    const iniFala = k0; k0 = iniFala + Math.floor((i - iniFala) / n) * n;
    const bloco = [];
    for (let j = k0; j < ws.length && bloco.length < n && ws[j][3] === ws[i][3]; j++) bloco.push([limpa(ws[j][0]), j]);
    if (!bloco.length) return;
    const y = o.y || 1590, max = o.largura || 940, peso = o.peso || 700, fam = o.fam || 'titulo';
    let tam = o.tam || 92;
    const full = bloco.map((b) => b[0]).join(' ');
    while (M.larguraTexto(g, full, M.F(peso, tam, fam)) > max && tam > 50) tam -= 4;
    // destaque: amarelo; se o estilo pedir, outra cor quando quem fala é um personagem
    const fala = M.falas && M.falas.find((f) => f.id === ws[i][3]);
    const personagemFala = fala && fala.quem && fala.quem !== 'narrador';
    const destaque = personagemFala && o.destaqueFala ? o.destaqueFala : (o.destaque || M.COR.amarelo);
    const font = M.F(peso, tam, fam);
    g.font = font;
    const larg = g.measureText(full).width;
    let x = (o.x || M.ESTILO.centro || M.W / 2) - larg / 2;
    if (o.fundo) { // faixa atrás da legenda (etiqueta de papel), levemente torta, fixa por bloco
      const r = M.RNG(k0 * 31 + 5), cx = x + larg / 2, cy = y - tam * 0.32;
      g.save(); g.translate(cx, cy); g.rotate((r() - 0.5) * 0.05);
      M.rr(g, -larg / 2 - tam * 0.35, -tam * 0.62, larg + tam * 0.7, tam * 1.2, tam * 0.12); M.fs(g, o.fundo, 0);
      g.restore();
    }
    const traco = o.contorno === null ? 0 : tam / 4.2;
    bloco.forEach(([w, j]) => {
      M.txt(g, w, x, y, font, j === i ? destaque : (o.cor || '#fff'), 'left', traco, o.contorno || (M.familia() === 'contorno' ? '#000' : M.COR.tinta));
      g.font = font; x += g.measureText(w + ' ').width;
    });
  };
})();
