// Renderiza só um pedaço do vídeo, para conferir movimento sem esperar o
// vídeo inteiro. Sai em review/trecho-<de>-<ate>.mp4, com som.
// Uso: node scripts/trecho.mjs <tema> <quadro inicial> <quadro final> [escala]
// Ex.: node scripts/trecho.mjs _testes/piloto-3d 210 285 0.5
import { renderMedia } from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";
import { prepararVideo } from "./comum.mjs";

const [tema, deArg, ateArg, escalaArg] = process.argv.slice(2);
const de = Number(deArg);
const ate = Number(ateArg);
if (!tema || !Number.isFinite(de) || !Number.isFinite(ate) || ate <= de) {
  console.error("Uso: node scripts/trecho.mjs <tema> <quadro inicial> <quadro final> [escala]");
  process.exit(1);
}
const escala = Number(escalaArg ?? 0.5);
const { serveUrl, composition, inputProps, pasta } = await prepararVideo(tema);
const saida = path.join(pasta, "review");
fs.mkdirSync(saida, { recursive: true });
const arquivo = path.join(saida, `trecho-${de}-${ate}.mp4`);

const comeco = Date.now();
console.log(`Renderizando ${((ate - de) / 30).toFixed(1)} s (quadros ${de} a ${ate}) em escala ${escala}...`);
await renderMedia({
  serveUrl,
  composition,
  codec: "h264",
  crf: 26,
  scale: escala,
  frameRange: [de, ate],
  outputLocation: arquivo,
  inputProps,
  chromiumOptions: { gl: "angle" },
  logLevel: "error",
  onProgress: ({ progress }) => {
    process.stdout.write(`\r${Math.round(progress * 100)}%   `);
  },
});
console.log(`\nPronto em ${((Date.now() - comeco) / 1000).toFixed(1)} s: ${arquivo}`);
