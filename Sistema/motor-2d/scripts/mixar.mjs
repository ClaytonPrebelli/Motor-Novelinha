// Mixagem: voz + trilha (abaixa sozinha quando alguém fala) + efeitos no tempo das falas.
// Volume final no padrão do Reels: -14 LUFS, pico real abaixo de -1 dBTP (loudnorm em 2 passadas).
//
// Normalmente quem chama é o render.mjs. Para refazer só o som de um vídeo já renderizado:
//   node Sistema/motor-2d/scripts/mixar.mjs <episodio>          (usa a imagem de saida/video.mp4)
// Efeitos do episódio: episodio.json, campo "sons": [["pop", "l02+0.15", 0.8], ...]
//   quando = segundos (1.8) ou fala ("l03" = início da fala, "l03+0.5", "l03.t1" = fim da fala)
// Arquivos de som: <episodio>/sons/, <serie>/sons/ ou o pacote grátis do motor (Sistema/motor-2d/sons/).
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { MOTOR, args, dadosEpisodio, duracao, erro, ffmpeg, medirVolume, pastaEpisodio, pastaSerie, relKit, tmp, baseDoEstilo } from './comum.mjs';

const ALVO = { I: -14, TP: -1.5, LRA: 11 };
const EXT = ['.mp3', '.wav', '.ogg', '.m4a'];

const acharSom = (nome, pasta) => {
  const dirs = [path.join(pasta, 'sons'), path.join(pasta, 'audio', 'sons'), path.join(pastaSerie(pasta), 'sons'), path.join(MOTOR, 'sons')];
  if (/[\\/]/.test(nome) || path.extname(nome)) { const p = path.resolve(pasta, nome); if (fs.existsSync(p)) return p; }
  for (const d of dirs) for (const e of EXT) { const p = path.join(d, nome + e); if (fs.existsSync(p)) return p; }
  return null;
};

export const tempoDe = (x, falas) => {
  if (typeof x === 'number') return x;
  const m = /^(l\d+)(?:\.(t0|t1))?([+-][\d.]+)?$/.exec(String(x).trim());
  const f = m && falas.find((l) => l.id === m[1]);
  if (!f) throw new Error(`tempo "${x}" não existe (use segundos ou o id de uma fala, como l03)`);
  return (m[2] === 't1' ? f.t1 : f.t0) + (m[3] ? parseFloat(m[3]) : 0);
};

const ganhoPorFala = (falas, ganhos = {}) => Object.entries(ganhos).map(([id, g]) => {
  const f = falas.find((l) => l.id === id);
  const v = Number(g);
  if (!f || !Number.isFinite(v) || v === 1) return '';
  return `,volume=${v.toFixed(2)}:enable='between(t,${f.t0.toFixed(3)},${f.t1.toFixed(3)})'`;
}).join('');

