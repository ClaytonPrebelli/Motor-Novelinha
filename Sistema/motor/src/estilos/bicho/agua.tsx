import { ThreeCanvas } from "@remotion/three";
import { useMemo } from "react";
import * as THREE from "three";
import { aleatorio } from "../../nucleo/anim";
import { Camera } from "../../nucleo/Camera";
import { ALTURA, LARGURA, type CenaComTempo } from "../../nucleo/tipos";
import { passo, type V3 } from "./modelos/forma";
import { Lambari, Traira, useGeo } from "./modelos/Traira";

// Fundo de lagoa: lodo, plantas balançando, galho caído, raios de sol e
// partículas em suspensão. "turvo" escurece a água (lagoa sem oxigênio).

export const CORES_AGUA = {
  limpa: { topo: "#7cc2ad", meio: "#3f8676", fundo: "#183a35", neblina: "#3f8676" },
  turva: { topo: "#9a9a52", meio: "#566435", fundo: "#232a15", neblina: "#566435" },
};

const CHAO = -0.45;

const Chao: React.FC = () => {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(30, 30, 120, 120);
    g.rotateX(-Math.PI / 2);
    const p = g.attributes.position;
    const cores: number[] = [];
    const lodo = new THREE.Color("#5e5134"), areia = new THREE.Color("#8f8058"), escuro = new THREE.Color("#3b3220");
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i);
      p.setY(i, 0.06 * Math.sin(x * 1.3) * Math.cos(z * 1.1) + 0.025 * Math.sin(x * 3.7 + z * 2.3));
      const n = Math.sin(x * 2.1 + Math.sin(z * 1.7) * 2) * Math.cos(z * 2.6 - x * 0.7);
      const k = lodo.clone().lerp(areia, passo(-0.2, 0.8, n)).lerp(escuro, passo(0.3, 0.9, Math.sin(x * 5.3) * Math.sin(z * 4.9)) * 0.5);
      cores.push(k.r, k.g, k.b);
    }
    g.setAttribute("color", new THREE.Float32BufferAttribute(cores, 3));
    g.computeVertexNormals();
    return g;
  }, []);
  const pedras = useMemo(
    () =>
      Array.from({ length: 22 }, (_, i) => {
        const a = aleatorio(i + 300) * Math.PI * 2;
        const r = 1.4 + aleatorio(i + 340) * 4;
        return { x: Math.cos(a) * r, z: Math.sin(a) * r - 0.5, s: 0.08 + aleatorio(i + 380) * 0.22, rot: aleatorio(i + 420) * 3 };
      }),
    [],
  );
  return (
    <group position={[0, CHAO, 0]}>
      <mesh geometry={geo} receiveShadow>
        <meshStandardMaterial vertexColors roughness={1} />
      </mesh>
      {pedras.map((e, i) => (
        <mesh key={i} position={[e.x, e.s * 0.3, e.z]} scale={[e.s, e.s * 0.6, e.s]} rotation={[0, e.rot, 0]} castShadow receiveShadow>
          <dodecahedronGeometry args={[1, 0]} />
          <meshStandardMaterial color={i % 2 ? "#4f5a3c" : "#5d5a48"} flatShading roughness={1} />
        </mesh>
      ))}
    </group>
  );
};

// Galho velho caído no fundo, ao lado da traíra
const Galho: React.FC = () => (
  <group position={[0.62, CHAO + 0.12, -0.15]} rotation={[0.04, 0.12, 0]}>
    <mesh rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.07, 0.1, 2.8, 10]} />
      <meshStandardMaterial color="#3a2b1a" roughness={1} />
    </mesh>
    <mesh position={[0.18, 0.12, 0.6]} rotation={[Math.PI / 2, 0, -0.9]} castShadow>
      <cylinderGeometry args={[0.025, 0.04, 0.6, 7]} />
      <meshStandardMaterial color="#35281a" roughness={1} />
    </mesh>
    <mesh position={[-0.12, 0.1, -0.7]} rotation={[Math.PI / 2, 0, 0.8]} castShadow>
      <cylinderGeometry args={[0.02, 0.035, 0.5, 7]} />
      <meshStandardMaterial color="#35281a" roughness={1} />
    </mesh>
  </group>
);

