// Imagenópolis, Dia 1: Trocado por um rico. Estilo "contorno grosso expressivo" (serie/SERIE.md).
// Cada cena começa numa fala (F.l03.t0 = segundo em que a fala l03 começa) e vai até a próxima cena.
// O que faz a cara deste estilo, cena a cena: câmera que anda (M.cameraEm), whip pan nas trocas
// (M.whipPan), lupa e ponto de foco (M.lupa), cartões de celular (M.notificacao, M.conversa),
// retrato redondo (M.retrato) e a tela final em duas metades (M.telaDividida).
// Tudo fica entre x 60 e 940 (o Instagram cobre a direita): o centro dos textos é x 500.
const { COR } = M;

episodio({
  // HUD fixo do Dia 1: DIAS RESTANTES 30 · VIRADA 0% · CONTA R$ 4,50 (vem do episodio.json)

  cenas: [
    // 1. Lembrança: a Patrícia de mãos dadas com o Henrique, a Sofia olhando para trás, triste
    cena('l01', (g, t) => {
      const k = M.ease(t / (F.l02.t0 - 0.1)), anda = k * 90 * 0.45;
      M.cameraEm(g, 1 + 0.1 * k, M.lerp(520, 480, k), M.lerp(920, 960, k), () => {
        M.cenario(g, 'mansao');
        M.personagem(g, 'henrique', 710 + anda, 1375, 0.86, { expressao: 'esnobe', boca: 'sorriso', olhar: 10, bracos: -0.18 });
        M.personagem(g, 'patricia', 560 + anda, 1375, 0.84, { expressao: 'esnobe', boca: 'sorriso', olhar: 10, bracos: 0.2 });
        M.ell(g, 636 + anda, 1085, 22, 18); M.fs(g, '#e7b59a', 6);   // mãos dadas
        M.ell(g, 636 + anda, 1077, 8, 8); M.fs(g, COR.amarelo, 3);   // anel
        M.personagem(g, 'sofia', 315 + k * 22, 1380, 0.88, { expressao: 'triste', lagrima: true, olhar: -14 });
      });
      M.lembranca(g, 'LEMBRANÇA');
    }),

    // 2. Corte seco para o presente: "Olha pro Renato."
    cena('l02', (g, t) => {
      const k = M.ease((t - F.l02.t0) / 0.7);
      M.cameraEm(g, M.lerp(1.32, 1.04, k), M.lerp(390, 480, k), M.lerp(900, 940, k), () => {
        M.cenario(g, 'kitnet');
        M.personagem(g, 'renato', 330, 1365, 0.88, { expressao: 'triste' });
      });
      M.whipPan(g, t, F.l02.t0 - 0.05, 1);
    }),

    // 3. Ele largado na kitnet e, no quadro, o casal na mansão do Henrique
    cena('l03', (g, t) => {
      const a = F.l03.t0, k = M.ease((t - a) / 1.5);
      M.cameraEm(g, 1.02 + 0.04 * k, 500, 940, () => {
        M.cenario(g, 'kitnet');
        M.personagem(g, 'renato', 290, 1365, 0.88, { expressao: 'triste', olhar: 8 });
      });
      M.quadro(g, 690, 625, 440, 370, { legenda: 'MANSÃO DO HENRIQUE', t, t0: a + 0.35, desenha: (g2) => {
        M.personagem(g2, 'henrique', 74, 224, 0.44, { expressao: 'esnobe', boca: 'sorriso' });
        M.personagem(g2, 'patricia', -70, 224, 0.44, { expressao: 'esnobe', boca: 'sorriso' });
      } });
      M.whipPan(g, t, a - 0.05, -1);
    }),

    // 4. Pan com lupa: primeiro o colchão no chão, depois a louça de terça
    cena('l04', (g, t) => {
      const a = F.l04.t0, meio = a + 1.3, pia = t >= meio;
      const k = M.ease((t - (pia ? meio : a)) / 0.55);
      const px = pia ? M.lerp(460, 560, k) : M.lerp(520, 460, k), py = pia ? M.lerp(1000, 860, k) : M.lerp(940, 1000, k);
      M.cameraEm(g, 1.14, px, py, () => {
        M.cenario(g, 'kitnet');
        M.personagem(g, 'renato', 295, 1345, 0.85, { expressao: 'triste', olhar: 10 });
      });
      if (!pia) M.lupa(g, 275, 1235, 98, 'COLCHÃO NO CHÃO', t, COR.vermelho, 'cima');
      else M.lupa(g, 725, 795, 112, 'LOUÇA DE TERÇA', t, COR.amarelo, 'cima');
      M.whipPan(g, t, a - 0.05, 1);
    }),

    // 5. Lupa na barba e o saldo do banco: R$ 4,50
    cena('l05', (g, t) => {
      const a = F.l05.t0;
      M.cameraEm(g, 1.14, 495, 890, () => {
        M.cenario(g, 'kitnet');
        M.personagem(g, 'renato', 315, 1370, 0.9, { expressao: 'preocupado', boca: 'triste' });
      });
      M.lupa(g, 340, 835, 82, 'BARBA LARGA', t, COR.vermelho, 'baixo');
      M.saldo(g, 705, 920, 1, { titulo: 'SALDO NO APP DO BANCO', valor: 4.5, t, t0: a + 1.2 });
      M.whipPan(g, t, a - 0.05, -1);
    }),

    // 6. O celular vibra: mensagem da Patrícia
    cena('l06', (g, t) => {
      M.cenario(g, 'kitnet');
      M.personagem(g, 'renato', 290, 1365, 0.86, { expressao: 'surpreso', boca: 'seria' });
      M.escurece(g, 0.45);
      M.notificacao(g, 500, 855, { nome: 'PATRÍCIA', texto: 'Nova mensagem...', cor: '#be123c', t, t0: F.l06.t0 });
    }),

    // 7. A mensagem de áudio da Patrícia (a boca dela, no retrato, mexe com a voz dela)
    cena('l07', (g, t) => {
      const a = F.l07.t0;
      M.cenario(g, 'liso', { cor: COR.noite });
      M.conversa(g, { nome: 'Patrícia (Ex)', status: 'online agora', cor: '#be123c', t, t0: a + 0.1, tam: 31, audio: COR.vermelho,
        linhas: ['"Em 30 dias é o aniversário da', 'Sofia no clube do Henrique.', 'Se vier, vem apresentável."'] });
      M.cartaoInfo(g, 118, 1030, 440, 175, { linha1: 'CONVITE VIP DO CLUBE', linha2: 'ANIVERSÁRIO DE 12 ANOS', borda: '#be123c' });
      M.retrato(g, 'patricia', 745, 1120, 116, { borda: '#be123c', expressao: 'esnobe' });
      M.whipPan(g, t, a - 0.05, 1);
    }),

    // 8. O áudio carinhoso da Sofia
    cena('l08', (g, t) => {
      const a = F.l08.t0;
      M.cenario(g, 'liso', { cor: COR.noite });
      M.conversa(g, { nome: 'Sofia (Filha)', status: 'gravando áudio...', corStatus: '#c084fc', cor: '#a855f7', t, t0: a + 0.1, tam: 36, audio: '#34d399',
        corBalao: '#065f46', bordaBalao: '#10b981', linhas: ['"Pai, não liga pra ela,', 'vem! Eu tô com saudade."'] });
      M.retrato(g, 'sofia', 235, 1120, 116, { borda: '#a855f7', fundo: '#fae8ff', expressao: 'feliz' });
      M.cartaoInfo(g, 405, 1030, 470, 175, { linha1: 'SOFIA QUER O PAI PRESENTE', linha2: '30 DIAS PARA A VIRADA', fundo: '#064e3b', borda: '#10b981', cor1: '#6ee7b7', cor2: COR.amarelo, tam1: 25, tam2: 29 });
    }),

    // 9. No espelho rachado: zoom dramático nos olhos do Renato
    cena('l09', (g, t) => {
      const a = F.l09.t0, k = M.ease((t - a) / (F.l10.t0 - a));
      M.cameraEm(g, 1.04 + 0.18 * k, 520, 840, () => {
        M.cenario(g, 'banheiro');
        M.espelhoBanheiro(g, () => M.personagem(g, 'renato', 520, 1445, 0.96, { expressao: 'bravo' }));
        g.fillStyle = `rgba(251, 191, 36, ${0.14 * k})`; g.fillRect(-500, -500, M.W + 1000, M.H + 1000);
      });
      M.selo(g, 500, 412, 'DIA DE VIRAR O JOGO', COR.amarelo, -0.02, M.pop(t, a + 0.15), COR.tinta);
      M.whipPan(g, t, a - 0.05, -1);
    }),

    // 10. A tabela: salvar e compartilhar valem mais (falas l10 e l11)
    cena('l10', (g, t) => {
      const a = F.l10.t0;
      M.cenario(g, 'liso', { cor: '#1e1b4b', raios: true, y: 845, t: 0 });
      M.tabelaPlacar(g, 500, 845, 1, { titulo: 'AGORA VOCÊ MANDA NA CONTA', t, t0: a + 0.08, itens: [
        ['SALVAR', 4.0, '#f59e0b', a + 0.4, 'VALE MAIS!'],
        ['COMPARTILHAR', 3.0, '#10b981', a + 0.8, 'DESTAQUE!'],
        ['SEGUIDOR', 2.0, '#3b82f6', a + 1.2],
        ['CURTIDA', 1.5, '#ec4899', a + 1.5],
        ['COMENTÁRIO', 1.0, '#64748b', a + 1.8],
      ] });
      M.whipPan(g, t, a - 0.05, 1);
    }),

    // 11. A pergunta do voto
    cena('l12', (g, t) => {
      M.cenario(g, 'liso', { cor: COR.noite, raios: true, y: 920 });
      M.personagem(g, 'renato', 500, 1380, 0.84, { expressao: 'surpreso', boca: 'o', olhar: Math.sin(t * 7) * 10 });
      M.pergunta(g, 500, 500, 'POR ONDE ELE COMEÇA', 'NO DIA 2?', t, F.l12.t0 + 0.08);
    }),

    // 12. Tela dividida: BARBA (Renato arrumado) x TRAMPO (Renato de entregador)
    cena('l13', (g, t) => {
      const b = F.l14.t0 - 0.05, c = F.l15.t0;
      const foco = t < b ? 0 : t < c ? 1 : -1;
      M.telaDividida(g, { t, foco,
        a: { titulo: 'BARBA', risco: 'TIRAR A DERROTA', cor: '#0284c7', cenario: 'barbearia',
          desenha: (g2, tt, ativo) => M.personagem(g2, 'renato', 285, 1235, ativo ? 0.67 : 0.62, { variante: 'arrumado', expressao: ativo ? 'feliz' : 'neutro', boca: ativo ? 'sorriso' : 'seria' }) },
        b: { titulo: 'TRAMPO', risco: 'SAIR DO ZERO', cor: '#15803d', cenario: 'cidade', opcoes: { notas: true },
          desenha: (g2, tt, ativo) => M.personagem(g2, 'renato', 760, 1235, ativo ? 0.67 : 0.62, { variante: 'trampo', expressao: ativo ? 'confiante' : 'neutro', boca: ativo ? 'fala' : 'seria' }) },
      });
      M.whipPan(g, t, F.l13.t0 - 0.05, 1);
    }),
  ],

  // por cima de tudo: a chamada para comentar (o estilo põe em y 1300, acima da legenda)
  depois: (g, t) => M.cta(g, 'COMENTA: BARBA OU TRAMPO', t, F.l15.t0),

  // capa do Reel (o miolo 4:5 fica entre y 285 e 1635)
  capa: (g) => {
    M.cenario(g, 'mansao', {}, 0); M.escurece(g, 0.38);
    M.personagem(g, 'henrique', 790, 1440, 0.76, { expressao: 'esnobe', boca: 'sorriso', t: 0.5, piscar: false });
    M.personagem(g, 'patricia', 645, 1440, 0.74, { expressao: 'esnobe', boca: 'sorriso', t: 0.5, piscar: false });
    M.personagem(g, 'renato', 285, 1520, 0.92, { expressao: 'triste', t: 0.5, piscar: false });
    M.rr(g, 90, 290, 390, 82, 41); M.fs(g, COR.amarelo, 8); M.textoAjustado(g, 'DIA 1 DE 30', 285, 345, 350, 42, COR.tinta, { peso: 900 });
    M.rr(g, 505, 290, 405, 82, 41); M.fs(g, COR.vermelho, 8); M.textoAjustado(g, 'TROCADO POR RICO', 708, 344, 370, 32, '#fff', { peso: 900 });
    M.txt(g, '30 DIAS ATÉ O', 500, 475, M.F(400, 100, 'legenda'), '#fff', 'center', 22, '#000');
    M.txt(g, 'REENCONTRO!', 500, 590, M.F(400, 108, 'legenda'), COR.amarelo, 'center', 22, '#000');
  },
});
