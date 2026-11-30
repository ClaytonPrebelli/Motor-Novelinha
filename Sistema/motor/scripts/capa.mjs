// Gera a capa do vídeo (PNG 1080 x 1920) a partir da cena de abertura.
// Uso: node scripts/capa.mjs <tema> [numero-da-cena]
// Sai na pasta do vídeo, em publicacao/capa.png
import { renderStill } from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";
import { prepararVideo } from "./comum.mjs";

const tema = process.argv[2];
const { serveUrl, composition, inputProps, pasta } = await prepararVideo(tema);
const { cenas } = composition.props.dados;
const escolhida = Number(process.argv[3] ?? 1) - 1;
const cena = cenas[Math.max(0, Math.min(cenas.length - 1, escolhida))];
// Quadro em que as animações de entrada já terminaram
const quadro = Math.min(cena.ateQuadro - 1, cena.deQuadro + 40);
fs.mkdirSync(path.join(pasta, "publicacao"), { recursive: true });
const saida = path.join(pasta, "publicacao", "capa.png");
await renderStill({ serveUrl, composition, frame: quadro, output: saida, inputProps, chromiumOptions: { gl: "angle" }, logLevel: "error" });
console.log(`Capa pronta: publicacao/capa.png (cena ${cena.indice + 1}, ${cena.tipo})`);
