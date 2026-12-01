// Cria a pasta de um episódio novo em Meus Videos/<nome>/ com roteiro, episodio.json, cenas.js e EPISODIO.md.
// Uso: node Sistema/motor-2d/scripts/novo-episodio.mjs <nome> --dia 1 [--caixa 0] [--a OPCAO --b OPCAO]
// Vídeo avulso (sem HUD, sem placar, sem voto): use novo-video.mjs (ou --formato curiosidade aqui).
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { EPISODIOS, MINHA_SERIE, args, baseDoEstilo, erro, lerSerie, relKit } from './comum.mjs';

const a = args();
if (a.formato && String(a.formato).toLowerCase() !== 'serie') {
  const r = spawnSync(process.execPath, [path.join(path.dirname(fileURLToPath(import.meta.url)), 'novo-video.mjs'), ...process.argv.slice(2)], { stdio: 'inherit' });
  process.exit(r.status ?? 1);
}
const nome = a._[0];
if (!nome || !/^[a-z0-9-]+$/.test(nome)) erro('Dê um nome só com letras minúsculas, números e hífen. Exemplo: ep01-dia1');
const pasta = path.join(EPISODIOS, nome);
if (fs.existsSync(pasta)) erro(`Já existe ${relKit(pasta)}. Escolha outro nome.`);
const { serie, personagens, estilos } = lerSerie(MINHA_SERIE);
if (!serie.configurada) console.log('Aviso: a série ainda não foi configurada (SERIE.md). Peça ao Claude: quero criar minha série.');
const prota = serie.protagonista && personagens[serie.protagonista] ? serie.protagonista : Object.keys(personagens)[0];
const dia = +(a.dia || 1), A = String(a.a || 'OPCAO A').toUpperCase(), B = String(a.b || 'OPCAO B').toUpperCase();

// O caixa vem do livro-caixa da série, nunca de número digitado no comando.
const livroArq = path.join(MINHA_SERIE, 'caixa.json');
let livro = null;
if (fs.existsSync(livroArq)) {
  try { livro = JSON.parse(fs.readFileSync(livroArq, 'utf8')); } catch (e) { erro(`Minha Serie/caixa.json tem um erro: ${e.message}`); }
}
const L = livro && Array.isArray(livro.lancamentos) ? livro.lancamentos : null;
const soma = (filtro) => Math.round(L.filter(filtro).reduce((s, x) => s + (Number(x.valor) || 0), 0) * 100) / 100;
const abertura = L ? soma((x) => x.dia < dia) : +(a.caixa || serie.caixaInicial || 0);
const fechamento = L ? soma((x) => x.dia < dia || (x.dia === dia && x.tipo !== 'caixinha')) : abertura;
if (L && a.caixa !== undefined && Number(a.caixa) !== abertura) console.log(`Aviso: --caixa ${a.caixa} ignorado. O livro-caixa manda: abertura do Dia ${dia} é ${abertura}.`);
fs.mkdirSync(path.join(pasta, 'audio'), { recursive: true });

fs.writeFileSync(path.join(pasta, 'roteiro.txt'), `# ${serie.nome}, Dia ${dia}. Uma fala por linha, "quem: texto" (quem = narrador ou id do personagem).
narrador: (gancho: o problema do dia em uma frase)
narrador: (o que aconteceu ontem e o voto de vocês)
narrador: (o placar: quanto entrou no caixa)
${prota || 'narrador'}: (a fala da protagonista)
narrador: Como fica no Dia ${dia + 1}?
narrador: ${A}: (o que acontece se escolher ${A}).
narrador: ${B}: (o que acontece se escolher ${B}).
narrador: Comenta ${A.toLowerCase()} ou ${B.toLowerCase()}!
narrador: O dinheiro da série é fictício. É só placar de apoio.
`, 'utf8');

fs.writeFileSync(path.join(pasta, 'episodio.json'), JSON.stringify({
  dia, titulo: '', caixaAnterior: abertura, caixa: fechamento,
  voto: { a: A, b: B }, trilha: true,
  sons: [['pop', 0.2, 0.8], ['whoosh', 'l02', 0.6], ['moedas', 'l03+0.3', 0.7], ['pop', 'l08', 0.9]],
}, null, 2), 'utf8');