type Folha = { x: number; z: number; h: number; w: number; a: number; ph: number; curva: number; tom: number };

const folhasBase = (): Folha[] => {
  const out: Folha[] = [];
  let i = 0;
  while (out.length < 130 && i < 2000) {
    i++;
    const x = (aleatorio(i) - 0.5) * 10;
    const z = (aleatorio(i + 999) - 0.5) * 9 - 0.8;
    // Deixa livre a área onde a traíra nada e caça
    if (Math.abs(x) < 0.5 && z > -1.6 && z < 2.3) continue;
    out.push({ x, z, h: 0.7 + aleatorio(i + 77) * 1.8, w: 0.035 + aleatorio(i + 55) * 0.05, a: aleatorio(i + 33) * Math.PI, ph: aleatorio(i + 11) * 6.28, curva: (aleatorio(i + 22) - 0.5) * 0.8, tom: aleatorio(i + 44) });
  }
  // Moita perto da traíra (ela fica "no meio das plantas")
  for (let k = 0; k < 26; k++) {
    const a = (k / 26) * Math.PI * 2;
    const r = 0.75 + aleatorio(k + 5000) * 0.6;
    const x = Math.cos(a) * r * 0.9;
    const z = Math.sin(a) * r * 1.4 - 0.1;
    if ((z > 0.8 || z < -0.5) && Math.abs(x) < 0.8) continue;
    out.push({ x, z, h: 0.5 + aleatorio(k + 5100) * 1.0, w: 0.04 + aleatorio(k + 5200) * 0.04, a: aleatorio(k + 5300) * Math.PI, ph: aleatorio(k + 5400) * 6.28, curva: (aleatorio(k + 5500) - 0.5) * 0.9, tom: aleatorio(k + 5600) });
  }
  return out;
};

