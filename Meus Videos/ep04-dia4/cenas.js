const { COR, rr, ell, fs } = M;
const PROTA = 'cleitinho';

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

M.novoCenario('mesa-som', (g, o = {}) => {
  const fundo = g.createLinearGradient(0, 0, 0, 1920);
  fundo.addColorStop(0, '#273447');
  fundo.addColorStop(1, '#141c28');
  g.fillStyle = fundo;
  g.fillRect(0, 0, 1080, 1920);
  const brilho = g.createRadialGradient(540, 900, 20, 540, 1100, 760);
  brilho.addColorStop(0, 'rgba(111,195,214,0.26)');
  brilho.addColorStop(1, 'rgba(111,195,214,0)');
  g.fillStyle = brilho;
  g.fillRect(0, 0, 1080, 1920);
  M.sombreia(g, () => M.rr(g, 90, 620, 900, 800, 28), 'rgba(0,0,0,0.4)', 32);
  rr(g, 90, 620, 900, 800, 28);
  fs(g, '#3b4b63', 8);
  rr(g, 140, 680, 800, 100, 18);
  fs(g, '#1f2a3a', 6);
  M.txt(g, 'MESA DE SOM', 540, 742, M.F(700, 44), COR.ciano, 'center');
  for (let i = 0; i < 8; i++) {
    const x = 175 + i * 96;
    rr(g, x, 830, 64, 470, 12);
    fs(g, i === 2 ? '#5a3540' : '#263346', 5);
    for (let k = 0; k < 5; k++) ell(g, x + 32, 880 + k * 74, 17, 17);
    const y = 1210 - (i % 3) * 70;
    rr(g, x + 22, y, 20, 80, 8);
    fs(g, i === 2 ? COR.vermelho : '#dbe9ef', 3);
  }
  for (let x = 175; x < 950; x += 96) {
    ell(g, x + 32, 1370, 28, 28);
    fs(g, x === 367 ? COR.vermelho : '#4a90c2', 4);
  }
  if (o.noite) M.escurece(g, 0.2);
});

