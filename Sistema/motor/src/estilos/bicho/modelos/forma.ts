import * as THREE from "three";

// Corpo contínuo: uma "mangueira" de seções (anéis) ao longo de um caminho,
// suavizada por Catmull-Rom. Cada seção tem centro, meia-largura e meias-
// alturas diferentes em cima e embaixo (costas retas, barriga funda).

export type V3 = [number, number, number];

export type Secao = {
  readonly c: V3;
  readonly w: number; // meia-largura (lado)
  readonly ht: number; // meia-altura para cima
  readonly hb: number; // meia-altura para baixo
  readonly n?: number; // superelipse: 2 = elipse, maior = mais quadrado
};

// s: 0..1 ao longo do caminho; ang: 0 = lado +x, PI/2 = em cima
export type CorFn = (s: number, ang: number, p: THREE.Vector3) => THREE.Color;

const cr = (p0: number, p1: number, p2: number, p3: number, t: number) =>
  0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t);

const suavizar = (s: Secao[], porTrecho: number): Secao[] => {
  if (s.length < 3) return s;
  const out: Secao[] = [];
  for (let i = 0; i < s.length - 1; i++) {
    const a = s[Math.max(0, i - 1)];
    const b = s[i];
    const c = s[i + 1];
    const d = s[Math.min(s.length - 1, i + 2)];
    for (let k = 0; k < porTrecho; k++) {
      const t = k / porTrecho;
      out.push({
        c: [0, 1, 2].map((e) => cr(a.c[e], b.c[e], c.c[e], d.c[e], t)) as unknown as V3,
        w: Math.max(0.001, cr(a.w, b.w, c.w, d.w, t)),
        ht: Math.max(0.001, cr(a.ht, b.ht, c.ht, d.ht, t)),
        hb: Math.max(0.001, cr(a.hb, b.hb, c.hb, d.hb, t)),
        n: cr(a.n ?? 2, b.n ?? 2, c.n ?? 2, d.n ?? 2, t),
      });
    }
  }
  out.push(s[s.length - 1]);
  return out;
};

const sp = (v: number, e: number) => Math.sign(v) * Math.pow(Math.abs(v), e);

export type OpcoesLoft = {
  readonly lados?: number;
  readonly porTrecho?: number;
  readonly cor: CorFn;
  // Direção usada como "cima" do anel (troque para caminhos verticais)
  readonly ref?: V3;
};

export const loft = (secoes: Secao[], { lados = 30, porTrecho = 6, cor, ref = [0, 1, 0] }: OpcoesLoft) => {
  const an = suavizar(secoes, porTrecho);
  const n = an.length;
  const pos: number[] = [];
  const cores: number[] = [];
  const idx: number[] = [];
  const R = new THREE.Vector3(...ref);
  const C = (i: number) => new THREE.Vector3(...an[Math.max(0, Math.min(n - 1, i))].c);
  const p = new THREE.Vector3();
  let upAnterior: THREE.Vector3 | null = null;
  for (let i = 0; i < n; i++) {
    const T = C(i + 1).sub(C(i - 1)).normalize();
    let up = R.clone().sub(T.clone().multiplyScalar(T.dot(R)));
    if (up.lengthSq() < 1e-6 && upAnterior) up = upAnterior.clone();
    up.normalize();
    upAnterior = up;
    const lado = new THREE.Vector3().crossVectors(up, T).normalize();
    const a = an[i];
    const e = 2 / (a.n ?? 2);
    for (let j = 0; j < lados; j++) {
      const ang = (j / lados) * Math.PI * 2;
      const cx = sp(Math.cos(ang), e) * a.w;
      const sy = Math.sin(ang);
      const cy = sp(sy, e) * (sy > 0 ? a.ht : a.hb);
      p.set(...a.c).addScaledVector(lado, cx).addScaledVector(up, cy);
      pos.push(p.x, p.y, p.z);
      const k = cor(i / (n - 1), ang, p);
      cores.push(k.r, k.g, k.b);
    }
  }
  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < lados; j++) {
      const a = i * lados + j;
      const b = i * lados + ((j + 1) % lados);
      const c = (i + 1) * lados + j;
      const d = (i + 1) * lados + ((j + 1) % lados);
      idx.push(a, b, c, b, d, c);
    }
  }
  // Tampas: um vértice no centro de cada ponta
  const tampa = (i: number, fim: boolean) => {
    const centro = pos.length / 3;
    const c = an[i].c;
    pos.push(...c);
    const k = cor(fim ? 1 : 0, Math.PI / 2, new THREE.Vector3(...c));
    cores.push(k.r, k.g, k.b);
    for (let j = 0; j < lados; j++) {
      const a = i * lados + j;
      const b = i * lados + ((j + 1) % lados);
      if (fim) idx.push(centro, a, b);
      else idx.push(centro, b, a);
    }
  };
  tampa(0, false);
  tampa(n - 1, true);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(cores, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
};

// Mistura suave de 0 a 1 entre a e b
export const passo = (a: number, b: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export const misturar = (a: THREE.Color, b: THREE.Color, t: number) => a.clone().lerp(b, Math.max(0, Math.min(1, t)));
