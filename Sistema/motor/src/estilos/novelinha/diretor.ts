// Diretor de cena do estilo NOVELINHA.
// Recebe o plano (cenas3d.json) e o tempo em ms, e devolve:
// quem está em cena, onde, fazendo o quê, e onde a câmera está.
// Tudo é função pura do tempo. Nada de pixel e nada de aleatório.
import type { Acao, Cena3D, DadosNovelinha, SpecElenco, Visema } from "../../nucleo/tiposNovelinha";
import { MARCAS } from "./palcos/barBeto";

export type Ator = {
  id: string;
  spec: SpecElenco;
  pos: [number, number, number];
  giro: number;
  acao: Acao;
  expressao: string;
  falando: boolean;
  visema?: Visema;
  olharYaw: number;
  olharPitch: number;
};

export type Camera3D = { pos: [number, number, number]; alvo: [number, number, number]; fov: number };

export type Estado = {
  cena: Cena3D;
  cenaIndice: number;
  falando: { id: string; quem: string; texto: string } | null;
  atores: Ator[];
  camera: Camera3D;
};

const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);

// "l01" e "l01+0.4" viram milissegundos.
const inicioDe = (de: string, dados: DadosNovelinha): number => {
  const [id, mais] = de.split("+");
  const fala = dados.falas.find((f) => f.id === id);
  const base = fala ? fala.t0 * 1000 : 0;
  const extra = mais ? Number(mais) * 1000 : 0;
  return base + (Number.isFinite(extra) ? extra : 0);
};

export const inicioCena = (cena: Cena3D, dados: DadosNovelinha) => inicioDe(cena.de, dados);

export const indiceCena = (dados: DadosNovelinha, ms: number) => {
  let k = 0;
  for (let i = 0; i < dados.plano.cenas.length; i++) {
    if (ms >= inicioCena(dados.plano.cenas[i], dados) - 1) k = i;
    else break;
  }
  return k;
};

// Fala no ar. Segura 220 ms no fim, para a boca não fechar no meio da palavra.
const falaNoAr = (dados: DadosNovelinha, ms: number) =>
  dados.falas.find((f) => ms >= f.t0 * 1000 && ms < f.t1 * 1000 + 220) ?? null;

const visemaNoAr = (dados: DadosNovelinha, falaId: string, ms: number) =>
  dados.visemas.find((v) => v.fala === falaId && ms >= v.inicio && ms < v.fim);

const suave = (x: number) => {
  const p = clamp(x, 0, 1);
  return p * p * (3 - 2 * p);
};

// Posição no palco: nome da marca (esq, dir, centro...), nunca pixel.
const posicaoDe = (spec: SpecElenco, marca: string | undefined, ordem: number): { pos: [number, number, number]; giro: number } => {
  const m = MARCAS[marca ?? ""] ?? (ordem === 0 ? MARCAS.esq : MARCAS.dir);
  return { pos: [m[0], 0, m[1]], giro: m[2] };
};

const olharPara = (
  de: { pos: [number, number, number]; giro: number },
  alvo: [number, number, number],
): { yaw: number; pitch: number } => {
  const dx = alvo[0] - de.pos[0];
  const dz = alvo[2] - de.pos[2];
  const dy = alvo[1] - 1.52;
  const angulo = Math.atan2(dx, dz);
  let yaw = angulo - de.giro;
  while (yaw > Math.PI) yaw -= Math.PI * 2;
  while (yaw < -Math.PI) yaw += Math.PI * 2;
  return { yaw: clamp(yaw, -0.8, 0.8), pitch: clamp(-dy * 0.22, -0.26, 0.3) };
};

// A câmera: cada tomada é uma posição calculada a partir de quem está em foco.
// `p` é o progresso do push-in (0 a 1).
const tomadaDe = (
  tomada: string,
  foco: { pos: [number, number, number]; giro: number },
  outro: { pos: [number, number, number] } | null,
  p: number,
  ms: number,
): Camera3D => {
  const f = foco.pos;
  const cabeca: [number, number, number] = [f[0], 1.52, f[2]];
  const frente: [number, number, number] = [Math.sin(foco.giro), 0, Math.cos(foco.giro)];
  // Respiração da câmera: sem isso a tomada parece foto. É pequeno de propósito.
  const deriva = Math.sin(ms / 2600) * 0.012;
  const derivaY = Math.sin(ms / 1700 + 1.1) * 0.007;
  let pos: [number, number, number];
  let alvo: [number, number, number];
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
    // Atrás e acima do ouvinte, com um dedo de lado: a nuca dele fica no
    // rodapé e a cara de quem fala fica no meio do quadro.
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
    // Sem segundo ator, "sobre-o-ombro" vira um close.
    pos = [cabeca[0] + frente[0] * 2.1, 1.58, cabeca[2] + frente[2] * 2.1];
    alvo = [cabeca[0] + frente[0] * 0.15, 1.5, cabeca[2] + frente[2] * 0.15];
    fov = 30;
  }

  // Push-in: a câmera anda 7% na direção do alvo, com chegada suave.
  const k = 0.07 * suave(p);
  pos = [pos[0] + (alvo[0] - pos[0]) * k + deriva, pos[1] + (alvo[1] - pos[1]) * k + derivaY, pos[2] + (alvo[2] - pos[2]) * k];
  alvo = [alvo[0] + deriva * 0.4, alvo[1] + derivaY * 0.5, alvo[2]];
  return { pos, alvo, fov };
};

