import { ThreeCanvas } from "@remotion/three";
import { useMemo } from "react";
import * as THREE from "three";
import { aleatorio } from "../../nucleo/anim";
import { Camera } from "../../nucleo/Camera";
import { ALTURA, LARGURA, type CenaComTempo } from "../../nucleo/tipos";
import { loft, misturar, passo, type Secao, type V3 } from "./modelos/forma";
import { Gamba } from "./modelos/Gamba";
import { useGeo } from "./modelos/Traira";

// Quintal no fim de tarde para o gambá (o diretor trocou a noite em 08/11):
// grama, cerca de madeira, lixeira, poste apagado, sol baixo dourado, árvores e moitas. Câmera em push-in por plano.

export const CORES_TARDE = { topo: "#a9b9e6", meio: "#ffc48e", fundo: "#ffb47c", neblina: "#f3c79c" };

const Chao: React.FC = () => {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(30, 30, 140, 140);
    g.rotateX(-Math.PI / 2);
    const p = g.attributes.position;
    const cores: number[] = [];
    const grama = new THREE.Color("#2f6a2c"), clara = new THREE.Color("#4c8a35"), terra = new THREE.Color("#5a4630");
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i);
      p.setY(i, 0.03 * Math.sin(x * 0.9) * Math.cos(z * 1.1));
      const n = Math.sin(x * 2.3 + Math.sin(z * 1.3) * 2) * Math.cos(z * 2.1 - x * 0.6);
      let k = grama.clone().lerp(clara, passo(-0.3, 0.9, n));
      // Trilha de terra batida até a lixeira
      const trilha = Math.abs(z - 0.25 * x + 1.2) < 0.35 + 0.1 * Math.sin(x * 3) && x < -0.6;
      if (trilha) k = k.lerp(terra, 0.65);
      cores.push(k.r, k.g, k.b);
    }
    g.setAttribute("color", new THREE.Float32BufferAttribute(cores, 3));
    g.computeVertexNormals();
    return g;
  }, []);
  return (
    <mesh geometry={geo} receiveShadow>
      <meshStandardMaterial vertexColors roughness={1} />
    </mesh>
  );
};

