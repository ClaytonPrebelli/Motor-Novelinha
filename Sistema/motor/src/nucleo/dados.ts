import { staticFile } from "remotion";
import { FPS, type Cena, type CenaComTempo, type DadosVideo, type Palavra, type PlanoVideo } from "./tipos";
import type { DadosNovelinha, Fala, HudNovelinha, Plano3D, SpecElenco, Visema } from "./tiposNovelinha";
import { gerarVisemas } from "../estilos/novelinha/boca";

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

// Estilo NOVELINHA: o episódio do motor 2D vira um filme 3D contínuo.
// Uma "cena" só (a duração toda); quem manda no palco e na câmera é o cenas3d.json.
type EpisodioMin = {
  titulo?: string;
  dia?: number;
  caixaAnterior?: number;
  caixa?: number;
  progresso?: number;
  caixaPorFala?: { inicial?: number; eventos?: { fala: string; soma: number }[] };
};

const carregarNovelinha = async (tema: string, ep: EpisodioMin): Promise<DadosVideo> => {
  const falasResp = await buscar(`${tema}/audio/falas.json`);
  if (!falasResp) throw new Error(`Não achei ${tema}/audio/falas.json. Gere a voz antes da prévia 3D.`);
  const fj = (await falasResp.json()) as { duracao: number; falas: Fala[] };

  const planoResp = await buscar(`${tema}/cenas3d.json`);
  if (!planoResp) throw new Error(`Não achei ${tema}/cenas3d.json. O estilo novelinha precisa do plano de cenas 3D.`);
  const plano = (await planoResp.json()) as Plano3D;
  if (!plano.cenas?.length) throw new Error(`O cenas3d.json de "${tema}" está vazio.`);

  const elencoResp = await buscar(`${tema}/elenco.json`);
  if (!elencoResp) throw new Error(`Não achei ${tema}/elenco.json (cores e medidas do elenco).`);
  const elenco = (await elencoResp.json()) as Record<string, SpecElenco>;

  const palavrasResp = await buscar(`${tema}/audio/palavras.json`);
  const palavrasCruas = palavrasResp ? ((await palavrasResp.json()) as [string, number, number, string][]) : [];
  const palavras: Palavra[] = palavrasCruas.map(([texto, inicio, fim]) => ({ texto, inicio: inicio * 1000, fim: fim * 1000 }));

  // A boca sai das próprias palavras; um visemas.json pronto, se existir, manda.
  const visResp = await buscar(`${tema}/audio/visemas.json`);
  const visemas = visResp ? ((await visResp.json()) as Visema[]) : gerarVisemas(fj.falas, palavrasCruas);
  if (!visemas.length) console.warn(`Sem palavras em "${tema}": a boca fica fechada.`);

  const hud: HudNovelinha = {
    dia: ep.dia ?? 1,
    caixaInicial: ep.caixaPorFala?.inicial ?? ep.caixaAnterior ?? 0,
    bares: Math.max(0, Math.round((ep.progresso ?? 0) / 10)),
    totalBares: 10,
    eventos: ep.caixaPorFala?.eventos ?? [],
  };

  const duracaoQuadros = Math.ceil((fj.duracao + 0.6) * FPS);
  return {
    tema,
    estilo: "novelinha",
    titulo: ep.titulo || tema,
    cenas: [{ tipo: "final", indice: 0, deQuadro: 0, ateQuadro: duracaoQuadros }],
    palavras,
    temAudio: true,
    provisorio: false,
    duracaoQuadros,
    audioArquivo: "audio/voz.mp3",
    novelinha: { falas: fj.falas, visemas, plano, elenco, duracao: fj.duracao, hud },
  };
};

export const carregarVideo = async (tema: string): Promise<DadosVideo> => {
  // Primeiro procura o plano 2D: assim os vídeos do estilo bicho não pagam
  // nenhuma consulta extra.
  const planoResp = await buscar(`${tema}/video.json`);
  if (!planoResp) {
    // Sem video.json: pode ser um episódio com plano 3D (estilo NOVELINHA).
    const cenas3dResp = await buscar(`${tema}/cenas3d.json`);
    if (!cenas3dResp) {
      throw new Error(`Não achei o video.json do vídeo "${tema}". Confira o nome da pasta do vídeo.`);
    }
    const episodioResp = await buscar(`${tema}/episodio.json`);
    if (!episodioResp) throw new Error(`Achei cenas3d.json em "${tema}", mas falta o episodio.json (dia, caixa, título).`);
    return carregarNovelinha(tema, await episodioResp.json());
  }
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
