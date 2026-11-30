import { staticFile } from "remotion";
import { FPS, type Cena, type CenaComTempo, type DadosVideo, type Palavra, type PlanoVideo } from "./tipos";

const PALAVRAS_POR_SEGUNDO = 3;
const FOLGA_FINAL_MS = 900;

// Minúsculas, sem acento e sem pontuação: é assim que as palavras são comparadas.
export const normalizar = (t: string) =>
  t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");

const buscar = async (arquivo: string) => {
  const r = await fetch(staticFile(arquivo));
  return r.ok ? r : null;
};

// Sem narração ainda: cada palavra ganha um tempo proporcional ao tamanho,
// a ~3 palavras por segundo. Serve para a prévia muda.
export const temposProvisorios = (roteiro: string): Palavra[] => {
  const textos = roteiro.split(/\s+/).filter((p) => normalizar(p).length > 0);
  const media = 1000 / PALAVRAS_POR_SEGUNDO;
  const pesoMedio = textos.reduce((s, p) => s + normalizar(p).length + 2, 0) / Math.max(textos.length, 1);
  let cursor = 300;
  return textos.map((texto) => {
    const dur = (media * (normalizar(texto).length + 2)) / pesoMedio;
    // Pausa extra depois de ponto final ou vírgula
    const pausa = /[.!?]$/.test(texto) ? 260 : /[,;:]$/.test(texto) ? 110 : 0;
    const p = { texto, inicio: cursor, fim: cursor + dur };
    cursor += dur + pausa;
    return p;
  });
};

type PalavraWhisper = { text: string; startMs: number; endMs: number };

// Acha em que palavra começa cada cena, procurando o trecho "comeca" no roteiro.
const posicionarCenas = (cenas: Cena[], palavras: Palavra[], totalMs: number): CenaComTempo[] => {
  const norm = palavras.map((p) => normalizar(p.texto));
  let busca = 0;
  const inicios = cenas.map((cena, i) => {
    if (i === 0) return 0;
    if (!cena.comeca) throw new Error(`A cena ${i + 1} (${cena.tipo}) precisa do campo "comeca" com as primeiras palavras da frase.`);
    const alvo = cena.comeca.split(/\s+/).map(normalizar).filter(Boolean);
    for (let k = busca; k <= norm.length - alvo.length; k++) {
      if (alvo.every((a, j) => norm[k + j] === a)) {
        busca = k + 1;
        return palavras[k].inicio;
      }
    }
    throw new Error(
      `Não achei "${cena.comeca}" (cena ${i + 1}) no roteiro depois da cena anterior. Copie as palavras exatamente como estão no roteiro.txt.`,
    );
  });
  return cenas.map((cena, i) => ({
    ...cena,
    indice: i,
    deQuadro: Math.round((inicios[i] / 1000) * FPS),
    ateQuadro: Math.round(((i + 1 < cenas.length ? inicios[i + 1] : totalMs) / 1000) * FPS),
  }));
};

export const carregarVideo = async (tema: string): Promise<DadosVideo> => {
  const planoResp = await buscar(`${tema}/video.json`);
  if (!planoResp) throw new Error(`Não achei o video.json do vídeo "${tema}". Confira o nome da pasta do vídeo.`);
  const plano = (await planoResp.json()) as PlanoVideo;

  const roteiroResp = await buscar(`${tema}/roteiro.txt`);
  if (!roteiroResp) throw new Error(`Não achei o roteiro.txt do vídeo "${tema}".`);
  const roteiro = await roteiroResp.text();

  if (!roteiro.trim()) throw new Error(`O roteiro de "${tema}" está vazio. Escreva o roteiro.txt antes da prévia.`);
  if (!plano.cenas?.length) throw new Error(`O plano de cenas de "${tema}" está vazio. Preencha "cenas" no video.json.`);
  if (plano.cenas[0].tipo !== "gancho") console.warn(`A primeira cena de "${tema}" não é "gancho".`);

  const palavrasResp = await buscar(`${tema}/palavras.json`);
  const temAudio = (await buscar(`${tema}/narracao.mp3`)) !== null;

  let palavras: Palavra[];
  let provisorio = false;
  if (palavrasResp && temAudio) {
    const brutas = (await palavrasResp.json()) as PalavraWhisper[];
    palavras = brutas.map((p) => ({ texto: p.text.trim(), inicio: p.startMs, fim: p.endMs }));
  } else {
    palavras = temposProvisorios(roteiro);
    provisorio = true;
  }

  const totalMs = palavras[palavras.length - 1].fim + FOLGA_FINAL_MS;
  return {
    tema,
    estilo: plano.estilo,
    titulo: plano.titulo,
    cenas: posicionarCenas(plano.cenas.map((c) => ({ ...c, bicho: c.bicho ?? plano.bicho })), palavras, totalMs),
    palavras,
    temAudio,
    provisorio,
    ...(plano.semTexto ? { semTexto: true } : {}),
    duracaoQuadros: Math.ceil((totalMs / 1000) * FPS),
  };
};
