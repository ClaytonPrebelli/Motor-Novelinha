// Biblioteca de ícones 2D (caixa de 100 x 100). Cada forma tem um papel:
// "a" = cor principal, "b" = cor secundária, "c" = detalhe. Cada estilo pinta
// os papéis com a própria paleta. Para criar um ícone novo, siga o mesmo formato.

export type Forma = { d: string; papel: "a" | "b" | "c" };

const circ = (cx: number, cy: number, r: number) =>
  `M${cx - r},${cy} a${r},${r} 0 1,0 ${2 * r},0 a${r},${r} 0 1,0 ${-2 * r},0 Z`;
const ret = (x: number, y: number, w: number, h: number, r = 0) =>
  `M${x + r},${y} h${w - 2 * r} q${r},0 ${r},${r} v${h - 2 * r} q0,${r} ${-r},${r} h${-(w - 2 * r)} q${-r},0 ${-r},${-r} v${-(h - 2 * r)} q0,${-r} ${r},${-r} Z`;

export const ICONES: Record<string, Forma[]> = {
  lampada: [
    { d: circ(50, 40, 27), papel: "a" },
    { d: ret(38, 63, 24, 8, 2), papel: "b" },
    { d: ret(40, 73, 20, 7, 2), papel: "b" },
    { d: ret(44, 82, 12, 6, 2), papel: "c" },
  ],
  lua: [{ d: "M60 12 A38 38 0 1 0 88 66 A29 29 0 1 1 60 12 Z", papel: "a" }],
  coracao: [
    { d: "M50 88 C20 66 8 48 8 33 C8 19 20 10 31 10 C40 10 46 15 50 22 C54 15 60 10 69 10 C80 10 92 19 92 33 C92 48 80 66 50 88 Z", papel: "a" },
    { d: circ(30, 30, 6), papel: "b" },
  ],
  raio: [{ d: "M58 6 L22 56 L46 56 L40 94 L78 40 L54 40 Z", papel: "a" }],
  moeda: [
    { d: circ(50, 50, 40), papel: "a" },
    { d: circ(50, 50, 30), papel: "b" },
    { d: ret(45, 30, 10, 40, 3), papel: "c" },
  ],
  relogio: [
    { d: circ(50, 50, 40), papel: "a" },
    { d: circ(50, 50, 32), papel: "b" },
    { d: ret(47, 24, 6, 29, 3), papel: "c" },
    { d: ret(47, 47, 24, 6, 3), papel: "c" },
  ],
  gota: [
    { d: "M50 6 C50 6 18 46 18 64 A32 32 0 0 0 82 64 C82 46 50 6 50 6 Z", papel: "a" },
    { d: circ(37, 64, 7), papel: "b" },
  ],
  fogo: [
    { d: "M50 4 C60 26 82 36 82 60 A32 32 0 0 1 18 60 C18 44 30 36 35 22 C40 34 46 40 50 40 C50 28 45 18 50 4 Z", papel: "a" },
    { d: "M50 50 C57 60 65 64 65 75 A15 15 0 0 1 35 75 C35 66 44 62 50 50 Z", papel: "b" },
  ],
  planeta: [
    { d: "M8 60 C6 48 92 32 92 44 C94 56 8 72 8 60 Z", papel: "b" },
    { d: circ(50, 50, 27), papel: "a" },
    { d: "M23 56 C40 52 64 46 77 41 L78 46 C64 51 40 57 24 61 Z", papel: "b" },
  ],
  casa: [
    { d: "M8 50 L50 12 L92 50 Z", papel: "b" },
    { d: ret(20, 46, 60, 44, 2), papel: "a" },
    { d: ret(43, 62, 14, 28, 2), papel: "c" },
  ],
  celular: [
    { d: ret(27, 4, 46, 92, 9), papel: "c" },
    { d: ret(32, 13, 36, 66, 3), papel: "a" },
    { d: circ(50, 87, 3.5), papel: "b" },
  ],
  sol: [
    // 8 raios: triângulos com a ponta a 46 e a base a 30 do centro
    ...Array.from({ length: 8 }, (_, i): Forma => {
      const a = (i * Math.PI) / 4, cos = Math.cos(a), sin = Math.sin(a);
      const ponta = `${50 + cos * 46},${50 + sin * 46}`;
      const b1 = `${50 + cos * 30 - sin * 7},${50 + sin * 30 + cos * 7}`;
      const b2 = `${50 + cos * 30 + sin * 7},${50 + sin * 30 - cos * 7}`;
      return { d: `M${ponta} L${b1} L${b2} Z`, papel: "b" };
    }),
    { d: circ(50, 50, 24), papel: "a" },
  ],
  estrela: [{ d: "M50 6 L61 38 L95 38 L67 58 L78 92 L50 72 L22 92 L33 58 L5 38 L39 38 Z", papel: "a" }],
  dinheiro: [
    { d: ret(6, 24, 88, 52, 6), papel: "a" },
    { d: circ(50, 50, 14), papel: "b" },
    { d: circ(18, 50, 4), papel: "c" },
    { d: circ(82, 50, 4), papel: "c" },
  ],
  alerta: [
    { d: "M50 8 L94 88 L6 88 Z", papel: "a" },
    { d: ret(45, 34, 10, 30, 4), papel: "c" },
    { d: circ(50, 75, 6), papel: "c" },
  ],
};

export const iconeOuPadrao = (nome?: string) => (nome && ICONES[nome]) || null;