const Plantas: React.FC<{ q: number; semFrente?: boolean }> = ({ q, semFrente = false }) => {
  // semFrente: tira as folhas entre a traíra e uma câmera de frente (foto da capa)
  const folhas = useMemo(() => folhasBase().filter((f) => !semFrente || !(f.z > 1.0 && f.x > -0.4 && f.x < 1.6)), [semFrente]);
  const SEG = 8;
  const geo = useGeo(() => {
    const pos: number[] = [];
    const cor: number[] = [];
    const idx: number[] = [];
    const escura = new THREE.Color("#1f4a22"), clara = new THREE.Color("#7fb04a"), amarela = new THREE.Color("#a7b448");
    folhas.forEach((f) => {
      const b = pos.length / 3;
      const px = Math.cos(f.a), pz = Math.sin(f.a);
      const nx = -pz, nz = px;
      const balanco = f.curva + Math.sin(q / 28 + f.ph) * 0.18;
      const ponta = clara.clone().lerp(amarela, f.tom * 0.6);
      for (let s = 0; s <= SEG; s++) {
        const t = s / SEG;
        const off = balanco * t * t * f.h * 0.45;
        const cx = f.x + nx * off, cz = f.z + nz * off;
        const y = CHAO + t * f.h;
        const meia = (f.w * (1 - t * 0.85)) / 2;
        pos.push(cx - px * meia, y, cz - pz * meia, cx + px * meia, y, cz + pz * meia);
        const k = escura.clone().lerp(ponta, t);
        cor.push(k.r, k.g, k.b, k.r, k.g, k.b);
        if (s < SEG) {
          const a = b + s * 2;
          idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
        }
      }
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(cor, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }, [q]);
  return (
    <mesh geometry={geo} castShadow receiveShadow>
      <meshStandardMaterial vertexColors side={THREE.DoubleSide} roughness={0.75} />
    </mesh>
  );
};

const Raios: React.FC<{ q: number; forca: number }> = ({ q, forca }) => (
  <group>
    {Array.from({ length: 6 }, (_, i) => {
      const x = -2.5 + i * 1.1 + Math.sin(q / 60 + i) * 0.15;
      return (
        <mesh key={i} position={[x, 2.2, -1.5 + (i % 3) * 0.9]} rotation={[0.08, 0, 0.18 + i * 0.03]}>
          <cylinderGeometry args={[0.18, 0.55, 6, 16, 1, true]} />
          <meshBasicMaterial color="#e9fff0" transparent opacity={(0.035 + 0.02 * Math.sin(q / 23 + i * 2)) * forca} depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} fog={false} />
        </mesh>
      );
    })}
  </group>
);

const Particulas: React.FC<{ q: number; n: number; cor: string }> = ({ q, n, cor }) => {
  const geo = useGeo(() => {
    const pos: number[] = [];
    for (let i = 0; i < n; i++) {
      const y = ((aleatorio(i + 7000) * 3 + q * 0.0012 * (0.5 + aleatorio(i + 7100))) % 3) + CHAO;
      pos.push((aleatorio(i + 7200) - 0.5) * 6 + Math.sin(q / 40 + i) * 0.05, y, (aleatorio(i + 7300) - 0.5) * 6);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    return g;
  }, [q, n]);
  return (
    <points geometry={geo}>
      <pointsMaterial color={cor} size={0.018} transparent opacity={0.55} sizeAttenuation depthWrite={false} />
    </points>
  );
};

// Nuvem de lodo levantada pelo bote
const Poeira: React.FC<{ centro: V3; abre: number }> = ({ centro, abre }) => {
  const geo = useGeo(() => {
    const pos: number[] = [];
    for (let i = 0; i < 90; i++) {
      const a = aleatorio(i + 8000) * Math.PI * 2, b = (aleatorio(i + 8100) - 0.5) * Math.PI;
      const r = (0.08 + aleatorio(i + 8200) * 0.5) * abre;
      pos.push(centro[0] + Math.cos(a) * Math.cos(b) * r, centro[1] + Math.sin(b) * r * 0.6, centro[2] + Math.sin(a) * Math.cos(b) * r);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    return g;
  }, [abre, centro[0], centro[1], centro[2]]);
  if (abre <= 0) return null;
  return (
    <points geometry={geo}>
      <pointsMaterial color="#b9ad84" size={0.03} transparent opacity={0.7 * (1 - passo(0.6, 1.4, abre))} depthWrite={false} />
    </points>
  );
};

const lerp3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

// Plano de cada ação: câmera (de → até, push-in lento) e o que o bicho faz.
type Plano = { de: V3; ate: V3; alvo: V3; fov?: number };

export const CenaAgua: React.FC<{ cena: CenaComTempo; q: number }> = ({ cena, q }) => {
  const acao = cena.acao ?? "encarando";
  const D = Math.max(1, cena.ateQuadro - cena.deQuadro);
  const t = Math.min(1, q / D);
  const ease = passo(0, 1, t) * 0.5 + t * 0.5;
  const espelho = cena.indice > 5 ? -1 : 1;
  const turvo = acao === "hipoxia" || acao === "zen" || acao === "coracao";
  const cores = turvo ? CORES_AGUA.turva : CORES_AGUA.limpa;

  // Traíra: valores padrão (nada parada, quase sem ondular)
  let tPos: V3 = [0, 0, 0];
  let giro = 0;
  let fase = q * 0.18;
  let amp = 0.03;
  let boca = 0.08 + 0.05 * Math.sin(q / 9);
  let nad = 0.6;
  let dentes = 0;
  let plano: Plano = { de: [1.35 * espelho, 0.38, 4.3], ate: [1.0 * espelho, 0.28, 3.4], alvo: [0, 0, 0.45] };
  const lambaris: { pos: V3; giro: number; fase: number; rola?: number; escala?: number }[] = [];
  let poeira: { centro: V3; abre: number } | null = null;
  let tremor = 0;
  let raioX = 0;
  let batimento = 0;
  let respiro = 0;

  // Cardume ao longe, em todas as cenas
  for (let k = 0; k < 5; k++) {
    const vx = 0.25 + aleatorio(k + 900) * 0.2;
    const x = ((-3 + aleatorio(k + 910) * 6 + q * vx * 0.02 + 6) % 6) - 3;
    lambaris.push({ pos: [x, 0.5 + aleatorio(k + 920) * 1.2, -3.2 - aleatorio(k + 930) * 1.5], giro: Math.PI / 2, fase: q * 0.5 + k, escala: 0.38 });
  }

  if (acao === "encarando") {
    giro = -0.35 * espelho;
    amp = 0.05;
    tPos = [0, 0, q * 0.003];
    boca = 0.2 + 0.18 * Math.max(0, Math.sin(q / 10));
  } else if (acao === "costas") {
    amp = 0.1;
    fase = q * 0.3;
    tPos = [0, 0, q * 0.006];
    plano = { de: [0.75, 1.85, -2.7], ate: [0.6, 1.5, -2.1], alvo: [0, -0.08, 0.35 + q * 0.006] };
  } else if (acao === "boca") {
    boca = passo(0, 10, q) * (0.8 + 0.1 * Math.sin(q / 6));
    dentes = passo(4, 14, q);
    plano = { de: [1.05, 0.22, 2.15], ate: [0.85, 0.17, 1.8], alvo: [0, -0.08, 0.66], fov: 30 };
  } else if (acao === "espreita") {
    amp = 0.01;
    nad = 0.3;
    boca = 0.05;
    plano = { de: [3.1, 0.22, 1.0], ate: [2.65, 0.17, 0.85], alvo: [0, -0.02, 0.45] };
  } else if (acao === "parada") {
    amp = 0.008;
    nad = 0.2;
    boca = 0.04;
    tPos = [0, -0.1, 0];
    plano = { de: [-3.7, 0.65, 1.1], ate: [-3.15, 0.52, 0.9], alvo: [0.2, -0.15, 0.2] };
  } else if (acao === "presa") {
    amp = 0.01;
    boca = 0.06;
    const x = 1.25 * (1 - passo(0, 0.65, t));
    const z = 1.45 + 0.9 * passo(0.45, 1, t);
    const dx = -1.25 * (passo(0, 0.65, t + 0.01) - passo(0, 0.65, t));
    const dz = 0.9 * (passo(0.45, 1, t + 0.01) - passo(0.45, 1, t));
    lambaris.push({ pos: [x, 0.04, z], giro: Math.atan2(dx, dz || 1e-6), fase: q * 0.6 });
    plano = { de: [0.55, 0.38, -0.75], ate: [0.45, 0.33, -0.4], alvo: [0, 0.0, 1.9] };
  } else if (acao === "bote") {
    const S = cena.quadroBote ?? 13; // quadro do ataque (na palavra do bote)
    const avanço = 0.45 * passo(S, S + 5, q);
    tPos = [0, 0, avanço];
    boca = passo(S - 3, S + 2, q) * (1 - passo(S + 6, S + 11, q)) + 0.12 * passo(S + 14, S + 22, q) * Math.max(0, Math.sin(q / 4));
    amp = 0.02 + 0.12 * passo(S - 2, S, q) * (1 - passo(S + 5, S + 14, q));
    fase = q * 0.7;
    giro = 0.08 * passo(S - 4, S, q);
    if (q < S + 5) lambaris.push({ pos: [-0.12 + q * 0.004, 0.0, 1.32], giro: Math.PI / 2, fase: q * 0.5 });
    poeira = { centro: [0, -0.3, 1.25], abre: passo(S + 3, S + 30, q) * 1.5 };
    tremor = passo(S + 4, S + 5, q) * (1 - passo(S + 5, S + 12, q));
    plano = { de: [2.1, 0.2, 1.9], ate: [1.95, 0.17, 1.75], alvo: [0, -0.02, 1.25] };
  } else if (acao === "hipoxia") {
    amp = 0.012;
    boca = 0.1 + 0.12 * (0.5 + 0.5 * Math.sin(q / 7));
    plano = { de: [-2.15, 0.42, 2.85], ate: [-1.75, 0.33, 2.35], alvo: [0, 0.05, 0.3] };
    // Lambaris passando mal, de barriga para cima perto da superfície
    lambaris.push({ pos: [-0.9 + q * 0.002, 1.25, -0.8], giro: 1.2, fase: 0, rola: Math.PI * 0.9 });
    lambaris.push({ pos: [0.7, 1.45 + Math.sin(q / 30) * 0.02, -1.4], giro: -0.6, fase: 0, rola: Math.PI });
  } else if (acao === "inocente") {
    // Cara de inocente: de frente, boca fechada, cabeça balançando de leve
    boca = 0;
    amp = 0.02;
    giro = 0.45 - 0.55 * passo(0, 1, t) + 0.06 * Math.sin(q / 9);
    plano = { de: [1.2, 0.17, 2.15], ate: [0.98, 0.13, 1.85], alvo: [0, 0.0, 0.55] };
  } else if (acao === "zen") {
    // Respirada funda: boca e corpo abrem devagar, como quem conta até dez
    respiro = 0.5 - 0.5 * Math.cos((q / 42) * Math.PI * 2);
    boca = 0.05 + 0.4 * respiro;
    amp = 0.006;
    nad = 0.15;
    plano = { de: [-1.35, 0.22, 1.75], ate: [-1.1, 0.18, 1.45], alvo: [0, 0.0, 0.5] };
    lambaris.push({ pos: [-0.9 + q * 0.002, 1.25, -0.8], giro: 1.2, fase: 0, rola: Math.PI * 0.9 });
    lambaris.push({ pos: [0.7, 1.45 + Math.sin(q / 30) * 0.02, -1.4], giro: -0.6, fase: 0, rola: Math.PI });
  } else if (acao === "coracao") {
    // Raio X: pele translúcida e o coração batendo cada vez mais devagar
    raioX = passo(0, 8, q);
    amp = 0.004;
    nad = 0.1;
    boca = 0.06;
    for (let k = 0; k < q; k++) batimento += (1.9 - 1.4 * passo(0, 1, k / D)) / 30;
    plano = { de: [-2.7, 0.18, 1.0], ate: [-2.25, 0.14, 0.85], alvo: [0, -0.08, 0.35] };
  } else if (acao === "capa") {
    // Foto da capa: bicho inteiro no recorte 3:4, de 3/4 pela frente, dentes à mostra
    giro = 0.02;
    amp = 0.05;
    fase = 2.2;
    boca = 0.42;
    dentes = 0.35;
    plano = { de: [0.85, 0.5, 3.25], ate: [0.85, 0.5, 3.25], alvo: [0, -0.08, 0.15] };
  } else if (acao === "sorriso") {
    boca = passo(6, 22, q) * 0.7;
    dentes = passo(10, 24, q) * 0.6;
    amp = 0.04;
    plano = { de: [0.45, 0.26, 3.5], ate: [0.35, 0.16, 2.7], alvo: [0, 0, 0.4] };
  }

  const pc = lerp3(plano.de, plano.ate, ease);
  const sacode: V3 = [Math.sin(q * 2.1) * 0.03 * tremor, Math.cos(q * 2.7) * 0.02 * tremor, 0];

  return (
    <ThreeCanvas width={LARGURA} height={ALTURA} style={{ position: "absolute", inset: 0 }} gl={{ antialias: true, alpha: true }} shadows>
      <Camera pos={[pc[0] + sacode[0], pc[1] + sacode[1], pc[2]]} alvo={plano.alvo} fov={plano.fov ?? 32} />
      <fog attach="fog" args={[cores.neblina, turvo ? 0.8 : 1.8, turvo ? 6 : 10]} />
      <hemisphereLight args={[turvo ? "#d8d9a0" : "#d2f2e6", "#3a3a22", 0.95]} />
      <directionalLight position={[1.5, 8, 2.5]} intensity={turvo ? 1.0 : 1.8} color="#f6ffe8" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-4} shadow-camera-right={4} shadow-camera-top={4} shadow-camera-bottom={-4} />
      <directionalLight position={[-2, 2, -4]} intensity={0.9} color="#a8e6ff" />
      <Chao />
      <Galho />
      <Plantas q={q} semFrente={acao === "capa"} />
      <Raios q={q} forca={turvo ? 0.3 : 1} />
      <Particulas q={q} n={turvo ? 700 : 220} cor={turvo ? "#c9c08a" : "#e3f2e6"} />
      {poeira ? <Poeira centro={poeira.centro} abre={poeira.abre} /> : null}
      <Traira pos={tPos} giro={giro} fase={fase} amp={amp} boca={boca} nadadeiras={nad} destaqueDentes={dentes} raioX={raioX} batimento={batimento} respiro={respiro} />
      {lambaris.map((l, i) => (
        <Lambari key={i} pos={l.pos} giro={l.giro} fase={l.fase} rola={l.rola} escala={l.escala} />
      ))}
    </ThreeCanvas>
  );
};
