// O que o Claude escreve no video.json de cada vídeo e o que o motor
// calcula a partir disso. Tempos em milissegundos; quadros a 30 por segundo.
import type { DadosNovelinha } from "./tiposNovelinha";

export const FPS = 30;
export const LARGURA = 1080;
export const ALTURA = 1920;

export type NomeEstilo = "bicho" | "novelinha" | "manchete" | "papel" | "raio-x" | "miniatura";

export type TipoCena = "gancho" | "numero" | "lista" | "frase" | "objeto" | "final";

export type Rotulo = { texto: string; detalhe?: string };

// Uma cena do plano. "comeca" é o trecho do roteiro em que a cena entra
// (as primeiras palavras da frase); a primeira cena sempre começa no zero.
export type Cena = {
  tipo: TipoCena;
  comeca?: string;
  texto?: string;
  destaque?: string;
  etiqueta?: string;
  valor?: number | string;
  prefixo?: string;
  sufixo?: string;
  subtexto?: string;
  numero?: number;
  objeto?: string;
  rotulos?: Rotulo[];
  // Só no estilo BICHO: qual bicho aparece e o que ele está fazendo
  bicho?: string;
  acao?: string;
  // Só no BICHO, cena "objeto": onde a câmera chega perto ("cabeca", "corpo" ou "pes")
  parte?: string;
  // Só na cena "bote" da traíra: quadro (contado do início da cena) em que ela ataca
  quadroBote?: number;
  // Quadros-chave da cena (contados do início dela), por nome: ex. { "pum": 11 }
  quadros?: Record<string, number>;
};

export type PlanoVideo = {
  estilo: NomeEstilo;
  titulo: string;
  bicho?: string; // bicho padrão do vídeo (estilo BICHO)
  cenas: Cena[];
  // Opcional (desligado por padrão): renderiza só a imagem 3D, sem título, cartão, legenda, selo nem áudio
  semTexto?: boolean;
};

export type Palavra = { texto: string; inicio: number; fim: number };

export type CenaComTempo = Cena & { indice: number; deQuadro: number; ateQuadro: number };

export type DadosVideo = {
  tema: string;
  estilo: NomeEstilo;
  titulo: string;
  cenas: CenaComTempo[];
  palavras: Palavra[];
  temAudio: boolean;
  provisorio: boolean;
  semTexto?: boolean;
  duracaoQuadros: number;
  // Estilo NOVELINHA: elenco, falas, visemas e plano 3D
  novelinha?: DadosNovelinha;
  // Arquivo de voz dentro da pasta do vídeo (padrão: narracao.mp3)
  audioArquivo?: string;
};

export type PropsVideo = { tema: string; dados?: DadosVideo };
