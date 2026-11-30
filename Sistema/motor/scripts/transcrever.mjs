// Alinha a narração ao roteiro: gera palavras.json na pasta do vídeo com o
// tempo de cada palavra. O texto da legenda vem sempre do roteiro.txt; o
// Whisper (reconhecimento de voz que roda no seu computador) só dá os tempos.
//
// Uso (dentro da pasta motor):
//   node scripts/transcrever.mjs preparar    instala o Whisper e baixa o modelo (~500 MB, uma vez só)
//   node scripts/transcrever.mjs <tema>      alinha a narracao.mp3 do vídeo (ex.: meu-video ou exemplos/bicho)

import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { downloadWhisperModel, installWhisperCpp, toCaptions, transcribe } from "@remotion/install-whisper-cpp";
import { MOTOR, pastaDoTema } from "./comum.mjs";

const WHISPER_PATH = path.join(MOTOR, "whisper.cpp");
const WHISPER_VERSION = "1.5.5";
const MODELO = "small";

// O ffmpeg vem junto com o Remotion (pasta do "compositor" do seu sistema).
const acharFfmpeg = () => {
  const base = path.join(MOTOR, "node_modules", "@remotion");
  for (const d of fs.readdirSync(base).filter((n) => n.startsWith("compositor-"))) {
    for (const nome of ["ffmpeg.exe", "ffmpeg"]) {
      const p = path.join(base, d, nome);
      if (fs.existsSync(p)) return p;
    }
  }
  throw new Error("Não achei o ffmpeg do Remotion. Peça ao Claude: prepare o kit.");
};

export const whisperPronto = () => fs.existsSync(path.join(WHISPER_PATH, `ggml-${MODELO}.bin`));

const preparar = async () => {
  await installWhisperCpp({ to: WHISPER_PATH, version: WHISPER_VERSION });
  await downloadWhisperModel({ model: MODELO, folder: WHISPER_PATH });
  console.log("\nWhisper pronto.");
};

const normalizar = (t) => t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");

// Junta os pedaços do Whisper em palavras: um pedaço que começa com espaço
// inicia palavra nova; os demais continuam a palavra anterior.
const juntarPalavras = (captions) => {
  const palavras = [];
  for (const c of captions) {
    if (c.text.startsWith(" ") || palavras.length === 0) {
      palavras.push({ texto: c.text.trim(), inicio: c.startMs, fim: c.endMs });
    } else {
      const ultima = palavras[palavras.length - 1];
      ultima.texto += c.text;
      ultima.fim = c.endMs;
    }
  }
  return palavras.filter((p) => normalizar(p.texto).length > 0);
};

// Pareia roteiro e áudio pela maior sequência de palavras em comum.
const alinhar = (roteiro, ouvidas) => {
  const a = roteiro.map(normalizar);
  const b = ouvidas.map((p) => normalizar(p.texto));
  const n = a.length, m = b.length;
  const dp = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }
  const pares = new Array(n).fill(null);
  let i = 0, j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) { pares[i] = j; i++; j++; }
    else if (dp[i + 1][j] >= dp[i][j + 1]) i++;
    else j++;
  }
  return pares;
};

// Palavras sem par (o Whisper erra algumas, principalmente com acento)
// recebem tempo a partir das vizinhas, proporcional ao tamanho.
const preencherTempos = (roteiro, ouvidas, pares) => {
  const tempos = pares.map((j) => (j === null ? null : { inicio: ouvidas[j].inicio, fim: ouvidas[j].fim }));
  let k = 0;
  while (k < tempos.length) {
    if (tempos[k] !== null) { k++; continue; }
    let fimLacuna = k;
    while (fimLacuna < tempos.length && tempos[fimLacuna] === null) fimLacuna++;
    const jAntes = k > 0 ? pares[k - 1] : -1;
    const jDepois = fimLacuna < tempos.length ? pares[fimLacuna] : ouvidas.length;
    const ouvidasLacuna = ouvidas.slice(jAntes + 1, jDepois);
    const qtd = fimLacuna - k;
    if (ouvidasLacuna.length === qtd) {
      for (let x = 0; x < qtd; x++) tempos[k + x] = { inicio: ouvidasLacuna[x].inicio, fim: ouvidasLacuna[x].fim };
    } else {
      const antes = ouvidasLacuna[0]?.inicio ?? (k > 0 ? tempos[k - 1].fim : 0);
      const depois = ouvidasLacuna[ouvidasLacuna.length - 1]?.fim ?? (fimLacuna < tempos.length ? tempos[fimLacuna].inicio : antes + 400 * qtd);
      const pesos = roteiro.slice(k, fimLacuna).map((p) => normalizar(p).length + 1);
      const total = pesos.reduce((s, p) => s + p, 0);
      let cursor = antes;
      for (let x = 0; x < qtd; x++) {
        const dur = ((depois - antes) * pesos[x]) / total;
        tempos[k + x] = { inicio: cursor, fim: cursor + dur };
        cursor += dur;
      }
    }
    k = fimLacuna;
  }
  return tempos;
};

