// Estuda um vídeo de referência (um vídeo que está viralizando e que o aluno quer usar de modelo).
// Baixa pelo link (ou usa um arquivo que ele salvou), tira fotos dos quadros, conta os cortes,
// mede o movimento e as cores, e transcreve a fala. A IA olha tudo e escreve ANALISE.md e MOLDE.md.
// Copiamos o FORMATO (ritmo, gancho, estrutura, jeito visual), nunca personagem, marca ou arte do outro criador.
//
// Uso (da pasta do Método):
//   node Sistema/motor-2d/scripts/referencia.mjs baixador              instala o yt-dlp (baixa vídeos), uma vez só, com licença do aluno
//   node Sistema/motor-2d/scripts/referencia.mjs <link> [nome]         baixa e estuda o vídeo do link
//   node Sistema/motor-2d/scripts/referencia.mjs <arquivo.mp4> [nome]  estuda um vídeo salvo no computador
// Saída: Referencias/<nome>/ video.mp4, gancho/ (4 fotos por segundo nos 3 primeiros segundos),
//        quadros/ (uma foto a cada 2 s), folha-gancho.jpg e folha.jpg (as fotos numa grade só),
//        fala.txt (a fala com o tempo), dados.json (duração, cortes, ritmo, cores) e MOLDE.md (rascunho).
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import https from 'node:https';
import path from 'node:path';
import { KIT, SISTEMA, VOZ, VOZ_PY, erro, ffmpeg, ffmpegPath, relKit, tmp } from './comum.mjs';

const REFS = path.join(KIT, 'Referencias');
const YTDLP = process.env.YTDLP || path.join(SISTEMA, 'ferramentas', 'yt-dlp.exe');
const envPy = { ...process.env, HF_HOME: path.join(VOZ, 'modelos'), HF_HUB_DISABLE_TELEMETRY: '1', HF_HUB_DISABLE_SYMLINKS_WARNING: '1', PYTHONWARNINGS: 'ignore', PYTHONIOENCODING: 'utf-8' };

const baixar = (url, destino) => new Promise((ok, falhou) => {
  https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' } }, (r) => {
    if (r.statusCode >= 300 && r.statusCode < 400 && r.headers.location) return baixar(r.headers.location, destino).then(ok, falhou);
    if (r.statusCode !== 200) return falhou(new Error(`o download respondeu ${r.statusCode}`));
    const f = fs.createWriteStream(destino); r.pipe(f); f.on('finish', () => f.close(ok));
  }).on('error', falhou);
});

const prepararBaixador = async () => {
  if (fs.existsSync(YTDLP)) return console.log('O baixador já está instalado.');
  fs.mkdirSync(path.dirname(YTDLP), { recursive: true });
  console.log('Baixando o yt-dlp (programa gratuito e de código aberto que baixa vídeos, ~18 MB)...');
  await baixar('https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp.exe', YTDLP + '.baixando');
  fs.renameSync(YTDLP + '.baixando', YTDLP);
  console.log(`Baixador pronto: ${relKit(YTDLP)}`);
};

