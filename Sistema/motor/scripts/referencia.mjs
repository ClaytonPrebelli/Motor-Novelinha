// Estuda um vídeo de referência (um reel viral que o aluno quer seguir).
// Baixa pelo link (ou usa um arquivo que ele salvou), tira fotos dos quadros,
// conta os cortes e transcreve a fala. A IA lê tudo e escreve a análise.
//
// Uso (dentro da pasta motor):
//   node scripts/referencia.mjs baixador              baixa o yt-dlp (programa que baixa vídeos), uma vez só
//   node scripts/referencia.mjs <link> [nome]         baixa e estuda o vídeo do link
//   node scripts/referencia.mjs <arquivo.mp4> [nome]  estuda um vídeo salvo no computador
// Saída: Referencias/<nome>/ (video.mp4, gancho/, quadros/, fala.txt, dados.json)

import { spawnSync } from "node:child_process";
import fs from "node:fs";
import https from "node:https";
import path from "node:path";
import { transcribe, toCaptions } from "@remotion/install-whisper-cpp";
import { KIT, MOTOR } from "./comum.mjs";

const REFS = path.join(KIT, "Referencias");
const YTDLP = process.env.YTDLP || path.join(KIT, "Sistema", "ferramentas", "yt-dlp.exe");
const WHISPER_PATH = path.join(MOTOR, "whisper.cpp");

const acharBin = (nome) => {
  const base = path.join(MOTOR, "node_modules", "@remotion");
  for (const d of fs.readdirSync(base).filter((n) => n.startsWith("compositor-"))) {
    for (const n of [`${nome}.exe`, nome]) {
      const p = path.join(base, d, n);
      if (fs.existsSync(p)) return p;
    }
  }
  throw new Error(`Não achei o ${nome} do motor. Peça: prepare tudo de novo.`);
};

const rodar = (bin, args, opts = {}) => spawnSync(bin, args, { encoding: "utf8", maxBuffer: 1 << 26, ...opts });

const baixar = (url, destino) => new Promise((ok, falhou) => {
  https.get(url, { headers: { "User-Agent": "Mozilla/5.0" } }, (r) => {
    if (r.statusCode >= 300 && r.statusCode < 400 && r.headers.location) return baixar(r.headers.location, destino).then(ok, falhou);
    if (r.statusCode !== 200) return falhou(new Error(`download respondeu ${r.statusCode}`));
    const f = fs.createWriteStream(destino);
    r.pipe(f);
    f.on("finish", () => f.close(ok));
  }).on("error", falhou);
});

const prepararBaixador = async () => {
  if (fs.existsSync(YTDLP)) return console.log("O baixador já está instalado.");
  console.log("Baixando o yt-dlp (programa gratuito e de código aberto que baixa vídeos, ~18 MB)...");
  await baixar("https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp.exe", YTDLP);
  console.log("Baixador pronto.");
};