// Tufos de grama: tiras finas com a ponta mais clara, balançando de leve
const Grama: React.FC<{ q: number; livre?: (x: number, z: number) => boolean }> = ({ q, livre }) => {
  const tufos = useMemo(() => {
    const out: { x: number; z: number; h: number; a: number; ph: number }[] = [];
    for (let i = 0; i < 2600; i++) {
      const x = (aleatorio(i + 11) - 0.5) * 9;
      const z = (aleatorio(i + 4111) - 0.5) * 7 - 0.4;
      if (livre && livre(x, z)) continue;
      out.push({ x, z, h: 0.05 + aleatorio(i + 811) * 0.11, a: aleatorio(i + 211) * Math.PI, ph: aleatorio(i + 311) * 6.28 });
    }
    return out;
  }, [livre]);
  const geo = useGeo(() => {
    const pos: number[] = [];
    const cor: number[] = [];
    const idx: number[] = [];
    const base = new THREE.Color("#1f4a20"), ponta = new THREE.Color("#7fbf4a");
    tufos.forEach((t) => {
      const b = pos.length / 3;
      const px = Math.cos(t.a) * 0.012, pz = Math.sin(t.a) * 0.012;
      const ver = Math.sin(q / 30 + t.ph) * 0.02;
      pos.push(t.x - px, 0, t.z - pz, t.x + px, 0, t.z + pz, t.x + ver, t.h, t.z + ver * 0.5);
      cor.push(base.r, base.g, base.b, base.r, base.g, base.b, ponta.r, ponta.g, ponta.b);
      idx.push(b, b + 1, b + 2);
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(cor, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }, [q, tufos]);
  return (
    <mesh geometry={geo}>
      <meshStandardMaterial vertexColors side={THREE.DoubleSide} roughness={0.9} />
    </mesh>
  );
};

const Cerca: React.FC = () => {
  const tabuas = useMemo(
    () =>
      Array.from({ length: 52 }, (_, i) => ({
        x: -5 + i * 0.2,
        h: 1.35 + aleatorio(i + 60) * 0.25,
        r: (aleatorio(i + 90) - 0.5) * 0.05,
        tom: aleatorio(i + 120),
      })),
    [],
  );
  return (
    <group position={[0, 0, -2.7]}>
      {tabuas.map((t, i) => (
        <mesh key={i} position={[t.x, t.h / 2, 0]} rotation={[0, 0, t.r]} castShadow receiveShadow>
          <boxGeometry args={[0.17, t.h, 0.035]} />
          <meshStandardMaterial color={new THREE.Color("#5a3d24").lerp(new THREE.Color("#8a6440"), t.tom)} roughness={0.95} />
        </mesh>
      ))}
      {[0.35, 1.1].map((y) => (
        <mesh key={y} position={[0, y, 0.04]} receiveShadow>
          <boxGeometry args={[10.4, 0.09, 0.04]} />
          <meshStandardMaterial color="#4a321e" roughness={0.95} />
        </mesh>
      ))}
    </group>
  );
};

const Lixeira: React.FC = () => (
  <group position={[-1.45, 0, -1.55]}>
    <mesh position={[0, 0.36, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.26, 0.22, 0.72, 24]} />
      <meshStandardMaterial color="#5c666b" roughness={0.55} metalness={0.5} />
    </mesh>
    {[0.15, 0.4, 0.62].map((y) => (
      <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.245 + y * 0.02, 0.01, 6, 28]} />
        <meshStandardMaterial color="#5f6a70" roughness={0.5} metalness={0.6} />
      </mesh>
    ))}
    {/* Tampa torta, de quem já passou por aqui */}
    <mesh position={[0.12, 0.76, 0.05]} rotation={[0.25, 0, -0.35]} castShadow>
      <cylinderGeometry args={[0.28, 0.28, 0.04, 24]} />
      <meshStandardMaterial color="#5f6a70" roughness={0.6} metalness={0.4} />
    </mesh>
    <mesh position={[0.3, 0.06, 0.3]} rotation={[0, 0.6, 0]} castShadow>
      <dodecahedronGeometry args={[0.09, 0]} />
      <meshStandardMaterial color="#2a2a2e" roughness={0.6} />
    </mesh>
  </group>
);

const Poste: React.FC = () => (
  <group position={[2.0, 0, -2.4]}>
    <mesh position={[0, 1.3, 0]} castShadow>
      <cylinderGeometry args={[0.04, 0.05, 2.6, 10]} />
      <meshStandardMaterial color="#3a3a3e" roughness={0.6} metalness={0.4} />
    </mesh>
    <mesh position={[0, 2.62, 0]}>
      <sphereGeometry args={[0.12, 20, 14]} />
      <meshStandardMaterial color="#ffe2a8" emissive="#ffc46a" emissiveIntensity={0.15} />
    </mesh>
    <mesh position={[0, 2.62, 0]}>
      <sphereGeometry args={[0.45, 20, 14]} />
      <meshBasicMaterial color="#ffb860" transparent opacity={0} depthWrite={false} />
    </mesh>
  </group>
);

const Sol: React.FC = () => (
  <group position={[-4.5, 1.9, -16]}>
    <mesh>
      <sphereGeometry args={[1.3, 32, 20]} />
      <meshBasicMaterial color="#ffe7a8" fog={false} toneMapped={false} />
    </mesh>
    <mesh>
      <sphereGeometry args={[3.2, 32, 20]} />
      <meshBasicMaterial color="#ffb070" transparent opacity={0.25} fog={false} depthWrite={false} blending={THREE.AdditiveBlending} />
    </mesh>
  </group>
);

const Arvore: React.FC<{ pos: V3; s: number }> = ({ pos, s }) => (
  <group position={pos} scale={s}>
    <mesh position={[0, 1, 0]} castShadow>
      <cylinderGeometry args={[0.1, 0.16, 2, 10]} />
      <meshStandardMaterial color="#3d2b1c" roughness={1} />
    </mesh>
    {[
      [0, 2.3, 0, 0.9],
      [0.6, 2.0, 0.1, 0.65],
      [-0.6, 2.05, -0.1, 0.7],
      [0.1, 2.85, 0, 0.6],
    ].map(([x, y, z, r], i) => (
      <mesh key={i} position={[x, y, z]} scale={r} castShadow>
        <icosahedronGeometry args={[1, 1]} />
        <meshStandardMaterial color={i % 2 ? "#1f4f2c" : "#2a6236"} flatShading roughness={1} />
      </mesh>
    ))}
  </group>
);

const Moitas: React.FC = () => {
  const ms = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => ({
        x: -4.6 + i * 0.72 + aleatorio(i + 500) * 0.3,
        z: -2.35 + aleatorio(i + 520) * 0.3,
        s: 0.25 + aleatorio(i + 540) * 0.3,
      })),
    [],
  );
  return (
    <group>
      {ms.map((m, i) => (
        <mesh key={i} position={[m.x, m.s * 0.6, m.z]} scale={[m.s * 1.3, m.s, m.s]} castShadow receiveShadow>
          <icosahedronGeometry args={[1, 1]} />
          <meshStandardMaterial color={i % 3 ? "#24552a" : "#2f6b33"} flatShading roughness={1} />
        </mesh>
      ))}
    </group>
  );
};