const nomeDe = (entrada) => {
  const base = /^https?:/i.test(entrada)
    ? entrada.replace(/[?#].*$/, '').split('/').filter(Boolean).slice(-2).join('-')
    : path.basename(entrada, path.extname(entrada));
  return base.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'referencia';
};

const hex = (r, g, b) => '#' + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');

// cores que mais aparecem (caixas de 32 tons por canal, depois junta as parecidas)
function paletaDe(rgb) {
  const caixas = new Map();
  for (let i = 0; i < rgb.length; i += 3) {
    const k = ((rgb[i] >> 3) << 10) | ((rgb[i + 1] >> 3) << 5) | (rgb[i + 2] >> 3);
    const c = caixas.get(k) || [0, 0, 0, 0]; c[0] += rgb[i]; c[1] += rgb[i + 1]; c[2] += rgb[i + 2]; c[3]++; caixas.set(k, c);
  }
  const lista = [...caixas.values()].map(([r, g, b, n]) => [r / n, g / n, b / n, n]).sort((x, y) => y[3] - x[3]);
  const total = rgb.length / 3, escolhidas = [];
  for (const c of lista) {
    const perto = escolhidas.find((e) => Math.hypot(e[0] - c[0], e[1] - c[1], e[2] - c[2]) < 48);
    if (perto) { perto[3] += c[3]; continue; }
    escolhidas.push([...c]);
    if (escolhidas.length >= 14) break;
  }
  return escolhidas.sort((x, y) => y[3] - x[3]).slice(0, 10).map(([r, g, b, n]) => ({ cor: hex(r, g, b), parte: +(n / total).toFixed(3) }));
}

// fala com tempo: o Whisper do motor (faster-whisper, instalado pelo preparar) em qualquer língua
function ouvir(video, pasta) {
  if (!fs.existsSync(VOZ_PY) || spawnSync(VOZ_PY, ['-I', '-c', 'import faster_whisper'], { env: envPy }).status !== 0) return { texto: '(o reconhecimento de voz ainda não está instalado: peça ao Claude para preparar o computador)', palavras: [] };
  const d = tmp('ref-'), wav = path.join(d, 'audio.wav'), out = path.join(d, 'ouvidas.json');
  const r0 = ffmpeg(['-v', 'error', '-i', video, '-vn', '-ar', '16000', '-ac', '1', '-c:a', 'pcm_s16le', wav], { tolerante: true });
  if (r0.status !== 0 || !fs.existsSync(wav)) return { texto: '(o vídeo não tem som)', palavras: [] };
  console.log('Ouvindo a fala (1 a 3 minutos)...');
  const r = spawnSync(VOZ_PY, ['-I', path.join(VOZ, 'tempos.py'), '--audio', wav, '--saida', out, '--lingua', 'auto'], { env: envPy, encoding: 'utf8', maxBuffer: 1 << 26 });
  if (r.status !== 0 || !fs.existsSync(out)) { fs.rmSync(d, { recursive: true, force: true }); return { texto: '(o Whisper não conseguiu ouvir: ' + String(r.stderr || '').slice(-200) + ')', palavras: [] }; }
  const j = JSON.parse(fs.readFileSync(out, 'utf8')); fs.rmSync(d, { recursive: true, force: true });
  const ps = j.palavras || [];
  // junta palavras em frases: pausa maior que 0,6 s ou ponto final
  const linhas = []; let atual = null;
  for (const [w, t0, t1] of ps) {
    if (!atual || t0 - atual.t1 > 0.6 || /[.!?]$/.test(atual.texto)) { atual = { t0, t1, texto: w }; linhas.push(atual); }
    else { atual.texto += ' ' + w; atual.t1 = t1; }
  }
  return { texto: linhas.map((l) => `[${l.t0.toFixed(1)}s] ${l.texto}`).join('\n') || '(sem fala)', palavras: ps, lingua: j.lingua, linhas };
}

async function estudar(entrada, nome) {
  const pasta = path.join(REFS, nome || nomeDe(entrada));
  fs.mkdirSync(pasta, { recursive: true });
  const video = path.join(pasta, 'video.mp4');

  if (/^https?:/i.test(entrada)) {
    if (!fs.existsSync(YTDLP)) erro('O baixador ainda não está instalado. Peça licença ao aluno e rode: node Sistema/motor-2d/scripts/referencia.mjs baixador');
    console.log('Baixando o vídeo do link...');
    const r = spawnSync(YTDLP, ['-f', 'b[ext=mp4]/bv*+ba/b', '--merge-output-format', 'mp4', '--ffmpeg-location', path.dirname(ffmpegPath()),
      '--no-playlist', '--js-runtimes', `node:${process.execPath}`, '-o', path.join(pasta, 'video.%(ext)s'), entrada], { encoding: 'utf8', maxBuffer: 1 << 26 });
    if (!fs.existsSync(video)) {
      erro('Não consegui baixar este vídeo (a rede pode pedir login, ou o link pode estar errado). ' +
        `Peça ao aluno para salvar o vídeo no computador e colocar na pasta ${relKit(pasta)}, ou mandar um link do TikTok ou do YouTube.\n${String(r.stderr || '').slice(-400)}`);
    }
  } else {
    if (!fs.existsSync(entrada)) erro(`Não achei o arquivo: ${entrada}`);
    if (path.resolve(entrada) !== path.resolve(video)) fs.copyFileSync(entrada, video);
  }

  // duração e tamanho (lidos do próprio ffmpeg)
  const info = spawnSync(ffmpegPath(), ['-hide_banner', '-i', video], { encoding: 'utf8' }).stderr || '';
  const md = /Duration: (\d+):(\d+):([\d.]+)/.exec(info), mt = /Video:.*?(\d{2,5})x(\d{2,5})/.exec(info), mf = /([\d.]+) fps/.exec(info);
  const dur = md ? +md[1] * 3600 + +md[2] * 60 + +md[3] : 0;
  const larg = mt ? +mt[1] : null, alt = mt ? +mt[2] : null;
  if (!dur) erro('Não consegui ler este vídeo. Ele abre no seu computador?');
  console.log(`Vídeo: ${dur.toFixed(1)} s, ${larg}x${alt}`);

  // cortes e movimento: quadros pequenos em cinza, 10 por segundo. Diferença grande = corte.
  const W = 32, H = 56, TAXA = 10;
  const cru = ffmpeg(['-v', 'error', '-i', video, '-an', '-vf', `scale=${W}:${H},format=gray`, '-r', String(TAXA), '-f', 'rawvideo', '-'], { binario: true }).stdout;
  const n = Math.floor(cru.length / (W * H)), difs = [];
  for (let i = 1; i < n; i++) { let s = 0; for (let k = 0; k < W * H; k++) s += Math.abs(cru[i * W * H + k] - cru[(i - 1) * W * H + k]); difs.push(s / (W * H)); }
  const media = difs.reduce((x, y) => x + y, 0) / (difs.length || 1);
  const cortes = [];
  difs.forEach((d, i) => { const t = (i + 1) / TAXA; if (d > Math.max(20, media * 3) && (!cortes.length || t - cortes[cortes.length - 1] > 0.4)) cortes.push(+t.toFixed(1)); });
  // quadros parados: passos com diferença zero (animação "em dois" ou stop motion repete quadros)
  const parados = difs.filter((d) => d < 0.15).length / (difs.length || 1);
  // movimento em cada 3 s (0 parado, 10+ muito movimento)
  const movimento = [];
  for (let s = 0; s < dur; s += 3) { const pedaco = difs.slice(s * TAXA, (s + 3) * TAXA); movimento.push(+(pedaco.reduce((x, y) => x + y, 0) / (pedaco.length || 1)).toFixed(1)); }

  // cores: 1 quadro por segundo, pequeno
  const rgb = ffmpeg(['-v', 'error', '-i', video, '-an', '-vf', 'fps=1,scale=48:84', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], { binario: true }).stdout;
  const paleta = paletaDe(rgb);
  let luz = 0, sat = 0;
  for (let i = 0; i < rgb.length; i += 3) { const mx = Math.max(rgb[i], rgb[i + 1], rgb[i + 2]), mn = Math.min(rgb[i], rgb[i + 1], rgb[i + 2]); luz += (mx + mn) / 2; sat += mx ? (mx - mn) / mx : 0; }
  const px = rgb.length / 3;

  // fotos: o gancho (4 por segundo nos 3 primeiros segundos) e uma a cada 2 s; e as folhas em grade
  for (const d of ['quadros', 'gancho']) { fs.rmSync(path.join(pasta, d), { recursive: true, force: true }); fs.mkdirSync(path.join(pasta, d)); }
  ffmpeg(['-v', 'error', '-t', '3', '-i', video, '-vf', 'fps=4,scale=360:-2', path.join(pasta, 'gancho', '%02d.jpg')]);
  ffmpeg(['-v', 'error', '-i', video, '-vf', 'fps=0.5,scale=360:-2', path.join(pasta, 'quadros', '%03d.jpg')]);
  const nq = fs.readdirSync(path.join(pasta, 'quadros')).length, col = 6, lin = Math.max(1, Math.ceil(nq / col));
  ffmpeg(['-v', 'error', '-t', '3', '-i', video, '-vf', 'fps=4,scale=270:-2,tile=6x2:padding=4:color=0x111111', '-frames:v', '1', path.join(pasta, 'folha-gancho.jpg')]);
  ffmpeg(['-v', 'error', '-i', video, '-vf', `fps=0.5,scale=270:-2,tile=${col}x${lin}:padding=4:color=0x111111`, '-frames:v', '1', path.join(pasta, 'folha.jpg')]);

  // fala
  const fala = ouvir(video, pasta);
  fs.writeFileSync(path.join(pasta, 'fala.txt'), fala.texto + '\n', 'utf8');
  const palavras = fala.palavras.length;
  const primeira = fala.palavras.length ? fala.palavras[0][1] : null;

  const dados = {
    entrada: /^https?:/i.test(entrada) ? entrada : path.basename(entrada), estudado_em: new Date().toISOString(),
    duracao_s: +dur.toFixed(1), largura: larg, altura: alt, vertical: alt > larg, fps: mf ? +mf[1] : null,
    cortes_s: cortes, cortes: cortes.length, plano_medio_s: +(dur / (cortes.length + 1)).toFixed(2),
    movimento_por_3s: movimento, quadros_repetidos: +parados.toFixed(2),
    paleta: paleta.map((p) => p.cor), paleta_partes: paleta, luz_media: +(luz / px / 255).toFixed(2), saturacao_media: +(sat / px).toFixed(2),
    lingua: fala.lingua || null, palavras, palavras_por_minuto: palavras ? Math.round(palavras / (dur / 60)) : null,
    primeira_fala_s: primeira, frases: (fala.linhas || []).length,
  };
  fs.writeFileSync(path.join(pasta, 'dados.json'), JSON.stringify(dados, null, 2), 'utf8');

  // rascunho do molde: os números medidos já entram; o Claude completa depois de olhar as fotos
  const molde = path.join(pasta, 'MOLDE.md');
  if (!fs.existsSync(molde)) fs.writeFileSync(molde, `# Molde a partir de ${path.basename(pasta)}

> Rascunho feito pelo motor com o que dá para medir. O Claude completa as lacunas depois de ver
> \`folha-gancho.jpg\`, \`folha.jpg\` e ler \`fala.txt\`. Copiamos o formato, nunca personagem, marca ou arte.

## Números medidos
| Medida | Valor |
|---|---|
| Duração | ${dados.duracao_s} s (${dados.vertical ? 'vertical' : 'horizontal'}, ${larg}x${alt}) |
| Cortes | ${dados.cortes} (um plano novo a cada ${dados.plano_medio_s} s) |
| Fala | ${palavras ? `${palavras} palavras, ${dados.palavras_por_minuto} por minuto, primeira palavra em ${primeira}s` : 'sem fala'} |
| Movimento (cada 3 s) | ${movimento.join(' · ')} |
| Quadros repetidos | ${Math.round(dados.quadros_repetidos * 100)}% ${dados.quadros_repetidos > 0.3 ? '(anima "em dois" ou tem muita cena parada)' : ''} |
| Cores principais | ${dados.paleta.slice(0, 6).join(' ')} |

## Formato (preencher)
- **Tipo:** (série interativa, curiosidade, história, esquete, explicação, humor)
- **Gancho (0 a 3 s):** (o que aparece, o que é dito, o texto na tela)
- **Estrutura:** (as partes com o tempo de cada uma)
- **Visual:** (estilo do desenho, contorno, câmera, legenda: posição, cor, palavras por vez; tem HUD ou placar?)
- **Voz e som:** (narrador ou personagem, tom, música)
- **Fecho:** (o pedido do final)

## O molde para o aluno (preencher)
1. (0 a 3 s) gancho: ____
2. ____
3. ____
Fecho: ____

## O que NÃO copiar
(personagens, nomes, marca, artes, frases e falas do outro criador)
`, 'utf8');

  console.log(`\nPronto: ${relKit(pasta)}`);
  console.log(`Cortes: ${cortes.length} (um plano novo a cada ${dados.plano_medio_s} s) · palavras: ${palavras}${dados.palavras_por_minuto ? ` (${dados.palavras_por_minuto} por minuto)` : ''} · cores: ${dados.paleta.slice(0, 5).join(' ')}`);
  console.log('Agora abra folha-gancho.jpg e folha.jpg, leia fala.txt e escreva ANALISE.md e MOLDE.md.');
}

const [arg, nome] = process.argv.slice(2);
if (!arg) erro('Uso: node Sistema/motor-2d/scripts/referencia.mjs baixador | <link> [nome] | <arquivo.mp4> [nome]');
if (nome && !/^[a-z0-9-]+$/.test(nome)) erro('O nome só pode ter letras minúsculas, números e hífen.');
try { await (arg === 'baixador' ? prepararBaixador() : estudar(arg, nome)); }
catch (e) { erro(e.message); }
