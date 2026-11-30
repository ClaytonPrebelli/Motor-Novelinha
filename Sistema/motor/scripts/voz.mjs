// Gera a narração do vídeo com a voz grátis que vem no Método (Kokoro), a
// partir do roteiro.txt, e salva narracao.mp3 na pasta do vídeo (-14 LUFS,
// o volume do Reels). Roda no processador; a primeira vez baixa a voz (~330 MB).
//
// Uso (da pasta do Método):
//   node Sistema/motor/scripts/voz.mjs <tema> [voz] [velocidade]
//   node Sistema/motor/scripts/voz.mjs amostras        três amostras curtas em Meus Videos/_amostras-de-voz
// Vozes: pm_alex (padrão), pf_dora, pm_santa. Velocidade padrão 1.1.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { KIT, MOTOR, pastaDoTema } from "./comum.mjs";

const VOZ = path.join(KIT, "Sistema", "voz");
const PY = path.join(VOZ, ".venv", "Scripts", "python.exe");
const VOZES = ["pm_alex", "pf_dora", "pm_santa"];

const acharFfmpeg = () => {
  const base = path.join(MOTOR, "node_modules", "@remotion");
  for (const d of fs.readdirSync(base).filter((n) => n.startsWith("compositor-"))) {
    for (const nome of ["ffmpeg.exe", "ffmpeg"]) {
      const p = path.join(base, d, nome);
      if (fs.existsSync(p)) return p;
    }
  }
  throw new Error("Não achei o ffmpeg do motor. Peça ao Claude: prepare o kit.");
};

if (!fs.existsSync(PY)) {
  console.error("A voz grátis ainda não está instalada. Peça ao Claude: prepare o kit.");
  process.exit(1);
}

const env = { ...process.env, HF_HOME: path.join(VOZ, "modelos"), HF_HUB_DISABLE_TELEMETRY: "1", HF_HUB_DISABLE_SYMLINKS_WARNING: "1", PYTHONWARNINGS: "ignore", PYTHONIOENCODING: "utf-8" };

const gerar = (texto, voz, velocidade, destino) => {
  const tmp = path.join(path.dirname(destino), "_bruto.wav");
  const txt = path.join(path.dirname(destino), "_texto.txt");
  fs.writeFileSync(txt, texto, "utf8");
  const r = spawnSync(PY, ["-I", path.join(VOZ, "kokoro.py"), "--arquivo", txt, "--voz", voz, "--velocidade", String(velocidade), "--saida", tmp], { env, encoding: "utf8" });
  fs.rmSync(txt, { force: true });
  if (r.status !== 0) {
    console.error(r.stderr?.slice(-1500));
    console.error("A voz falhou. Peça ao Claude: deu erro na voz.");
    process.exit(1);
  }
  const f = spawnSync(acharFfmpeg(), ["-y", "-hide_banner", "-loglevel", "error", "-i", tmp, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "44100", "-ac", "1", "-b:a", "192k", destino], { encoding: "utf8" });
  fs.rmSync(tmp, { force: true });
  if (f.status !== 0) {
    console.error(f.stderr);
    process.exit(1);
  }
  const info = (r.stdout.trim().split("\n").pop() ?? "").trim();
  console.log(`Pronto: ${destino}\n${info}`);
};

const tema = process.argv[2];
if (tema === "amostras") {
  const pasta = path.join(KIT, "Meus Videos", "_amostras-de-voz");
  fs.mkdirSync(pasta, { recursive: true });
  const frase = "Você é uma vaca. Mas calma, é elogio. Esse é o seu superpoder.";
  for (const v of VOZES) gerar(frase, v, 1.1, path.join(pasta, `${v}.mp3`));
  process.exit(0);
}
const voz = process.argv[3] ?? "pm_alex";
if (!VOZES.includes(voz)) {
  console.error(`Voz "${voz}" não existe. Escolha: ${VOZES.join(", ")}`);
  process.exit(1);
}
const pasta = pastaDoTema(tema);
const roteiro = path.join(pasta, "roteiro.txt");
if (!fs.existsSync(roteiro)) {
  console.error(`Falta o roteiro.txt em ${pasta}`);
  process.exit(1);
}
gerar(fs.readFileSync(roteiro, "utf8"), voz, Number(process.argv[4] ?? 1.1), path.join(pasta, "narracao.mp3"));
