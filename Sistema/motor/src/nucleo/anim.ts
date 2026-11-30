import { Easing, interpolate, spring } from "remotion";
import { FPS } from "./tipos";

// Entrada com mola (0 → 1) começando `atraso` quadros depois.
export const mola = (quadro: number, atraso = 0, rigidez = 180) =>
  spring({ frame: quadro - atraso, fps: FPS, config: { damping: 14, stiffness: rigidez, mass: 0.7 } });

export const suave = (quadro: number, de: number, ate: number) =>
  interpolate(quadro, [de, ate], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });

// Arredonda o quadro para baixo em passos: dá o "jeitinho" de stop-motion.
export const posterizar = (quadro: number, passo = 3) => Math.floor(quadro / passo) * passo;

// Número pseudoaleatório estável a partir de uma semente.
export const aleatorio = (semente: number) => {
  const x = Math.sin(semente * 9301 + 49297) * 233280;
  return x - Math.floor(x);
};

// Conta até o valor nos primeiros quadros da cena.
export const contar = (valor: number, quadro: number, duracao = 20) => {
  const t = interpolate(quadro, [2, duracao], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const casas = Number.isInteger(valor) ? 0 : 1;
  return (valor * t).toLocaleString("pt-BR", { minimumFractionDigits: casas, maximumFractionDigits: casas });
};
