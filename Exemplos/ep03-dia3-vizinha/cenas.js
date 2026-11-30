// Fogão da Jé, Dia 3: Ideia roubada. As cenas do episódio, desenhadas com o motor.
// Cada cena começa numa fala (F.l03.t0 = segundo em que a fala l03 começa) e vai até a próxima cena.
// Os personagens vêm de serie/personagens/*.json. A boca de quem fala mexe sozinha (boca: 'auto').
const { COR } = M;

// o caixa e a barra do HUD mudam ao longo do episódio
const caixaNoTempo = (t) => (t < F.l03.t0 + 0.8 ? 14.70 : M.lerp(14.70, 19.25, (t - F.l03.t0 - 0.8) / 1.8));
const progressoNoTempo = (t) => {
  if (t < F.l03.t0) return 0;
  if (t < F.l03.t0 + 1.5) return M.lerp(0, 10, (t - F.l03.t0) / 1.5);
  if (t < F.l07.t0 + 0.5) return 10;
  return M.lerp(10, 3, (t - F.l07.t0 - 0.5) / 0.8);
};

episodio({
  hud: (t) => ({ caixa: caixaNoTempo(t), progresso: progressoNoTempo(t), alerta: t >= F.l07.t0 + 0.8 }),

  cenas: [
    // 1. Cozinha limpa, a Jé feliz, e a Dona Neide espiando pela janela
    cena('l01', (g, t) => {
      M.camera(g, 540, 1000, 1 + 0.06 * M.ease(t / 3), () => {
        M.cenario(g, 'cozinha');
        g.save(); M.rr(g, 694, 384, 292, 322, 8); g.clip();
        M.personagem(g, 'neide', 850, 940, 0.54, { pose: 'celular', expressao: 'feliz', olhar: -10 });
        g.restore();
        M.cartaz(g, 770, 1000, 0.68, { titulo: 'CARDÁPIO' });
        M.personagem(g, 'je', 330, 1730, 0.96, { expressao: 'feliz', bracos: 0.3 + 0.1 * Math.sin(t * 7), olhar: 8 });
        M.brilho(g, 180, 880, 34, t); M.brilho(g, 560, 760, 26, t + 0.8);
      });
      M.flash(g, t, 1.5, 0.3);
      M.selo(g, 540, 470, 'IDEIA ROUBADA', Math.sin(t * 14) > 0 ? COR.vermelho : '#a01822', -0.04, M.pop(t, 0.2));
    }),

    // 2. O voto de ontem: uma seguidora comentou COZINHA 7 vezes, carimbo 100% COZINHA
    cena('l02', (g, t) => {
      const a = F.l02.t0;
      M.cenario(g, 'liso', { cor: COR.azulEscuro });
      M.chuvaMoedas(g, t, 12, 0.4, 0.25);
      const vezes = Math.min(7, 1 + Math.floor(Math.max(0, t - a - 0.5) * 3.5));
      M.comentario(g, 540, 820, 1, { nome: '@primeira.seguidora', inicial: 'P', texto: 'COZINHA!', vezes, t, t0: a + 0.1 });
      const p = M.pop(t, a + 1.6, 0.25);
      if (p) {
        g.save(); g.translate(540, 1260); g.rotate(-0.07); g.scale(p, p);
        M.cartao(g, -360, -110, 720, 220, 32, '#fff', 10, 10);
        M.rr(g, -340, -90, 680, 180, 22); g.lineWidth = 10; g.strokeStyle = COR.verde; g.stroke();
        M.txt(g, '100% COZINHA', 0, 34, M.F(700, 82), COR.verde);
        g.restore();
      }
    }),

    // 3. Extrato no celular e o pote enchendo até R$ 19,25
    cena('l03', (g, t) => {
      const a = F.l03.t0;
      M.cenario(g, 'cozinha'); M.escurece(g, 0.28);
      for (let i = 0; i < 6; i++) M.brilho(g, 140 + i * 160, 440 + (i % 2) * 180, 38, t + i);
      M.celular(g, 320, 1080, 0.9, { inicial: 'J', nome: '@fogaodaje', t, linhas: [
        ['+2 SEGUIDORES', COR.azul, a + 0.4], ['+18 CURTIDAS', COR.vermelho, a + 0.7], ['+3 SALVOS', COR.amarelo, a + 1.0],
      ] });
      M.pote(g, 790, 1220, 1.1, { rotulo: 'MARGARINA' });
      for (let i = 0; i < 5; i++) { const ph = ((t - a) * 1.4 + i * 0.2) % 1; M.moeda(g, 720 + (i * 40) % 140, 760 + ph * 340, 26); }
      const p = M.pop(t, a + 0.3);
      if (p) {
        g.save(); g.translate(540, 470); g.scale(p, p); M.cartao(g, -290, -90, 580, 180, 34, COR.verde, 8, 8);
        M.txt(g, 'POTE SUBIU PRA', 0, -28, M.F(700, 30), '#e8ffe8'); M.txt(g, M.dinheiro(caixaNoTempo(t)), 0, 56, M.F(700, 88), '#fff');
        g.restore();
      }
    }),

    // 4. No atacado: 100 marmitex custam mais que o pote
    cena('l04', (g, t) => {
      const a = F.l04.t0;
      M.cenario(g, 'atacado');
      const p1 = M.pop(t, a + 0.1); if (p1) { g.save(); g.translate(300, 1040); g.scale(p1, p1); M.caixaPapelao(g, 0, 0, 1, '100 MARMITEX', 'R$ 42,75'); g.restore(); }
      M.txt(g, 'VS', 540, 1040, M.F(700, 72), COR.amarelo, 'center', 18);
      const p2 = M.pop(t, a + 0.5);
      if (p2) { g.save(); g.translate(800, 1080); g.scale(p2, p2); M.pote(g, 0, 0, 0.95, { rotulo: 'MARGARINA' }); M.rr(g, -160, -240, 320, 96, 20); M.fs(g, COR.noite, 6); M.txt(g, 'R$ 19,25', 0, -176, M.F(700, 52), COR.amarelo); g.restore(); }
      M.selo(g, 540, 560, 'NÃO DÁ PRA COMPRAR!', COR.vermelho, -0.04, M.pop(t, a + 1.2));
    }),

    // 5. No portão: ela só consegue deixar o cardápio pronto
    cena('l05', (g, t) => {
      M.cenario(g, 'rua');
      M.cartaz(g, 690, 970, 0.76, { titulo: 'CARDÁPIO' });
      M.personagem(g, 'je', 310, 1620, 0.9, { expressao: 'triste', olhar: 10 });
      M.selo(g, 540, 480, 'SÓ O CARDÁPIO PRONTO', COR.noite, -0.03, M.pop(t, F.l05.t0 + 0.2));
    }),

    // 6. A Dona Neide fotografa escondida e corre pra obra
    cena('l06', (g, t) => {
      const a = F.l06.t0, corre = Math.max(0, t - a - 1.5);
      M.cenario(g, 'rua');
      M.cartaz(g, 360, 970, 0.72, { titulo: 'CARDÁPIO' });
      M.personagem(g, 'neide', 790 - corre * 180, 1620, 0.92, { pose: 'celular', expressao: 'feliz', olhar: -12, andar: corre > 0 ? t * 3 : undefined });
      M.flash(g, t, a + 0.8, 0.35);
      M.selo(g, 540, 480, 'ROUBOU A IDEIA!', COR.vermelho, -0.05, M.pop(t, a + 1.1));
    }),

    // 7. Na obra, a Dona Neide fala (a boca mexe sozinha com a voz dela)
    cena('l07', (g, t) => {
      M.cenario(g, 'obra');
      M.personagem(g, 'neide', 540, 1640, 1.05, { pose: 'celular', expressao: 'bravo' });
      M.selo(g, 540, 480, 'A OBRA É MINHA!', COR.vermelho, 0.04, M.pop(t, F.l07.t0 + 0.2));
    }),

    // 8. Davi preocupado na cozinha
    cena('l08', (g, t) => {
      M.cenario(g, 'cozinha');
      M.camera(g, 640, 1300, 1.22, () => {
        M.personagem(g, 'je', 380, 1740, 1.0, { expressao: 'triste', boca: 'triste', olhar: 10 });
        M.personagem(g, 'davi', 760, 1740, 1.05, { expressao: 'preocupado', olhar: -10 });
      });
    }),

    // 9. Close na Jé, decidida, olhando pra quem assiste
    cena('l09', (g, t) => {
      M.cenario(g, 'cozinha');
      M.camera(g, 540, 1180, 1.25 + 0.12 * M.ease((t - F.l09.t0) / 1.5), () => {
        M.personagem(g, 'je', 540, 1760, 1.12, { expressao: 'confiante', bracos: 0.35 });
      });
      M.selo(g, 540, 480, 'VOCÊ PODE VIRAR ISSO!', COR.verde, -0.03, M.pop(t, F.l09.t0 + 0.15));
    }),

    // 10. Regra nova do pote + chuva de moedas
    cena('l10', (g, t) => {
      const a = F.l10.t0;
      M.cenario(g, 'liso', { cor: COR.roxo });
      M.chuvaMoedas(g, t, 16, 0.65);
      M.tabelaPlacar(g, 540, 900, 1, { titulo: 'REGRA NOVA DO POTE', t, t0: a + 0.1, itens: [
        ['SEGUIU', 1.0, COR.azul, a + 0.5], ['SALVOU', 2.5, COR.verde, a + 1.8], ['COMPARTILHOU', 3.0, COR.vermelho, a + 3.1],
      ] });
    }),

    // 11. A pergunta do voto
    cena('l11', (g, t) => {
      M.cenario(g, 'liso', { cor: COR.noite, raios: true, y: 1200 });
      M.personagem(g, 'je', 540, 1680, 1.0, { expressao: 'surpreso', boca: 'o', olhar: Math.sin(t * 6) * 10 });
      M.pergunta(g, 540, 600, 'COMO A JÉ VIRA', 'NO DIA 4?', t, F.l11.t0 + 0.1);
    }),

    // 12. Tela dividida: SINAL x FIADO (a câmera vai para o lado que o narrador explica)
    cena('l12', (g, t) => {
      const b = F.l13.t0 - 0.05, c = F.l14.t0;
      const foco = t < b ? 0 : t < c ? 1 : -1;
      const ladoA = (g2, tt, ativo) => {
        M.cenario(g2, 'obra');
        M.personagem(g2, 'mestre', 160, 1460, 0.56, { olhar: -8 });
        M.personagem(g2, 'je', 370, 1480, 0.56, { boca: ativo ? 'fala' : 'o', bracos: 0.25, t: tt });
      };
      const ladoB = (g2, tt, ativo) => {
        M.cenario(g2, 'loja', { letreiro: false });
        M.personagem(g2, 'je', 740, 1480, 0.56, { boca: ativo ? 'fala' : 'o', bracos: 0.2, t: tt });
        M.rr(g2, 870, 1060, 110, 130, 10); M.fs(g2, '#fff', 5); M.txt(g2, 'FIADO', 925, 1130, M.F(700, 24), COR.vermelho);
      };
      M.telaDividida(g, {
        t, foco, focoAnterior: t < b ? -1 : t < c ? 0 : 1, tFoco: t < b ? F.l12.t0 : t < c ? b : c,
        a: { titulo: 'SINAL', risco: 'PODE LEVAR NÃO', cor: COR.verde, desenha: ladoA },
        b: { titulo: 'FIADO', risco: 'DÍVIDA + LUZ', cor: COR.vermelho, desenha: ladoB },
      });
    }),
  ],

  // por cima de tudo: a chamada para comentar
  depois: (g, t) => M.cta(g, 'COMENTA SINAL OU FIADO', t, F.l14.t0, 1760),

  // capa do Reel (o miolo 4:5 fica entre y 285 e 1635)
  capa: (g) => {
    M.cenario(g, 'cozinha'); M.escurece(g, 0.34);
    M.personagem(g, 'neide', 780, 1550, 0.84, { pose: 'celular', expressao: 'feliz', olhar: -12, t: 0.5, piscar: false });
    M.personagem(g, 'je', 360, 1650, 0.96, { expressao: 'surpreso', boca: 'o', olhar: 10, bracos: 0.38, t: 0.5, piscar: false });
    M.cartao(g, 110, 310, 400, 84, 42, COR.amarelo, 8, 8); M.txt(g, 'DIA 3 DE 30', 310, 368, M.F(700, 46), COR.tinta);
    M.cartao(g, 530, 310, 440, 84, 42, COR.vermelho, 8, 8); M.textoAjustado(g, 'VIZINHA INVEJOSA', 750, 366, 400, 38, '#fff');
    M.txt(g, 'R$ 19,25', 540, 520, M.F(700, 120), '#fff', 'center', 26);
    M.txt(g, 'IDEIA ROUBADA!', 540, 640, M.F(700, 100), COR.amarelo, 'center', 24);
  },
});
