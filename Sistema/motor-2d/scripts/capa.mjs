// Capa do Reel: saida/capa.png (1080x1920) e saida/capa-4x5.png (o miolo que aparece na grade do perfil).
// Usa a função "capa" do cenas.js; se não tiver, monta uma capa padrão com a protagonista.
// Uso: node Sistema/motor-2d/scripts/capa.mjs <episodio>
import fs from 'node:fs';
import path from 'node:path';
import { abrirNavegador, abrirPagina, args, ffmpeg, pastaEpisodio, relKit, servidor } from './comum.mjs';

const pasta = pastaEpisodio(args()._[0]);
const saida = path.join(pasta, 'saida'); fs.mkdirSync(saida, { recursive: true });
const { srv, base } = await servidor();
const nav = await abrirNavegador();
const p = await abrirPagina(nav, base, `ep=${encodeURIComponent(relKit(pasta))}`);
const url = await p.evaluate(() => { window.renderCapa(); return document.getElementById('c').toDataURL('image/png'); });
await nav.close(); srv.close();
const capa = path.join(saida, 'capa.png'), grade = path.join(saida, 'capa-4x5.png');
fs.writeFileSync(capa, Buffer.from(url.split(',')[1], 'base64'));
ffmpeg(['-v', 'error', '-i', capa, '-vf', 'crop=1080:1350:0:285', grade]);
console.log(`Pronto: ${relKit(capa)} e ${relKit(grade)}`);
