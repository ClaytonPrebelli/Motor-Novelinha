// Boca por sílaba: transforma as palavras de audio/palavras.json em visemas.
// É função pura (sem relógio e sem aleatório): o mesmo áudio gera sempre
// a mesma sequência, então o render do Remotion pode pular quadros à vontade.
import type { Fala, FormaBoca, Visema } from "../../nucleo/tiposNovelinha";

type PalavraCrua = [texto: string, inicio: number, fim: number, fala: string];

const limpar = (t: string) =>
  t
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z]/g, "");

const FORMA: Record<string, FormaBoca> = {
  a: "A",
  e: "E",
  i: "I",
  o: "O",
  u: "U",
  f: "FV",
  v: "FV",
  m: "FECHADA",
  b: "FECHADA",
  p: "FECHADA",
};

// [quanto abre, largura da boca]
const BOCA: Record<FormaBoca, [number, number]> = {
  A: [0.95, 1.12],
  E: [0.62, 1.18],
  I: [0.4, 1.28],
  O: [0.8, 0.78],
  U: [0.48, 0.66],
  FV: [0.16, 1.0],
  FECHADA: [0, 1],
};

// Peso de cada letra no tempo da palavra: vogal ocupa mais que consoante.
const peso = (letra: string) => (FORMA[letra] && "aeiou".includes(letra) ? 1.15 : FORMA[letra] === "FECHADA" ? 0.85 : 0.55);

export const gerarVisemas = (falas: Fala[], palavras: PalavraCrua[]): Visema[] => {
  const visemas: Visema[] = [];
  for (const fala of falas) {
    const minhas = palavras.filter(([, , , id]) => id === fala.id).sort((a, b) => a[1] - b[1]);
    for (const [texto, inicio, fim] of minhas) {
      const letras = limpar(texto).split("");
      if (!letras.length) continue;
      const total = Math.max(0.04, fim - inicio);
      const soma = letras.reduce((s, l) => s + peso(l), 0);
      let cursor = inicio;
      let anterior: Visema | null = null;
      let i = 0;
      for (const letra of letras) {
        const forma = FORMA[letra] ?? "E";
        const fatia = (peso(letra) / soma) * total;
        const [abre, larg] = BOCA[forma];
        const novo: Visema = {
          inicio: Math.round(cursor * 1000),
          fim: Math.round((cursor + fatia) * 1000),
          forma,
          // Variação pequena e determinística para não parecer metrônomo.
          abre: abre * (0.9 + ((i * 37) % 5) * 0.03),
          larg,
          fala: fala.id,
        };
        if (anterior && anterior.forma === forma && novo.inicio - anterior.fim <= 20) {
          anterior.fim = novo.fim;
        } else {
          visemas.push(novo);
          anterior = novo;
        }
        cursor += fatia;
        i += 1;
      }
      // Fecha a boca no fim da palavra, como numa fala de verdade.
      if (anterior && anterior.forma !== "FECHADA" && fim - 0.045 > inicio) {
        visemas.push({
          inicio: Math.round((fim - 0.04) * 1000),
          fim: Math.round(fim * 1000),
          forma: "FECHADA",
          abre: 0,
          larg: 1,
          fala: fala.id,
        });
      }
    }
  }
  return visemas.sort((a, b) => a.inicio - b.inicio);
};
