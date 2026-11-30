// Gera o vídeo final em MP4 (1080 x 1920, 30 quadros por segundo).
// Uso: node scripts/renderizar.mjs <tema>    (ex.: meu-video ou exemplos/bicho)
// O arquivo sai na pasta do vídeo: video.mp4 (ou previa-sem-voz.mp4, sem narração)
import { renderMedia } from "@remotion/renderer";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { MOTOR, barra, prepararVideo } from "./comum.mjs";

const tema = process.argv[2];
const { serveUrl, composition, inputProps, pasta } = await prepararVideo(tema);
const segundos = composition.durationInFrames / composition.fps;
const provisorio = composition.props.dados.provisorio;
const saida = path.join(pasta, provisorio ? "previa-sem-voz.mp4" : "video.mp4");

console.log(`Renderizando ${segundos.toFixed(1)} s de vídeo. Isso pode levar alguns minutos; não feche esta janela.`);
const inicio = Date.now();
let ultimo = -1;
await renderMedia({
  serveUrl,
  composition,
  codec: "h264",
  // 23 em vez do padrão 18: o vídeo fica 3 a 5 vezes menor (fácil de mandar
  // para o celular) e a diferença não aparece depois que a rede recomprime.
  crf: 23,
  outputLocation: saida,
  inputProps,
  imageFormat: "png",
  pixelFormat: "yuv420p",
  chromiumOptions: { gl: "angle" },
  logLevel: "error",
  onProgress: ({ progress }) => {
    const p = Math.floor(progress * 20);
    if (p !== ultimo) {
      ultimo = p;
      process.stdout.write(`\r${barra(progress)}`);
    }
  },
});
// Volume do Reels: o motor mistura a voz um pouco baixo (~-15,5 LUFS). Este
// passe leva o áudio a -14 LUFS sem tocar na imagem.
if (!provisorio) {
  const base = path.join(MOTOR, "node_modules", "@remotion");
  const comp = fs.readdirSync(base).find((d) => d.startsWith("compositor-") && ["ffmpeg.exe", "ffmpeg"].some((n) => fs.existsSync(path.join(base, d, n))));
  const exe = comp ? ["ffmpeg.exe", "ffmpeg"].map((n) => path.join(base, comp, n)).find((f) => fs.existsSync(f)) : null;
  if (exe) {
    const tmp = saida.replace(/\.mp4$/, "_vol.mp4");
    const r = spawnSync(exe, ["-y", "-loglevel", "error", "-i", saida, "-c:v", "copy", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", tmp]);
    if (r.status === 0) fs.renameSync(tmp, saida);
    else fs.rmSync(tmp, { force: true });
  }
}
const min = ((Date.now() - inicio) / 60000).toFixed(1);
console.log(`\n\nPronto em ${min} min: ${path.relative(path.resolve(pasta, "..", ".."), saida)}`);
if (provisorio) console.log("Atenção: este vídeo ainda não tem voz. Coloque narracao.mp3 na pasta e rode o transcrever.");
// Com o vídeo de verdade pronto, a prévia sem voz só confunde o aluno (são dois MP4 parecidos)
const semVoz = path.join(pasta, "previa-sem-voz.mp4");
if (!provisorio && fs.existsSync(semVoz)) {
  fs.rmSync(semVoz);
  console.log("Apaguei a previa-sem-voz.mp4, que não serve mais.");
}