const VagaLumes: React.FC<{ q: number }> = ({ q }) => (
  <group>
    {Array.from({ length: 26 }, (_, i) => {
      const x = (aleatorio(i + 1600) - 0.5) * 7 + Math.sin(q / 50 + i) * 0.2;
      const y = 0.3 + aleatorio(i + 1700) * 1.6 + Math.sin(q / 35 + i * 3) * 0.08;
      const z = -0.8 - aleatorio(i + 1800) * 2;
      const brilho = 0.5 + 0.5 * Math.sin(q / 9 + i * 1.7);
      return (
        <mesh key={i} position={[x, y, z]} scale={0.012 + 0.012 * brilho}>
          <sphereGeometry args={[1, 8, 6]} />
          <meshBasicMaterial color="#e8ff7a" transparent opacity={0.4 + 0.6 * brilho} toneMapped={false} fog={false} />
        </mesh>
      );
    })}
  </group>
);

const Flores: React.FC<{ q: number }> = ({ q }) => {
  const fl = useMemo(
    () =>
      Array.from({ length: 16 }, (_, i) => {
        const a = (i / 16) * Math.PI * 2 + aleatorio(i + 2000);
        const r = 0.55 + aleatorio(i + 2100) * 0.5;
        if (i < 5) return { x: -0.12 + i * 0.07, z: 0.95 + (i % 2) * 0.08, h: 0.3 + (i % 3) * 0.05, cor: ["#ff7fb0", "#ffd84a", "#ffffff", "#c38cff"][i % 4] };
        return { x: Math.cos(a) * r, z: Math.sin(a) * r + 0.5, h: 0.12 + aleatorio(i + 2200) * 0.18, cor: ["#ff7fb0", "#ffd84a", "#ffffff", "#c38cff"][i % 4] };
      }),
    [],
  );
  return (
    <group>
      {fl.map((f, i) => (
        <group key={i} position={[f.x, 0, f.z]} rotation={[0, 0, Math.sin(q / 25 + i) * 0.06]}>
          <mesh position={[0, f.h / 2, 0]}>
            <cylinderGeometry args={[0.005, 0.006, f.h, 5]} />
            <meshStandardMaterial color="#3f7a2e" />
          </mesh>
          {Array.from({ length: 5 }, (_, k) => (
            <mesh key={k} position={[Math.cos((k / 5) * 6.28) * 0.025, f.h, Math.sin((k / 5) * 6.28) * 0.025]} scale={[0.022, 0.008, 0.022]}>
              <sphereGeometry args={[1, 10, 6]} />
              <meshStandardMaterial color={f.cor} emissive={f.cor} emissiveIntensity={0.25} />
            </mesh>
          ))}
          <mesh position={[0, f.h + 0.004, 0]} scale={0.012}>
            <sphereGeometry args={[1, 8, 6]} />
            <meshStandardMaterial color="#ffb020" />
          </mesh>
        </group>
      ))}
    </group>
  );
};

