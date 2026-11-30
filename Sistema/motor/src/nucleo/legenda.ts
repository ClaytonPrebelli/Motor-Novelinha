import type { Palavra } from "./tipos";

export type Pagina = { palavras: Palavra[]; atual: number };

// Divide a narração em "páginas" curtas de legenda (até `maximo` palavras,
// quebrando também em pontuação) e devolve a página do instante `ms`.
export const paginaAtual = (palavras: Palavra[], ms: number, maximo = 3): Pagina | null => {
  const paginas: Palavra[][] = [];
  let atual: Palavra[] = [];
  for (const p of palavras) {
    atual.push(p);
    if (atual.length >= maximo || /[.!?,;:]$/.test(p.texto)) {
      paginas.push(atual);
      atual = [];
    }
  }
  if (atual.length) paginas.push(atual);

  for (const pag of paginas) {
    const fimPagina = pag[pag.length - 1].fim;
    if (ms >= pag[0].inicio - 60 && ms <= fimPagina + 250) {
      let idx = pag.findIndex((p) => ms < p.fim);
      if (idx === -1) idx = pag.length - 1;
      return { palavras: pag, atual: idx };
    }
  }
  return null;
};

// Tira a pontuação que não deve aparecer na legenda.
export const limpar = (t: string) => t.replace(/[.,;:!?…"“”]/g, "");

// Divide um texto e marca as palavras que estão no destaque.
export const separarDestaque = (texto: string, destaque?: string) => {
  const alvo = (destaque ?? "").toLowerCase().split(/\s+/).filter(Boolean);
  return texto.split(/\s+/).filter(Boolean).map((p) => ({
    texto: p,
    destaque: alvo.includes(limpar(p).toLowerCase()),
  }));
};
