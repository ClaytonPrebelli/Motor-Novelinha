// Motor da Série: os estilos visuais. A série escolhe um no SERIE.md (campo "estilo").
//
//   "chapado"   cartoon chapado (o do Fogão da Jé): contorno fino, sombra dura nos cartões, fonte
//               arredondada (Fredoka), HUD de pílulas no alto, legenda em y 1590.
//   "contorno"  contorno grosso expressivo (o do Imagenópolis): contorno grosso e escuro, rosto com
//               sobrancelha forte, olheira, suor e lágrima, cartões sem sombra, legenda grande
//               condensada (Anton) com destaque amarelo (narrador) e azul (personagens), HUD de
//               painéis (DIAS RESTANTES · barra VIRADA % · CONTA R$), tela final em duas metades.
//
// Estilos NOVOS (do aluno) ficam em "Minha Serie/estilos/<id>.json". Cada um parte de uma "base"
// (chapado ou contorno: diz como selos, CTA e tela dividida se desenham) e de um "preset" opcional
// (papel, massinha, anime, marca), e muda o que quiser. Ver Sistema/motor-2d/MOTOR.md, "Estilos novos".
// As mesmas funções (M.personagem, M.selo, M.hud, M.legenda, M.telaDividida...) servem a todos:
// elas leem M.ESTILO. M.familia() diz a base do estilo que está valendo.
(function () {
  const M = window.M;

  M.ESTILOS = {
    chapado: {
      nome: 'chapado', base: 'chapado', titulo: 'cartoon chapado',
      traco: 1,               // multiplica a grossura de todo contorno
      sombra: 1,              // sombra dura embaixo dos cartões (0 tira)
      fontes: { titulo: '"Fredoka"', texto: '"Nunito"', legenda: '"Fredoka"' },
      cores: {},              // troca cores da paleta M.COR
      centro: 540,            // x do centro dos textos (legenda, CTA)
      hud: 'pilulas',
      legenda: { y: 1590, tam: 92, largura: 940, peso: 700, fam: 'titulo' },
      cta: { y: 1760 },
      tela: 'camera',         // tela dividida: a câmera vai para o lado em foco
      // personagem
      rosto: [124, 134], cabeca: 1, sobrancelha: 9, bochecha: true, polegar: false, suorPreocupado: false,
      fundoLook: ['azulejo', {}],
    },
    contorno: {
      nome: 'contorno', base: 'contorno', titulo: 'contorno grosso expressivo',
      traco: 1.15,
      sombra: 0,
      fontes: { titulo: '"Archivo Black"', texto: '"Archivo Black"', legenda: '"Anton"' },
      cores: {
        tinta: '#181726', creme: '#f8fafc', cremeSuave: '#e2e8f0', amarelo: '#ffd23a', verde: '#22c55e',
        verdeEscuro: '#15803d', vermelho: '#ef4444', laranja: '#f59e0b', azul: '#0284c7', azulEscuro: '#1e3a8a',
        ciano: '#38bdf8', roxo: '#5b21b6', rosa: '#ec4899', noite: '#0f172a', painel: '#181726',
      },
      centro: 500,            // o Instagram cobre a direita (botões): tudo fica em x 60 a 940
      hud: 'paineis',
      legenda: { y: 1456, tam: 82, largura: 840, peso: 400, fam: 'legenda', destaqueFala: '#38bdf8' },
      cta: { y: 1300 },
      tela: 'metades',        // tela dividida: duas metades coloridas, brilho atrás do lado em foco
      rosto: [126, 138], cabeca: 1, sobrancelha: 10.5, bochecha: false, polegar: true, suorPreocupado: true,
      fundoLook: ['liso', { cor: '#1e293b' }],
    },
  };
  M.ESTILOS['cartoon-chapado'] = M.ESTILOS.chapado;
  M.ESTILOS['contorno-grosso'] = M.ESTILOS.contorno;

  // ---------- presets: pontos de partida para estilos novos ----------
  // Campos que só os estilos novos usam (todos opcionais):
  //   recorte: { x, y, blur, cor }   sombra macia embaixo de cada peça (papel recortado, massinha)
  //   textura: 'papel' | 'massinha' | 'granulado' (+ texturaForca 0 a 1)   grão por cima da cena
  //   quadrosPorSegundo: 12          a cena anda "em dois", como stop motion ou desenho à mão
  //   tremor: 2                      a cena treme uns pixels a cada quadro (traço vivo)
  //   legenda.fundo: '#fff'          faixa atrás da legenda (etiqueta de papel); legenda.cor, legenda.contorno
  //   hud: 'nenhum'                  sem placar no alto (vídeo avulso)
  //   fontesArquivos: [{ familia, arquivo }]   fonte própria (TTF com licença livre) na pasta do estilo
  M.PRESETS = {
    papel: {
      titulo: 'papel recortado colorido', base: 'chapado',
      traco: 0.35, sombra: 0, recorte: { x: 5, y: 9, blur: 9, cor: 'rgba(40,25,10,0.32)' },
      textura: 'papel', texturaForca: 0.55, quadrosPorSegundo: 12, tremor: 1.5,
      fontes: { titulo: '"Fredoka"', texto: '"Nunito"', legenda: '"Fredoka"' },
      cores: { tinta: '#3d2f2a', creme: '#f6ecd6', cremeSuave: '#efe0c2', amarelo: '#f7c548', verde: '#5aa469', verdeEscuro: '#3f7d4e',
        vermelho: '#e2553b', laranja: '#f08a3c', azul: '#4c8fd1', azulEscuro: '#2f5f9e', roxo: '#8a63b8', rosa: '#ef8fb0', noite: '#26324d', painel: '#3d2f2a' },
      hud: 'nenhum', legenda: { y: 1560, tam: 84, largura: 900, peso: 700, fam: 'titulo', fundo: '#fffaf0', cor: '#3d2f2a', contorno: null, destaque: '#e2553b' },
      rosto: [124, 134], cabeca: 1.05, sobrancelha: 8, bochecha: true, fundoLook: ['liso', { cor: '#f0dcb4' }],
    },
    massinha: {
      titulo: 'massinha (stop motion)', base: 'chapado',
      traco: 0.25, sombra: 0, recorte: { x: 4, y: 12, blur: 16, cor: 'rgba(30,20,10,0.38)' },
      textura: 'massinha', texturaForca: 0.6, quadrosPorSegundo: 12, tremor: 2.2,
      cores: { tinta: '#3a2e2a', amarelo: '#ffcf4a', verde: '#6cc070', vermelho: '#e8574a', azul: '#5fa8e8', rosa: '#f59ab5', laranja: '#f49b45', roxo: '#9a73d1', creme: '#fbeee0', noite: '#2b2f45' },
      hud: 'nenhum', legenda: { y: 1580, tam: 88, largura: 920, peso: 700, fam: 'titulo' },
      rosto: [130, 136], cabeca: 1.12, sobrancelha: 10, bochecha: true, fundoLook: ['liso', { cor: '#cfe3f0' }],
    },
    anime: {
      titulo: 'anime (traço fino, cabeça grande)', base: 'contorno',
      traco: 0.55, sombra: 0, quadrosPorSegundo: 12,
      cores: { tinta: '#1b1b2f', amarelo: '#ffe066', vermelho: '#ff4d6d', azul: '#4dabf7', ciano: '#66d9e8', rosa: '#f783ac', roxo: '#845ef7', verde: '#51cf66', noite: '#141428', painel: '#1b1b2f' },
      hud: 'nenhum', legenda: { y: 1456, tam: 80, largura: 840, peso: 400, fam: 'legenda', destaque: '#ffe066', destaqueFala: '#66d9e8' },
      rosto: [128, 146], cabeca: 1.18, sobrancelha: 6, bochecha: true, polegar: true, fundoLook: ['liso', { cor: '#2b2d5c' }],
    },
    marca: { titulo: 'cores da marca', base: 'chapado', hud: 'nenhum' },
  };

  // junta um estilo novo em cima da base e do preset (objetos de 1 nível são misturados)
  const junta = (a, b) => {
    const o = { ...a };
    for (const k of Object.keys(b || {})) {
      const v = b[k];
      o[k] = v && typeof v === 'object' && !Array.isArray(v) && a[k] && typeof a[k] === 'object' && !Array.isArray(a[k]) ? { ...a[k], ...v } : v;
    }
    return o;
  };
  M.registrarEstilo = (id, def = {}) => {
    const preset = def.preset ? M.PRESETS[def.preset] : null;
    if (def.preset && !preset) throw new Error(`Preset "${def.preset}" não existe. Use: ${Object.keys(M.PRESETS).join(', ')}`);
    const base = def.base || (preset && preset.base) || 'chapado';
    if (!M.ESTILOS[base] || M.ESTILOS[base].base !== base) throw new Error(`O estilo "${id}" tem base "${base}". Use chapado ou contorno.`);
    let e = junta(M.ESTILOS[base], preset || {});
    e = junta(e, def);
    e.nome = id; e.base = base;
    M.ESTILOS[id] = e;
    return e;
  };
  M.familia = () => M.ESTILO.base || M.ESTILO.nome;

  const PALETA_BASE = { ...M.COR };
  M.usarEstilo = (nome) => {
    const e = M.ESTILOS[String(nome || 'chapado').toLowerCase()];
    if (!e) throw new Error(`Estilo "${nome}" não existe. Use: ${Object.keys(M.ESTILOS).join(', ')} (estilo novo: Minha Serie/estilos/${nome}.json)`);
    M.ESTILO = e;
    Object.assign(M.COR, PALETA_BASE, e.cores || {});
    return e;
  };
  M.usarEstilo('chapado');
})();
