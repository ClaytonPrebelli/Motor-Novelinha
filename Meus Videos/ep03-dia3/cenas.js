const { COR, rr, ell, fs } = M;
const PROTA = 'cleitinho';
const caixaNoTempo = (t) => {
  if (t < F.l02.t0 + 0.8) return 432;
  if (t < F.l03.t0 + 0.8) return 524;
  if (t < F.l06.t0 + 0.8) return 454;
  return 754;
};

M.novoCenario('bar-beto', (g, o = {}) => {
  const parede = g.createLinearGradient(0, 0, 0, 1600);
  parede.addColorStop(0, '#f8e9cf');
  parede.addColorStop(1, '#d9b98c');
  g.fillStyle = parede;
  g.fillRect(0, 0, 1080, 1600);
  const halo = g.createRadialGradient(540, 760, 30, 540, 760, 760);
  halo.addColorStop(0, 'rgba(255,201,74,0.38)');
  halo.addColorStop(1, 'rgba(255,201,74,0)');
  g.fillStyle = halo;
  g.fillRect(0, 0, 1080, 1600);
  rr(g, 120, 300, 840, 110, 24);
  fs(g, '#2b3440', 6);
  M.textoAjustado(g, 'BAR DO BETO', 540, 374, 760, 54, COR.amarelo);
  [[180, 470], [330, 470], [750, 470], [900, 470]].forEach(([x, y], i) => {
    rr(g, x, y, 54, 190, 8);
    fs(g, i % 2 ? '#4fae8b' : '#4a90c2', 5);
    rr(g, x - 8, y - 12, 70, 18, 6);
    fs(g, '#f8fafc', 4);
  });
  M.sombreia(g, () => M.rr(g, 60, 1180, 960, 60, 14), 'rgba(31,42,58,0.22)', 28);
  rr(g, 60, 1180, 960, 60, 14);
  fs(g, '#b07d4f', 6);
  rr(g, 90, 1240, 900, 150, 18);
  fs(g, '#c98a52', 6);
  M.sombreia(g, () => M.rr(g, 300, 1360, 480, 80, 14), 'rgba(31,42,58,0.22)', 26);
  rr(g, 300, 1360, 480, 80, 14);
  fs(g, '#8a5a3c', 6);
  rr(g, 280, 1440, 520, 150, 18);
  fs(g, '#2b3440', 6);
  const piso = g.createLinearGradient(0, 1440, 0, 1920);
  piso.addColorStop(0, '#caa274');
  piso.addColorStop(1, '#8a6440');
  g.fillStyle = piso;
  g.fillRect(0, 1590, 1080, 330);
  g.strokeStyle = 'rgba(31,42,58,0.18)';
  g.lineWidth = 3;
  for (let i = -2; i <= 8; i++) {
    g.beginPath();
    g.moveTo(540 + i * 90, 1590);
    g.lineTo(540 + i * 230, 1920);
    g.stroke();
  }
  for (let y = 1660; y < 1920; y += 85) {
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(1080, y);
    g.stroke();
  }
  [220, 540, 860].forEach((x, i) => {
    g.strokeStyle = 'rgba(31,42,58,0.35)';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(x, 0);
    g.lineTo(x, 270 + i * 20);
    g.stroke();
    ell(g, x, 300 + i * 20, 26, 14);
    fs(g, COR.amarelo, 4);
  });
  if (o.noite) M.escurece(g, 0.22);
});

