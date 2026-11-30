// Renderiza um episódio: 1080x1920, 30 quadros por segundo, quadro a quadro (sempre igual).
// Gera saida/contact-sheet.png (12 momentos) e saida/video.mp4 (imagem + voz + trilha + efeitos, -14 LUFS).
//
// Uso (da pasta do Método):
//   node Sistema/motor-2d/scripts/render.mjs <episodio>                 vídeo completo
//   node Sistema/motor-2d/scripts/render.mjs <episodio> --previa        só a folha de contato (parada do look)
//   node Sistema/motor-2d/scripts/render.mjs <episodio> --de 0 --ate 10 só um trecho (saida/trecho.mp4)
//   opções: --trabalhos 3 (quantos quadros ao mesmo tempo) · --sem-audio
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { abrirNavegador, abrirPagina, args, dadosEpisodio, erro, ffmpeg, ffmpegPath, pastaEpisodio, relKit, seg, servidor, tmp } from './comum.mjs';
import { mixar } from './mixar.mjs';

const a = args();
const pasta = pastaEpisodio(a._[0]);
const dados = dadosEpisodio(pasta);
const saida = path.join(pasta, 'saida');
fs.mkdirSync(saida, { recursive: true });
const t0Relogio = Date.now();

const { srv, base } = await servidor();
const nav = await abrirNavegador();
const query = `ep=${encodeURIComponent(relKit(pasta))}`;
const pag = await abrirPagina(nav, base, query);
const tl = await pag.evaluate(() => window.TIMELINE);
const de = Math.max(0, +(a.de || 0)), ate = Math.min(tl.duration, +(a.ate || tl.duration));
if (ate <= de) erro(`Trecho vazio (de ${de} até ${ate}). O episódio tem ${tl.duration} s.`);
if (dados.estimado) console.log('Aviso: ainda não tem voz; os tempos das falas são estimados (2,6 palavras por segundo).');

// 1. Folha de contato: 12 momentos espalhados no trecho
const tempos = Array.from({ length: 12 }, (_, i) => +(de + (ate - de) * (i + 0.5) / 12).toFixed(2));
const png = await pag.evaluate((ts) => window.folhaDeContato(ts, 4), tempos);
const nomeFolha = a.de || a.ate ? 'contact-sheet-trecho.png' : 'contact-sheet.png';
fs.writeFileSync(path.join(saida, nomeFolha), Buffer.from(png.split(',')[1], 'base64'));
console.log(`Folha de contato: ${relKit(path.join(saida, nomeFolha))}`);
if (pag._erros.length) console.log('Avisos da animação:', pag._erros.join(' | '));
if (a.previa) { await nav.close(); srv.close(); process.exit(0); }

// 2. Quadros → vídeo. Vários "trabalhadores", cada um com uma parte, direto para o ffmpeg (sem PNG no disco).
const fps = tl.fps, i0 = Math.round(de * fps), i1 = Math.round(ate * fps), total = i1 - i0;
const trabalhos = Math.max(1, Math.min(+(a.trabalhos || Math.min(4, Math.max(1, Math.floor(os.cpus().length / 2)))), Math.ceil(total / 30)));
const dirTmp = tmp('render-');
console.log(`Desenhando ${total} quadros (${seg(total / fps)}) com ${trabalhos} trabalhador(es)...`);
let feitos = 0, ultimo = 0;
const parte = Math.ceil(total / trabalhos);
const pedacos = [];
await Promise.all(Array.from({ length: trabalhos }, async (_, k) => {
  const ini = i0 + k * parte, fim = Math.min(i1, ini + parte);
  if (fim <= ini) return;
  const arq = path.join(dirTmp, `parte${k}.mp4`); pedacos[k] = arq;
  const p = k === 0 ? pag : await abrirPagina(nav, base, query);
  const ff = spawn(ffmpegPath(), ['-hide_banner', '-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(fps), '-i', '-',
    '-vf', 'scale=in_color_matrix=bt601:in_range=full:out_color_matrix=bt709:out_range=tv', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p',
    '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-r', String(fps), arq], { stdio: ['pipe', 'inherit', 'inherit'] });
  const fimFF = new Promise((ok, falha) => ff.on('close', (c) => (c === 0 ? ok() : falha(new Error('ffmpeg parou com código ' + c)))));
  for (let i = ini; i < fim; i++) {
    const url = await p.evaluate((t) => window.quadro(t, 'image/jpeg', 0.97), i / fps);
    const buf = Buffer.from(url.slice(url.indexOf(',') + 1), 'base64');
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
    feitos++;
    if (feitos - ultimo >= 150 || feitos === total) { ultimo = feitos; console.log(`  ${feitos}/${total} quadros`); }
  }
  ff.stdin.end(); await fimFF;
}));
await nav.close(); srv.close();

// junta as partes
const lista = path.join(dirTmp, 'lista.txt');
fs.writeFileSync(lista, pedacos.filter(Boolean).map((p) => `file '${p.replace(/\\/g, '/')}'`).join('\n'));
const imagem = path.join(dirTmp, 'imagem.mp4');
ffmpeg(['-v', 'error', '-f', 'concat', '-safe', '0', '-i', lista, '-c', 'copy', '-movflags', '+faststart', imagem]);

// 3. Som: voz + trilha + efeitos, volume do Reels
const trecho = Boolean(a.de || a.ate);
const final = path.join(saida, trecho ? 'trecho.mp4' : 'video.mp4');
const r = mixar({ pasta, dados, imagem, saida: final, de, ate, semAudio: Boolean(a['sem-audio']) });
fs.rmSync(dirTmp, { recursive: true, force: true });

const s = Math.round((Date.now() - t0Relogio) / 1000);
console.log(`\nPronto: ${relKit(final)}`);
console.log(`Duração: ${seg(ate - de)} · ${total} quadros · levou ${s} s`);
if (r && r.lufs !== null) console.log(`Volume: ${String(r.lufs).replace('.', ',')} LUFS · pico real ${String(r.picoReal).replace('.', ',')} dBTP${r.picoReal > -1 ? '  (ATENÇÃO: acima de -1 dBTP)' : ''}`);
