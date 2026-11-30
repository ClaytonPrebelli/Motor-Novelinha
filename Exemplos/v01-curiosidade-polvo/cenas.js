// O POLVO TEM 3 CORAÇÕES: vídeo avulso (curiosidade), sem HUD, sem placar, sem voto.
// Estilo: papel-recortado (serie/estilos/papel-recortado.json, base chapado, preset papel).
// Nenhum personagem pronto: o fundo do mar e o polvo são desenhados aqui, do zero, com as formas do motor.
const { COR } = M;

// fundo do mar em papel: degradê em faixas, areia, algas que balançam, bolhas
M.novoCenario('fundo-do-mar', (g, o) => {
  const t = o.t || 0;
  ['#7fc8e8', '#5fb0dc', '#4596cc', '#2f7bb5', '#23629a', '#1d5486'].forEach((c, i) => { g.fillStyle = c; g.fillRect(-400, -400 + i * 400, 1880, 440); });
  [[120, 1500, '#4c9f70'], [260, 1560, '#3f7d4e'], [880, 1520, '#5aa469'], [980, 1580, '#3f7d4e']].forEach(([x, y, c], i) => {
    g.beginPath(); g.moveTo(x - 26, y + 120);
    for (let k = 0; k <= 6; k++) g.lineTo(x + M.onda(t, 0.5, 26, i * 0.3 + k * 0.12) + (k % 2 ? 22 : -22), y - k * 70);
    g.lineTo(x + 26, y + 120); g.closePath(); M.fs(g, c, 4);
  });
  M.rr(g, -400, 1640, 1880, 700, 0); M.fs(g, '#e9cf98', 0);
  [[200, 1700, 60], [700, 1760, 90], [930, 1690, 50]].forEach(([x, y, r]) => { M.ell(g, x, y, r, r * 0.45); M.fs(g, '#c9a96e', 4); });
  for (let i = 0; i < 9; i++) { const r = M.RNG(i + 3); const x = 80 + r() * 920, y = 1700 - ((t * (60 + r() * 50) + r() * 1600) % 1600); M.ell(g, x, y, 10 + r() * 14, 10 + r() * 14); M.fs(g, 'rgba(255,255,255,0.55)', 3); }
});

// o polvo: cabeça, olhos, 8 tentáculos que ondulam. cor e expressão mudam.
function polvo(g, x, y, s, t, o = {}) {
  const cor = o.cor || '#ef8fb0', esc = M.tom(cor, -0.18);
  g.save(); g.translate(x, y + M.onda(t, 0.6, 14)); g.scale(s, s);
  for (let i = 0; i < 8; i++) {
    const a = -0.9 + i * (1.8 / 7), base = [Math.sin(a) * 150, 120];
    g.beginPath(); g.moveTo(base[0] - 30, base[1]);
    const pts = [];
    for (let k = 1; k <= 6; k++) pts.push([base[0] + Math.sin(a) * k * 48 + M.onda(t, 0.9, 18 + k * 4, i * 0.17 + k * 0.1), base[1] + k * 52]);
    pts.forEach(([px, py]) => g.lineTo(px - 30 + pts.indexOf(pts.find((q) => q[1] === py)) * 4, py));
    for (let k = pts.length - 1; k >= 0; k--) g.lineTo(pts[k][0] + 30 - k * 4, pts[k][1]);
    g.lineTo(base[0] + 30, base[1]); g.closePath(); M.fs(g, i % 2 ? cor : esc, 6);
  }
  g.beginPath(); g.ellipse(0, -40, 220, 250, 0, 0, Math.PI * 2); M.fs(g, cor, 7);
  M.ell(g, -70, -150, 40, 30); M.fs(g, M.tom(cor, 0.35), 0);
  if (o.coracoes) { // corpo "transparente" com os 3 corações
    M.ell(g, 0, -10, 170, 190); M.fs(g, 'rgba(255,255,255,0.35)', 0);
    const p = o.coracoes;
    [[-120, -100, 36], [120, -100, 36], [0, -170, 54]].forEach(([cx, cy, r], i) => {
      const k = M.pop(t, p.t0 + i * 0.35); if (!k) return;
      const bate = 1 + 0.1 * Math.max(0, Math.sin((t - p.t0) * 8 + i));
      M.coracao(g, cx, cy, r * k * bate, i === 2 ? COR.vermelho : '#c2185b');
    });
  }
  [-80, 80].forEach((ex) => {
    M.ell(g, ex, 30, 52, 58); M.fs(g, '#fff', 6);
    M.ell(g, ex + (o.olhar || 0), 42, 24, 28); g.fillStyle = COR.tinta; g.fill();
    M.ell(g, ex + 8 + (o.olhar || 0), 30, 8, 8); g.fillStyle = '#fff'; g.fill();
  });
  g.beginPath(); if (o.boca === 'o') g.ellipse(0, 120, 22, 26, 0, 0, Math.PI * 2); else g.arc(0, 104, 40, 0.15 * Math.PI, 0.85 * Math.PI);
  g.lineWidth = 9; g.strokeStyle = COR.tinta; g.lineCap = 'round'; if (o.boca === 'o') M.fs(g, '#7a1f3d', 6); else g.stroke();
  g.restore();
}

