// Motor da Série: objetos de cena (moeda, brilho, pote, cartaz, caixa, sacola...).
(function () {
  const M = window.M;
  const { rr, ell, fs } = M;

  M.moeda = (g, x, y, r) => { ell(g, x, y, r, r); fs(g, M.COR.moeda, 5); M.txt(g, '$', x, y + r * 0.35, M.F(700, r), '#b8860b'); };
  M.nota = (g, x, y, s = 1, rot = 0) => {
    g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
    rr(g, -90, -46, 180, 92, 10); fs(g, '#7fd18b', 6); ell(g, 0, 0, 26, 26); fs(g, '#4caf63', 4); M.txt(g, '$', 0, 12, M.F(700, 34), '#1f6b31');
    g.restore();
  };
  // chuva de moedas (fundo de comemoração)
  M.chuvaMoedas = (g, t, n = 14, vel = 0.6, alpha = 1) => {
    g.globalAlpha = alpha;
    for (let i = 0; i < n; i++) { const ph = (t * vel + i * 0.137) % 1; M.moeda(g, (i * 173 + 40) % M.W, ph * (M.H + 100) - 50, 28 + (i % 3) * 4); }
    g.globalAlpha = 1;
  };
  M.brilho = (g, x, y, r, t) => {
    const p = 0.6 + 0.4 * Math.sin((t || 0) * 8); g.save(); g.translate(x, y); g.scale(p, p);
    g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r2 = i % 2 ? r * 0.3 : r; g.lineTo(Math.cos(a) * r2, Math.sin(a) * r2); }
    g.closePath(); g.fillStyle = '#fff'; g.fill(); g.restore();
  };
  // pote (cofrinho da série); rotulo e cor configuráveis
  M.pote = (g, x, y, s = 1, o = {}) => {
    g.save(); g.translate(x, y); g.scale(s, s);
    const cor = M.cor(o.cor || '#ffe36b');
    g.beginPath(); g.moveTo(-170, -120); g.lineTo(170, -120); g.lineTo(140, 120); g.lineTo(-140, 120); g.closePath(); fs(g, cor);
    rr(g, -120, -60, 240, 90, 16); fs(g, '#fff', 5); M.textoAjustado(g, o.rotulo || 'COFRE', 0, 0, 210, 30, M.COR.vermelho);
    if (o.aberto !== false) {
      ell(g, 0, -120, 170, 34); fs(g, M.tom(cor, -0.08));
      [[-60, -130], [10, -138], [70, -126], [-20, -118]].forEach(([cx, cy]) => { ell(g, cx, cy, 30, 12); fs(g, '#c9a227', 4); });
    } else { ell(g, 0, -120, 175, 36); fs(g, cor); }
    g.restore();
  };
  M.cartaz = (g, x, y, s = 1, o = {}) => {
    g.save(); g.translate(x, y); g.scale(s, s);
    rr(g, -130, -170, 260, 340, 16); fs(g, '#fff', 7);
    rr(g, -130, -170, 260, 70, [16, 16, 0, 0]); fs(g, o.cor || M.COR.vermelho, 7);
    M.textoAjustado(g, o.titulo || 'CARDÁPIO', 0, -124, 230, 34, '#fff');
    for (let i = 0; i < 4; i++) { rr(g, -95, -60 + i * 54, 190, 22, 8); g.fillStyle = i === 0 ? M.COR.amarelo : '#d1d5db'; g.fill(); }
    g.restore();
  };
  M.caixaPapelao = (g, x, y, s = 1, rotulo = '', preco = '') => {
    g.save(); g.translate(x, y); g.scale(s, s);
    rr(g, -200, -180, 400, 360, 24); fs(g, '#c98a52', 8);
    if (rotulo) { rr(g, -160, -120, 320, 110, 14); fs(g, '#fff', 5); M.textoAjustado(g, rotulo, 0, -52, 290, 34, M.COR.tinta); }
    if (preco) { rr(g, -160, 30, 320, 100, 16); fs(g, M.COR.vermelho, 6); M.textoAjustado(g, preco, 0, 98, 290, 56, '#fff'); }
    g.restore();
  };
  M.sacola = (g, x, y, s = 1, cor = M.COR.laranja) => {
    g.save(); g.translate(x, y); g.scale(s, s);
    g.beginPath(); g.arc(0, -120, 50, Math.PI, 0); g.lineWidth = 12; g.strokeStyle = M.COR.tinta; g.stroke();
    g.beginPath(); g.moveTo(-110, -120); g.lineTo(110, -120); g.lineTo(130, 110); g.lineTo(-130, 110); g.closePath(); fs(g, cor);
    g.restore();
  };
  M.marmita = (g, x, y, s = 1, t = 0) => {
    g.save(); g.translate(x, y); g.scale(s, s);
    rr(g, -110, -40, 220, 90, 14); fs(g, '#d1d5db', 6); rr(g, -120, -60, 240, 30, 10); fs(g, '#e5e7eb', 6);
    for (let i = 0; i < 3; i++) { g.beginPath(); const x0 = -50 + i * 50; g.moveTo(x0, -80); g.bezierCurveTo(x0 - 20, -110, x0 + 20, -130, x0, -160 - Math.sin(t * 4 + i) * 8); g.lineWidth = 6; g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineCap = 'round'; g.stroke(); }
    g.restore();
  };
  M.coracao = (g, x, y, r, cor = M.COR.vermelho) => {
    g.save(); g.translate(x, y); g.scale(r / 50, r / 50);
    g.beginPath(); g.moveTo(0, 40); g.bezierCurveTo(-70, -10, -40, -70, 0, -30); g.bezierCurveTo(40, -70, 70, -10, 0, 40); fs(g, cor, 6); g.restore();
  };
  // objeto na mão do personagem (pose com "segura")
  M.objetoNaMao = (g, nome, x, y, s = 1) => {
    g.save(); g.translate(x, y); g.scale(s, s);
    if (nome === 'marmita') M.marmita(g, 0, 20, 0.45);
    else if (nome === 'moeda') M.moeda(g, 0, 0, 30);
    else if (nome === 'nota') M.nota(g, 0, 0, 0.6, -0.3);
    else if (nome === 'sacola') M.sacola(g, 0, 90, 0.5);
    else if (nome === 'cartaz') M.cartaz(g, 0, -60, 0.45);
    else if (nome === 'coracao') M.coracao(g, 0, 0, 34);
    g.restore();
  };
})();
