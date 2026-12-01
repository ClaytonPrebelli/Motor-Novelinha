// Confere o enquadramento sem abrir imagem: projeta a cabeça, o queixo e os
// pés de cada personagem no quadro da câmera de cada cena e avisa o que saiu
// fora ou encostou no HUD/legenda. Espelha a matemática de
// src/estilos/novelinha/diretor.ts (é ferramenta de conferência, não render).
// Uso: node scripts/conferir-enquadramento.mjs _testes/piloto-3d
import fs from "node:fs";
import path from "node:path";
import { VIDEOS } from "./comum.mjs";

const tema = process.argv[2] || "_testes/piloto-3d";
const pasta = path.join(VIDEOS, tema);
const falas = JSON.parse(fs.readFileSync(path.join(pasta, "audio", "falas.json"), "utf8")).falas;
const plano = JSON.parse(fs.readFileSync(path.join(pasta, "cenas3d.json"), "utf8"));
const elenco = JSON.parse(fs.readFileSync(path.join(pasta, "elenco.json"), "utf8"));

const LARGURA = 1080;
const ALTURA = 1920;
const ASPECTO = LARGURA / ALTURA;
const MARCAS = {
  esq: [-0.55, 0.6, 0.3],
  dir: [0.55, 0.6, -0.3],
  centro: [0, 0.55, 0],
  fundo: [-0.4, -1.2, 0.1],
  balcao: [0.9, -1.45, -0.2],
  porta: [1.7, 0.2, -0.5],
};

const sub = (a, b) => a.map((v, i) => v - b[i]);
const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a) => {
  const m = Math.hypot(...a) || 1;
  return a.map((v) => v / m);
};
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const suave = (x) => {
  const p = clamp(x, 0, 1);
  return p * p * (3 - 2 * p);
};

const tomadaDe = (tomada, foco, outro, p, ms) => {
  const f = foco.pos;
  const cabeca = [f[0], 1.52, f[2]];
  const frente = [Math.sin(foco.giro), 0, Math.cos(foco.giro)];
  const deriva = Math.sin(ms / 2600) * 0.012;
  let pos;
  let alvo;
  let fov = 32;
  if (tomada === "geral") {
    pos = [0, 1.35, 7.2];
    alvo = [0, 0.85, 0.4];
    fov = 32;
  } else if (tomada === "duplo-medio") {
    pos = [0, 1.42, 6.4];
    alvo = [0, 0.92, 0.45];
    fov = 32;
  } else if (tomada === "close") {
    pos = [cabeca[0] + frente[0] * 2.1, 1.58, cabeca[2] + frente[2] * 2.1];
    alvo = [cabeca[0] + frente[0] * 0.15, 1.5, cabeca[2] + frente[2] * 0.15];
    fov = 30;
  } else if (tomada === "sobre-o-ombro" && outro) {
    const dx = f[0] - outro.pos[0];
    const dz = f[2] - outro.pos[2];
    const d = Math.hypot(dx, dz) || 1;
    pos = [outro.pos[0] - (dx / d) * 1.2 - (dz / d) * 0.26, 1.62, outro.pos[2] - (dz / d) * 1.2 + (dx / d) * 0.26];
    alvo = cabeca;
    fov = 42;
  } else if (tomada === "plongee") {
    pos = [f[0] * 0.5, 2.9, f[2] + 2.9];
    alvo = [f[0] * 0.5, 1.25, f[2]];
    fov = 34;
  } else if (tomada === "contra-plongee") {
    pos = [f[0], 0.6, f[2] + 3.2];
    alvo = [f[0], 1.35, f[2]];
    fov = 40;
  } else if (tomada === "inserto") {
    pos = [f[0] + 0.3, 1.2, f[2] + 1.0];
    alvo = [f[0], 1.0, f[2] + 0.2];
    fov = 28;
  } else {
    pos = [cabeca[0] + frente[0] * 2.1, 1.58, cabeca[2] + frente[2] * 2.1];
    alvo = [cabeca[0] + frente[0] * 0.15, 1.5, cabeca[2] + frente[2] * 0.15];
    fov = 30;
  }
  const k = 0.07 * suave(p);
  pos = [pos[0] + (alvo[0] - pos[0]) * k + deriva, pos[1] + (alvo[1] - pos[1]) * k, pos[2] + (alvo[2] - pos[2]) * k];
  return { pos, alvo, fov };
};

