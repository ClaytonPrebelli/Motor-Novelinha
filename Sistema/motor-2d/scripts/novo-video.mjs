// Cria a pasta de um vídeo novo em Meus Videos/<nome>/ (roteiro, episodio.json, cenas.js, EPISODIO.md).
// Serve para qualquer formato. "serie" é o episódio da série interativa (HUD, placar, voto A ou B);
// os outros são vídeos avulsos, sem HUD, sem placar e sem voto.
//
// Uso: node Sistema/motor-2d/scripts/novo-video.mjs <nome> --formato curiosidade [--titulo "O POLVO TEM 3 CORAÇÕES"]
//      [--segundos 30] [--molde Referencias/<nome>] [--estilo <id>]
// Formatos: curiosidade · historia · esquete · explicacao · humor · serie (vai para novo-episodio.mjs)
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { EPISODIOS, KIT, MINHA_SERIE, args, baseDoEstilo, erro, lerSerie, relKit } from './comum.mjs';

const a = args();
const formato = String(a.formato || 'curiosidade').toLowerCase();
if (formato === 'serie') {
  const r = spawnSync(process.execPath, [path.join(path.dirname(fileURLToPath(import.meta.url)), 'novo-episodio.mjs'), ...process.argv.slice(2).filter((x, i, l) => x !== '--formato' && l[i - 1] !== '--formato')], { stdio: 'inherit' });
  process.exit(r.status ?? 1);
}
const FORMATOS = {
  curiosidade: { seg: '15 a 35 s', falas: [
    'narrador: (gancho: o fato mais estranho, em uma frase curta)',
    'narrador: (o fato explicado em palavras simples)',
    'narrador: (o detalhe que ninguém sabe, a prova)',
    'narrador: (fecho: uma pergunta para comentar ou "segue para mais")',
  ] },
  historia: { seg: '30 a 60 s', falas: [
    'narrador: (gancho: o momento mais tenso da história, sem contar o fim)',
    'narrador: (quem é e onde está)',
    'narrador: (o problema)',
    'PROTA: (fala do personagem no meio do problema)',
    'narrador: (a virada)',
    'narrador: (o final)',
    'narrador: (fecho: a lição ou a pergunta para o público)',
  ] },
  esquete: { seg: '15 a 40 s', falas: [
    'PROTA: (a situação começa: uma frase que já mostra o conflito)',
    'OUTRO: (a reação)',
    'PROTA: (piora a situação)',
    'OUTRO: (a piada final)',
  ] },
  explicacao: { seg: '25 a 50 s', falas: [
    'narrador: (gancho: a pergunta que todo mundo tem)',
    'narrador: (passo 1)',
    'narrador: (passo 2)',
    'narrador: (passo 3)',
    'narrador: (o resumo em uma frase)',
    'narrador: (fecho: salva para lembrar ou segue para mais)',
  ] },
  humor: { seg: '10 a 30 s', falas: [
    'narrador: (a situação que todo mundo conhece)',
    'PROTA: (a reação exagerada)',
    'narrador: (a virada)',
    'PROTA: (a piada final)',
  ] },
};
const F = FORMATOS[formato];
if (!F) erro(`Formato "${formato}" não existe. Use: ${Object.keys(FORMATOS).join(', ')} ou serie.`);

const nome = a._[0];
if (!nome || !/^[a-z0-9-]+$/.test(nome)) erro('Dê um nome só com letras minúsculas, números e hífen. Exemplo: v01-polvo');
const pasta = path.join(EPISODIOS, nome);
if (fs.existsSync(pasta)) erro(`Já existe ${relKit(pasta)}. Escolha outro nome.`);
const { serie, personagens, estilos } = lerSerie(MINHA_SERIE);
const estilo = a.estilo ? String(a.estilo) : serie.estilo || 'chapado';
if (a.estilo && !['chapado', 'contorno'].includes(estilo) && !estilos[estilo]) erro(`O estilo "${estilo}" não existe. Crie antes: node Sistema/motor-2d/scripts/estilo.mjs novo ${estilo} --preset papel`);
const contorno = baseDoEstilo(estilo, estilos) === 'contorno';
const ids = Object.keys(personagens);
const prota = serie.protagonista && personagens[serie.protagonista] ? serie.protagonista : ids[0] || '';
const outro = ids.find((i) => i !== prota) || '';
const titulo = String(a.titulo || '').toUpperCase();
const molde = a.molde ? path.resolve(KIT, String(a.molde)) : null;
if (molde && !fs.existsSync(molde)) erro(`Não achei o molde ${a.molde}. Rode antes a skill copiar-referencia.`);
fs.mkdirSync(path.join(pasta, 'audio'), { recursive: true });

