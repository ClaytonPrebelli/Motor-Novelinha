// Tipos do estilo NOVELINHA (boneco 3D). Lê os mesmos dados do motor 2D:
// roteiro.txt, audio/falas.json, audio/palavras.json e episodio.json,
// mais o plano de cenas 3D (cenas3d.json) e o elenco (elenco.json).

export type Fala = { id: string; quem: string; texto: string; t0: number; t1: number };

export type FormaBoca = "A" | "E" | "I" | "O" | "U" | "FV" | "FECHADA";
export type Visema = { inicio: number; fim: number; forma: FormaBoca; abre: number; larg: number; fala: string };

export type Acao =
  | "parado"
  | "falando"
  | "andando"
  | "sentar"
  | "levantar"
  | "dar-de-ombros"
  | "apontar"
  | "raiva"
  | "susto"
  | "comemorar"
  | "rir"
  | "tocar-violao"
  | "contar-dinheiro"
  | "cruzar-bracos"
  | "bater-na-mesa";

export type ElencoCena = {
  marca?: string;
  acao?: Acao;
  olhar?: string; // id de outro personagem ou "camera"
  expressao?: string;
};

export type Cena3D = {
  de: string; // "l01" ou "l01+0.4"
  palco?: string;
  tomada?: string; // geral | duplo-medio | close | sobre-o-ombro | plongee | contra-plongee | inserto
  elenco?: Record<string, ElencoCena>;
  // Quem a câmera segue quando ninguém fala (id de personagem ou "bar")
  foco?: string;
  camera?: { move?: "push-in" | "parada"; dur?: number };
};

export type Plano3D = { cenas: Cena3D[] };

// Placar que o HUD mostra. O saldo só muda na fala marcada em "eventos".
export type HudNovelinha = {
  dia: number;
  caixaInicial: number;
  bares: number;
  totalBares: number;
  eventos: { fala: string; soma: number }[];
};

export type SpecElenco = {
  id: string;
  nome: string;
  pele: string;
  cabelo: { estilo: string; cor: string };
  roupa: { tipo?: string; cor: string; avental?: string; emblema?: string };
  calca: string;
  sapato: { cor: string };
  altura?: number;
  porte?: number;
  temperamento?: string;
};

export type DadosNovelinha = {
  falas: Fala[];
  visemas: Visema[];
  plano: Plano3D;
  elenco: Record<string, SpecElenco>;
  duracao: number;
  hud: HudNovelinha;
};
