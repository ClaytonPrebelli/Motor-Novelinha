// "Look" da série (parada 2 de aprovação): uma folha com cada personagem em 4 expressões
// e os cenários com o HUD e a legenda. Sai em <serie>/look.png.
// Uso:
//   node Sistema/motor-2d/scripts/look.mjs                         todos os personagens + cenários de "Minha Serie"
//   node Sistema/motor-2d/scripts/look.mjs --personagem tonho      só um personagem
//   node Sistema/motor-2d/scripts/look.mjs --cenarios rua,loja     escolhe os cenários
//   node Sistema/motor-2d/scripts/look.mjs --serie "Exemplos/ep03-dia3-vizinha/serie"
//   node Sistema/motor-2d/scripts/look.mjs --estilo papel-recortado      mostra a série num estilo novo (+ amostra do estilo)
import fs from 'node:fs';
import path from 'node:path';
import { KIT, MINHA_SERIE, abrirNavegador, abrirPagina, args, erro, lerSerie, relKit, servidor } from './comum.mjs';

const a = args();
const dir = a.serie ? path.resolve(KIT, a.serie) : MINHA_SERIE;
const { serie, personagens, estilos } = lerSerie(dir);
const estilo = a.estilo ? String(a.estilo) : null;
if (estilo && !['chapado', 'contorno'].includes(estilo) && !estilos[estilo]) erro(`O estilo "${estilo}" não existe (Minha Serie/estilos/${estilo}.json).`);
const nomeEstilo = estilo || serie.estilo || 'chapado', novo = !['chapado', 'contorno', 'cartoon-chapado', 'contorno-grosso'].includes(nomeEstilo);
const ids = a.personagem ? String(a.personagem).split(',') : Object.keys(personagens);
for (const id of ids) if (!personagens[id]) erro(`Personagem "${id}" não existe em ${relKit(dir)}/personagens.`);
const cenarios = a.cenarios ? String(a.cenarios).split(',') : (serie.cenarios || ['cozinha', 'rua', 'quarto', 'loja']);
const paineis = [...(novo || a.amostra ? [['amostra', '']] : []), ...ids.map((id) => ['personagem', id]), ...cenarios.map((c) => ['cenario', c])];
if (!paineis.length) erro('Nada para mostrar: crie um personagem primeiro.');

const { srv, base } = await servidor();
const nav = await abrirNavegador();
const p = await abrirPagina(nav, base, `serie=${encodeURIComponent(relKit(dir))}${estilo ? `&estilo=${encodeURIComponent(estilo)}` : ''}`);
const png = await p.evaluate((ps) => window.folhaDeContato(ps, Math.min(4, ps.length)), paineis);
await nav.close(); srv.close();
const out = path.join(dir, a.personagem ? `look-${ids.join('-')}.png` : 'look.png');
fs.writeFileSync(out, Buffer.from(png.split(',')[1], 'base64'));
console.log(`Pronto: ${relKit(out)} (${ids.length} personagem(ns), ${cenarios.length} cenário(s))`);