episodio({
  hud: () => ({ caixa: 837, progresso: 10 }),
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
          ['16 CURTIDAS', 16],
          ['11 COMENTÁRIOS', 22],
          ['5 SALVOS', 25],
          ['2 COMPARTILHAMENTOS', 20],
        ],
        total: 83,
      });
    }),
    cena('l03', (g, t) => {
      const a = F.l03.t0;
      M.cenario(g, 'liso', { cor: COR.noite, raios: true, y: 1180 });
      M.selo(g, 540, 900, 'CAIXA R$ 837,00', COR.amarelo, 0.03, M.pop(t, a + 0.2));
    }),
    cena('l04', (g, t) => {
      const a = F.l04.t0;
      M.cenario(g, 'bar-beto');
      M.cameraEm(g, 1 + 0.06 * M.ease((t - a) / 2), 540, 1260, () => {
        M.personagem(g, PROTA, 540, 1760, 1, { expressao: 'confiante', olhar: -8 });
      });
    }),
    cena('l05', (g, t) => {
      const a = F.l05.t0;
      M.cenario(g, 'mesa-som');
      M.lupa(g, 300, 1310, 110, 'CANAL', t, COR.vermelho, 'baixo');
      M.lupa(g, 800, 1310, 110, 'BOTÃO', t, COR.laranja, 'baixo');
      M.selo(g, 540, 470, 'FALHANDO', COR.vermelho, -0.03, M.pop(t, a + 0.3));
    }),
    cena('l06', (g, t) => {
      const a = F.l06.t0;
      M.cenario(g, 'mesa-som');
      M.camera(g, 540, 1240, 1.18, () => {
        M.personagem(g, PROTA, 540, 1760, 1.02, { expressao: 'surpreso', boca: 'o' });
      });
      M.selo(g, 540, 470, 'CABO ERA NOVO', COR.verde, 0.03, M.pop(t, a + 0.3));
    }),
    cena('l07', (g, t) => {
      const a = F.l07.t0;
      M.cenario(g, 'mesa-som');
      rr(g, 360, 900, 360, 260, 14);
      fs(g, '#f8fafc', 6);
      M.txt(g, 'PAPEL', 540, 1000, M.F(700, 52), COR.tinta, 'center');
      M.txt(g, 'COLADO', 540, 1070, M.F(700, 42), COR.vermelho, 'center');
      M.lupa(g, 540, 900, 150, 'AVISO', t, COR.amarelo, 'cima');
    }),
    cena('l08', (g, t) => {
      const a = F.l08.t0;
      M.cenario(g, 'mesa-som');
      M.escurece(g, 0.3);
      rr(g, 220, 820, 640, 350, 20);
      fs(g, '#fff', 8);
      M.txt(g, 'ALUGUEL ATRASADO', 540, 920, M.F(700, 52), COR.vermelho, 'center');
      M.txt(g, 'BAR DO BETO FECHA NA SEGUNDA', 540, 1010, M.F(700, 36), COR.tinta, 'center');
      M.selo(g, 540, 560, 'PRAZO CURTO', COR.laranja, -0.03, M.pop(t, a + 0.2));
    }),
    cena('l09', (g, t) => {
      const a = F.l09.t0;
      M.cenario(g, 'bar-beto');
      M.escurece(g, 0.26);
      M.camera(g, 700, 1250, 1.2, () => {
        M.personagem(g, 'beto', 540, 1700, 1.04, { expressao: 'triste', boca: 'fala' });
      });
      M.selo(g, 540, 470, 'ELE ESCONDEU', COR.amarelo, 0.04, M.pop(t, a + 0.3));
    }),
    cena('l10', (g, t) => {
      const a = F.l10.t0;
      M.cenario(g, 'bar-arnaldo');
      M.cameraEm(g, 1 + 0.08 * M.ease((t - a) / 2), 540, 1200, () => {
        M.personagem(g, 'arnaldo', 540, 1740, 1.06, { expressao: 'confiante', bracos: 0.2 });
      });
      M.selo(g, 540, 470, 'VIRADA: DONO DO IMÓVEL', COR.roxo, -0.04, M.pop(t, a + 0.2));
    }),
    cena('l11', (g, t) => {
      const a = F.l11.t0;
      M.cenario(g, 'bar-arnaldo');
      M.camera(g, 540, 1250, 1.2, () => {
        M.personagem(g, 'arnaldo', 540, 1740, 1.06, { expressao: 'confiante', boca: 'fala' });
      });
      M.selo(g, 540, 470, 'ESPAÇO VOLTA PRA ELE', COR.azul, 0.03, M.pop(t, a + 0.3));
    }),
    cena('l12', (g, t) => {
      const a = F.l12.t0;
      M.cenario(g, 'bar-arnaldo');
      M.camera(g, 700, 1250, 1.2, () => {
        M.personagem(g, 'arnaldo', 540, 1740, 1.04, { expressao: 'feliz', bracos: 0.25 });
      });
      rr(g, 720, 1060, 230, 170, 18);
      fs(g, '#fff', 6);
      M.txt(g, 'EXCLUSIVO', 835, 1145, M.F(700, 34), COR.vermelho, 'center');
    }),
    cena('l13', (g, t) => {
      const a = F.l13.t0;
      M.cenario(g, 'bar-beto');
      M.cameraEm(g, 1 + 0.05 * M.ease((t - a) / 2), 540, 1200, () => {
        M.personagem(g, 'beto', 820, 1680, 0.9, { expressao: 'triste', olhar: -8 });
        M.personagem(g, PROTA, 320, 1740, 0.98, { expressao: 'confiante', boca: 'fala' });
      });
      M.selo(g, 540, 470, 'CONVERSA COM O BETO', COR.amarelo, -0.03, M.pop(t, a + 0.3));
    }),
    cena('l14', (g, t) => {
      const a = F.l14.t0;
      M.cenario(g, 'bar-beto');
      M.camera(g, 540, 1240, 1.2, () => {
        M.personagem(g, PROTA, 540, 1740, 1.04, { expressao: 'confiante', bracos: 0.4 });
      });
      M.selo(g, 540, 470, 'EVENTO COM PORTARIA', COR.verde, 0.03, M.pop(t, a + 0.3));
      M.selo(g, 540, 720, 'AJUDA O ALUGUEL', COR.amarelo, -0.03, M.pop(t, a + 1));
    }),
    cena('l15', (g, t) => {
      const a = F.l15.t0;
      M.cenario(g, 'bar-beto');
      M.camera(g, 540, 1250, 1.22, () => {
        M.personagem(g, 'beto', 540, 1740, 1.06, { expressao: 'surpreso', boca: 'o' });
      });
      M.selo(g, 540, 470, 'PORTARIA?', COR.laranja, -0.04, M.pop(t, a + 0.3));
    }),
    cena('l16', (g, t) => {
      const a = F.l16.t0;
      M.cenario(g, 'bar-beto');
      M.camera(g, 540, 1250, 1.2, () => {
        M.personagem(g, PROTA, 540, 1740, 1.04, { expressao: 'feliz', bracos: 0.4 });
      });
      M.selo(g, 540, 470, 'PRIMEIRO EVENTO', COR.verde, 0.03, M.pop(t, a + 0.3));
    }),
    cena('l17', (g, t) => {
      const a = F.l17.t0;
      M.cenario(g, 'liso', { cor: COR.noite, raios: true, y: 1180 });
      M.txt(g, 'DECISÃO MORAL', 540, 640, M.F(700, 76), COR.amarelo, 'center', 16);
      M.txt(g, 'NA MESA', 540, 760, M.F(700, 64), '#fff', 'center', 12);
    }),
    cena('l18', (g, t) => {
      const a = F.l18.t0;
      M.cenario(g, 'bar-arnaldo');
      M.personagem(g, 'arnaldo', 820, 1700, 0.92, { expressao: 'confiante' });
      M.selo(g, 480, 620, 'CAMINHO CURTO', COR.azul, 0.03, M.pop(t, a + 0.2));
      M.selo(g, 480, 820, 'OUTROS BARES FECHADOS', COR.vermelho, -0.03, M.pop(t, a + 1));
    }),
    cena('l19', (g, t) => {
      const a = F.l19.t0;
      M.cenario(g, 'bar-beto');
      M.personagem(g, 'beto', 820, 1700, 0.92, { expressao: 'triste' });
      M.selo(g, 480, 620, 'CAMINHO LONGO', COR.verde, 0.03, M.pop(t, a + 0.2));
      M.selo(g, 480, 820, 'PODE SALVAR O BAR', COR.amarelo, -0.03, M.pop(t, a + 1));
    }),
    cena('l20', (g, t) => {
      const a = F.l20.t0;
      M.cenario(g, 'liso', { cor: COR.azulEscuro });
      M.chuvaMoedas(g, t, 10, 0.5, 0.24);
      M.selo(g, 540, 900, 'CAIXA INTACTA R$ 837,00', COR.ciano, 0.02, M.pop(t, a + 0.2));
    }),
    cena('l21', (g, t) => {
      M.cenario(g, 'liso', { cor: COR.noite, raios: true, y: 1200 });
      M.pergunta(g, 540, 640, 'COMO FICA', 'NO DIA 5?', t, F.l21.t0 + 0.1);
    }),
    cena('l22', (g, t) => {
      const b = F.l23.t0 - 0.05, c = F.l24.t0;
      const foco = t < b ? 0 : t < c ? 1 : -1;
      M.telaDividida(g, {
        t,
        foco,
        focoAnterior: t < b ? -1 : t < c ? 0 : 1,
        tFoco: t < b ? F.l22.t0 : t < c ? b : c,
        a: {
          titulo: 'A · SR. ARNALDO', risco: 'EXCLUSIVO', cor: COR.azul,
          desenha: (g2, tt, ativo) => {
            M.cenario(g2, 'bar-arnaldo');
            M.personagem(g2, 'arnaldo', 270, 1540, 0.52, { boca: ativo ? 'fala' : 'o', expressao: 'confiante' });
            M.txt(g2, 'ALUGUEL PERDOADO', 270, 1360, M.F(700, 28), COR.verdeEscuro, 'center');
          },
        },
        b: {
          titulo: 'B · EVENTO', risco: 'PORTARIA', cor: COR.verde,
          desenha: (g2, tt, ativo) => {
            M.cenario(g2, 'bar-beto');
            M.personagem(g2, 'beto', 820, 1540, 0.52, { boca: ativo ? 'fala' : 'o', expressao: 'triste' });
            M.txt(g2, 'LEVANTAR DINHEIRO', 820, 1360, M.F(700, 28), COR.amarelo, 'center');
          },
        },
      });
    }),
    cena('l24', (g, t) => {
      const a = F.l24.t0;
      M.cenario(g, 'bar-beto');
      M.camera(g, 540, 1240, 1.2, () => {
        M.personagem(g, PROTA, 540, 1740, 1.05, { expressao: 'confiante', bracos: 0.35 });
      });
      M.selo(g, 540, 470, 'VOCÊ DECIDE', COR.amarelo, -0.03, M.pop(t, a + 0.3));
    }),
    cena('l25', (g, t) => {
      const a = F.l25.t0;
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
    cena('l26', (g, t) => {
      const a = F.l26.t0;
      M.cenario(g, 'liso', { cor: COR.azulEscuro });
      M.selo(g, 540, 900, 'DINHEIRO FICTÍCIO', '#fff', 0, M.pop(t, a + 0.2));
    }),
  ],
  depois: (g, t) => M.cta(g, 'COMENTA A OU B', t, F.l24.t0, 1760),
  capa: (g) => {
    M.cenario(g, 'bar-beto');
    M.escurece(g, 0.32);
    M.personagem(g, 'beto', 210, 1720, 0.78, { expressao: 'triste' });
    M.personagem(g, PROTA, 540, 1740, 1.02, { expressao: 'confiante', bracos: 0.3 });
    M.personagem(g, 'arnaldo', 870, 1720, 0.78, { expressao: 'confiante' });
    M.txt(g, 'DIA 4 DE 30', 540, 470, M.F(700, 60), COR.amarelo, 'center', 18);
    M.txt(g, 'A PORTARIA DO BETO', 540, 600, M.F(700, 82), '#fff', 'center', 20);
    M.txt(g, 'CAIXA R$ 837', 540, 760, M.F(700, 48), COR.ciano, 'center', 12);
  },
});
