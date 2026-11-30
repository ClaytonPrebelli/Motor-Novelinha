// Motor da Série: efeitos de câmera e de foco (servem aos dois estilos; são a cara do "contorno").
//   M.whipPan(g, t, tCorte, dir, dur)        borrão de movimento na troca de cena (chame no fim da cena)
//   M.lupa(g, x, y, r, rotulo, t, cor, lado)  lupa com círculo tracejado girando e rótulo
//   M.foco(g, x, y, r, rotulo, t, cor, lado)  só o círculo tracejado (ponto de foco), sem cabo
//   M.lembranca(g, texto, y)                  filtro frio de flashback + etiqueta "LEMBRANÇA"
//   M.brilhoFoco(g, x, y, rx, ry, alfa)       mancha de luz atrás de quem está em destaque
//   M.mosca(g, x, y, t, semente)              mosquinha voando (sujeira, abandono)
(function () {
  const M = window.M;
  const { rr, ell, fs } = M;

  M.whipPan = (g, t, tCorte, dir = 1, dur = 0.14) => {
    const dt = t - tCorte;
    if (dt < 0 || dt > dur) return;
    const k = 1 - dt / dur;
    g.save();
    g.globalAlpha = 0.55 * k;
    g.fillStyle = '#0b1020'; g.fillRect(0, 0, M.W, M.H);
    for (let i = 0; i < 18; i++) {
      const y = (i * 112 + 40) % M.H;
      const len = 340 + ((i * 97) % 480) * k;
      const x = dir > 0 ? (i * 150) % M.W - len * 0.4 : M.W - ((i * 150) % M.W);
      g.fillStyle = i % 3 === 0 ? M.COR.amarelo : (i % 2 === 0 ? M.COR.ciano : '#fff');
      g.fillRect(x, y, len, 14 + (i % 3) * 8);
    }
    g.restore();
  };

  function rotulo(g, x, y, r, texto, cor, lado) {
    const tam = 28, font = M.F(900, tam);
    const lw = Math.max(210, M.larguraTexto(g, texto, font) + 48);
    const ly = lado === 'baixo' || lado === 'bottom' ? r + 24 : -r - 76;
    const c = (M.ESTILO.centro || 540);
    const lx = M.clamp(x - lw / 2, c - 430, c + 430 - lw) - x;
    rr(g, lx, ly, lw, 54, 18); fs(g, cor, 6);
    M.txt(g, texto, lx + lw / 2, ly + 37, font, '#fff');
  }

  function circulo(g, r, t, cor) {
    g.setLineDash([18, 14]); g.lineDashOffset = -t * 48;
    ell(g, 0, 0, r, r); g.lineWidth = 9; g.strokeStyle = M.cor(cor); g.stroke();
    g.setLineDash([]);
  }

  M.lupa = (g, x, y, r, texto, t, cor = M.COR.vermelho, lado = 'cima') => {
    const pulso = 1 + 0.04 * Math.sin(t * 10);
    g.save(); g.translate(x, y);
    g.save(); g.scale(pulso, pulso);
    circulo(g, r, t, cor);
    g.save(); g.rotate(0.75);
    rr(g, r - 6, -15, 104, 30, 15); fs(g, '#334155', 7);
    rr(g, r + 46, -19, 60, 38, 13); fs(g, cor, 7);
    g.restore();
    g.beginPath(); g.arc(0, 0, r * 0.78, -Math.PI * 0.85, -Math.PI * 0.45);
    g.lineWidth = 10; g.strokeStyle = 'rgba(255,255,255,0.65)'; g.lineCap = 'round'; g.stroke();
    g.restore();
    if (texto) rotulo(g, x, y, r, texto, cor, lado);
    g.restore();
  };

  M.foco = (g, x, y, r, texto, t, cor = M.COR.amarelo, lado = 'cima') => {
    const pulso = 1 + 0.04 * Math.sin(t * 10);
    g.save(); g.translate(x, y);
    g.save(); g.scale(pulso, pulso); circulo(g, r, t, cor); g.restore();
    if (texto) rotulo(g, x, y, r, texto, cor, lado);
    g.restore();
  };

  M.lembranca = (g, texto = 'LEMBRANÇA', y = 376) => {
    g.fillStyle = 'rgba(30, 41, 59, 0.22)'; g.fillRect(0, 0, M.W, M.H);
    if (!texto) return;
    const c = M.ESTILO.centro || 540, font = M.F(900, 26);
    const w = Math.max(300, M.larguraTexto(g, texto, font) + 90);
    rr(g, c - w / 2, y, w, 52, 20); g.fillStyle = 'rgba(15,23,42,0.84)'; g.fill(); g.lineWidth = 5; g.strokeStyle = '#94a3b8'; g.stroke();
    M.txt(g, texto, c, y + 36, font, M.COR.amarelo);
  };

  M.brilhoFoco = (g, x, y, rx = 220, ry = 320, alfa = 0.22) => {
    ell(g, x, y, rx, ry); g.fillStyle = `rgba(255,210,58,${alfa})`; g.fill();
  };

  M.mosca = (g, x, y, t, semente = 0) => {
    const mx = x + Math.sin(t * 9 + semente) * 26 + Math.cos(t * 15 + semente * 2) * 14;
    const my = y + Math.cos(t * 11 + semente) * 18;
    g.save(); g.translate(mx, my);
    g.strokeStyle = 'rgba(30,30,45,0.45)'; g.lineWidth = 3; g.setLineDash([5, 6]);
    g.beginPath(); g.moveTo(-24, 14); g.quadraticCurveTo(-12, 0, 0, 4); g.stroke(); g.setLineDash([]);
    const asa = Math.sin(t * 48 + semente) * 5;
    ell(g, -6, -8 + asa * 0.3, 8, 5); fs(g, '#e2e8f0', 2);
    ell(g, 6, -8 - asa * 0.3, 8, 5); fs(g, '#e2e8f0', 2);
    ell(g, 0, 0, 9, 7); fs(g, '#1e293b', 3);
    g.restore();
  };
})();