// Câmera do bar quando ninguém está em cena (inserto da narração).
// Entra de longe e empurra até o balcão: o quadro nunca fica congelado.
const cameraDoBar = (p: number, ms: number): Camera3D => {
  const k = suave(p);
  const pos: [number, number, number] = [
    1.0 - 0.05 * k + Math.sin(ms / 2900) * 0.012,
    1.46 - 0.1 * k + Math.sin(ms / 1900 + 0.8) * 0.007 + Math.sin(ms / 1100) * 0.003,
    1.6 - 1.05 * k,
  ];
  return { pos, alvo: [0.9, 1.18 + 0.02 * k, -0.7], fov: 30 };
};

export const estadoNoTempo = (dados: DadosNovelinha, ms: number): Estado => {
  const cenaIndice = indiceCena(dados, ms);
  const cena = dados.plano.cenas[cenaIndice];
  const falando = falaNoAr(dados, ms);
  const visema = falando ? visemaNoAr(dados, falando.id, ms) : undefined;
  const elenco = cena.elenco ?? {};
  const ids = Object.keys(elenco).filter((id) => dados.elenco[id]);
  const posDeAtor = (id: string) => {
    const s = dados.elenco[id];
    const c = elenco[id];
    const pp = posicaoDe(s, c?.marca, ids.indexOf(id));
    return { pos: pp.pos, giro: pp.giro };
  };

  const atores: Ator[] = ids.map((id, ordem) => {
    const spec = dados.elenco[id];
    const cfg = elenco[id];
    const { pos, giro } = posicaoDe(spec, cfg.marca, ordem);
    const euFalo = falando?.quem === id;
    let acao: Acao = cfg.acao ?? "parado";
    if (euFalo && (cfg.acao === undefined || cfg.acao === "parado")) acao = "falando";
    if (!euFalo && (acao === "falando" || acao === "tocar-violao")) acao = "parado";

    // Olhar automático: quem tem alvo olha para ele; senão, para quem fala.
    let alvoOlhar: [number, number, number] = [0, 1.5, 4.5];
    if (cfg.olhar && cfg.olhar !== "camera" && dados.elenco[cfg.olhar]) {
      const p = posDeAtor(cfg.olhar).pos;
      alvoOlhar = [p[0], 1.5, p[2]];
    } else if (falando && falando.quem !== id && dados.elenco[falando.quem]) {
      const p = posDeAtor(falando.quem).pos;
      alvoOlhar = [p[0], 1.5, p[2]];
    }
    const olhar = olharPara({ pos, giro }, alvoOlhar);

    return {
      id,
      spec,
      pos,
      giro,
      acao,
      expressao: cfg.expressao ?? "neutro",
      falando: euFalo,
      visema: euFalo ? visema : undefined,
      olharYaw: olhar.yaw,
      olharPitch: olhar.pitch,
    };
  });

  // Quem a câmera segue: o foco marcado, quem fala, ou o primeiro do elenco.
  const focoId = cena.foco && cena.foco !== "bar" ? cena.foco : falando?.quem;
  const focoAtor = atores.find((a) => a.id === focoId) ?? atores[0];
  const outroAtor = atores.find((a) => a.id !== focoAtor?.id) ?? null;

  const desdeInicio = ms - inicioCena(cena, dados);
  const dur = (cena.camera?.dur ?? 3) * 1000;
  const p = cena.camera?.move === "push-in" ? clamp(desdeInicio / dur, 0, 1) : 0;

  let camera: Camera3D;
  if (cena.foco === "bar" || (!focoAtor && cena.tomada === "inserto")) {
    // O inserto do bar sempre tem um empurrão, mesmo sem push-in marcado.
    const pBar = cena.camera?.move === "push-in" ? p : clamp(desdeInicio / 3200, 0, 1);
    camera = cameraDoBar(pBar, ms);
  } else if (focoAtor) {
    camera = tomadaDe(cena.tomada ?? "duplo-medio", focoAtor, outroAtor, p, ms);
  } else {
    camera = cameraDoBar(clamp(desdeInicio / 3200, 0, 1), ms);
  }

  return {
    cena,
    cenaIndice,
    falando: falando ? { id: falando.id, quem: falando.quem, texto: falando.texto } : null,
    atores,
    camera,
  };
};