// ponto de partida das cenas, no estilo da série (SERIE.md, campo "estilo")
const contorno = baseDoEstilo(serie.estilo, estilos) === 'contorno';
const cen = serie.cenarios && serie.cenarios.length ? serie.cenarios : (contorno ? ['kitnet', 'mansao', 'barbearia', 'cidade'] : ['azulejo', 'rua', 'loja']);
const c0 = cen[0], cA = cen[contorno ? 2 : 1] || cen[0], cB = cen[contorno ? 3 : 2] || cen[0];
const cenasChapado = `episodio({
  cenas: [
    cena('l01', (g, t) => {
      M.cenario(g, ${JSON.stringify(c0)});
      if (PROTA) M.personagem(g, PROTA, 540, 1720, 1.0, { expressao: 'preocupado' });
      M.selo(g, 540, 480, 'DIA ${dia}', COR.vermelho, -0.04, M.pop(t, 0.2));
    }),
    cena('l03', (g, t) => {
      M.cenario(g, 'liso', { cor: COR.azulEscuro }); M.chuvaMoedas(g, t, 12, 0.5, 0.3);
      M.extrato(g, 540, 900, 1, { t, t0: F.l03.t0, anterior: M.ep.caixaAnterior, linhas: [], total: M.ep.caixa });
    }),
    cena('l04', (g, t) => {
      M.cenario(g, ${JSON.stringify(c0)});
      if (PROTA) M.personagem(g, PROTA, 540, 1760, 1.15, { expressao: 'confiante' });
    }),
    cena('l05', (g, t) => {
      M.cenario(g, 'liso', { cor: COR.noite, raios: true, y: 1200 });
      M.pergunta(g, 540, 640, 'COMO FICA', 'NO DIA ${dia + 1}?', t, F.l05.t0 + 0.1);
    }),
    cena('l06', (g, t) => {
      const foco = t < F.l07.t0 ? 0 : t < F.l08.t0 ? 1 : -1;
      M.telaDividida(g, { t, foco, focoAnterior: foco === 0 ? -1 : foco === 1 ? 0 : 1, tFoco: foco === 0 ? F.l06.t0 : foco === 1 ? F.l07.t0 : F.l08.t0,
        a: { titulo: ${JSON.stringify(A)}, risco: 'RISCO DE A', cor: COR.verde, desenha: (g2) => { M.cenario(g2, ${JSON.stringify(cA)}); if (PROTA) M.personagem(g2, PROTA, 280, 1500, 0.6, {}); } },
        b: { titulo: ${JSON.stringify(B)}, risco: 'RISCO DE B', cor: COR.vermelho, desenha: (g2) => { M.cenario(g2, ${JSON.stringify(cB)}, { letreiro: false }); if (PROTA) M.personagem(g2, PROTA, 800, 1500, 0.6, {}); } } });
    }),
  ],
  depois: (g, t) => M.cta(g, ${JSON.stringify(`COMENTA ${A} OU ${B}`)}, t, F.l08.t0),
});
`;
// contorno: chão em y ~1365, centro x 500, whip pan nas trocas, lupa, painéis e metades coloridas
const cenasContorno = `episodio({
  cenas: [
    cena('l01', (g, t) => {
      const k = M.ease(t / 3);
      M.cameraEm(g, 1 + 0.1 * k, 520, 940, () => {
        M.cenario(g, ${JSON.stringify(c0)});
        if (PROTA) M.personagem(g, PROTA, 330, 1365, 0.88, { expressao: 'preocupado' });
      });
      M.selo(g, 700, 430, 'DIA ${dia}', COR.vermelho, -0.03, M.pop(t, 0.2));
    }),
    cena('l03', (g, t) => {
      M.cenario(g, 'liso', { cor: '#1e1b4b', raios: true, y: 845 });
      M.saldo(g, 500, 860, 1.3, { titulo: 'SALDO DE HOJE', valor: M.ep.caixa, cor: COR.verde, t, t0: F.l03.t0 + 0.1 });
      M.whipPan(g, t, F.l03.t0 - 0.05, 1);
    }),
    cena('l04', (g, t) => {
      M.cameraEm(g, 1.2, 420, 900, () => {
        M.cenario(g, ${JSON.stringify(c0)});
        if (PROTA) M.personagem(g, PROTA, 330, 1365, 0.9, { expressao: 'confiante' });
      });
      M.whipPan(g, t, F.l04.t0 - 0.05, -1);
    }),
    cena('l05', (g, t) => {
      M.cenario(g, 'liso', { cor: COR.noite, raios: true, y: 920 });
      if (PROTA) M.personagem(g, PROTA, 500, 1380, 0.84, { expressao: 'surpreso', boca: 'o', olhar: Math.sin(t * 7) * 10 });
      M.pergunta(g, 500, 500, 'COMO FICA', 'NO DIA ${dia + 1}?', t, F.l05.t0 + 0.1);
    }),
    cena('l06', (g, t) => {
      const foco = t < F.l07.t0 ? 0 : t < F.l08.t0 ? 1 : -1;
      M.telaDividida(g, { t, foco,
        a: { titulo: ${JSON.stringify(A)}, risco: 'RISCO DE A', cor: COR.azul, cenario: ${JSON.stringify(cA)}, desenha: (g2, tt, ativo) => { if (PROTA) M.personagem(g2, PROTA, 285, 1235, ativo ? 0.67 : 0.62, { expressao: ativo ? 'feliz' : 'neutro' }); } },
        b: { titulo: ${JSON.stringify(B)}, risco: 'RISCO DE B', cor: COR.verdeEscuro, cenario: ${JSON.stringify(cB)}, desenha: (g2, tt, ativo) => { if (PROTA) M.personagem(g2, PROTA, 760, 1235, ativo ? 0.67 : 0.62, { expressao: ativo ? 'confiante' : 'neutro' }); } } });
      M.whipPan(g, t, F.l06.t0 - 0.05, 1);
    }),
  ],
  depois: (g, t) => M.cta(g, ${JSON.stringify(`COMENTA: ${A} OU ${B}`)}, t, F.l08.t0),
});
`;
fs.writeFileSync(path.join(pasta, 'cenas.js'), `// ${serie.nome}, Dia ${dia}. Cada cena começa numa fala (F.l03.t0) e vai até a próxima.
// Estilo da série: ${serie.estilo || 'chapado'} (base ${contorno ? 'contorno grosso expressivo' : 'cartoon chapado'}) (exemplo completo: Exemplos/${contorno ? 'ep01-dia1-reencontro' : 'ep03-dia3-vizinha'}/cenas.js)
// Biblioteca: M.cenario, M.personagem, M.selo, M.extrato, M.celular, M.comentario, M.placarVoto,
// M.tabelaPlacar, M.pergunta, M.telaDividida, M.cta, M.lupa, M.whipPan... (ver Sistema/motor-2d/MOTOR.md)
const { COR } = M;
const PROTA = ${JSON.stringify(prota || '')};

${contorno ? cenasContorno : cenasChapado}`, 'utf8');

fs.writeFileSync(path.join(pasta, 'EPISODIO.md'), `# ${serie.nome}, Dia ${dia}

| Campo | Valor |
|---|---|
| Voto do dia | ${A} ou ${B} |
| Caixa (fictício) | ${serie.moeda || 'R$'} ${new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(fechamento)} |

## Ficha A/B

| | A: ${A} | B: ${B} |
|---|---|---|
| Ganha | (o que ${personagens[prota]?.nome || 'o protagonista'} ganha) | (o que ele ganha) |
| Perde | (o que ele perde) | (o que ele perde) |
| Risco escondido | (o que pode dar errado depois) | (o que pode dar errado depois) |

As duas opções precisam ter custo. Se uma for claramente melhor, reescreva.

## Paradas de aprovação
- [ ] 1. Roteiro aprovado (roteiro.txt)
- [ ] 2. Look aprovado (saida/contact-sheet.png)
- [ ] 3. Corte final aprovado (saida/video.mp4)

## De onde vêm os números do placar
(seguidores, curtidas, salvos e compartilhamentos: de onde e quando você leu)

## Registro
`, 'utf8');
console.log(`Pronto: ${relKit(pasta)} (roteiro.txt, episodio.json, cenas.js, EPISODIO.md)`);
