// Procura o MP3 mais recente na pasta Downloads e copia como
// narracao.mp3 na pasta do vídeo. Assim o aluno não precisa mover arquivos.
// Uso: node scripts/pegar-audio.mjs <tema>
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pastaDoTema } from "./comum.mjs";

const tema = process.argv[2];
const pasta = pastaDoTema(tema);
const downloads = path.join(os.homedir(), "Downloads");
if (!fs.existsSync(downloads)) {
  console.error(`Não achei a pasta Downloads (${downloads}). Salve o MP3 direto na pasta do vídeo com o nome narracao.mp3`);
  process.exit(1);
}

const mp3s = fs
  .readdirSync(downloads)
  .filter((n) => n.toLowerCase().endsWith(".mp3"))
  .map((n) => ({ n, t: fs.statSync(path.join(downloads, n)).mtimeMs }))
  .sort((a, b) => b.t - a.t);

if (!mp3s.length) {
  console.error("Não há nenhum MP3 na pasta Downloads. Baixe a narração no ElevenLabs e tente de novo.");
  process.exit(1);
}
const maisNovo = mp3s[0];
const minutos = (Date.now() - maisNovo.t) / 60000;
fs.copyFileSync(path.join(downloads, maisNovo.n), path.join(pasta, "narracao.mp3"));
console.log(`Copiei "${maisNovo.n}" (baixado há ${minutos < 1 ? "menos de 1" : Math.round(minutos)} min) para a pasta do vídeo como narracao.mp3`);
if (minutos > 60) console.log("ATENÇÃO: esse arquivo tem mais de 1 hora. Confirme se é a narração certa.");
