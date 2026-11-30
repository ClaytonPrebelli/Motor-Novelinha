// Perrengues do Cleitinho, Dia 1: O primeiro convite. Cenas desenhadas com o motor 2D.
// Cada cena começa numa fala (F.l03.t0 = segundo em que a fala l03 começa) e vai até a próxima.
const { COR } = M;
const PROTA = 'cleitinho';
const BETO = 'dono-do-bar';

episodio({
  hud: () => ({ caixa: 0, progresso: 0 }),

  cenas: [
    // 1. Gancho: dois shows por mês, meta de dez bares
    cena('l01', (g, t) => {
      M.camera(g, 540, 1000, 1 + 0.05 * M.ease(t / 3), () => {
        M.cenario(g, 'sala');
        M.personagem(g, BETO, 810, 1720, 0.86, { expressao: 'neutro', olhar: -8 });
        M.personagem(g, PROTA, 300, 1740, 1.0, { expressao: 'confiante', bracos: 0.24, olhar: 8 });
        M.brilho(g, 200, 780, 32, t);
      });
      M.selo(g, 540, 470, '2 SHOWS POR MÊS', COR.vermelho, -0.04, M.pop(t, 0.2));
    }),

    // 2. Começa o desafio, caixa em zero
    cena('l02', (g, t) => {
      const a = F.l02.t0;
      M.cenario(g, 'quarto');
      M.escurece(g, 0.22);
      M.personagem(g, PROTA, 360, 1700, 0.95, { expressao: 'pensando' });
      M.cartao(g, 620, 760, 360, 190, 30, COR.verde, 8, 8);
      M.txt(g, 'DIA 1 DE 30', 800, 830, M.F(700, 44), '#fff', 'center');
      M.txt(g, 'CAIXA R$ 0,00', 800, 900, M.F(700, 40), COR.amarelo, 'center');
      M.selo(g, 540, 480, 'O DESAFIO COMEÇA', COR.amarelo, -0.03, M.pop(t, a + 0.2));
    }),

    // 3. O convite do Seu Beto
    cena('l03', (g, t) => {
      const a = F.l03.t0;
      M.cenario(g, 'sala');
      M.personagem(g, BETO, 780, 1690, 0.95, { expressao: 'feliz', bracos: 0.2, olhar: -10 });
      M.personagem(g, PROTA, 320, 1740, 0.9, { expressao: 'surpreso', boca: 'o', olhar: 10 });
      M.flash(g, t, a + 0.4, 0.25);
      M.selo(g, 540, 470, 'CONVITE PRA SEXTA', COR.verde, -0.04, M.pop(t, a + 0.6));
    }),

    // 4. O cachê de trezentos
    cena('l04', (g, t) => {
      const a = F.l04.t0;
      M.cenario(g, 'sala');
      M.camera(g, 700, 1120, 1.28 + 0.06 * M.ease((t - a) / 1.2), () => {
        M.personagem(g, BETO, 700, 1660, 1.02, { expressao: 'confiante', bracos: 0.28 });
      });
      const p = M.pop(t, a + 0.3);
      if (p) {
        g.save(); g.translate(270, 860); g.rotate(-0.05); g.scale(p, p);
        M.cartao(g, -220, -90, 440, 180, 30, COR.amarelo, 8, 8);
        M.txt(g, 'CACHÊ', 0, -28, M.F(700, 34), COR.tinta, 'center');
        M.txt(g, 'R$ 300,00', 0, 52, M.F(700, 72), COR.tinta, 'center');
        g.restore();
      }
    }),

    // 5. O perrengue: sexta cheia e cabo chiando
    cena('l05', (g, t) => {
      const a = F.l05.t0;
      M.cenario(g, 'loja');
      M.escurece(g, 0.25);
      M.personagem(g, PROTA, 540, 1720, 1.0, { expressao: 'preocupado', olhar: Math.sin(t * 6) * 8 });
      for (let i = 0; i < 4; i++) M.brilho(g, 180 + i * 120, 560 + (i % 2) * 120, 28, t + i);
      M.selo(g, 540, 470, 'CABO CHIANDO', COR.vermelho, 0.05, M.pop(t, a + 1.2));
    }),

    // 6. Regra das caixinhas fictícias
    cena('l06', (g, t) => {
      const a = F.l06.t0;
      M.cenario(g, 'liso', { cor: COR.roxo });
      M.chuvaMoedas(g, t, 14, 0.6);
      M.tabelaPlacar(g, 540, 900, 1, { titulo: 'CAIXINHAS DE MENTIRA', t, t0: a + 0.1, itens: [
        ['CURTIU', 1.0, COR.vermelho, a + 0.5],
        ['COMENTOU', 2.0, COR.amarelo, a + 1.6],
        ['COMPARTILHOU', 10.0, COR.verde, a + 2.7],
      ] });
    }),

    // 7. Cleitinho com medo do playback
    cena('l07', (g, t) => {
      M.cenario(g, 'sala');
      M.camera(g, 540, 1160, 1.24 + 0.08 * M.ease((t - F.l07.t0) / 1.5), () => {
        M.personagem(g, PROTA, 540, 1720, 1.12, { expressao: 'preocupado', olhar: -6 });
      });
      M.selo(g, 540, 470, 'E SE O PLAYBACK FALHAR?', COR.noite, -0.03, M.pop(t, F.l07.t0 + 0.2));
    }),

    // 8. Ele pode garantir o show
    cena('l08', (g, t) => {
      const a = F.l08.t0;
      M.cenario(g, 'sala');
      M.personagem(g, BETO, 790, 1700, 0.9, { expressao: 'feliz', bracos: 0.18 });
      M.camera(g, 400, 1180, 1.2, () => {
        M.personagem(g, PROTA, 400, 1740, 1.08, { expressao: 'confiante', bracos: 0.3 });
      });
      M.selo(g, 540, 470, 'SHOW GARANTIDO', COR.verde, -0.03, M.pop(t, a + 0.3));
    }),

    // 9. Tela dividida: ACEITA x NEGOCIA
    cena('l09', (g, t) => {
      const b = F.l10.t0 - 0.05, c = F.l11.t0;
      const foco = t < b ? 0 : t < c ? 1 : -1;
      M.telaDividida(g, {
        t, foco, focoAnterior: t < b ? -1 : t < c ? 0 : 1, tFoco: t < b ? F.l09.t0 : t < c ? b : c,
        a: { titulo: 'ACEITA', risco: 'CHEGAR TARDE', cor: COR.verde, desenha: (g2, tt, ativo) => {
          M.cenario(g2, 'sala');
          M.personagem(g2, PROTA, 300, 1500, 0.6, { expressao: ativo ? 'feliz' : 'neutro', bracos: ativo ? 0.24 : 0 });
          M.personagem(g2, BETO, 760, 1500, 0.52, { expressao: 'feliz' });
        } },
        b: { titulo: 'NEGOCIA', risco: 'PODE PERDER O BAR', cor: COR.vermelho, desenha: (g2, tt, ativo) => {
          M.cenario(g2, 'sala', { letreiro: false });
          M.personagem(g2, PROTA, 760, 1500, 0.6, { expressao: ativo ? 'confiante' : 'neutro', bracos: ativo ? 0.3 : 0 });
          M.personagem(g2, BETO, 300, 1500, 0.52, { expressao: 'bravo' });
        } },
      });
    }),

    // 10. A pergunta do voto
    cena('l11', (g, t) => {
      M.cenario(g, 'liso', { cor: COR.noite, raios: true, y: 1200 });
      M.personagem(g, PROTA, 540, 1680, 1.0, { expressao: 'surpreso', boca: 'o', olhar: Math.sin(t * 6) * 8 });
      M.pergunta(g, 540, 600, 'COMO FICA', 'NO DIA 2?', t, F.l11.t0 + 0.1);
    }),

    // 11. Aviso final: dinheiro fictício
    cena('l13', (g, t) => {
      M.cenario(g, 'liso', { cor: COR.azulEscuro });
      M.chuvaMoedas(g, t, 10, 0.4, 0.2);
      M.personagem(g, PROTA, 540, 1700, 0.92, { expressao: 'feliz', pose: 'acenando', piscar: false });
      M.cartao(g, 120, 620, 840, 220, 36, COR.amarelo, 10, 10);
      M.txt(g, 'O DINHEIRO É DE MENTIRA', 540, 700, M.F(700, 58), COR.tinta, 'center');
      M.txt(g, 'Só placar de apoio pra série.', 540, 780, M.F(700, 36), COR.tinta, 'center');
    }),
  ],

  depois: (g, t) => M.cta(g, 'COMENTA ACEITA OU NEGOCIA', t, F.l12.t0, 1760),

  capa: (g) => {
    M.cenario(g, 'sala');
    M.escurece(g, 0.34);
    M.personagem(g, BETO, 790, 1540, 0.82, { pose: 'celular', expressao: 'feliz', olhar: -10, t: 0.5, piscar: false });
    M.personagem(g, PROTA, 350, 1650, 0.98, { expressao: 'surpreso', boca: 'o', olhar: 10, bracos: 0.34, t: 0.5, piscar: false });
    M.cartao(g, 110, 300, 300, 76, 42, COR.amarelo, 8, 8);
    M.textoAjustado(g, 'EPISÓDIO 1', 260, 348, 260, 34, COR.tinta);
    M.cartao(g, 430, 300, 540, 76, 42, COR.vermelho, 8, 8);
    M.textoAjustado(g, 'PERRENGUES DO CLEITINHO', 700, 348, 500, 32, '#fff');
    M.txt(g, 'O PRIMEIRO CONVITE · DIA 1 DE 30', 540, 460, M.F(700, 34), '#fff', 'center');
    M.txt(g, 'R$ 300 POR SHOW', 540, 570, M.F(700, 88), COR.amarelo, 'center', 22);
    M.txt(g, 'ACEITA OU NEGOCIA?', 540, 690, M.F(700, 78), '#fff', 'center', 20);
  },
});