M.novoCenario('bar-arnaldo', (g, o = {}) => {
  const parede = g.createLinearGradient(0, 0, 1080, 1600);
  parede.addColorStop(0, '#eef5f8');
  parede.addColorStop(1, '#b9d4e0');
  g.fillStyle = parede;
  g.fillRect(0, 0, 1080, 1600);
  const halo = g.createRadialGradient(700, 700, 20, 700, 900, 820);
  halo.addColorStop(0, 'rgba(111,195,214,0.36)');
  halo.addColorStop(1, 'rgba(111,195,214,0)');
  g.fillStyle = halo;
  g.fillRect(0, 0, 1080, 1600);
  rr(g, 120, 290, 840, 110, 24);
  fs(g, '#1f2a3a', 6);
  M.textoAjustado(g, 'BAR DO ARNALDO', 540, 364, 760, 50, '#6fc3d6');
  for (let x = 140; x < 940; x += 100) {
    ell(g, x, 470, 16, 16);
    fs(g, COR.amarelo, 3);
  }
  M.sombreia(g, () => M.rr(g, 700, 1170, 340, 70, 16), 'rgba(31,42,58,0.24)', 30);
  rr(g, 700, 1170, 340, 70, 16);
  fs(g, '#4a90c2', 6);
  rr(g, 730, 1240, 280, 150, 18);
  fs(g, '#dbe9ef', 6);
  [80, 250].forEach((x) => {
    rr(g, x, 1000, 120, 22, 8);
    fs(g, '#2b3440', 5);
    rr(g, x + 52, 1022, 16, 320, 6);
    fs(g, '#4a90c2', 4);
  });
  [[130, 1210], [930, 1210]].forEach(([x, y]) => {
    rr(g, x - 60, y - 120, 120, 130, 18);
    fs(g, '#4fae8b', 5);
    ell(g, x, y - 150, 70, 46);
    fs(g, '#6cc09a', 4);
  });
  const piso = g.createLinearGradient(0, 1360, 0, 1920);
  piso.addColorStop(0, '#d6e4ea');
  piso.addColorStop(1, '#9fb8c4');
  g.fillStyle = piso;
  g.fillRect(0, 1390, 1080, 530);
  g.strokeStyle = 'rgba(31,42,58,0.16)';
  g.lineWidth = 3;
  for (let i = -2; i <= 8; i++) {
    g.beginPath();
    g.moveTo(540 + i * 100, 1390);
    g.lineTo(540 + i * 240, 1920);
    g.stroke();
  }
  if (o.noite) M.escurece(g, 0.2);
});

M.novoCenario('palco-limpo', (g, o = {}) => {
  const fundo = g.createLinearGradient(0, 0, 0, 1920);
  fundo.addColorStop(0, '#1f2a3a');
  fundo.addColorStop(1, '#101722');
  g.fillStyle = fundo;
  g.fillRect(0, 0, 1080, 1920);
  const foco = g.createRadialGradient(540, 760, 20, 540, 1000, 900);
  foco.addColorStop(0, 'rgba(255,201,74,0.34)');
  foco.addColorStop(1, 'rgba(255,201,74,0)');
  g.fillStyle = foco;
  g.fillRect(0, 0, 1080, 1920);
  M.sombreia(g, () => M.rr(g, 70, 520, 190, 680, 22), 'rgba(0,0,0,0.4)', 28);
  rr(g, 70, 520, 190, 680, 22);
  fs(g, '#2b3440', 6);
  [620, 800, 980].forEach((y) => {
    ell(g, 165, y, 62, 62);
    fs(g, '#111827', 5);
    ell(g, 165, y, 24, 24);
    fs(g, '#4a90c2', 4);
  });
  rr(g, 820, 520, 190, 680, 22);
  fs(g, '#2b3440', 6);
  [620, 800, 980].forEach((y) => {
    ell(g, 915, y, 62, 62);
    fs(g, '#111827', 5);
    ell(g, 915, y, 24, 24);
    fs(g, '#4a90c2', 4);
  });
  const piso = g.createLinearGradient(0, 1400, 0, 1920);
  piso.addColorStop(0, '#67788a');
  piso.addColorStop(1, '#2b3440');
  g.fillStyle = piso;
  g.fillRect(0, 1400, 1080, 520);
  g.strokeStyle = 'rgba(255,255,255,0.12)';
  g.lineWidth = 3;
  for (let y = 1480; y < 1920; y += 90) {
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(1080, y);
    g.stroke();
  }
  g.beginPath();
  g.moveTo(300, 1560);
  g.bezierCurveTo(400, 1420, 470, 1640, 560, 1500);
  g.bezierCurveTo(650, 1360, 720, 1580, 810, 1460);
  g.lineWidth = 14;
  g.strokeStyle = '#4fae8b';
  g.lineCap = 'round';
  g.stroke();
  ell(g, 540, 1540, 92, 30);
  fs(g, '#111827', 5);
  g.strokeStyle = '#dbe9ef';
  g.lineWidth = 8;
  g.beginPath();
  g.moveTo(540, 1520);
  g.lineTo(540, 1080);
  g.stroke();
  ell(g, 540, 1060, 30, 42);
  fs(g, '#4a90c2', 5);
  if (o.noite) M.escurece(g, 0.2);
});

