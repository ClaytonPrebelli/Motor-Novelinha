// Cria a pasta de um vídeo novo em "Meus Videos", já com o estilo ativo.
// Uso: node scripts/novo-video.mjs <tema>
// O nome vira algo como "por-que-o-ceu-e-azul" (sem acento e sem espaço).
import fs from "node:fs";
import path from "node:path";
import { KIT, VIDEOS } from "./comum.mjs";

const entrada = process.argv.slice(2).join(" ");
if (!entrada) {
  console.error('Uso: node scripts/novo-video.mjs "nome do vídeo"');
  process.exit(1);
}
const tema = entrada.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const pasta = path.join(VIDEOS, tema);
if (fs.existsSync(pasta)) {
  console.error(`Já existe Meus Videos/${tema}. Escolha outro nome.`);
  process.exit(1);
}

const arqEstilo = path.join(KIT, "estilo-ativo.json");
const estilo = fs.existsSync(arqEstilo) ? JSON.parse(fs.readFileSync(arqEstilo, "utf8")).estilo : "bicho";

fs.mkdirSync(pasta, { recursive: true });
fs.writeFileSync(path.join(pasta, "roteiro.txt"), "");
fs.writeFileSync(path.join(pasta, "video.json"), JSON.stringify({ estilo, titulo: entrada, cenas: [] }, null, 2));
fs.writeFileSync(path.join(pasta, "fontes.md"), `# Fontes — ${entrada}\n\n| Afirmação | Fonte (link) |\n|---|---|\n`);
console.log(`Criei Meus Videos/${tema} (estilo: ${estilo})`);