// gota de sangue azul
function gota(g, x, y, r) { g.beginPath(); g.moveTo(x, y - r * 1.6); g.quadraticCurveTo(x + r, y - r * 0.2, x + r, y + r * 0.2); g.arc(x, y + r * 0.2, r, 0, Math.PI); g.quadraticCurveTo(x - r, y - r * 0.2, x, y - r * 1.6); M.fs(g, '#3f6fd8', 6); M.ell(g, x - r * 0.35, y, r * 0.22, r * 0.32); M.fs(g, '#a8c4ff', 0); }

episodio({
  cenas: [
    cena('l01', (g, t) => {
      M.cenario(g, 'fundo-do-mar');
      const k = M.ease((t - F.l01.t0) / 0.8);
      polvo(g, 540, 1500 - 320 * k, 1.05, t, { boca: 'o', olhar: M.onda(t, 0.7, 10) });
      M.manchete(g, 'O POLVO TEM 3 CORAÇÕES', 540, 470, { t, t0: F.l01.t0 + 0.1, tam: 104 });
    }),
    cena('l02', (g, t) => {
      M.cameraEm(g, 1.25 + 0.05 * M.ease((t - F.l02.t0) / 3), 540, 1080, () => {
        M.cenario(g, 'fundo-do-mar');
        polvo(g, 540, 1130, 1.05, t, { coracoes: { t0: F.l02.t0 + 0.2 } });
      });
      const t3 = F.l02.t0 + (F.l02.t1 - F.l02.t0) * 0.55;
      M.selo(g, 290, 420, '2 PARA AS GUELRAS', '#c2185b', -0.05, M.pop(t, F.l02.t0 + 0.3));
      M.selo(g, 760, 600, '1 PARA O CORPO', COR.vermelho, 0.04, M.pop(t, t3));
    }),
    cena('l03', (g, t) => {
      M.cenario(g, 'liso', { cor: '#26324d' });
      for (let i = 0; i < 5; i++) gota(g, 200 + i * 170, 1050 + M.onda(t, 0.8, 30, i * 0.2), 56 * M.pop(t, F.l03.t0 + 0.1 + i * 0.12));
      M.manchete(g, 'SANGUE AZUL', 540, 620, { t, t0: F.l03.t0 + 0.05, cor: '#a8c4ff', tam: 120, rot: 0.03 });
    }),
    cena('l04', (g, t) => {
      M.cenario(g, 'fundo-do-mar');
      polvo(g, 540, 1180, 0.95, t, { cor: '#f08a3c', olhar: -12 });
      M.manchete(g, 'VOCÊ SABIA?', 540, 430, { t, t0: F.l04.t0 + 0.05, tam: 110 });
      M.balao(g, 600, 760, 'Comenta aqui!', { lado: 'esq', t, t0: F.l04.t0 + 0.4, tam: 54 });
    }),
  ],
  capa: (g) => {
    M.cenario(g, 'fundo-do-mar', {}, 0.6);
    polvo(g, 540, 1250, 1.1, 0.6, { coracoes: { t0: -5 }, boca: 'o' });
    M.textura(g, 'papel', M.ESTILO.texturaForca);
    M.manchete(g, 'O POLVO TEM 3 CORAÇÕES', 540, 470, { tam: 108 });
  },
});
