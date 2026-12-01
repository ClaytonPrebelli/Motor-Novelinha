// O REFRAO DO CELULAR: esquete de humor (20 s), sem HUD, sem placar, sem voto.
// Estilo: chapado-cleitinho (base chapado). Cada cena começa numa fala (F.l02.t0) e vai até a próxima.
const { COR, rr, ell, fs } = M;
const PROTA = 'cleitinho';

// ---------- o bar ----------
M.novoCenario('bar-do-beto', (g, o = {}) => {
  const parede = g.createLinearGradient(0, 0, 0, 1600);
  parede.addColorStop(0, '#f8e9cf');
  parede.addColorStop(1, '#d9b98c');
  g.fillStyle = parede;
  g.fillRect(0, 0, 1080, 1600);
  const halo = g.createRadialGradient(540, 700, 30, 540, 700, 760);
  halo.addColorStop(0, 'rgba(255,201,74,0.40)');
  halo.addColorStop(1, 'rgba(255,201,74,0)');
  g.fillStyle = halo;
  g.fillRect(0, 0, 1080, 1600);
  // placa
  rr(g, 130, 268, 820, 104, 24); fs(g, '#2b3440', 6);
  M.textoAjustado(g, 'BAR DO BETO', 540, 340, 740, 52, COR.amarelo);
  // prateleira de garrafas
  rr(g, 90, 470, 900, 26, 10); fs(g, '#8a5a3c', 6);
  ['#2f855a', '#b7791f', '#7b341e', '#2c5282', '#6b46c1'].forEach((c, i) => garrafa(g, 160 + i * 120, 470, 0.62, c));
  // balcão
  M.sombreia(g, () => M.rr(g, 60, 1180, 960, 60, 14), 'rgba(31,42,58,0.22)', 28);
  rr(g, 60, 1180, 960, 60, 14); fs(g, '#b07d4f', 6);
  rr(g, 90, 1240, 900, 150, 18); fs(g, '#c98a52', 6);
  rr(g, 130, 1270, 140, 92, 10); fs(g, '#a8703f', 4);
  rr(g, 810, 1270, 140, 92, 10); fs(g, '#a8703f', 4);
  // piso
  const piso = g.createLinearGradient(0, 1440, 0, 1920);
  piso.addColorStop(0, '#caa274'); piso.addColorStop(1, '#8a6440');
  g.fillStyle = piso; g.fillRect(0, 1590, 1080, 330);
  if (o.noite) M.escurece(g, 0.22);
});

// garrafa atrás do balcão
function garrafa(g, x, y, s = 1, cor = '#2f855a') {
  g.save(); g.translate(x, y); g.scale(s, s);
  rr(g, -22, -108, 44, 108, 14); fs(g, cor, 5);
  rr(g, -10, -150, 20, 46, 6); fs(g, cor, 5);
  rr(g, -15, -158, 30, 14, 5); fs(g, '#e2e8f0', 4);
  rr(g, -16, -80, 32, 46, 6); fs(g, '#f8fafc', 0);
  g.restore();
}

// copo de chope
function copo(g, x, y, s = 1, t = 0) {
  g.save(); g.translate(x, y); g.scale(s, s);
  rr(g, -42, -136, 84, 136, [10, 10, 20, 20]); fs(g, '#f6c445', 5);
  rr(g, -42, -136, 84, 30, [10, 10, 0, 0]); fs(g, '#fff8e7', 4);
  ell(g, -20, -132, 18, 12); fs(g, '#fff8e7', 3);
  ell(g, 16, -136, 22, 14); fs(g, '#fff8e7', 3);
  // alça
  g.beginPath(); g.arc(50, -62, 22, -Math.PI / 2, Math.PI / 2); g.lineWidth = 12 * M.ESTILO.traco; g.strokeStyle = M.COR.tinta; g.stroke();
  // bolhas
  for (let i = 0; i < 3; i++) {
    const sobe = ((t * 40 + i * 33) % 96);
    ell(g, -18 + i * 16, -28 - sobe, 4, 4); fs(g, '#ffe9a8', 0);
  }
  g.restore();
}

