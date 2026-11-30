// Tira uma foto (PNG) do meio de cada cena para revisar antes do render.
// Uso: node scripts/previa.mjs <tema>       (ex.: meu-video ou exemplos/bicho)
// As fotos vão para a pasta do vídeo, em previa/cena-01.png, cena-02.png...
import { renderStill } from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";
import { prepararVideo } from "./comum.mjs";

const tema = process.argv[2];
const { serveUrl, composition, inputProps, pasta } = await prepararVideo(tema);
const saida = path.join(pasta, "previa");
fs.rmSync(saida, { recursive: true, force: true });
fs.mkdirSync(saida, { recursive: true });
const { cenas, provisorio } = composition.props.dados;

for (const c of cenas) {
  // Um pouco depois do meio, quando as animações de entrada já terminaram
  const quadro = Math.min(c.ateQuadro - 1, c.deQuadro + Math.max(18, Math.round((c.ateQuadro - c.deQuadro) * 0.55)));
  const arquivo = path.join(saida, `cena-${String(c.indice + 1).padStart(2, "0")}.png`);
  await renderStill({ serveUrl, composition, frame: quadro, output: arquivo, inputProps, chromiumOptions: { gl: "angle" }, logLevel: "error" });
  console.log(`Cena ${c.indice + 1} (${c.tipo}) -> previa/${path.basename(arquivo)}`);
}
console.log(`\n${cenas.length} prévias prontas em ${path.relative(path.resolve(pasta, "..", ".."), saida)}`);
console.log(`Duração: ${(composition.durationInFrames / composition.fps).toFixed(1)} s${provisorio ? " (tempos provisórios: ainda sem narração)" : ""}`);