const falas = F.falas.map((l) => l.replace(/^PROTA:/, `${prota || 'narrador'}:`).replace(/^OUTRO:/, `${outro || 'narrador'}:`));
fs.writeFileSync(path.join(pasta, 'roteiro.txt'), `# ${titulo || nome} (${formato}, ${F.seg}). Uma fala por linha, "quem: texto" (quem = narrador ou id do personagem).
${molde ? `# Molde da referência: ${relKit(molde)}/MOLDE.md (siga o ritmo e o gancho dele, com a sua história)\n` : ''}${falas.join('\n')}
`, 'utf8');

const ep = { formato, titulo, trilha: true, sons: [['pop', 0.15, 0.8], ['whoosh', 'l02', 0.6], ['brilho', 'l03', 0.6], ['pop', `l${String(falas.length).padStart(2, '0')}`, 0.8]] };
if (a.estilo) ep.estilo = estilo;
fs.writeFileSync(path.join(pasta, 'episodio.json'), JSON.stringify(ep, null, 2), 'utf8');

// cenas de partida: uma por fala, sem HUD. O Claude reescreve para o roteiro aprovado.
const c = contorno ? 500 : 540, chao = contorno ? 1365 : 1700, esc = contorno ? 0.88 : 0.95;
const fundos = ['COR.azulEscuro', 'COR.roxo', 'COR.verdeEscuro', 'COR.noite', 'COR.azul', 'COR.vermelho', 'COR.laranja'];
const cenas = falas.map((l, i) => {
  const id = `l${String(i + 1).padStart(2, '0')}`, quem = l.split(':')[0], fundo = fundos[i % fundos.length];
  const fala = quem !== 'narrador' && personagens[quem];
  const dentro = [];
  dentro.push(`      M.cenario(g, ${i === 0 && serie.cenarios && serie.cenarios[0] ? JSON.stringify(serie.cenarios[0]) : `'liso', { cor: ${fundo}, raios: ${i === 0} }`});`);
  if (formato === 'esquete' && prota) {
    dentro.push(`      M.personagem(g, ${JSON.stringify(prota)}, ${c - 230}, ${chao}, ${(esc * 0.85).toFixed(2)}, { expressao: ${JSON.stringify(i % 2 ? 'surpreso' : 'confiante')} });`);
    if (outro) dentro.push(`      M.personagem(g, ${JSON.stringify(outro)}, ${c + 230}, ${chao}, ${(esc * 0.85).toFixed(2)}, { expressao: ${JSON.stringify(i % 2 ? 'feliz' : 'bravo')}, virado: -1 });`);
    dentro.push(`      M.balao(g, ${fala && quem === outro ? c + 120 : c - 120}, 620, '(fala curta da cena)', { lado: ${JSON.stringify(fala && quem === outro ? 'dir' : 'esq')}, t, t0: F.${id}.t0 + 0.05 });`);
  } else if (i === 0) {
    dentro.push(`      M.manchete(g, ${JSON.stringify(titulo || 'VOCÊ SABIA?')}, ${c}, 560, { t, t0: F.${id}.t0 + 0.1 });`);
    if (prota) dentro.push(`      M.personagem(g, PROTA, ${c}, ${chao}, ${esc}, { expressao: 'surpreso' });`);
  } else if (i === 1) {
    dentro.push(`      M.contador(g, ${c}, 820, { ate: 3, rotulo: '(O NÚMERO DO FATO)', t, t0: F.${id}.t0 + 0.1 });`);
    if (fala) dentro.push(`      M.personagem(g, ${JSON.stringify(quem)}, ${c}, ${chao}, ${esc}, { expressao: 'feliz' });`);
  } else {
    dentro.push(`      M.selo(g, ${c}, 560, '(PALAVRA-CHAVE)', COR.vermelho, -0.04, M.pop(t, F.${id}.t0 + 0.1));`);
    if (fala || (prota && i === falas.length - 1)) dentro.push(`      M.personagem(g, ${JSON.stringify(fala ? quem : prota)}, ${c}, ${chao}, ${esc}, { expressao: 'confiante', pose: ${JSON.stringify(i === falas.length - 1 ? 'apontando' : 'normal')} });`);
  }
  if (contorno && i > 0) dentro.push(`      M.whipPan(g, t, F.${id}.t0 - 0.05, ${i % 2 ? 1 : -1});`);
  return `    cena('${id}', (g, t) => {\n${dentro.join('\n')}\n    }),`;
}).join('\n');
fs.writeFileSync(path.join(pasta, 'cenas.js'), `// ${titulo || nome}: vídeo avulso (${formato}), sem HUD, sem placar, sem voto.
// Estilo: ${estilo} (base ${contorno ? 'contorno' : 'chapado'}). Cada cena começa numa fala (F.l02.t0) e vai até a próxima.
// Biblioteca: M.cenario, M.personagem, M.manchete, M.balao, M.contador, M.seta, M.selo, M.quadro,
// M.cartaoInfo, M.lupa, M.cameraEm, M.whipPan... (ver Sistema/motor-2d/MOTOR.md). Desenhe o que o
// roteiro pede (bicho, objeto, lugar): M.novoCenario('fundo-do-mar', (g, o) => {...}) e funções próprias.
const { COR } = M;
const PROTA = ${JSON.stringify(prota)};

episodio({
  cenas: [
${cenas}
  ],
});
`, 'utf8');

fs.writeFileSync(path.join(pasta, 'EPISODIO.md'), `# ${titulo || nome}

| Campo | Valor |
|---|---|
| Formato | ${formato} (vídeo avulso, ${F.seg}) |
| Estilo | ${estilo} |
| Referência | ${molde ? relKit(molde) : '(nenhuma)'} |

## Paradas de aprovação
- [ ] 1. Roteiro aprovado (roteiro.txt)
- [ ] 2. Look aprovado (saida/contact-sheet.png)
- [ ] 3. Corte final aprovado (saida/video.mp4)

## Fontes dos fatos
(todo fato que não é óbvio: de onde saiu, com link e data)

## Registro
`, 'utf8');
console.log(`Pronto: ${relKit(pasta)} (${formato}, estilo ${estilo}: roteiro.txt, episodio.json, cenas.js, EPISODIO.md)`);