// Sofá velho largado no quintal
const Sofa: React.FC = () => {
  const tecido = "#b4472f", escuro = "#8a3424";
  return (
    <group position={[0, 0, 0]}>
      <mesh position={[0, 0.17, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.0, 0.22, 2.0]} />
        <meshStandardMaterial color={escuro} roughness={0.95} />
      </mesh>
      {[-0.48, 0.48].map((z) => (
        <mesh key={z} position={[0, 0.34, z]} castShadow receiveShadow>
          <boxGeometry args={[0.92, 0.12, 0.94]} />
          <meshStandardMaterial color={tecido} roughness={0.95} />
        </mesh>
      ))}
      <mesh position={[-0.42, 0.58, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.22, 0.62, 2.0]} />
        <meshStandardMaterial color={tecido} roughness={0.95} />
      </mesh>
      {[-1.06, 1.06].map((z) => (
        <mesh key={z} position={[0, 0.42, z]} castShadow receiveShadow>
          <boxGeometry args={[1.0, 0.5, 0.18]} />
          <meshStandardMaterial color={escuro} roughness={0.95} />
        </mesh>
      ))}
    </group>
  );
};

// Linhas de fedor: três fitas verdes onduladas subindo
const Fedor: React.FC<{ q: number; base: V3; forca: number }> = ({ q, base, forca }) => {
  const geos = useGeo(() => {
    const g = new THREE.BufferGeometry();
    const parts: THREE.BufferGeometry[] = [];
    for (let k = 0; k < 3; k++) {
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 14; i++) {
        const s = i / 14;
        pts.push(new THREE.Vector3(base[0] + (k - 1) * 0.16 + 0.05 * Math.sin(s * 9 - q / 4 + k * 2), base[1] + s * 0.55 + ((q * 0.01 + k * 0.2) % 0.15), base[2] + (k - 1) * 0.06));
      }
      parts.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.012, 6, false));
    }
    // junta as três num buffer só
    const pos: number[] = [];
    const idx: number[] = [];
    parts.forEach((p) => {
      const b = pos.length / 3;
      pos.push(...(p.attributes.position.array as Float32Array));
      (p.index!.array as Uint32Array | Uint16Array).forEach((v) => idx.push(v + b));
      p.dispose();
    });
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }, [q, base[0], base[1], base[2]]);
  if (forca <= 0.01) return null;
  return (
    <mesh geometry={geos}>
      <meshBasicMaterial color="#a6f05a" transparent opacity={0.75 * forca} toneMapped={false} depthWrite={false} />
    </mesh>
  );
};

