// Perrengues do Cleitinho, Dia 5: A aposta do Arnaldo.
const { COR, rr, fs } = M;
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
  rr(g, 120, 300, 840, 110, 24); fs(g, '#2b3440', 6);
  M.textoAjustado(g, 'BAR DO BETO', 540, 374, 760, 54, COR.amarelo);
  M.sombreia(g, () => M.rr(g, 60, 1180, 960, 60, 14), 'rgba(31,42,58,0.22)', 28);
  rr(g, 60, 1180, 960, 60, 14); fs(g, '#b07d4f', 6);
  rr(g, 90, 1240, 900, 150, 18); fs(g, '#c98a52', 6);
  M.sombreia(g, () => M.rr(g, 300, 1360, 480, 80, 14), 'rgba(31,42,58,0.22)', 26);
  rr(g, 300, 1360, 480, 80, 14); fs(g, '#8a5a3c', 6);
  rr(g, 280, 1440, 520, 150, 18); fs(g, '#2b3440', 6);
  const piso = g.createLinearGradient(0, 1440, 0, 1920);
  piso.addColorStop(0, '#caa274'); piso.addColorStop(1, '#8a6440');
  g.fillStyle = piso; g.fillRect(0, 1590, 1080, 330);
  if (o.noite) M.escurece(g, 0.22);
});

const caixaNoTempo = (t) => (t < F.l07.t0 ? 921 : M.lerp(921, 1421, Math.min(1, (t - F.l07.t0) / 1.2)));