const transcrever = async (tema) => {
  const pasta = pastaDoTema(tema);
  const mp3 = path.join(pasta, "narracao.mp3");
  const wav = path.join(pasta, "narracao.wav");
  const roteiroTxt = path.join(pasta, "roteiro.txt");
  for (const arquivo of [mp3, roteiroTxt]) {
    if (!fs.existsSync(arquivo)) throw new Error(`Arquivo não encontrado: ${path.basename(arquivo)} na pasta do vídeo "${tema}"`);
  }
  if (!whisperPronto()) throw new Error("O Whisper ainda não foi instalado. Rode: node scripts/transcrever.mjs preparar");

  // O Whisper precisa de WAV 16 kHz, mono, 16 bits
  const conversao = spawnSync(acharFfmpeg(), ["-y", "-loglevel", "error", "-i", mp3, "-ar", "16000", "-ac", "1", "-c:a", "pcm_s16le", wav], { stdio: "inherit" });
  if (conversao.status !== 0) throw new Error("Não consegui converter o áudio. O arquivo narracao.mp3 está corrompido?");

  console.log("Ouvindo a narração (pode levar 1 a 3 minutos)...");
  const saida = await transcribe({ inputPath: wav, whisperPath: WHISPER_PATH, whisperCppVersion: WHISPER_VERSION, model: MODELO, modelFolder: WHISPER_PATH, tokenLevelTimestamps: true, language: "pt", printOutput: false });
  const { captions } = toCaptions({ whisperCppOutput: saida });
  fs.rmSync(wav, { force: true });

  const roteiro = fs.readFileSync(roteiroTxt, "utf8").split(/\s+/).filter((p) => normalizar(p).length > 0);
  const ouvidas = juntarPalavras(captions);
  const pares = alinhar(roteiro, ouvidas);
  const tempos = preencherTempos(roteiro, ouvidas, pares);
  const palavras = roteiro.map((texto, i) => ({
    text: i === 0 ? texto : ` ${texto}`,
    startMs: Math.round(tempos[i].inicio),
    endMs: Math.round(tempos[i].fim),
    timestampMs: Math.round((tempos[i].inicio + tempos[i].fim) / 2),
    confidence: pares[i] === null ? 0 : 1,
  }));
  fs.writeFileSync(path.join(pasta, "palavras.json"), JSON.stringify(palavras, null, 2));

  const semPar = pares.filter((p) => p === null).length;
  const duracao = palavras[palavras.length - 1].endMs / 1000;
  console.log(`\nRoteiro: ${roteiro.length} palavras · reconhecidas: ${roteiro.length - semPar} · estimadas: ${semPar}`);
  console.log(`Duração da narração: ${duracao.toFixed(1)} s${duracao < 25 ? "  (ATENÇÃO: curto; o formato pede uns 30 s)" : duracao > 45 ? "  (ATENÇÃO: longo; o formato pede uns 30 s)" : ""}`);
  if (semPar > roteiro.length * 0.25) console.log("Muitas palavras não bateram. Confira se o MP3 é mesmo deste roteiro.");
};

const arg = process.argv[2];
if (!arg) {
  console.error("Uso: node scripts/transcrever.mjs preparar | <tema>");
  process.exit(1);
}
try {
  await (arg === "preparar" ? preparar() : transcrever(arg));
} catch (e) {
  console.error(`\nERRO: ${e.message}`);
  process.exit(1);
}
