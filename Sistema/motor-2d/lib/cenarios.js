// Motor da Série: cenários de fundo (tela cheia 1080x1920).
// Uso: M.cenario(g, 'cozinha', { noite: false }, t)
// Cenários: cozinha, rua, quarto, loja, obra, atacado, sala, azulejo, liso (Fogão da Jé)
//           kitnet, mansao, banheiro, barbearia, cidade (Imagenópolis; passam da borda, aguentam zoom)
// Personagem de pé: chão entre y 1600 e 1760 nos primeiros; entre y 1230 e 1380 nos do Imagenópolis.
(function () {
  const M = window.M;
  const { rr, ell, fs } = M;
  const W = 1080, H = 1920;
  const C = {};

  // parede de azulejo (a marca da série) com a grade fina
  C.azulejo = (g, o = {}) => {
    g.fillStyle = M.cor(o.cor || M.COR.creme); g.fillRect(0, 0, W, H);
    const grad = g.createRadialGradient(W / 2, 0, 10, W / 2, 0, 900);
    grad.addColorStop(0, 'rgba(255,210,58,0.42)'); grad.addColorStop(1, 'rgba(255,246,232,0)');
    g.fillStyle = grad; g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(36,35,58,0.06)'; g.lineWidth = 2;
    for (let x = 0; x <= W; x += 66) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
    for (let y = 0; y <= H; y += 66) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  };
  C.liso = (g, o = {}) => {
    g.fillStyle = M.cor(o.cor || M.COR.noite); g.fillRect(0, 0, W, H);
    if (o.raios) { // raios girando atrás (momento de destaque)
      g.save(); g.translate(W / 2, o.y || 900); g.rotate((o.t || 0) * 0.3); g.fillStyle = 'rgba(255,255,255,0.08)';
      for (let i = 0; i < 12; i++) { g.rotate(Math.PI / 6); g.beginPath(); g.moveTo(0, 0); g.lineTo(-120, -1600); g.lineTo(120, -1600); g.closePath(); g.fill(); }
      g.restore();
    }
  };

  function janela(g, x, y, w, h, noite) {
    rr(g, x, y, w, h, 10); fs(g, noite ? '#2b3a67' : '#8fd3ff');
    if (noite) { ell(g, x + w * 0.7, y + h * 0.3, 26, 26); g.fillStyle = '#fff6c0'; g.fill(); }
    else { ell(g, x + 70, y + 90, 60, 26); g.fillStyle = '#fff'; g.fill(); ell(g, x + 110, y + 80, 40, 22); g.fill(); g.fillStyle = '#9fd57a'; g.fillRect(x + 4, y + h - 70, w - 8, 66); }
    g.beginPath(); g.moveTo(x + w / 2, y); g.lineTo(x + w / 2, y + h); g.moveTo(x, y + h / 2); g.lineTo(x + w, y + h / 2); g.lineWidth = 10; g.strokeStyle = M.COR.tinta; g.stroke();
  }

  C.cozinha = (g, o = {}) => {
    g.fillStyle = o.parede || '#e9cfa6'; g.fillRect(0, 0, W, H);
    for (let x = 0; x < W; x += 72) { g.fillStyle = 'rgba(160,110,60,0.08)'; g.fillRect(x, 0, 36, 760); }
    g.fillStyle = o.azulejo || '#cfe3ef'; g.fillRect(0, 760, W, 470);
    g.strokeStyle = M.tom(o.azulejo || '#cfe3ef', -0.12); g.lineWidth = 4;
    for (let x = 0; x < W; x += 90) { g.beginPath(); g.moveTo(x, 760); g.lineTo(x, 1230); g.stroke(); }
    for (let y = 760; y < 1230; y += 90) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    [[360, 850], [720, 940], [450, 1030]].forEach(([x, y]) => { g.fillStyle = '#e8f2f8'; g.fillRect(x + 4, y + 4, 82, 82); g.fillStyle = M.COR.azul; ell(g, x + 45, y + 45, 16, 16); g.fill(); });
    rr(g, 40, 380, 440, 230, 10); fs(g, '#c98a52');
    rr(g, 60, 398, 196, 194, 6); fs(g, '#d9a06a', 5); rr(g, 266, 398, 196, 194, 6); fs(g, '#d9a06a', 5);
    janela(g, 690, 380, 300, 330, o.noite);
    rr(g, 640, 360, 46, 380, 8); fs(g, '#e46a6a');
    rr(g, 680, 700, 330, 26, 6); fs(g, '#a77b50', 5);
    rr(g, 10, 780, 250, 720, 26); fs(g, '#f3ead6'); g.beginPath(); g.moveTo(10, 1010); g.lineTo(260, 1010); g.lineWidth = 6; g.strokeStyle = M.COR.tinta; g.stroke();
    if (o.fogao !== false) { // fogão de 4 bocas na bancada
      rr(g, 560, 1150, 300, 60, 8); fs(g, '#e5e7eb', 6);
      [620, 700, 780].forEach((x) => { ell(g, x, 1172, 26, 9); fs(g, '#374151', 4); });
    }
    rr(g, 270, 1210, 800, 30, 6); fs(g, '#9aa3ad'); rr(g, 280, 1240, 780, 170, 6); fs(g, '#c98a52');
    [280, 540, 800].forEach((x) => { rr(g, x + 14, 1256, 232, 140, 6); fs(g, '#d9a06a', 5); });
    g.fillStyle = '#8a6440'; g.fillRect(0, 1410, W, 510);
    g.strokeStyle = '#6f4f30'; g.lineWidth = 4;
    for (let r = 0; r < 9; r++) { const y = 1410 + r * 58; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    if (o.noite) M.escurece(g, 0.25);
  };

  C.rua = (g, o = {}) => {
    g.fillStyle = o.noite ? '#2b3a67' : '#8fd3ff'; g.fillRect(0, 0, W, 1200);
    if (!o.noite) { ell(g, 220, 440, 90, 36); g.fillStyle = '#fff'; g.fill(); ell(g, 820, 500, 110, 42); g.fill(); }
    else { ell(g, 840, 420, 50, 50); g.fillStyle = '#fff6c0'; g.fill(); }
    [[0, o.casaEsq || '#f4b6c2', 320], [780, o.casaDir || '#bfe3ff', 300]].forEach(([x, c, w]) => { rr(g, x, 640, w, 660, 10); fs(g, c, 6); rr(g, x + 60, 760, 120, 120, 8); fs(g, o.noite ? '#ffe9a0' : '#8fd3ff', 5); });
    rr(g, 220, 540, 640, 760, 12); fs(g, o.casa || '#f7d694', 7);
    if (o.portao !== false) {
      rr(g, 300, 660, 480, 640, 8); fs(g, '#4b5563', 8);
      for (let x = 350; x < 760; x += 65) { g.fillStyle = '#6b7280'; g.fillRect(x, 680, 14, 600); }
    } else { rr(g, 440, 860, 200, 440, 8); fs(g, '#8a5a3c', 7); ell(g, 610, 1090, 10, 10); fs(g, M.COR.amarelo, 4); }
    if (o.placa) { rr(g, 320, 572, 440, 72, 14); fs(g, '#fff', 6); M.textoAjustado(g, o.placa, 540, 622, 400, 40, M.COR.tinta); }
    g.fillStyle = '#5a5a66'; g.fillRect(0, 1300, W, 620);
    g.fillStyle = '#9ca3af'; g.fillRect(0, 1270, W, 50);
    g.fillStyle = 'rgba(255,255,255,0.5)'; for (let x = 40; x < W; x += 220) g.fillRect(x, 1640, 120, 16);
    if (o.noite) M.escurece(g, 0.2);
  };

  C.quarto = (g, o = {}) => {
    g.fillStyle = o.parede || '#c9b8f0'; g.fillRect(0, 0, W, 1380);
    for (let y = 0; y < 1380; y += 80) { g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(0, y, W, 40); }
    janela(g, 640, 420, 340, 380, o.noite);
    rr(g, 90, 460, 260, 330, 12); fs(g, '#fff'); // pôster
    rr(g, 110, 480, 220, 220, 8); fs(g, o.poster || M.COR.laranja, 5); M.txt(g, '★', 220, 625, M.F(700, 120), '#fff');
    rr(g, 120, 718, 200, 26, 8); g.fillStyle = M.COR.cinza; g.fill();
    // cama
    rr(g, 60, 1140, 700, 120, 20); fs(g, '#8a5a3c');
    rr(g, 60, 1060, 700, 110, 30); fs(g, o.lencol || M.COR.azul);
    rr(g, 80, 1010, 200, 90, 40); fs(g, '#fff');
    rr(g, 40, 940, 40, 360, 12); fs(g, '#6f4f30');
    // criado-mudo e abajur
    rr(g, 800, 1100, 220, 220, 14); fs(g, '#c98a52'); rr(g, 830, 1150, 160, 40, 8); fs(g, '#d9a06a', 5);
    rr(g, 892, 1000, 36, 100, 6); fs(g, '#6b7280', 5);
    g.beginPath(); g.moveTo(850, 1000); g.lineTo(970, 1000); g.lineTo(940, 920); g.lineTo(880, 920); g.closePath(); fs(g, M.COR.amarelo, 6);
    g.fillStyle = o.chao || '#b98a5e'; g.fillRect(0, 1380, W, 540);
    g.strokeStyle = M.tom(o.chao || '#b98a5e', -0.15); g.lineWidth = 4;
    for (let r = 0; r < 10; r++) { const y = 1380 + r * 56; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    ell(g, 540, 1640, 380, 90); fs(g, o.tapete || M.COR.rosa, 6);
    if (o.noite) M.escurece(g, 0.3);
  };

  C.loja = (g, o = {}) => {
    g.fillStyle = o.parede || '#fef3c7'; g.fillRect(0, 0, W, H);
    // letreiro (letreiro: false tira)
    if (o.letreiro !== false) {
    rr(g, 140, 380, 800, 120, 24); fs(g, o.corLetreiro || M.COR.vermelho, 8);
    M.textoAjustado(g, o.letreiro || 'LOJA', 540, 465, 740, 74, '#fff');
    for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(140 + i * 100, 520); g.lineTo(240 + i * 100, 520); g.lineTo(190 + i * 100, 590); g.closePath(); fs(g, i % 2 ? '#fff' : (o.corLetreiro || M.COR.vermelho), 5); }
    }
    // prateleiras
    rr(g, 560, 640, 480, 560, 16); fs(g, '#b47a44', 7);
    [800, 960, 1120].forEach((y) => { g.fillStyle = '#8c5a2b'; g.fillRect(576, y, 448, 18); for (let i = 0; i < 4; i++) { rr(g, 600 + i * 105, y - 100, 70, 100, 8); fs(g, [M.COR.vermelho, M.COR.verde, M.COR.azul, M.COR.amarelo][(i + y / 160) % 4 | 0], 5); } });
    rr(g, 40, 640, 480, 560, 16); fs(g, '#b47a44', 7);
    [800, 960, 1120].forEach((y) => { g.fillStyle = '#8c5a2b'; g.fillRect(56, y, 448, 18); for (let i = 0; i < 5; i++) { ell(g, 100 + i * 88, y - 40, 34, 40); fs(g, [M.COR.laranja, '#9fd57a', M.COR.rosa, M.COR.amarelo, '#8fd3ff'][i], 5); } });
    // balcão
    rr(g, 0, 1300, W, 160, 12); fs(g, '#c98a52', 7);
    rr(g, 40, 1320, 1000, 30, 8); fs(g, '#d9a06a', 5);
    g.fillStyle = '#9ca3af'; g.fillRect(0, 1460, W, 460);
    if (o.noite) M.escurece(g, 0.25);
  };

  C.obra = (g, o = {}) => {
    g.fillStyle = o.ceu || M.COR.laranja; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(120,60,0,0.18)'; for (let y = 700; y < 1500; y += 50) for (let x = (y / 50 % 2) * 50; x < W; x += 100) g.fillRect(x, y, 92, 42);
    g.strokeStyle = '#6b5a4a'; g.lineWidth = 12;
    [60, 470, 1020].forEach((x) => { g.beginPath(); g.moveTo(x, 640); g.lineTo(x, 1500); g.stroke(); });
    [700, 1000].forEach((y) => { g.beginPath(); g.moveTo(40, y); g.lineTo(1040, y); g.stroke(); });
    g.fillStyle = '#5a5a66'; g.fillRect(0, 1500, W, 420);
  };

  C.atacado = (g) => {
    g.fillStyle = '#dfe6ec'; g.fillRect(0, 0, W, H);
    for (let x = 120; x < W; x += 300) { rr(g, x, 330, 180, 24, 10); fs(g, '#fff', 5); g.globalAlpha = 0.25; g.beginPath(); g.moveTo(x, 354); g.lineTo(x - 60, 760); g.lineTo(x + 240, 760); g.lineTo(x + 180, 354); g.fillStyle = '#fff6c0'; g.fill(); g.globalAlpha = 1; }
    g.fillStyle = '#c9ccd2'; g.fillRect(0, 1540, W, 380);
  };

  C.sala = (g, o = {}) => {
    g.fillStyle = o.parede || '#9fd5c4'; g.fillRect(0, 0, W, 1400);
    janela(g, 120, 420, 320, 360, o.noite);
    rr(g, 600, 470, 340, 220, 12); fs(g, '#fff'); rr(g, 620, 490, 300, 180, 6); fs(g, '#8fd3ff', 5); // quadro
    g.beginPath(); g.moveTo(620, 670); g.lineTo(720, 560); g.lineTo(800, 640); g.lineTo(860, 590); g.lineTo(920, 670); g.closePath(); g.fillStyle = '#5fbf6a'; g.fill();
    // sofá
    rr(g, 140, 1060, 800, 200, 40); fs(g, o.sofa || M.COR.vermelho);
    rr(g, 100, 1160, 880, 180, 40); fs(g, M.tom(o.sofa || M.COR.vermelho, -0.1));
    rr(g, 70, 1100, 110, 260, 40); fs(g, o.sofa || M.COR.vermelho); rr(g, 900, 1100, 110, 260, 40); fs(g, o.sofa || M.COR.vermelho);
    g.fillStyle = o.chao || '#b98a5e'; g.fillRect(0, 1400, W, 520);
    if (o.noite) M.escurece(g, 0.28);
  };

  // ---------- cenários do Imagenópolis (passam da borda: aguentam zoom e pan com M.cameraEm) ----------
  const G = 500; // margem desenhada fora do quadro

  // kitnet largada: colchão no chão, pia com louça, porta-retrato rachado, moscas
  C.kitnet = (g, o = {}) => {
    const t = o.t || 0;
    g.fillStyle = o.parede || '#cbd5e1'; g.fillRect(-G, -G, W + 2 * G, 1680);
    g.fillStyle = M.tom(o.parede || '#cbd5e1', -0.15); g.fillRect(-G, 1140, W + 2 * G, 40);
    ell(g, 180, 580, 95, 65); g.fillStyle = 'rgba(100,116,139,0.28)'; g.fill();
    ell(g, 820, 460, 75, 42); g.fillStyle = 'rgba(100,116,139,0.22)'; g.fill();
    g.beginPath(); g.moveTo(220, 380); g.lineTo(250, 440); g.lineTo(232, 505); g.lineTo(264, 570); g.lineWidth = 5; g.strokeStyle = '#64748b'; g.stroke();
    // porta-retrato rachado
    g.save(); g.translate(160, 490); g.rotate(-0.08);
    rr(g, -78, -96, 156, 192, 10); fs(g, '#78350f', 5); rr(g, -60, -78, 120, 156, 6); fs(g, '#e2e8f0', 4);
    ell(g, -20, -18, 20, 20); fs(g, '#f472b6', 3); ell(g, 22, -14, 20, 20); fs(g, '#38bdf8', 3);
    g.beginPath(); g.moveTo(-60, -78); g.lineTo(18, 22); g.lineTo(60, 78); g.lineWidth = 5; g.strokeStyle = M.COR.tinta; g.stroke();
    g.restore();
    // janela com persiana torta e luz
    rr(g, 370, 390, 290, 300, 10); fs(g, '#1e293b', 6); rr(g, 386, 406, 258, 268, 6); fs(g, o.noite ? '#2b3a67' : '#7dd3fc', 4);
    for (let y = 420; y < 660; y += 34) { rr(g, 390, y, 250, 13, 4); fs(g, '#e2e8f0', 3); }
    if (!o.noite) { g.save(); g.globalAlpha = 0.16; g.fillStyle = '#fef08a'; g.beginPath(); g.moveTo(386, 674); g.lineTo(644, 674); g.lineTo(820, 1180); g.lineTo(220, 1180); g.closePath(); g.fill(); g.restore(); }
    rr(g, 325, 940, 42, 64, 6); fs(g, '#f8fafc', 4);
    // pia com louça acumulada
    rr(g, 630, 845, 365, 335, 12); fs(g, '#64748b', 6); rr(g, 615, 822, 395, 34, 10); fs(g, '#e2e8f0', 5);
    rr(g, 872, 706, 22, 116, 8); fs(g, '#94a3b8', 4); rr(g, 814, 706, 80, 24, 10); fs(g, '#94a3b8', 4);
    ell(g, 818, 760 + ((t * 90) % 52), 8, 12); fs(g, '#38bdf8', 3);
    if (o.louca !== false) {
      for (let i = 0; i < 6; i++) { rr(g, 665 + (i % 2) * 14, 796 - i * 24, 136, 20, 8); fs(g, i % 2 === 0 ? '#f8fafc' : '#cbd5e1', 4); ell(g, 718 + i * 6, 804 - i * 24, 18, 5); g.fillStyle = '#d97706'; g.fill(); }
      rr(g, 840, 782, 54, 38, 8); fs(g, '#fde047', 4);
    }
    // piso frio
    g.fillStyle = o.chao || '#64748b'; g.fillRect(-G, 1180, W + 2 * G, 1240);
    g.strokeStyle = M.tom(o.chao || '#64748b', -0.2); g.lineWidth = 4;
    for (let x = -405; x < W + 540; x += 135) { g.beginPath(); g.moveTo(x, 1180); g.lineTo(x, H + 400); g.stroke(); }
    for (let y = 1180; y < H + 400; y += 135) { g.beginPath(); g.moveTo(-G, y); g.lineTo(W + G, y); g.stroke(); }
    // colchão no chão
    if (o.colchao !== false) {
      g.save(); g.translate(290, 1265);
      rr(g, -225, -48, 450, 106, 22); fs(g, '#f1f5f9', 6); rr(g, -214, -26, 428, 76, 18); fs(g, '#3b82f6', 5); rr(g, -198, -62, 118, 48, 18); fs(g, '#fef3c7', 5);
      g.restore();
    }
    rr(g, 560, 1280, 150, 38, 6); fs(g, '#e5e7eb', 4); rr(g, 570, 1290, 130, 14, 4); g.fillStyle = '#ef4444'; g.fill();
    rr(g, 745, 1290, 40, 54, 10); fs(g, '#ef4444', 4);
    if (o.moscas !== false) { M.mosca(g, 730, 650, t, 0); M.mosca(g, 795, 690, t, 2.1); M.mosca(g, 610, 1245, t, 4.2); }
    if (o.noite) M.escurece(g, 0.3);
  };

  // rua de bairro rico no fim de tarde: mansão, portão, árvore, carro esportivo, poste
  C.mansao = (g, o = {}) => {
    const ceu = g.createLinearGradient(0, -400, 0, 1220);
    if (o.noite) { ceu.addColorStop(0, '#0f172a'); ceu.addColorStop(1, '#312e81'); }
    else { ceu.addColorStop(0, '#312e81'); ceu.addColorStop(0.55, '#6366f1'); ceu.addColorStop(1, '#fbcfe8'); }
    g.fillStyle = ceu; g.fillRect(-G, -G, W + 2 * G, 1740);
    ell(g, 240, 520, 125, 125); g.fillStyle = o.noite ? 'rgba(255,246,192,0.5)' : 'rgba(253,224,71,0.45)'; g.fill();
    [[190, 420, 120], [560, 380, 140], [880, 460, 110]].forEach(([x, y, w]) => { ell(g, x, y, w, 34); g.fillStyle = 'rgba(255,255,255,0.65)'; g.fill(); });
    rr(g, 480, 580, 560, 620, 12); fs(g, '#f8fafc', 6);
    g.beginPath(); g.moveTo(450, 590); g.lineTo(760, 430); g.lineTo(1070, 590); g.closePath(); fs(g, '#334155', 6);
    [540, 720, 900].forEach((wx) => { rr(g, wx, 670, 100, 130, 8); fs(g, '#fde047', 5); });
    rr(g, -400, 800, 860, 400, 0); fs(g, '#94a3b8', 6);
    rr(g, 520, 820, 480, 380, 8); fs(g, '#1e293b', 6);
    for (let x = 550; x < 980; x += 48) { g.fillStyle = '#fbbf24'; g.fillRect(x, 835, 10, 350); }
    rr(g, 70, 820, 48, 390, 8); fs(g, '#78350f', 5);
    [[95, 720, 130], [20, 780, 90], [170, 780, 90]].forEach(([tx, ty, tr]) => { ell(g, tx, ty, tr, tr * 0.8); fs(g, '#15803d', 5); });
    if (o.carro !== false) {
      g.save(); g.translate(760, 1130);
      rr(g, -220, -40, 440, 95, 28); fs(g, '#cbd5e1', 6);
      g.beginPath(); g.moveTo(-140, -40); g.lineTo(-75, -108); g.lineTo(85, -108); g.lineTo(150, -40); g.closePath(); fs(g, '#94a3b8', 6);
      rr(g, -110, -94, 100, 48, 8); fs(g, '#38bdf8', 4); rr(g, 10, -94, 105, 48, 8); fs(g, '#38bdf8', 4);
      [-130, 130].forEach((wx) => { ell(g, wx, 52, 42, 42); fs(g, '#0f172a', 5); ell(g, wx, 52, 18, 18); fs(g, '#e2e8f0', 3); });
      g.restore();
    }
    g.fillStyle = '#94a3b8'; g.fillRect(-G, 1200, W + 2 * G, 170);
    g.fillStyle = '#334155'; g.fillRect(-G, 1370, W + 2 * G, 1000);
    g.fillStyle = '#fde047'; for (let x = -200; x < W + 300; x += 210) g.fillRect(x, 1550, 120, 18);
    rr(g, 450, 520, 22, 690, 6); fs(g, '#334155', 5); ell(g, 461, 520, 44, 24); fs(g, '#fef08a', 5);
  };

  // banheiro escuro com espelho rachado. O vidro do espelho é x 195 a 885, y 450 a 1130
  // (para pôr o reflexo do personagem: g.save(); M.rr(g, 195, 450, 690, 680, 18); g.clip(); ...)
  C.banheiro = (g, o = {}) => {
    g.fillStyle = o.parede || '#1e293b'; g.fillRect(-G, -G, W + 2 * G, H + 2 * G);
    g.strokeStyle = M.tom(o.parede || '#1e293b', 0.12); g.lineWidth = 4;
    for (let x = -360; x < W + 480; x += 120) { g.beginPath(); g.moveTo(x, -400); g.lineTo(x, H + 400); g.stroke(); }
    for (let y = -360; y < H + 400; y += 120) { g.beginPath(); g.moveTo(-400, y); g.lineTo(W + 400, y); g.stroke(); }
    rr(g, 165, 420, 750, 740, 28); fs(g, '#475569', 9); rr(g, 195, 450, 690, 680, 18); fs(g, '#94a3b8', 6);
    g.save(); rr(g, 195, 450, 690, 680, 18); g.clip();
    g.fillStyle = 'rgba(255,255,255,0.16)'; g.beginPath(); g.moveTo(195, 680); g.lineTo(540, 450); g.lineTo(700, 450); g.lineTo(195, 860); g.closePath(); g.fill();
    g.restore();
    if (o.rachado !== false) {
      g.strokeStyle = M.COR.tinta; g.lineWidth = 6;
      [[675, 635], [745, 700], [875, 610], [730, 470]].forEach(([x2, y2]) => { g.beginPath(); g.moveTo(795, 550); g.lineTo(x2, y2); g.stroke(); });
    }
    rr(g, 180, 1190, 720, 52, 14); fs(g, '#cbd5e1', 6); rr(g, 480, 1130, 120, 60, 12); fs(g, '#e2e8f0', 5); rr(g, 526, 1085, 28, 52, 8); fs(g, '#94a3b8', 4);
    rr(g, 240, 1118, 62, 74, 10); fs(g, '#38bdf8', 4); rr(g, 254, 1076, 12, 48, 4); fs(g, M.COR.amarelo, 3); rr(g, 274, 1084, 12, 40, 4); fs(g, '#f472b6', 3);
  };
  // reflexo do espelho do banheiro (atalho para o clip)
  M.espelhoBanheiro = (g, desenha) => { g.save(); rr(g, 195, 450, 690, 680, 18); g.clip(); desenha(); g.restore(); };

  // barbearia: listras azuis, poste girando e espelho (bom para a metade esquerda da tela dividida)
  C.barbearia = (g, o = {}) => {
    const t = o.t || 0, cor = o.cor || '#0ea5e9';
    g.fillStyle = cor; g.fillRect(-G, -G, W + 2 * G, H + 2 * G);
    g.fillStyle = M.tom(cor, -0.15); for (let x = -G; x < W + G; x += 90) g.fillRect(x, 0, 45, 1220);
    [[46, 130], [W / 2 + 46, W / 2 + 130]].forEach(([px, ex]) => {
      rr(g, px, 680, 56, 270, 22); fs(g, '#fff', 6);
      g.save(); rr(g, px + 6, 712, 44, 206, 12); g.clip();
      for (let i = -2; i < 8; i++) { const yy = 700 + i * 44 + ((t * 60) % 44); g.fillStyle = i % 2 === 0 ? '#ef4444' : '#2563eb'; g.beginPath(); g.moveTo(px - 4, yy); g.lineTo(px + 64, yy - 24); g.lineTo(px + 64, yy - 4); g.lineTo(px - 4, yy + 20); g.closePath(); g.fill(); }
      g.restore();
      rr(g, ex, 665, 345, 380, 22); fs(g, '#e0f2fe', 7);
    });
    g.fillStyle = '#334155'; g.fillRect(-G, 1220, W + 2 * G, 700 + G);
  };

  // cidade de prédios com janelas acesas (bom para a metade direita: "trampo", "corre")
  // { notas: true } faz dinheiro (desenhado) subir entre os prédios
  C.cidade = (g, o = {}) => {
    const t = o.t || 0, cor = o.cor || '#16a34a';
    g.fillStyle = cor; g.fillRect(-G, -G, W + 2 * G, H + 2 * G);
    [0, -W / 2].forEach((dx) => {
      [[570, 635, 140, 585, '#22c55e'], [725, 595, 155, 625, '#15803d'], [895, 665, 145, 555, '#4ade80']].forEach(([x, y, w, h, c]) => {
        rr(g, x + dx, y, w, h, 8); fs(g, c, 6);
        for (let wy = y + 36; wy < 1160; wy += 80) { rr(g, x + dx + 26, wy, 34, 42, 4); fs(g, '#fef08a', 3); rr(g, x + dx + 78, wy, 34, 42, 4); fs(g, '#fef08a', 3); }
      });
      if (o.notas) for (let i = 0; i < 4; i++) {
        const yy = 690 + ((i * 105 + t * 85) % 420), nx = 585 + dx + i * 82;
        rr(g, nx, yy, 54, 28, 6); fs(g, '#bbf7d0', 4); ell(g, nx + 27, yy + 14, 10, 8); fs(g, '#16a34a', 3);
      }
    });
    g.fillStyle = '#334155'; g.fillRect(-G, 1220, W + 2 * G, 700 + G);
  };

  M.CENARIOS = Object.keys(C);
  M.cenario = (g, nome, o = {}, t) => {
    const f = C[nome];
    if (!f) throw new Error(`Cenário "${nome}" não existe. Use: ${Object.keys(C).join(', ')}`);
    f(g, { ...o, t: t !== undefined ? t : M.tempo });
  };
  // para criar cenário novo dentro do episódio: M.novoCenario('praia', (g, o) => {...})
  M.novoCenario = (nome, f) => { C[nome] = f; M.CENARIOS = Object.keys(C); };
})();
