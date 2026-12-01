// Cria a pasta de um piloto 3D a partir de um episódio do motor 2D.
// Copia falas e palavras até o tempo pedido, corta o áudio da voz e monta o
// elenco.json a partir de "Minha Serie/personagens". Não mexe no episódio original.
// Uso: node scripts/piloto-3d.mjs ep05-dia5 _testes/piloto-3d 20.2
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { KIT, VIDEOS } from "./comum.mjs";

const [origem, destino, segundosArg] = process.argv.slice(2);
if (!origem || !destino) {
  console.error("Uso: node scripts/piloto-3d.mjs <episodio> <_testes/pasta> [segundos]");
  process.exit(1);
}
const limite = Number(segundosArg || 20);
const de = path.join(VIDEOS, origem);
const para = path.join(VIDEOS, destino);
if (!fs.existsSync(path.join(de, "audio", "falas.json"))) {
  console.error(`Não achei ${path.relative(KIT, path.join(de, "audio", "falas.json"))}.`);
  process.exit(1);
}
fs.mkdirSync(path.join(para, "audio"), { recursive: true });

// ---------- falas e palavras até o limite ----------
const fj = JSON.parse(fs.readFileSync(path.join(de, "audio", "falas.json"), "utf8"));
const falas = fj.falas.filter((f) => f.t0 < limite);
const ids = new Set(falas.map((f) => f.id));
fs.writeFileSync(
  path.join(para, "audio", "falas.json"),
  JSON.stringify({ duracao: limite, origem: `piloto 3D de ${origem}; corte em ${limite} s`, falas }, null, 1),
);

const palavras = JSON.parse(fs.readFileSync(path.join(de, "audio", "palavras.json"), "utf8")).filter(
  ([, , fim, id]) => ids.has(id) && fim <= limite,
);
fs.writeFileSync(path.join(para, "audio", "palavras.json"), JSON.stringify(palavras));

// ---------- voz cortada no mesmo ponto ----------
const ffmpeg = path.join(KIT, "Sistema", "motor-2d", "node_modules", "ffmpeg-static", process.platform === "win32" ? "ffmpeg.exe" : "ffmpeg");
const r = spawnSync(ffmpeg, ["-y", "-v", "error", "-i", path.join(de, "audio", "voz.mp3"), "-t", String(limite), "-c:a", "libmp3lame", "-q:a", "4", path.join(para, "audio", "voz.mp3")], { encoding: "utf8" });
if (r.status !== 0) {
  console.error(r.stderr || "Falha ao cortar a voz com ffmpeg.");
  process.exit(1);
}

// ---------- elenco a partir dos personagens da série ----------
const pastaPersonagens = path.join(KIT, "Minha Serie", "personagens");
const elenco = {};
for (const nome of fs.readdirSync(pastaPersonagens)) {
  if (!nome.endsWith(".json")) continue;
  const p = JSON.parse(fs.readFileSync(path.join(pastaPersonagens, nome), "utf8"));
  const id = nome.replace(/\.json$/, "");
  elenco[id] = {
    id,
    nome: p.nome,
    pele: p.pele,
    cabelo: p.cabelo,
    roupa: p.roupa,
    calca: p.calca,
    sapato: p.sapato,
    altura: p.altura ?? 1,
    porte: p.porte ?? 1,
    temperamento: p.papel === "protagonista" ? "agita as mãos" : "contido",
  };
}
fs.writeFileSync(path.join(para, "elenco.json"), JSON.stringify(elenco, null, 1));

// ---------- textos de apoio (não sobrescreve o cenas3d.json escrito à mão) ----------
for (const arquivo of ["roteiro.txt", "episodio.json"]) {
  const o = path.join(de, arquivo);
  if (fs.existsSync(o)) fs.copyFileSync(o, path.join(para, arquivo));
}

console.log(`Piloto pronto em Meus Videos/${destino}`);
console.log(`${falas.length} falas, ${palavras.length} palavras, ${limite} s de voz.`);
if (!fs.existsSync(path.join(para, "cenas3d.json"))) console.log("Falta escrever o cenas3d.json desta pasta.");