// Projeta um ponto do mundo e devolve onde ele cai no quadro (% da altura/largura).
const projetar = (cam, ponto) => {
  const f = norm(sub(cam.alvo, cam.pos));
  const r = norm(cross(f, [0, 1, 0]));
  const u = cross(r, f);
  const rel = sub(ponto, cam.pos);
  const z = dot(rel, f);
  const x = dot(rel, r);
  const y = dot(rel, u);
  const t = Math.tan((cam.fov * Math.PI) / 360);
  const ndcX = x / (z * t * ASPECTO);
  const ndcY = y / (z * t);
  return { x: ((ndcX + 1) / 2) * 100, y: ((1 - ndcY) / 2) * 100, z };
};

const inicio = (de) => {
  const [id, mais] = de.split("+");
  const f = falas.find((x) => x.id === id);
  return (f ? f.t0 : 0) + (mais ? Number(mais) : 0);
};

for (const cena of plano.cenas) {
  const ids = Object.keys(cena.elenco || {}).filter((id) => elenco[id]);
  const atores = ids.map((id, ordem) => {
    const m = MARCAS[cena.elenco[id].marca] || (ordem === 0 ? MARCAS.esq : MARCAS.dir);
    return { id, pos: [m[0], 0, m[1]], giro: m[2] };
  });
  const falando = falas.find((f) => Math.abs(f.t0 - inicio(cena.de)) < 0.01) ?? falas.find((f) => inicio(cena.de) >= f.t0 && inicio(cena.de) < f.t1);
  const focoId = cena.foco && cena.foco !== "bar" ? cena.foco : falando?.quem;
  const foco = atores.find((a) => a.id === focoId) || atores[0];
  const outro = atores.find((a) => a.id !== foco?.id) || null;
  const desde = 0;
  const p = cena.camera?.move === "push-in" ? clamp(desde / ((cena.camera?.dur ?? 3) * 1000), 0, 1) : 0;
  const ms = inicio(cena.de) * 1000;
  const cam = cena.foco === "bar" || (!foco && cena.tomada === "inserto")
    ? { pos: [0.95, 1.52, 0.5], alvo: [0.9, 1.16, -0.7], fov: 30 }
    : tomadaDe(cena.tomada || "duplo-medio", foco, outro, p, ms);
  console.log(`\n${cena.de.padEnd(10)} ${String(cena.tomada).padEnd(14)} foco=${foco?.id ?? "-"}`);
  for (const a of atores) {
    const h = elenco[a.id]?.altura ?? 1;
    const topo = projetar(cam, [a.pos[0], 1.79 * h, a.pos[2]]);
    const olhos = projetar(cam, [a.pos[0], 1.54 * h, a.pos[2]]);
    const pes = projetar(cam, [a.pos[0], 0.02, a.pos[2]]);
    const esq = projetar(cam, [a.pos[0] - 0.28, 1.0 * h, a.pos[2]]);
    const dir = projetar(cam, [a.pos[0] + 0.28, 1.0 * h, a.pos[2]]);
    const fora = (v) => (v < 0 || v > 100 ? " FORA" : "");
    console.log(
      `  ${a.id.padEnd(10)} topo ${topo.y.toFixed(0)}%  olhos ${olhos.y.toFixed(0)}%  pes ${pes.y.toFixed(0)}%  x ${esq.x.toFixed(0)}-${dir.x.toFixed(0)}%${fora(topo.y)}${fora(pes.y)}`,
    );
  }
}
console.log("\nFaixa segura: olhos entre 22% e 62% da altura. HUD ocupa 9-17%. Legenda fica em 84%.");