episodio({
  hud: (t) => ({ caixa: caixaNoTempo(t), progresso: 10 }),
  cenas: [
    cena('l01', (g, t) => {
      const a = F.l01.t0;
      M.cenario(g, 'bar-beto');
      M.cameraEm(g, 1 + 0.04 * M.ease((t - a) / 3), 540, 1220, () => {
        M.personagem(g, 'arnaldo', 780, 1700, 0.9, { expressao: 'confiante', olhar: -10 });
        M.personagem(g, PROTA, 320, 1740, 1, { expressao: 'preocupado', olhar: 10 });
      });
      M.selo(g, 540, 470, 'A APOSTA', COR.vermelho, -0.04, M.pop(t, a + 0.2));
    }),

    cena('l02', (g, t) => {
      const a = F.l02.t0;
      M.cenario(g, 'liso', { cor: COR.azulEscuro });
      M.chuvaMoedas(g, t, 10, 0.45, 0.25);
      M.extrato(g, 540, 900, 1, {
        titulo: 'CAIXA FICTICIA',
        t, t0: a + 0.1, anterior: 837,
        linhas: [
          ['11 CURTIDAS', 11],
          ['9 COMENTARIOS', 18],
          ['5 SALVOS', 25],
          ['3 COMPARTILHAMENTOS', 30],
          ['CACHE DO SHOW', 300],
          ['EXTRA DO BETO', 200],
        ],
        total: 1421,
      });
    }),

    cena('l03', (g, t) => {
      const a = F.l03.t0;
      M.cenario(g, 'liso', { cor: COR.noite, raios: true, y: 1200 });
      M.cartao(g, 140, 760, 800, 220, 34, COR.vermelho, 8, 8);
      M.txt(g, 'DIVIDA DO BETO', 540, 830, M.F(700, 42), '#fff', 'center');
      M.txt(g, 'R$ 1.000,00', 540, 920, M.F(700, 92), COR.amarelo, 'center');
      M.cartao(g, 180, 1040, 720, 170, 30, '#2b3440', 8, 8);
      M.txt(g, 'MESA: R$ 300,00', 540, 1145, M.F(700, 56), '#fff', 'center');
      M.selo(g, 540, 500, 'CONTAS NA MESA', COR.laranja, -0.03, M.pop(t, a + 0.2));
    }),

    cena('l04', (g, t) => {
      const a = F.l04.t0;
      M.cenario(g, 'bar-beto');
      M.camera(g, 760, 1180, 1.15, () => {
        M.personagem(g, PROTA, 320, 1740, 0.98, { expressao: 'preocupado', olhar: 10 });
        M.personagem(g, 'arnaldo', 780, 1700, 0.92, { expressao: 'bravo', olhar: -10 });
      });
      M.selo(g, 540, 470, 'ATE SABADO', COR.vermelho, -0.04, M.pop(t, a + 0.15));
    }),

    cena('l05', (g, t) => {
      const a = F.l05.t0;
      M.cenario(g, 'bar-beto');
      M.camera(g, 360, 1200, 1.18, () => {
        M.personagem(g, PROTA, 320, 1740, 1.02, { expressao: 'confiante', bracos: 0.25, olhar: 8 });
        M.personagem(g, 'arnaldo', 780, 1700, 0.9, { expressao: 'neutro', olhar: -10 });
      });
      M.selo(g, 540, 470, 'CONFIANCA', COR.verde, 0.03, M.pop(t, a + 0.15));
    }),

    cena('l06', (g, t) => {
      const a = F.l06.t0;
      M.cenario(g, 'bar-beto');
      M.cameraEm(g, 1.02 + 0.05 * M.ease((t - a) / 2), 540, 1200, () => {
        M.personagem(g, 'beto', 820, 1680, 0.88, { expressao: 'feliz', olhar: -8 });
        M.personagem(g, PROTA, 320, 1740, 0.98, { expressao: 'feliz', bracos: 0.2 });
      });
      M.selo(g, 540, 470, 'CASA LOTOU', COR.amarelo, -0.03, M.pop(t, a + 0.2));
      M.chuvaMoedas(g, t, 8, 0.3, 0.2);
    }),

    cena('l07', (g, t) => {
      const a = F.l07.t0;
      M.cenario(g, 'liso', { cor: COR.verdeEscuro });
      M.chuvaMoedas(g, t, 14, 0.7, 0.3);
      M.cartao(g, 120, 700, 840, 220, 36, '#f8fafc', 8, 8);
      M.txt(g, 'FATURAMENTO', 540, 780, M.F(700, 44), COR.tinta, 'center');
      M.txt(g, 'R$ 2.200,00', 540, 870, M.F(700, 96), COR.verdeEscuro, 'center');
      M.cartao(g, 140, 980, 800, 130, 28, COR.amarelo, 8, 8);
      M.txt(g, 'MESA + CACHE + R$ 200', 540, 1062, M.F(700, 44), COR.tinta, 'center');
      M.cartao(g, 160, 1160, 760, 150, 28, COR.verde, 8, 8);
      M.txt(g, 'CAIXA + R$ 500', 540, 1212, M.F(700, 44), '#fff', 'center');
      M.txt(g, 'R$ 1.421,00', 540, 1278, M.F(700, 62), COR.amarelo, 'center');
      M.selo(g, 540, 470, 'BETO PAGOU', COR.verde, -0.03, M.pop(t, a + 0.15));
    }),

    cena('l08', (g, t) => {
      const a = F.l08.t0;
      M.cenario(g, 'bar-beto');
      M.camera(g, 760, 1200, 1.12, () => {
        M.personagem(g, PROTA, 320, 1740, 0.96, { expressao: 'feliz', olhar: 10 });
        M.personagem(g, 'beto', 780, 1700, 0.92, { expressao: 'feliz', olhar: -10 });
      });
      M.selo(g, 540, 470, 'TUDO QUITADO', COR.verde, 0.03, M.pop(t, a + 0.2));
    }),

    cena('l09', (g, t) => {
      const a = F.l09.t0;
      M.cenario(g, 'bar-beto', { noite: true });
      M.camera(g, 760, 1180, 1.16, () => {
        M.personagem(g, PROTA, 320, 1740, 0.98, { expressao: 'surpreso', boca: 'o', olhar: 10 });
        M.personagem(g, 'arnaldo', 780, 1700, 0.94, { expressao: 'bravo', olhar: -10 });
      });
      M.selo(g, 540, 470, 'VOLTOU ATRAS', COR.vermelho, -0.05, M.pop(t, a + 0.2));
    }),

    cena('l10', (g, t) => {
      const a = F.l10.t0;
      M.cenario(g, 'bar-beto', { noite: true });
      M.escurece(g, 0.18);
      M.personagem(g, PROTA, 320, 1740, 0.96, { expressao: 'preocupado', olhar: 10 });
      M.personagem(g, 'beto', 540, 1740, 0.9, { expressao: 'preocupado', olhar: 10 });
      M.personagem(g, 'arnaldo', 810, 1700, 0.92, { expressao: 'bravo', olhar: -14 });
      M.selo(g, 540, 470, 'EXCLUSIVIDADE?', COR.laranja, -0.03, M.pop(t, a + 0.2));
    }),

    cena('l11', (g, t) => {
      const a = F.l11.t0;
      M.cenario(g, 'liso', { cor: COR.noite, raios: true, y: 1180 });
      M.pergunta(g, 540, 640, 'AGORA VOCE', 'ESCOLHE', t, a + 0.1);
      M.personagem(g, PROTA, 540, 1700, 1, { expressao: 'preocupado', boca: 'auto' });
    }),

    cena('l12', (g, t) => {
      const a = F.l12.t0, b = F.l13.t0, c = F.l14.t0;
      const foco = t < b ? 0 : t < c ? 1 : -1;
      M.telaDividida(g, {
        t, foco, focoAnterior: t < b ? -1 : t < c ? 0 : 1, tFoco: t < b ? a : t < c ? b : c,
        a: {
          titulo: 'ASSINAR', risco: 'SEM LIBERDADE', cor: COR.vermelho,
          desenha: (g2, tt, ativo) => {
            M.cenario(g2, 'bar-beto', { noite: true });
            M.personagem(g2, PROTA, 360, 1500, 0.62, { expressao: ativo ? 'preocupado' : 'neutro', olhar: 6 });
            M.personagem(g2, 'arnaldo', 760, 1480, 0.58, { expressao: ativo ? 'feliz' : 'neutro', olhar: -8 });
          },
        },
        b: {
          titulo: 'DENUNCIAR', risco: 'PODE DAR BRIGA', cor: COR.azul,
          desenha: (g2, tt, ativo) => {
            M.cenario(g2, 'bar-beto');
            M.personagem(g2, 'beto', 320, 1500, 0.58, { expressao: ativo ? 'confiante' : 'neutro', olhar: 6 });
            M.personagem(g2, PROTA, 760, 1500, 0.62, { expressao: ativo ? 'confiante' : 'neutro', olhar: -6 });
          },
        },
      });
    }),
  ],
  depois: (g, t) => M.cta(g, 'COMENTA A OU B', t, F.l14.t0, 1760),
});
