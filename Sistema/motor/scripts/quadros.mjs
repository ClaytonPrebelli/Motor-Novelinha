// Fotos de quadros escolhidos (globais), para revisar um trecho sem renderizar tudo.
// Uso: node scripts/quadros.mjs <tema> 430 445 470   -> review/q-0430.png ...
import { renderStill } from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";
import { prepararVideo } from "./comum.mjs";
const [tema, ...qs] = process.argv.slice(2);
const { serveUrl, composition, inputProps, pasta } = await prepararVideo(tema);
const saida = path.join(pasta, "review");
fs.mkdirSync(saida, { recursive: true });
for (const q of qs.map(Number)) {
  const arquivo = path.join(saida, `q-${String(q).padStart(4, "0")}.png`);
  await renderStill({ serveUrl, composition, frame: q, output: arquivo, inputProps, chromiumOptions: { gl: "angle" }, logLevel: "error", scale: Number(process.env.ESCALA ?? 0.35) });
  console.log(arquivo);
}