const nomeDe = (entrada) => {
  const base = /^https?:/i.test(entrada)
    ? entrada.replace(/[?#].*$/, "").split("/").filter(Boolean).slice(-2).join("-")
    : path.basename(entrada, path.extname(entrada));
  return base.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "referencia";
};

const estudar = async (entrada, nome) => {
  const pasta = path.join(REFS, nome || nomeDe(entrada));
  fs.mkdirSync(pasta, { recursive: true });
  const video = path.join(pasta, "video.mp4");
  const ffmpeg = acharBin("ffmpeg");
  const ffprobe = acharBin("ffprobe");

  if (/^https?:/i.test(entrada)) {
    if (!fs.existsSync(YTDLP)) throw new Error("O baixador ainda não está instalado. Peça licença ao aluno e rode: node scripts/referencia.mjs baixador");
    console.log("Baixando o vídeo do link...");
    const r = rodar(YTDLP, ["-f", "b[ext=mp4]/bv*+ba/b", "--merge-output-format", "mp4", "--ffmpeg-location", path.dirname(ffmpeg),
      "--no-playlist", "--js-runtimes", `node:${process.execPath}`, "-o", path.join(pasta, "video.%(ext)s"), entrada]);
    if (!fs.existsSync(video)) {
      throw new Error("Não consegui baixar este vídeo (a rede pode pedir login ou o link pode estar errado). " +
        `Peça ao aluno para salvar o vídeo no computador e colocar na pasta Referencias/${path.basename(pasta)}, ou mandar um link do TikTok ou do YouTube.\n${(r.stderr || "").slice(-400)}`);
    }
  } else {
    if (!fs.existsSync(entrada)) throw new Error(`Não achei o arquivo: ${entrada}`);
    if (path.resolve(entrada) !== path.resolve(video)) fs.copyFileSync(entrada, video);
  }

  const info = JSON.parse(rodar(ffprobe, ["-v", "error", "-show_entries", "format=duration:stream=codec_type,width,height", "-of", "json", video]).stdout);
  const dur = parseFloat(info.format.duration);
  const tela = info.streams.find((s) => s.codec_type === "video") || {};
  console.log(`Vídeo: ${dur.toFixed(1)} s, ${tela.width}x${tela.height}`);

  // Cortes: o ffmpeg do motor é enxuto (sem detector de cena), então comparamos
  // quadros pequenos em tons de cinza, 10 por segundo. Diferença grande = corte.
  const W = 32, H = 56, TAXA = 10;
  const cru = rodar(ffmpeg, ["-v", "error", "-i", video, "-an", "-vf", `scale=${W}:${H},format=gray`, "-r", String(TAXA), "-f", "image2pipe", "-c:v", "rawvideo", "-"], { encoding: "buffer" }).stdout;
  const n = Math.floor(cru.length / (W * H));
  const difs = [];
  for (let i = 1; i < n; i++) {
    let s = 0;
    for (let k = 0; k < W * H; k++) s += Math.abs(cru[i * W * H + k] - cru[(i - 1) * W * H + k]);
    difs.push(s / (W * H));
  }
  const media = difs.reduce((a, b) => a + b, 0) / (difs.length || 1);
  const cortes = [];
  difs.forEach((d, i) => {
    const t = (i + 1) / TAXA;
    if (d > Math.max(20, media * 3) && (!cortes.length || t - cortes[cortes.length - 1] > 0.4)) cortes.push(+t.toFixed(1));
  });

  // Fotos: o gancho (4 por segundo nos 3 primeiros segundos) e uma a cada 2 segundos no resto
  for (const d of ["quadros", "gancho"]) fs.rmSync(path.join(pasta, d), { recursive: true, force: true }), fs.mkdirSync(path.join(pasta, d));
  rodar(ffmpeg, ["-v", "error", "-t", "3", "-i", video, "-vf", "scale=360:-2", "-r", "4", path.join(pasta, "gancho", "%02d.jpg")]);
  rodar(ffmpeg, ["-v", "error", "-i", video, "-vf", "scale=360:-2", "-r", "0.5", path.join(pasta, "quadros", "%03d.jpg")]);

  // Fala: Whisper do motor (se já instalado)
  let fala = "(o reconhecimento de voz ainda não foi instalado: rode node scripts/transcrever.mjs preparar)";
  if (fs.existsSync(path.join(WHISPER_PATH, "ggml-small.bin"))) {
    const wav = path.join(pasta, "audio.wav");
    rodar(ffmpeg, ["-y", "-v", "error", "-i", video, "-ar", "16000", "-ac", "1", "-c:a", "pcm_s16le", wav]);
    if (fs.existsSync(wav)) {
      console.log("Ouvindo a fala (1 a 3 minutos)...");
      const saida = await transcribe({ inputPath: wav, whisperPath: WHISPER_PATH, whisperCppVersion: "1.5.5", model: "small",
        modelFolder: WHISPER_PATH, tokenLevelTimestamps: false, language: "auto", printOutput: false });
      const { captions } = toCaptions({ whisperCppOutput: saida });
      fala = captions.map((c) => `[${(c.startMs / 1000).toFixed(1)}s] ${c.text.trim()}`).filter((l) => !/\]\s*$/.test(l)).join("\n") || "(sem fala)";
      fs.rmSync(wav, { force: true });
    }
  }
  fs.writeFileSync(path.join(pasta, "fala.txt"), fala);

  const palavras = fala.startsWith("(") ? 0 : fala.replace(/\[[\d.]+s\]/g, "").split(/\s+/).filter(Boolean).length;
  const dados = {
    entrada, duracao_s: +dur.toFixed(1), largura: tela.width, altura: tela.height, cortes_s: cortes,
    plano_medio_s: +(dur / (cortes.length + 1)).toFixed(2), palavras, palavras_por_minuto: palavras ? Math.round(palavras / (dur / 60)) : null,
  };
  fs.writeFileSync(path.join(pasta, "dados.json"), JSON.stringify(dados, null, 2));
  console.log(`\nPronto: Referencias/${path.basename(pasta)}`);
  console.log(`Cortes: ${cortes.length} (um plano novo a cada ${dados.plano_medio_s} s) · palavras: ${palavras}${dados.palavras_por_minuto ? ` (${dados.palavras_por_minuto} por minuto)` : ""}`);
  console.log("Agora abra as fotos de gancho/ e quadros/ e leia fala.txt para escrever ANALISE.md.");
};

const [arg, nome] = process.argv.slice(2);
if (!arg) {
  console.error("Uso: node scripts/referencia.mjs baixador | <link> [nome] | <arquivo.mp4> [nome]");
  process.exit(1);
}
try {
  await (arg === "baixador" ? prepararBaixador() : estudar(arg, nome));
} catch (e) {
  console.error(`\nERRO: ${e.message}`);
  process.exit(1);
}
