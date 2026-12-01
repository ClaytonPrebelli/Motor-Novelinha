// Funções usadas pelos scripts de prévia, render, capa e voz.
import { bundle } from "@remotion/bundler";
import { selectComposition } from "@remotion/renderer";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const MOTOR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const KIT = path.resolve(MOTOR, "..", "..");
export const VIDEOS = path.join(KIT, "Meus Videos");
export const EXEMPLOS = path.join(KIT, "Exemplos");

// "meu-video" → Meus Videos/meu-video; "exemplos/bicho" → Exemplos/bicho
export const pastaDoTema = (tema) => {
  if (!tema) {
    console.error('Diga o nome da pasta do vídeo. Exemplo: node scripts/renderizar.mjs meu-primeiro-video');
    process.exit(1);
  }
  const exemplo = tema.match(/^exemplos?[/\\](.+)$/i);
  const pasta = exemplo ? path.join(EXEMPLOS, exemplo[1]) : path.join(VIDEOS, tema);
  const temPlano = fs.existsSync(path.join(pasta, "video.json"));
  const temNovelinha = fs.existsSync(path.join(pasta, "episodio.json")) && fs.existsSync(path.join(pasta, "cenas3d.json"));
  if (!temPlano && !temNovelinha) {
    const meus = fs.existsSync(VIDEOS) ? fs.readdirSync(VIDEOS).filter((n) => fs.existsSync(path.join(VIDEOS, n, "video.json"))) : [];
    console.error(`Não achei o vídeo "${tema}". Seus vídeos: ${meus.join(", ") || "(nenhum)"}. Exemplos: ${fs.readdirSync(EXEMPLOS).map((n) => "exemplos/" + n).join(", ")}`);
    process.exit(1);
  }
  return pasta;
};

// Nome curto usado dentro do motor (a pasta do vídeo é ligada nele).
const APELIDO = "video";

// Arquivos que o motor lê de cada vídeo (2D e novelinha 3D)
const USADOS = [
  "video.json",
  "roteiro.txt",
  "palavras.json",
  "narracao.mp3",
  "episodio.json",
  "cenas3d.json",
  "elenco.json",
  "audio/falas.json",
  "audio/palavras.json",
  "audio/visemas.json",
  "audio/voz.mp3",
];

// Empacota o motor e lê o vídeo (cenas, tempos e duração). Só os arquivos
// deste vídeo vão para o pacote (numa pasta temporária), para o render não
// copiar todos os vídeos, prévias e MP4 a cada vez.
export const prepararVideo = async (tema) => {
  const pasta = pastaDoTema(tema);
  console.log("Preparando...");
  const publica = fs.mkdtempSync(path.join(os.tmpdir(), "vaif-"));
  fs.mkdirSync(path.join(publica, APELIDO));
  for (const arq of USADOS) {
    const de = path.join(pasta, arq);
    if (!fs.existsSync(de)) continue;
    const para = path.join(publica, APELIDO, arq);
    fs.mkdirSync(path.dirname(para), { recursive: true });
    fs.copyFileSync(de, para);
  }
  const serveUrl = await bundle({ entryPoint: path.join(MOTOR, "src", "index.ts"), publicDir: publica });
  const inputProps = { tema: APELIDO };
  const composition = await selectComposition({ serveUrl, id: "Video", inputProps, chromiumOptions: { gl: "angle" }, logLevel: "error" });
  return { serveUrl, composition, inputProps, pasta };
};

export const barra = (fracao) => {
  const n = Math.round(fracao * 30);
  return `[${"#".repeat(n)}${".".repeat(30 - n)}] ${Math.round(fracao * 100)}%`;
};