episodio({
  hud: (t) => ({ caixa: caixaNoTempo(t), progresso: 0 }),
  cenas: [
    cena('l01', (g, t) => {
      const a = F.l01.t0;
      M.cenario(g, 'bar-beto');
      M.cameraEm(g, 1 + 0.05 * M.ease((t - a) / 3), 540, 1200, () => {
        M.personagem(g, 'beto', 820, 1680, 0.86, { expressao: 'feliz', olhar: -8 });
        M.personagem(g, PROTA, 350, 1740, 1, { expressao: 'feliz', bracos: 0.3 });
      });
      M.selo(g, 540, 470, 'VOCÊS VOTARAM B', COR.verde, -0.04, M.pop(t, a + 0.2));
    }),
    cena('l02', (g, t) => {
      const a = F.l02.t0;
      M.cenario(g, 'liso', { cor: COR.azulEscuro });
      M.chuvaMoedas(g, t, 12, 0.55, 0.28);
      M.extrato(g, 540, 950, 1, {
        titulo: 'CAIXINHA DE COMENTÁRIOS',
        t, t0: a + 0.05, passo: 0.1, anterior: 0,
        linhas: [
          ['14 CURTIDAS', 14],
          ['14 COMENTÁRIOS', 28],
          ['6 SALVOS', 30],
          ['2 COMPARTILHAMENTOS', 20],
        ],
        total: 92,
      });
    }),
    cena('l03', (g, t) => {
      const a = F.l03.t0;
      M.cenario(g, 'liso', { cor: COR.noite, raios: true, y: 1180 });
      M.extrato(g, 540, 950, 1, {
        titulo: 'CABO NOVO',
        t, t0: a + 0.05, passo: 0.12, anterior: 524,
        linhas: [['CAIXA ANTES', 524], ['CABO', -70]],
        total: 454,
      });
    }),
    cena('l04', (g, t) => {
      const a = F.l04.t0;
      M.cenario(g, 'palco-limpo');
      M.cameraEm(g, 1.08 + 0.06 * M.ease((t - a) / 2), 540, 1240, () => {
        for (let i = 0; i < 7; i++) {
          const x = 140 + i * 135;
          ell(g, x, 1230 + (i % 2) * 30, 52, 52);
          fs(g, i % 2 ? '#4a90c2' : '#4fae8b', 4);
          rr(g, x - 48, 1290 + (i % 2) * 30, 96, 150, 40);
          fs(g, '#2b3440', 4);
        }
      });
      M.selo(g, 540, 470, 'BAR CHEIO', COR.amarelo, 0.03, M.pop(t, a + 0.3));
    }),
    cena('l05', (g, t) => {
      const a = F.l05.t0;
      M.cenario(g, 'palco-limpo');
      M.brilhoFoco(g, 540, 1100, 320, 420, 0.2);
      M.camera(g, 540, 1240, 1.16, () => {
        M.personagem(g, PROTA, 540, 1740, 1, { expressao: 'confiante', bracos: 0.3 });
      });
      M.lupa(g, 830, 1320, 110, 'SOM LIMPO', t, COR.verde, 'cima');
    }),
    cena('l06', (g, t) => {
      const a = F.l06.t0;
      M.cenario(g, 'bar-arnaldo');
      M.chuvaMoedas(g, t, 8, 0.5, 0.24);
      M.personagem(g, 'arnaldo', 780, 1700, 0.92, { expressao: 'feliz', pose: 'celular' });
      M.personagem(g, PROTA, 320, 1740, 0.96, { expressao: 'feliz' });
      const p = M.pop(t, a + 0.6);
      if (p) {
        g.save();
        g.translate(540, 980);
        g.scale(p, p);
        rr(g, -220, -90, 440, 180, 24);
        fs(g, '#fff', 8);
        M.txt(g, 'CACHÊ DO ARNALDO', 0, -52, M.F(700, 30), COR.tinta);
        M.txt(g, '+ R$ 300,00', 0, 18, M.F(700, 64), COR.verdeEscuro);
        M.txt(g, 'CAIXA: R$ 754,00', 0, 66, M.F(700, 30), COR.azulEscuro);
        g.restore();
      }
    }),
    cena('l07', (g, t) => {
      const a = F.l07.t0;
      M.cenario(g, 'bar-arnaldo');
      M.camera(g, 540, 1240, 1.18, () => {
        M.personagem(g, PROTA, 540, 1740, 1.02, { expressao: 'confiante', boca: 'fala' });
      });
      M.brilhoFoco(g, 540, 1100, 320, 420, 0.18);
    }),
    cena('l08', (g, t) => {
      const a = F.l08.t0;
      M.cenario(g, 'bar-arnaldo');
      M.cameraEm(g, 1 + 0.06 * M.ease((t - a) / 2), 540, 1180, () => {
        M.personagem(g, 'arnaldo', 760, 1680, 0.94, { expressao: 'confiante', olhar: -8 });
        M.personagem(g, PROTA, 320, 1740, 0.98, { expressao: 'surpreso', boca: 'o' });
      });
      M.selo(g, 540, 470, 'UM PAPEL', COR.azul, 0.03, M.pop(t, a + 0.3));
    }),
    cena('l09', (g, t) => {
      const a = F.l09.t0;
      M.cenario(g, 'bar-arnaldo');
      M.camera(g, 700, 1250, 1.2, () => {
        M.personagem(g, 'arnaldo', 540, 1700, 1.04, { expressao: 'confiante', bracos: 0.25 });
      });
      rr(g, 700, 1080, 220, 150, 18);
      fs(g, '#fff', 6);
      M.txt(g, 'EXCLUSIVO', 810, 1155, M.F(700, 34), COR.vermelho, 'center');
    }),
    cena('l10', (g, t) => {
      const a = F.l10.t0;
      M.cenario(g, 'bar-beto');
      M.cameraEm(g, 1 + 0.05 * M.ease((t - a) / 2), 540, 1200, () => {
        M.personagem(g, 'beto', 760, 1680, 0.94, { expressao: 'confiante', olhar: 8 });
        M.personagem(g, PROTA, 320, 1740, 0.98, { expressao: 'surpreso', boca: 'o' });
      });
      M.selo(g, 540, 470, 'OUTRO PAPEL', COR.laranja, -0.03, M.pop(t, a + 0.3));
    }),
    cena('l11', (g, t) => {
      const a = F.l11.t0;
      M.cenario(g, 'bar-beto');
      M.camera(g, 700, 1250, 1.2, () => {
        M.personagem(g, 'beto', 540, 1700, 1.04, { expressao: 'feliz', bracos: 0.25 });
      });
      rr(g, 700, 1080, 220, 150, 18);
      fs(g, '#fff', 6);
      M.txt(g, 'SÁBADO FIXO', 810, 1155, M.F(700, 30), COR.verdeEscuro, 'center');
    }),
    cena('l12', (g, t) => {
      const a = F.l12.t0;
      M.cenario(g, 'liso', { cor: COR.azulEscuro });
      M.camera(g, 540, 1180, 1, () => {
        M.personagem(g, 'arnaldo', 300, 1680, 0.82, { expressao: 'confiante' });
        M.personagem(g, 'beto', 780, 1680, 0.82, { expressao: 'feliz' });
      });
      M.selo(g, 540, 500, 'IRMÃOS', COR.amarelo, -0.04, M.pop(t, a + 0.2));
      M.txt(g, 'NÃO SE FALAM FAZ ANOS', 540, 700, M.F(700, 42), '#fff', 'center', 12);
    }),
    cena('l13', (g, t) => {
      const a = F.l13.t0;
      M.cenario(g, 'bar-arnaldo');
      M.camera(g, 540, 1240, 1.22, () => {
        M.personagem(g, PROTA, 540, 1740, 1.04, { expressao: 'preocupado', suor: true, boca: 'fala' });
      });
      M.selo(g, 540, 470, 'NO MEIO', COR.vermelho, 0.04, M.pop(t, a + 0.3));
    }),
    cena('l14', (g, t) => {
      const foco = t < F.l15.t0 - 0.05 ? 0 : 1;
      M.telaDividida(g, {
        t, foco, focoAnterior: foco === 0 ? -1 : 0, tFoco: foco === 0 ? F.l14.t0 : F.l15.t0 - 0.05,
        a: {
          titulo: 'ARNALDO', risco: 'EXCLUSIVO', cor: COR.azul,
          desenha: (g2, tt, ativo) => {
            M.cenario(g2, 'bar-arnaldo');
            M.personagem(g2, 'arnaldo', 270, 1540, 0.52, { boca: ativo ? 'fala' : 'o', expressao: 'confiante' });
            M.txt(g2, 'FECHA OUTROS', 270, 1360, M.F(700, 30), COR.vermelho, 'center');
          },
        },
        b: {
          titulo: 'BETO', risco: 'LIVRE', cor: COR.verde,
          desenha: (g2, tt, ativo) => {
            M.cenario(g2, 'bar-beto');
            M.personagem(g2, 'beto', 820, 1540, 0.52, { boca: ativo ? 'fala' : 'o', expressao: 'feliz' });
            M.txt(g2, 'OUTROS LIVRES', 820, 1360, M.F(700, 30), COR.verdeEscuro, 'center');
          },
        },
      });
    }),
    cena('l15', (g, t) => {
      const a = F.l15.t0;
      M.cenario(g, 'liso', { cor: COR.noite, raios: true, y: 1180 });
      M.selo(g, 540, 500, '10 BARES EM 30 DIAS', COR.amarelo, -0.03, M.pop(t, a + 0.2));
      M.selo(g, 540, 980, 'BARES 0/10', COR.azul, 0.02, M.pop(t, a + 0.3));
    }),
    cena('l16', (g, t) => {
      const a = F.l16.t0;
      M.cenario(g, 'bar-arnaldo');
      M.escurece(g, 0.24);
      M.personagem(g, 'arnaldo', 820, 1700, 0.9, { expressao: 'confiante' });
      M.selo(g, 480, 620, 'CACHÊ GARANTIDO', COR.verde, 0.03, M.pop(t, a + 0.2));
      M.selo(g, 480, 820, 'OUTRAS PORTAS FECHADAS', COR.vermelho, -0.03, M.pop(t, a + 1));
    }),
    cena('l17', (g, t) => {
      const a = F.l17.t0;
      M.cenario(g, 'bar-beto');
      M.personagem(g, 'beto', 820, 1700, 0.9, { expressao: 'feliz' });
      M.selo(g, 480, 620, 'UM BAR FIXO', COR.verde, 0.03, M.pop(t, a + 0.2));
      M.selo(g, 480, 820, 'OUTROS BARES LIVRES', COR.azul, -0.03, M.pop(t, a + 1));
    }),
    cena('l18', (g, t) => {
      M.cenario(g, 'liso', { cor: COR.noite, raios: true, y: 1200 });
      M.pergunta(g, 540, 640, 'COMO FICA', 'NO DIA 4?', t, F.l18.t0 + 0.1);
    }),
    cena('l19', (g, t) => {
      const b = F.l20.t0 - 0.05, c = F.l21.t0;
      const foco = t < b ? 0 : t < c ? 1 : -1;
      M.telaDividida(g, {
        t,
        foco,
        focoAnterior: t < b ? -1 : t < c ? 0 : 1,
        tFoco: t < b ? F.l19.t0 : t < c ? b : c,
        a: {
          titulo: 'A · ARNALDO', risco: 'EXCLUSIVO', cor: COR.azul,
          desenha: (g2, tt, ativo) => {
            M.cenario(g2, 'bar-arnaldo');
            M.personagem(g2, 'arnaldo', 270, 1540, 0.52, { boca: ativo ? 'fala' : 'o', expressao: 'confiante' });
            M.txt(g2, 'FECHA OUTROS', 270, 1360, M.F(700, 30), COR.vermelho, 'center');
          },
        },
        b: {
          titulo: 'B · BETO', risco: 'UM BAR FIXO', cor: COR.verde,
          desenha: (g2, tt, ativo) => {
            M.cenario(g2, 'bar-beto');
            M.personagem(g2, 'beto', 820, 1540, 0.52, { boca: ativo ? 'fala' : 'o', expressao: 'feliz' });
            M.txt(g2, 'OUTROS LIVRES', 820, 1360, M.F(700, 30), COR.verdeEscuro, 'center');
          },
        },
      });
    }),
    cena('l21', (g, t) => {
      const a = F.l21.t0;
      M.cenario(g, 'palco-limpo');
      M.camera(g, 540, 1240, 1.2, () => {
        M.personagem(g, PROTA, 540, 1740, 1.05, { expressao: 'confiante', bracos: 0.35 });
      });
      M.selo(g, 540, 470, 'VOCÊ DECIDE', COR.amarelo, -0.03, M.pop(t, a + 0.3));
    }),
    cena('l22', (g, t) => {
      const a = F.l22.t0;
      M.cenario(g, 'liso', { cor: COR.azulEscuro });
      M.chuvaMoedas(g, t, 12, 0.6, 0.26);
      M.tabelaPlacar(g, 540, 920, 1, {
        titulo: 'CAIXINHA DE COMENTÁRIOS',
        t, t0: a + 0.1,
        itens: [
          ['CURTIDA', 1, COR.vermelho, a + 0.4],
          ['COMENTÁRIO', 2, COR.amarelo, a + 1.2],
          ['COMPARTILHAMENTO', 10, COR.azul, a + 2],
        ],
      });
    }),
    cena('l23', (g, t) => {
      const a = F.l23.t0;
      M.cenario(g, 'liso', { cor: COR.azulEscuro });
      M.selo(g, 540, 900, 'DINHEIRO FICTÍCIO', COR.branco || '#fff', 0, M.pop(t, a + 0.2));
    }),
  ],
  depois: (g, t) => M.cta(g, 'COMENTA A OU B', t, F.l21.t0, 1760),
  capa: (g) => {
    M.cenario(g, 'bar-arnaldo');
    M.escurece(g, 0.32);
    M.personagem(g, 'arnaldo', 210, 1720, 0.78, { expressao: 'confiante' });
    M.personagem(g, PROTA, 540, 1740, 1.02, { expressao: 'preocupado', suor: true, boca: 'o' });
    M.personagem(g, 'beto', 870, 1720, 0.78, { expressao: 'feliz' });
    M.txt(g, 'DIA 3 DE 30', 540, 470, M.F(700, 60), COR.amarelo, 'center', 18);
    M.txt(g, 'DOIS CONTRATOS', 540, 600, M.F(700, 88), '#fff', 'center', 20);
    M.txt(g, 'CAIXA R$ 754', 540, 760, M.F(700, 48), COR.ciano, 'center', 12);
  },
});