// Nuvem do pum: bolhas verdes que estouram do traseiro e se espalham
const Nuvem: React.FC<{ centro: V3; abre: number; dir: V3 }> = ({ centro, abre, dir }) => {
  if (abre <= 0) return null;
  const some = 1 - passo(1.2, 2.2, abre);
  return (
    <group>
      {Array.from({ length: 34 }, (_, i) => {
        const a = aleatorio(i + 3000) * Math.PI * 2, b = (aleatorio(i + 3100) - 0.3) * Math.PI * 0.8;
        const r = (0.1 + aleatorio(i + 3200) * 0.55) * Math.min(abre, 1.6);
        const p: V3 = [
          centro[0] + Math.cos(a) * Math.cos(b) * r + dir[0] * abre * 0.4,
          centro[1] + Math.sin(b) * r * 0.7 + abre * 0.12,
          centro[2] + Math.sin(a) * Math.cos(b) * r + dir[2] * abre * 0.4,
        ];
        return (
          <mesh key={i} position={p} scale={(0.06 + aleatorio(i + 3300) * 0.1) * (0.6 + 0.5 * Math.min(1, abre))}>
            <sphereGeometry args={[1, 12, 8]} />
            <meshStandardMaterial color={i % 3 ? "#8fd64a" : "#b6e86a"} emissive="#5aa020" emissiveIntensity={0.35} transparent opacity={0.55 * some} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
};

// Relógio: o ponteiro dá uma volta inteira (uma hora) durante o plano
const Relogio: React.FC<{ pos: V3; aparece: number; volta: number }> = ({ pos, aparece, volta }) => {
  if (aparece <= 0.01) return null;
  return (
    <group position={pos} scale={aparece * 0.17} rotation={[0, 0.3, 0]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[1, 1, 0.18, 40]} />
        <meshStandardMaterial color="#fffaf0" emissive="#fff3d0" emissiveIntensity={0.35} />
      </mesh>
      <mesh position={[0, 0, 0.02]}>
        <torusGeometry args={[1, 0.11, 10, 48]} />
        <meshStandardMaterial color="#FFC531" emissive="#FFC531" emissiveIntensity={0.4} />
      </mesh>
      {Array.from({ length: 12 }, (_, i) => (
        <mesh key={i} position={[Math.sin((i / 12) * 6.28) * 0.8, Math.cos((i / 12) * 6.28) * 0.8, 0.1]} scale={i % 3 ? 0.04 : 0.07}>
          <sphereGeometry args={[1, 8, 6]} />
          <meshStandardMaterial color="#1f2a33" />
        </mesh>
      ))}
      <mesh position={[0, 0.25, 0.13]}>
        <boxGeometry args={[0.08, 0.5, 0.04]} />
        <meshStandardMaterial color="#1f2a33" />
      </mesh>
      <group rotation={[0, 0, -volta * Math.PI * 2]} position={[0, 0, 0.16]}>
        <mesh position={[0, 0.36, 0]}>
          <boxGeometry args={[0.05, 0.72, 0.04]} />
          <meshStandardMaterial color="#d23a2a" />
        </mesh>
      </group>
    </group>
  );
};

// Jararaca: corpo por seções ao longo de um caminho, com as marcas em "V"
const corJararaca = (s: number, ang: number) => {
  const cima = Math.sin(ang);
  let k = misturar(new THREE.Color("#8a6a44"), new THREE.Color("#d8c7a0"), passo(-0.2, -0.7, cima));
  const marca = Math.sin(s * 70 + Math.abs(Math.cos(ang)) * 3) > 0.35 && cima > -0.3;
  if (marca) k = misturar(k, new THREE.Color("#3a2618"), 0.8);
  if (s > 0.94) k = misturar(new THREE.Color("#6b5236"), new THREE.Color("#d8c7a0"), passo(-0.1, -0.6, cima));
  return k;
};

const Jararaca: React.FC<{ cabeca: V3; q: number; mole: number }> = ({ cabeca, q, mole }) => {
  const k = (v: number) => Math.round(v * 400) / 400;
  const geo = useGeo(() => {
    const cauda = new THREE.Vector3(1.25, 0.03, -0.6);
    const h = new THREE.Vector3(...cabeca);
    const N = 26;
    const secs: Secao[] = [];
    for (let i = 0; i <= N; i++) {
      const s = i / N;
      const p = cauda.clone().lerp(h, s);
      const amp = 0.22 * Math.sin(s * Math.PI) * (1 - 0.6 * mole);
      p.x += -amp * 0.4 * Math.sin(s * 9 - q * 0.25 * (1 - mole));
      p.z += amp * Math.sin(s * 9 - q * 0.25 * (1 - mole));
      p.y = 0.05 + (h.y - 0.05) * passo(0.55, 1, s) * (1 - 0.7 * mole);
      const w = s < 0.93 ? 0.032 + 0.032 * Math.sin(Math.min(1, s * 1.3) * Math.PI * 0.85) : 0.06 - (s - 0.93) * 0.6;
      secs.push({ c: [p.x, p.y, p.z], w: Math.max(0.006, w), ht: Math.max(0.005, w * (s > 0.93 ? 0.55 : 0.85)), hb: Math.max(0.005, w * 0.7) });
    }
    return loft(secs, { cor: corJararaca, lados: 14, porTrecho: 3 });
  }, [k(cabeca[0]), k(cabeca[1]), k(cabeca[2]), Math.round(q), k(mole)]);
  return (
    <mesh geometry={geo} castShadow receiveShadow>
      <meshStandardMaterial vertexColors roughness={0.45} />
    </mesh>
  );
};

const Brilhos: React.FC<{ q: number; centro: V3 }> = ({ q, centro }) => (
  <group>
    {Array.from({ length: 18 }, (_, i) => {
      const t = ((q * 0.02 + aleatorio(i + 900)) % 1);
      const a = aleatorio(i + 950) * 6.28;
      return (
        <mesh key={i} position={[centro[0] + Math.cos(a) * (0.2 + t * 0.3), centro[1] + t * 0.7, centro[2] + Math.sin(a) * (0.2 + t * 0.3)]} rotation={[0, 0, q * 0.1 + i]} scale={0.02 * Math.sin(t * Math.PI)}>
          <octahedronGeometry args={[1, 0]} />
          <meshBasicMaterial color={i % 2 ? "#FFC531" : "#ffd6ef"} toneMapped={false} />
        </mesh>
      );
    })}
  </group>
);

const lerp3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
type Plano = { de: V3; ate: V3; alvo: V3; fov?: number };

export const CenaQuintal: React.FC<{ cena: CenaComTempo; q: number }> = ({ cena, q }) => {
  const acao = cena.acao ?? "fedido";
  const D = Math.max(1, cena.ateQuadro - cena.deQuadro);
  const t = Math.min(1, q / D);
  const ease = passo(0, 1, t) * 0.5 + t * 0.5;
  const Q = (nome: string, padrao: number) => cena.quadros?.[nome] ?? padrao;

  // Gambá: valores padrão (parado, respirando, rabo balançando de leve)
  const g: { -readonly [K in keyof React.ComponentProps<typeof Gamba>]: React.ComponentProps<typeof Gamba>[K] } = {
    pos: [0, 0, 0],
    giro: 0,
    respiro: q / 9,
    raboBalanco: 0.4 * Math.sin(q / 20),
    piscar: q % 70 < 3 ? 1 : 0,
    olhar: 0.15 * Math.sin(q / 40),
    q,
  };
  let plano: Plano = { de: [1.1, 0.75, 2.4], ate: [0.9, 0.65, 1.9], alvo: [0, 0.45, 0.25] };
  let fedor = 0;
  let nuvem: { centro: V3; abre: number; dir: V3 } | null = null;
  let tremor = 0;
  let relogio = { aparece: 0, volta: 0, pos: [0, 0, 0] as V3 };
  let sofa = false;
  let flores = false;
  let brilhos = false;
  let cobra: { cabeca: V3; mole: number } | null = null;

  if (acao === "fedido") {
    g.andar = 1;
    g.fase = q * 0.32;
    g.pos = [0, 0, -0.35 + q * 0.006];
    g.olhar = 0.25 * Math.sin(q / 14);
    g.inclina = -0.05;
    fedor = passo(0, 6, q);
    plano = { de: [1.05, 0.72, 2.45], ate: [0.75, 0.6, 1.85], alvo: [0, 0.45, 0.25] };
  } else if (acao === "amigavel") {
    g.entorta = 0.35 * passo(4, 16, q);
    g.boca = 0.07 * passo(6, 14, q);
    g.inclina = -0.12;
    g.olhar = -0.15;
    g.piscar = q > 22 && q < 28 ? 1 : 0;
    g.raboBalanco = 0.9 * Math.sin(q / 6);
    plano = { de: [0.45, 0.66, 1.95], ate: [0.32, 0.62, 1.55], alvo: [0, 0.52, 0.62] };
  } else if (acao === "ameaca") {
    g.boca = passo(6, 14, q) * (0.85 + 0.08 * Math.sin(q / 3));
    g.dentes = passo(10, 22, q);
    g.inclina = -0.2;
    g.pos = [0, 0, -0.08 * passo(4, 14, q)];
    g.olhar = 0.12;
    g.raboErguido = 0.3;
    plano = { de: [-0.75, 0.38, 2.0], ate: [-0.58, 0.4, 1.55], alvo: [0, 0.5, 0.55] };
  } else if (acao === "pum") {
    const P = Q("pum", 11);
    g.raboErguido = 0.4 + 0.6 * passo(P - 6, P - 1, q);
    g.giro = 0.15;
    g.olhar = -0.6;
    nuvem = { centro: [0.06, 0.33, -0.6], abre: passo(P, P + 10, q) * 1.2, dir: [0, 0, -1] };
    tremor = passo(P, P + 1, q) * (1 - passo(P + 1, P + 8, q));
    plano = { de: [1.25, 0.72, -2.35], ate: [1.1, 0.66, -2.1], alvo: [0, 0.38, -0.45] };
  } else if (acao === "glandula") {
    g.raboErguido = 1;
    g.giro = 0.15;
    g.olhar = -0.7;
    g.glandula = passo(4, 14, q) * (0.85 + 0.15 * Math.sin(q / 4));
    nuvem = { centro: [0.06, 0.33, -0.6], abre: 1.2 + q * 0.02, dir: [0, 0, -1] };
    plano = { de: [0.95, 0.6, -2.0], ate: [0.75, 0.55, -1.65], alvo: [0.04, 0.3, -0.45] };
  } else if (acao === "queda") {
    const F = Q("finge", 38), M = Q("morto", 48);
    g.deitado = passo(F, M - 2, q);
    g.patasDuras = passo(F + 2, M, q);
    g.boca = 0.15 + 0.55 * passo(F + 4, M + 4, q);
    g.lingua = passo(M - 2, M + 8, q);
    g.palpebra = passo(F, M, q) * 0.5;
    g.piscar = 0;
    g.raboBalanco = 0.4 * Math.sin(q / 20) * (1 - g.deitado!);
    g.raboEnrola = 0.6 * g.deitado!;
    g.olhar = 0.3 * (1 - passo(F - 10, F, q));
    tremor = 0.6 * passo(M - 3, M - 2, q) * (1 - passo(M - 2, M + 6, q));
    plano = { de: [2.0, 0.85, 2.1], ate: [1.65, 0.72, 1.75], alvo: [-0.15, 0.3, 0.15] };
  } else if (acao === "morto") {
    const H = Q("hora", 48);
    Object.assign(g, { deitado: 1, patasDuras: 1, boca: 0.72, lingua: 1, palpebra: 0.55, piscar: 0, raboEnrola: 0.6, raboBalanco: 0, respiro: 0, olhar: 0 });
    relogio = { aparece: passo(H - 6, H + 4, q), volta: passo(H, D, q), pos: [-0.2, 0.62, 0.3] };
    plano = { de: [0.25, 0.5, 2.05], ate: [0.02, 0.42, 1.7], alvo: [-0.62, 0.3, 0.75] };
  } else if (acao === "sofa") {
    sofa = true;
    Object.assign(g, { pos: [0.05, 0.4, 0], barrigaPraCima: 1, boca: 0.35, lingua: 0.6, palpebra: 0.9, piscar: 0, patasDuras: 0.3, raboEnrola: 0.2, olhar: 0.2, inclina: -0.3, respiro: q / 14, sombra: 0 });
    plano = { de: [2.1, 1.45, 2.7], ate: [1.8, 1.3, 2.3], alvo: [0, 0.45, 0.1] };
  } else if (acao === "jararaca") {
    const MD = Q("morde", 22), J = Q("janta", 53), V = Q("vira", 45);
    const repouso: V3 = [0.42, 0.32, 0.5], bote: V3 = [-0.3, 0.12, 0.26];
    const ida = passo(MD - 3, MD, q) * (1 - passo(MD + 3, MD + 10, q));
    const mole = passo(J, J + 10, q);
    let cab = lerp3(repouso, bote, ida);
    cab = lerp3(cab, [0.48, 0.12, 0.25], passo(V, J, q));
    cobra = { cabeca: cab, mole };
    const ataque = passo(V - 2, J - 2, q);
    g.giro = Math.PI / 2;
    g.pos = [-0.55 + 0.12 * ataque, 0, 0.18];
    g.inclina = 0.75 * ataque - 0.1 * passo(MD, MD + 3, q) * (1 - ataque);
    g.boca = 0.6 * passo(V - 4, V, q) * (1 - passo(J - 3, J, q)) + 0.25 * passo(J, J + 6, q) * Math.abs(Math.sin(q / 3));
    g.olhar = 0.35 * (1 - ataque);
    g.raboBalanco = 0.6 * Math.sin(q / 8);
    tremor = passo(MD, MD + 1, q) * (1 - passo(MD + 1, MD + 6, q)) * 0.7;
    plano = { de: [0.5, 0.62, 3.0], ate: [0.4, 0.52, 2.55], alvo: [0.15, 0.3, 0.2] };
  } else if (acao === "sangue") {
    Object.assign(g, { raioX: passo(0, 8, q), sangue: passo(4, 14, q), giro: -0.1 });
    plano = { de: [1.35, 0.5, 1.05], ate: [1.1, 0.45, 0.88], alvo: [0.08, 0.27, 0.12] };
  } else if (acao === "filharada") {
    Object.assign(g, { filhotes: 6, andar: 1, fase: q * 0.3, pos: [0, 0, -0.3 + q * 0.006] });
    plano = { de: [1.5, 1.0, 2.4], ate: [1.25, 0.92, 2.05], alvo: [0, 0.5, 0.0 + q * 0.006] };
  } else if (acao === "bolsa") {
    Object.assign(g, { raioX: 0.85, bolsa: passo(0, 8, q), giro: 0.1 });
    plano = { de: [1.15, 0.2, 0.55], ate: [0.92, 0.2, 0.42], alvo: [0, 0.27, -0.12] };
  } else if (acao === "costas") {
    Object.assign(g, { filhotes: 6, giro: -0.2 });
    plano = { de: [0.95, 1.4, -1.15], ate: [0.78, 1.22, -0.92], alvo: [0, 0.62, 0.0] };
  } else if (acao === "mochila") {
    Object.assign(g, { filhotes: 6, raioX: 0.25, bolsa: 1, giro: 0.15, olhar: -0.3 });
    plano = { de: [1.75, 0.78, 1.45], ate: [1.45, 0.72, 1.2], alvo: [0, 0.45, 0.0] };
  } else if (acao === "cheiroso") {
    const S = Q("segue", 69);
    flores = true;
    brilhos = true;
    g.inclina = 0.45 * (1 - passo(S - 8, S, q)) + 0.12 * Math.sin(q / 5) * (1 - passo(S - 8, S, q)) - 0.1 * passo(S - 8, S, q);
    g.olhar = 0.5 * (1 - passo(S - 8, S, q));
    g.entorta = 0.3 * passo(S - 4, S + 6, q);
    g.boca = 0.2 * passo(S, S + 6, q);
    g.piscar = q > S + 12 && q < S + 18 ? 1 : 0;
    g.raboBalanco = Math.sin(q / 7);
    plano = { de: [0.62, 0.66, 2.25], ate: [0.4, 0.6, 1.7], alvo: [0, 0.48, 0.5] };
  } else if (acao === "capa") {
    Object.assign(g, { boca: 0.8, dentes: 0.5, inclina: -0.2, olhar: 0.1, raboErguido: 0.3, piscar: 0 });
    fedor = 1;
    plano = { de: [0.95, 0.62, 2.5], ate: [0.95, 0.62, 2.5], alvo: [0, 0.4, 0.15] };
  }

  const pc = lerp3(plano.de, plano.ate, ease);
  const sacode: V3 = [Math.sin(q * 2.1) * 0.03 * tremor, Math.cos(q * 2.7) * 0.02 * tremor, 0];
  const livre = useMemo(() => (sofa ? (x: number, z: number) => Math.abs(x) < 0.6 && Math.abs(z) < 1.2 : undefined), [sofa]);

  return (
    <ThreeCanvas width={LARGURA} height={ALTURA} style={{ position: "absolute", inset: 0 }} gl={{ antialias: true, alpha: true }} shadows>
      <Camera pos={[pc[0] + sacode[0], pc[1] + sacode[1], pc[2]]} alvo={plano.alvo} fov={plano.fov ?? 32} />
      <fog attach="fog" args={[CORES_TARDE.neblina, 5, 18]} />
      <hemisphereLight args={["#ffe6cc", "#5d7a3c", 1.15]} />
      <directionalLight position={[-5, 3.2, -4]} intensity={2.3} color="#ffb877" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-4} shadow-camera-right={4} shadow-camera-top={4} shadow-camera-bottom={-4} />
      <directionalLight position={[3, 4, 5]} intensity={1.6} color="#ffe2c0" />
      <directionalLight position={[3, 2.5, -2]} intensity={0.45} color="#c9dcff" />
      <Chao />
      <Grama q={q} livre={livre} />
      <Cerca />
      <Moitas />
      <Lixeira />
      <Poste />
      <Sol />
      <Arvore pos={[-3.2, 0, -3.6]} s={1.1} />
      <Arvore pos={[3.6, 0, -4.2]} s={0.9} />
      {sofa ? <Sofa /> : null}
      {flores ? <Flores q={q} /> : null}
      {brilhos ? <Brilhos q={q} centro={[0, 0.5, 0.75]} /> : null}
      {cobra ? <Jararaca cabeca={cobra.cabeca} q={q} mole={cobra.mole} /> : null}
      <Gamba {...g} />
      <Fedor q={q} base={[0, 0.66, (g.pos?.[2] ?? 0) - 0.05]} forca={fedor} />
      {nuvem ? <Nuvem centro={nuvem.centro} abre={nuvem.abre} dir={nuvem.dir} /> : null}
      <Relogio pos={relogio.pos} aparece={relogio.aparece} volta={relogio.volta} />
    </ThreeCanvas>
  );
};