// violão (o corpo, o braço, as tarraxas e as cordas)
function violao(g, x, y, s = 1, o = {}) {
  const t = o.t || 0;
  g.save(); g.translate(x, y); g.scale(s, s); g.rotate(o.rot || 0);
  // braço e escala
  rr(g, -20, -430, 40, 300, 8); fs(g, '#8a5a3c', 6);
  rr(g, -15, -412, 30, 272, 5); fs(g, '#3b2a20', 4);
  // cabeça
  rr(g, -32, -540, 64, 118, 16); fs(g, '#7a4a2e', 6);
  rr(g, -15, -528, 30, 94, 8); fs(g, '#5c3a24', 3);
  for (const lado of [-1, 1]) for (let i = 0; i < 3; i++) {
    ell(g, lado * 44, -510 + i * 32, 8, 8); fs(g, '#e7d6ae', 4);
  }
  // corpo
  g.beginPath();
  g.moveTo(0, -150);
  g.bezierCurveTo(-120, -158, -162, -30, -118, 40);
  g.bezierCurveTo(-136, 132, -88, 196, 0, 196);
  g.bezierCurveTo(88, 196, 136, 132, 118, 40);
  g.bezierCurveTo(162, -30, 120, -158, 0, -150);
  g.closePath(); fs(g, '#c98a52', 6);
  // boca
  ell(g, 0, 0, 40, 40); fs(g, '#2b1d16', 5);
  // cavalete
  rr(g, -46, 112, 92, 20, 8); fs(g, '#8a5a3c', 5);
  // cordas (a de baixo vibra)
  for (let i = -2; i <= 2; i++) {
    const desvio = i === 1 ? Math.sin(t * 46) * 3 : 0;
    M.linha(g, [[i * 5, -530], [i * 7 + desvio, 120]], 1.6, '#f4e6c8');
  }
  g.restore();
}

// celular pequeno na mão (o refrão)
function celularzinho(g, x, y, s = 1, o = {}) {
  const t = o.t || 0;
  g.save(); g.translate(x, y); g.scale(s, s); g.rotate(o.rot || 0);
  rr(g, -42, -86, 84, 172, 16); fs(g, '#0f172a', 6);
  rr(g, -34, -76, 68, 146, 10); fs(g, '#dbeafe', 4);
  M.txt(g, '♪', 0, -10, M.F(900, 62), COR.vermelho);
  M.txt(g, '♪', 18, 34, M.F(900, 42), COR.azul);
  M.txt(g, '♪', -22, 52, M.F(900, 34), COR.verdeEscuro);
  const onda = M.onda(t, 2.4, 6);
  ell(g, 0, 92, 10, 4 + Math.abs(onda)); fs(g, '#0f172a', 0);
  g.restore();
}

// gota de suor
function gota(g, x, y, s = 1) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.beginPath(); g.moveTo(0, -22); g.bezierCurveTo(16, 0, 14, 16, 0, 16); g.bezierCurveTo(-14, 16, -16, 0, 0, -22);
  g.closePath(); fs(g, '#7dd3fc', 4);
  g.restore();
}