export function mixar({ pasta, dados, imagem, saida, de = 0, ate, semAudio = false }) {
  const ep = dados.episodio || {}, serie = dados.serie || {};
  const dur = (ate ?? duracao(imagem)) - de;
  const vozArq = ['voz.mp3', 'voz.wav'].map((n) => path.join(pasta, 'audio', n)).find((p) => fs.existsSync(p));
  // trilha
  let trilha = null;
  const pedido = ep.trilha === undefined ? true : ep.trilha;
  if (pedido !== false && serie.trilha !== 'nenhuma') {
    // trilha "padrao": a alegre no estilo chapado, a tensa (trilha-drama) no estilo contorno
    // (estilo novo: campo "trilha" no JSON do estilo, ou a da base dele)
    const nomeEstilo = String(ep.estilo || serie.estilo || 'chapado').toLowerCase(), est = (dados.estilos || {})[nomeEstilo] || {};
    const padrao = est.trilha || (baseDoEstilo(nomeEstilo, dados.estilos) === 'contorno' ? 'trilha-drama' : 'trilha');
    const nome = typeof pedido === 'string' ? pedido : serie.trilha && serie.trilha !== 'padrao' ? serie.trilha : padrao;
    trilha = acharSom(nome, pasta);
    if (!trilha) console.log(`Aviso: não achei a trilha "${nome}". Seguindo sem trilha.`);
  }
  const volTrilha = (serie.volumeTrilha ?? 1) * (ep.volumeTrilha ?? 1) * 0.5;
  // efeitos
  const sons = [];
  for (const [nome, quando, vol = 0.8] of semAudio ? [] : ep.sons || []) {
    const arq = acharSom(nome, pasta);
    if (!arq) { console.log(`Aviso: som "${nome}" não encontrado, pulei.`); continue; }
    let t; try { t = tempoDe(quando, dados.falas) - de; } catch (e) { console.log(`Aviso: ${e.message}, pulei.`); continue; }
    if (t < -0.05 || t > dur) continue;
    sons.push([arq, Math.max(0, t), vol]);
  }
  if (semAudio || (!vozArq && !trilha && !sons.length)) {
    if (!semAudio) console.log('Aviso: sem voz, trilha ou efeitos. O vídeo sai mudo.');
    ffmpeg(['-v', 'error', '-i', imagem, '-c', 'copy', '-movflags', '+faststart', saida]);
    return null;
  }

  const ins = ['-i', imagem];
  const fc = []; const rot = [];
  let n = 1;
  let chave = null;
  if (vozArq) {
    ins.push('-ss', de.toFixed(3), '-t', dur.toFixed(3), '-i', vozArq);
    fc.push(`[${n}:a]aformat=sample_rates=48000:channel_layouts=stereo,apad=whole_dur=${dur.toFixed(3)},atrim=0:${dur.toFixed(3)}${ganhoPorFala(dados.falas, ep.ganhos)},asplit=2[voz][chave]`);
    rot.push('[voz]'); chave = '[chave]'; n++;
  }
  if (trilha) {
    ins.push('-stream_loop', '-1', '-i', trilha);
    const fade = `afade=t=in:st=0:d=0.3,afade=t=out:st=${Math.max(0, dur - 1.2).toFixed(2)}:d=1.2`;
    if (chave) {
      fc.push(`[${n}:a]atrim=${de.toFixed(3)}:${(de + dur).toFixed(3)},asetpts=PTS-STARTPTS,aformat=sample_rates=48000:channel_layouts=stereo,volume=${volTrilha.toFixed(3)},${fade}[m0]`);
      fc.push(`[m0]${chave}sidechaincompress=threshold=0.05:ratio=5:attack=20:release=450[mus]`);
    } else fc.push(`[${n}:a]atrim=${de.toFixed(3)}:${(de + dur).toFixed(3)},asetpts=PTS-STARTPTS,aformat=sample_rates=48000:channel_layouts=stereo,volume=${volTrilha.toFixed(3)},${fade}[mus]`);
    rot.push('[mus]'); n++;
  } else if (chave) fc.push(`${chave}anullsink`);
  sons.forEach(([arq, t, vol], k) => {
    ins.push('-i', arq);
    const ms = Math.round(t * 1000);
    fc.push(`[${n}:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=${(vol * 0.55).toFixed(3)},adelay=${ms}|${ms}[s${k}]`);
    rot.push(`[s${k}]`); n++;
  });
  if (rot.length === 1) fc.push(`${rot[0]}apad=whole_dur=${dur.toFixed(3)},atrim=0:${dur.toFixed(3)}[mix]`);
  else fc.push(`${rot.join('')}amix=inputs=${rot.length}:normalize=0:duration=first,atrim=0:${dur.toFixed(3)}[mix]`);
  const grafo = fc.join(';');

  // passada 1: mede
  const r1 = ffmpeg([...ins, '-filter_complex', `${grafo};[mix]loudnorm=I=${ALVO.I}:TP=${ALVO.TP}:LRA=${ALVO.LRA}:print_format=json[o]`, '-map', '[o]', '-f', 'null', '-']);
  const m = JSON.parse(/\{[^{}]*"input_i"[^{}]*\}/.exec(r1.stderr)[0]);
  // passada 2: aplica (linear, sem "bombear" o som)
  const ln = `loudnorm=I=${ALVO.I}:TP=${ALVO.TP}:LRA=${ALVO.LRA}:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true`;
  ffmpeg(['-v', 'error', ...ins, '-filter_complex', `${grafo};[mix]${ln},aresample=48000[o]`, '-map', '0:v', '-map', '[o]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-shortest', saida]);
  const v = medirVolume(saida);
  return { ...v, voz: Boolean(vozArq), trilha: trilha ? path.basename(trilha) : null, efeitos: sons.length };
}

// uso direto: refaz o som de saida/video.mp4
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const a = args();
  const pasta = pastaEpisodio(a._[0]);
  const video = path.join(pasta, 'saida', a.trecho ? 'trecho.mp4' : 'video.mp4');
  if (!fs.existsSync(video)) erro(`Ainda não existe ${relKit(video)}. Renderize primeiro.`);
  const d = tmp('mix-'); const imagem = path.join(d, 'imagem.mp4');
  ffmpeg(['-v', 'error', '-i', video, '-map', '0:v', '-c', 'copy', imagem]);
  const r = mixar({ pasta, dados: dadosEpisodio(pasta), imagem, saida: video, de: +(a.de || 0), ate: a.ate ? +a.ate : undefined });
  fs.rmSync(d, { recursive: true, force: true });
  console.log(`Pronto: ${relKit(video)}`);
  if (r) console.log(`Volume: ${r.lufs} LUFS · pico real ${r.picoReal} dBTP · trilha: ${r.trilha || 'nenhuma'} · efeitos: ${r.efeitos}`);
}