episodio({
  cenas: [
    // 1. o bar, o violão, o Beto de copo na mão
    cena('l01', (g, t) => {
      const a = F.l01.t0;
      M.cenario(g, 'bar-do-beto');
      M.cameraEm(g, 1 + 0.05 * M.ease((t - a) / 2.2), 540, 1240, () => {
        M.personagem(g, 'beto', 828, 1690, 0.94, { expressao: 'feliz', olhar: -8, t });
        copo(g, 948, 1400, 0.9, t);
        M.personagem(g, PROTA, 340, 1710, 1, { expressao: 'confiante', olhar: 6, t });
        violao(g, 356, 1300, 0.62, { rot: -0.34, t });
      });
      M.manchete(g, 'O REFRÃO DO CELULAR', 540, 400, { t, t0: a + 0.15 });
    }),
    // 2. a mão girá a cravelha (close)
    cena('l02', (g, t) => {
      const a = F.l02.t0;
      M.cenario(g, 'bar-do-beto');
      M.cameraEm(g, 2.3, 540, 810, () => {
        violao(g, 540, 1200, 1, { rot: -0.12, t });
        // seta mostrando a tarraxa rodando
        g.save(); g.translate(584, 700); g.rotate((t - a) * 1.7);
        g.beginPath(); g.arc(0, 0, 48, 0.5, Math.PI * 1.75); g.lineWidth = 11; g.strokeStyle = COR.amarelo; g.lineCap = 'round'; g.stroke();
        g.beginPath(); g.moveTo(52, -22); g.lineTo(78, -2); g.lineTo(56, 20); g.closePath(); fs(g, COR.amarelo, 0);
        g.restore();
      });
      M.selo(g, 540, 430, 'A CRAVELHA', COR.azul, -0.03, M.pop(t, a + 0.1));
    }),
    // 3. "calma, ainda tá afinando"
    cena('l03', (g, t) => {
      const a = F.l03.t0;
      M.cenario(g, 'bar-do-beto');
      M.cameraEm(g, 1 + 0.06 * M.ease((t - a) / 1.4), 540, 1260, () => {
        M.personagem(g, PROTA, 540, 1720, 1.22, { expressao: 'preocupado', pose: 'acenando', t });
        gota(g, 760, 1120, 1.1);
      });
    }),
    // 4. o Beto manda afinar no celular
    cena('l04', (g, t) => {
      const a = F.l04.t0;
      M.cenario(g, 'bar-do-beto');
      M.cameraEm(g, 1 + 0.04 * M.ease((t - a) / 2.4), 540, 1230, () => {
        M.personagem(g, PROTA, 250, 1720, 0.96, { expressao: 'preocupado', olhar: 8, t });
        M.personagem(g, 'beto', 760, 1700, 1.16, { expressao: 'confiante', pose: 'apontando', olhar: -10, t });
        copo(g, 900, 1330, 0.95, t);
      });
      M.selo(g, 540, 430, 'AFINA NO CELULAR', COR.verde, 0.03, M.pop(t, a + 0.15));
    }),
    // 5. o celular apita três vezes
    cena('l05', (g, t) => {
      const a = F.l05.t0;
      M.cenario(g, 'liso', { cor: COR.noite, raios: false });
      M.celular(g, 540, 950, 0.74, {
        nome: 'CELULAR DO CLEITINHO', inicial: '♪', corAvatar: COR.amarelo, t,
        linhas: [['♪ 1º APITO', COR.vermelho, a + 0.25], ['♪ 2º APITO', COR.azul, a + 0.55], ['♪ 3º APITO', COR.verde, a + 0.85]],
      });
      // notas subindo no ritmo
      for (let i = 0; i < 3; i++) {
        const sobe = M.clamp((t - a - 0.3 - i * 0.3) / 1.1);
        if (sobe <= 0) continue;
        g.save(); g.globalAlpha = 1 - sobe;
        M.txt(g, '♪', 200 + i * 40, 980 - sobe * 240, M.F(700, 58), i % 2 ? COR.amarelo : COR.rosa, 'center', 6);
        M.txt(g, '♪', 880 - i * 40, 900 - sobe * 200, M.F(700, 46), i % 2 ? COR.rosa : COR.amarelo, 'center', 6);
        g.restore();
      }
    }),
    // 6. "é isso, é esse o refrão"
    cena('l06', (g, t) => {
      const a = F.l06.t0;
      M.cenario(g, 'bar-do-beto');
      M.brilhoFoco(g, 540, 1120);
      M.cameraEm(g, 1 + 0.08 * M.ease((t - a) / 1.3), 540, 1250, () => {
        M.personagem(g, PROTA, 540, 1720, 1.28, { expressao: 'surpreso', olhar: 2, t });
      });
      M.selo(g, 540, 430, 'É ISSO', COR.vermelho, -0.04, M.pop(t, a + 0.1));
    }),
    // 7. o Beto não acredita
    cena('l07', (g, t) => {
      const a = F.l07.t0;
      M.cenario(g, 'bar-do-beto');
      M.cameraEm(g, 1 + 0.05 * M.ease((t - a) / 1.6), 760, 1240, () => {
        M.personagem(g, 'beto', 600, 1700, 1.24, { expressao: 'esnobe', olhar: -6, t });
        celularzinho(g, 780, 1230, 1.05, { rot: 0.12, t });
        copo(g, 380, 1360, 0.85, t);
      });
    }),
    // 8. o aplauso é o celular
    cena('l08', (g, t) => {
      const a = F.l08.t0;
      M.cenario(g, 'bar-do-beto');
      M.cameraEm(g, 1 + 0.03 * M.ease((t - a) / 2.2), 540, 1220, () => {
        M.personagem(g, 'beto', 850, 1700, 1.04, { expressao: 'feliz', pose: 'comemorando', olhar: -8, t });
        M.personagem(g, PROTA, 350, 1710, 1, { expressao: 'confiante', pose: 'apontando', olhar: 6, t });
        violao(g, 210, 1420, 0.5, { rot: 0.42, t });
        celularzinho(g, 520, 1160, 1.35, { rot: -0.08, t });
        // aplausos: risquinhos em volta do celular
        for (let i = 0; i < 6; i++) {
          const ang = -2.4 + i * 0.5, pulse = M.onda(t, 1.4, 1, i * 0.13);
          const r = 150 + pulse * 12;
          const cx = 520 + Math.cos(ang) * r, cy = 1160 + Math.sin(ang) * r;
          M.linha(g, [[cx - 12, cy - 12], [cx, cy], [cx - 6, cy - 18]], 6, COR.amarelo);
        }
      });
      M.manchete(g, 'O MAIS APLAUDIDO DA CASA', 540, 430, { t, t0: a + 0.25 });
    }),
  ],
});
