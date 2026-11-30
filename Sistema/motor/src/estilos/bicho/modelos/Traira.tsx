import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { loft, misturar, passo, type Secao, type V3 } from "./forma";

// Traíra (Hoplias malabaricus) e lambari (Astyanax), feitos em código.
// O peixe nada para +Z; o focinho fica na frente. A ondulação do nado só
// desloca o corpo em X (mais na cauda, quase nada na cabeça).

// Geometria refeita a cada quadro: descarta a anterior para não vazar memória.
export const useGeo = (fazer: () => THREE.BufferGeometry, deps: unknown[]) => {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const g = useMemo(fazer, deps);
  useEffect(() => () => g.dispose(), [g]);
  return g;
};

export const onda = (fase: number, amp: number, zCauda: number, zFocinho: number) => {
  const L = zFocinho - zCauda;
  const x = (z: number) => {
    const u = Math.min(1, Math.max(0, (zFocinho - z) / L));
    return amp * (Math.pow(u, 1.8) * Math.sin(fase - u * 4.5) + 0.06 * Math.sin(fase + 1.2) * (1 - u));
  };
  const ang = (z: number) => Math.atan2(x(z + 0.01) - x(z - 0.01), 0.02);
  return { x, ang };
};

const interp = (secs: readonly Secao[], z: number, f: (s: Secao) => number) => {
  for (let i = 0; i < secs.length - 1; i++) {
    const a = secs[i];
    const b = secs[i + 1];
    if (z >= a.c[2] && z <= b.c[2]) return f(a) + (f(b) - f(a)) * ((z - a.c[2]) / (b.c[2] - a.c[2]));
  }
  return f(z < secs[0].c[2] ? secs[0] : secs[secs.length - 1]);
};

const ruido = (y: number, z: number, lado: number) =>
  Math.sin(z * 11 + 2 * Math.sin(y * 7 + lado)) * Math.sin(y * 13 + z * 4 + 1.3) + 0.5 * Math.sin(z * 23 + y * 17 + lado * 2);

// Textura das nadadeiras: raios finos e pintas escuras (traíra) ou listras (lambari)
let texTraira: THREE.Texture | null = null;
const texturaNadadeira = () => {
  if (texTraira) return texTraira;
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  g.fillStyle = "#7a6236";
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 120; i++) {
    g.fillStyle = `rgba(30,22,10,${0.18 + (i % 3) * 0.08})`;
    g.beginPath();
    g.arc((i * 73) % 256, (i * 151) % 256, 3 + (i % 4) * 1.5, 0, Math.PI * 2);
    g.fill();
  }
  g.strokeStyle = "rgba(20,14,6,.35)";
  g.lineWidth = 3;
  for (let x = 0; x < 256; x += 16) {
    g.beginPath();
    g.moveTo(x, 0);
    g.lineTo(x + 20, 256);
    g.stroke();
  }
  texTraira = new THREE.CanvasTexture(c);
  texTraira.wrapS = texTraira.wrapT = THREE.RepeatWrapping;
  texTraira.repeat.set(2, 2);
  texTraira.colorSpace = THREE.SRGBColorSpace;
  return texTraira;
};

// ---------- Formas das nadadeiras (x local = ao longo do corpo, y = altura) ----------
const dorsal = (() => {
  const s = new THREE.Shape();
  const L = 0.36, H = 0.24;
  s.moveTo(0, 0);
  s.bezierCurveTo(0, H * 0.55, L * 0.35, H * 0.95, L * 0.85, H);
  s.quadraticCurveTo(L * 1.02, H * 0.9, L, 0);
  s.lineTo(0, 0);
  return s;
})();
const caudalArred = (() => {
  const s = new THREE.Shape();
  s.moveTo(-0.02, -0.07);
  s.bezierCurveTo(0.16, -0.3, 0.42, -0.31, 0.45, 0);
  s.bezierCurveTo(0.42, 0.31, 0.16, 0.3, -0.02, 0.07);
  s.lineTo(-0.02, -0.07);
  return s;
})();
const anal = (() => {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.bezierCurveTo(0, 0.12, 0.12, 0.16, 0.2, 0.14);
  s.quadraticCurveTo(0.24, 0.1, 0.24, 0);
  s.lineTo(0, 0);
  return s;
})();
const remo = (() => {
  const s = new THREE.Shape();
  s.absellipse(0.1, 0, 0.11, 0.05, 0, Math.PI * 2, false, 0);
  return s;
})();
const caudalForcada = (() => {
  const s = new THREE.Shape();
  s.moveTo(0, -0.04);
  s.lineTo(0.28, -0.26);
  s.quadraticCurveTo(0.2, -0.08, 0.16, 0);
  s.quadraticCurveTo(0.2, 0.08, 0.28, 0.26);
  s.lineTo(0, 0.04);
  s.lineTo(0, -0.04);
  return s;
})();
const triangulo = (() => {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.lineTo(0.08, 0.16);
  s.lineTo(0.16, 0);
  s.lineTo(0, 0);
  return s;
})();

const geoForma = new Map<THREE.Shape, THREE.ShapeGeometry>();
const formaGeo = (s: THREE.Shape) => {
  let g = geoForma.get(s);
  if (!g) {
    g = new THREE.ShapeGeometry(s, 16);
    geoForma.set(s, g);
  }
  return g;
};

// ---------- Traíra ----------
const T_SECOES: readonly Secao[] = [
  { c: [0, 0.0, -1.0], w: 0.018, ht: 0.06, hb: 0.06 },
  { c: [0, 0.0, -0.86], w: 0.05, ht: 0.1, hb: 0.095 },
  { c: [0, 0.0, -0.6], w: 0.1, ht: 0.165, hb: 0.15 },
  { c: [0, 0.0, -0.3], w: 0.145, ht: 0.215, hb: 0.205 },
  { c: [0, 0.0, 0.0], w: 0.165, ht: 0.235, hb: 0.225 },
  { c: [0, 0.0, 0.28], w: 0.168, ht: 0.22, hb: 0.205 },
  { c: [0, -0.005, 0.45], w: 0.155, ht: 0.18, hb: 0.13 },
  { c: [0, -0.01, 0.62], w: 0.13, ht: 0.135, hb: 0.085 },
  { c: [0, -0.02, 0.8], w: 0.09, ht: 0.085, hb: 0.055 },
  { c: [0, -0.03, 0.92], w: 0.05, ht: 0.04, hb: 0.03 },
  { c: [0, -0.035, 0.96], w: 0.015, ht: 0.012, hb: 0.01 },
];
// Mandíbula, em coordenadas da articulação (fica sob o olho)
const DOBRA: V3 = [0, -0.1, 0.42];
const M_SECOES: readonly Secao[] = [
  { c: [0, -0.03, -0.02], w: 0.15, ht: 0.04, hb: 0.09 },
  { c: [0, -0.02, 0.18], w: 0.132, ht: 0.035, hb: 0.075 },
  { c: [0, 0.0, 0.38], w: 0.095, ht: 0.028, hb: 0.05 },
  { c: [0, 0.012, 0.52], w: 0.05, ht: 0.02, hb: 0.03 },
  { c: [0, 0.015, 0.57], w: 0.012, ht: 0.01, hb: 0.01 },
];

const BARRIGA = new THREE.Color("#d9c99a");
const LADO = new THREE.Color("#7d6a3c");
const COSTAS = new THREE.Color("#2e2914");
const MANCHA = new THREE.Color("#1a150a");

const corTraira = (yBase: number) => (_s: number, ang: number, p: THREE.Vector3) => {
  const cima = Math.sin(ang);
  const y = p.y - yBase;
  let k = misturar(BARRIGA, LADO, passo(-0.7, 0.15, cima));
  k = misturar(k, COSTAS, passo(0.35, 0.95, cima));
  const n = ruido(y, p.z, Math.sign(Math.cos(ang)));
  k = misturar(k, MANCHA, passo(0.45, 0.85, n) * passo(-0.5, 0.2, cima) * 0.8);
  // Faixas escuras que saem do olho para trás (típicas da traíra)
  if (p.z > 0.3 && p.z < 0.62 && cima > -0.2 && cima < 0.75) {
    const f = Math.sin((p.z - y * 1.6) * 38);
    k = misturar(k, MANCHA, passo(0.6, 0.95, f) * 0.6);
  }
  return k;
};

export type PropsTraira = {
  pos?: V3;
  giro?: number;
  inclina?: number;
  fase: number;
  amp: number;
  boca: number; // 0 fechada, 1 escancarada
  nadadeiras?: number; // batida das peitorais
  destaqueDentes?: number; // 0..1 brilho creme nos dentes
  raioX?: number; // 0..1 pele translúcida mostrando o coração
  batimento?: number; // ciclos do coração (cresce com o tempo; o ritmo é a derivada)
  respiro?: number; // 0..1 corpo e boca inflando na respirada funda
};

export const Traira: React.FC<PropsTraira> = ({ pos = [0, 0, 0], giro = 0, inclina = 0, fase, amp, boca, nadadeiras = 0, destaqueDentes = 0, raioX = 0, batimento = 0, respiro = 0 }) => {
  const o = onda(fase, amp, -1, 0.96);
  const corpo = useGeo(
    () => loft(T_SECOES.map((s) => ({ ...s, c: [s.c[0] + o.x(s.c[2]), s.c[1], s.c[2]] as V3 })), { lados: 36, porTrecho: 6, cor: corTraira(0) }),
    [fase, amp],
  );
  const mandibula = useMemo(() => loft([...M_SECOES], { lados: 28, porTrecho: 5, cor: corTraira(-0.1) }), []);
  const pele = useMemo(() => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.05 }), []);
  pele.transparent = raioX > 0.01;
  pele.opacity = 1 - 0.55 * raioX;
  pele.depthWrite = raioX < 0.3;
  const pulso = 1 + 0.35 * Math.pow(Math.max(0, Math.sin(batimento * Math.PI * 2)), 6);
  const matNad = useMemo(
    () => new THREE.MeshStandardMaterial({ map: texturaNadadeira(), side: THREE.DoubleSide, transparent: true, opacity: 0.88, roughness: 0.6 }),
    [],
  );
  matNad.opacity = 0.88 * (1 - 0.85 * raioX);
  const matDente = useMemo(() => new THREE.MeshStandardMaterial({ color: "#f3ecd8", roughness: 0.3, emissive: "#fff3cf", emissiveIntensity: 0.1 }), []);
  matDente.emissiveIntensity = 0.1 + destaqueDentes * 1.1;

  // Dentes: superiores ao longo da borda da boca, inferiores na mandíbula
  const dentesCima = useMemo(
    () =>
      Array.from({ length: 9 }, (_, i) => {
        const z = 0.5 + i * 0.052;
        const canino = i === 6 || i === 7;
        return { z, w: interp(T_SECOES, z, (s) => s.w) * 0.82, y: interp(T_SECOES, z, (s) => s.c[1] - s.hb) + 0.01, h: canino ? 0.06 : 0.032, r: canino ? 0.014 : 0.009 };
      }),
    [],
  );
  const dentesBaixo = useMemo(
    () =>
      Array.from({ length: 8 }, (_, i) => {
        const z = 0.08 + i * 0.058;
        const canino = i === 5 || i === 6;
        return { z, w: interp(M_SECOES, z, (s) => s.w) * 0.8, y: interp(M_SECOES, z, (s) => s.c[1] + s.ht) - 0.008, h: canino ? 0.055 : 0.03, r: canino ? 0.013 : 0.009 };
      }),
    [],
  );

  const zCab = 0.62;
  const abre = boca * 0.55;
  const zD = 0.06, zC = -1.0, zA = -0.45, zP = 0.32, zV = -0.05;
  const topo = (z: number) => interp(T_SECOES, z, (s) => s.c[1] + s.ht);
  const base = (z: number) => interp(T_SECOES, z, (s) => s.c[1] - s.hb);
  const larg = (z: number) => interp(T_SECOES, z, (s) => s.w);
  const bate = Math.sin(fase * 1.3) * 0.25 * nadadeiras;

  return (
    <group position={pos} rotation={[inclina, giro, 0]} scale={[1 + 0.05 * respiro, 1 + 0.05 * respiro, 1]}>
      <mesh geometry={corpo} material={pele} castShadow receiveShadow />
      {raioX > 0.01 ? (
        <group position={[o.x(0.27), -0.13, 0.27]} scale={pulso * 1.3}>
          <mesh scale={[0.055, 0.05, 0.065]}>
            <sphereGeometry args={[1, 24, 16]} />
            <meshStandardMaterial color="#e0102a" emissive="#ff2030" emissiveIntensity={1.4 + (pulso - 1) * 4} roughness={0.4} fog={false} toneMapped={false} />
          </mesh>
          <mesh position={[0, 0.01, 0.06]} scale={[0.025, 0.022, 0.05]}>
            <sphereGeometry args={[1, 16, 12]} />
            <meshStandardMaterial color="#e8d6b0" emissive="#fff0c8" emissiveIntensity={0.5} roughness={0.5} />
          </mesh>
        </group>
      ) : null}
      {/* Cabeça: olhos, boca e dentes acompanham o leve balanço da cabeça */}
      <group position={[o.x(zCab), 0, 0]} rotation={[0, o.ang(zCab) * 0.6, 0]}>
        <mesh position={[0, -0.11, 0.6]} scale={[0.1, 0.05 + abre * 0.06, 0.28]}>
          <sphereGeometry args={[1, 18, 12]} />
          <meshStandardMaterial color="#5c1616" roughness={0.6} />
        </mesh>
        {dentesCima.map((d, i) =>
          [-1, 1].map((l) => (
            <mesh key={`c${i}${l}`} position={[d.w * l, d.y - d.h * 0.4, d.z]} rotation={[Math.PI, 0, 0]} material={matDente}>
              <coneGeometry args={[d.r, d.h, 8]} />
            </mesh>
          )),
        )}
        <group position={DOBRA} rotation={[abre, 0, 0]}>
          <mesh geometry={mandibula} material={pele} castShadow />
          {dentesBaixo.map((d, i) =>
            [-1, 1].map((l) => (
              <mesh key={`b${i}${l}`} position={[d.w * l, d.y + d.h * 0.4, d.z]} material={matDente}>
                <coneGeometry args={[d.r, d.h, 8]} />
              </mesh>
            )),
          )}
        </group>
        {[-1, 1].map((l) => (
          <group key={l} position={[larg(0.63) * 0.86 * l, 0.045, 0.63]}>
            <mesh>
              <sphereGeometry args={[0.042, 20, 14]} />
              <meshStandardMaterial color="#c98a2c" roughness={0.25} />
            </mesh>
            <mesh position={[0.02 * l, 0.002, 0.014]}>
              <sphereGeometry args={[0.024, 16, 12]} />
              <meshStandardMaterial color="#050403" roughness={0.1} />
            </mesh>
            <mesh>
              <sphereGeometry args={[0.046, 20, 14]} />
              <meshPhysicalMaterial color="#ffffff" transparent opacity={0.18} roughness={0} clearcoat={1} />
            </mesh>
          </group>
        ))}
      </group>
      {/* Nadadeiras */}
      <mesh geometry={formaGeo(dorsal)} material={matNad} position={[o.x(zD + 0.18), topo(zD + 0.18) - 0.03, zD]} rotation={[0, -Math.PI / 2 + o.ang(zD + 0.18), 0]} />
      <mesh geometry={formaGeo(caudalArred)} material={matNad} position={[o.x(zC), 0, zC + 0.02]} rotation={[0, Math.PI / 2 + o.ang(zC) * 1.2, 0]} />
      <mesh geometry={formaGeo(anal)} material={matNad} position={[o.x(zA + 0.12), base(zA + 0.12) + 0.03, zA]} rotation={[0, -Math.PI / 2 + o.ang(zA + 0.12), 0]} scale={[1, -1, 1]} />
      {[-1, 1].map((l) => (
        <group key={l}>
          <mesh
            geometry={formaGeo(remo)}
            material={matNad}
            position={[o.x(zP) + larg(zP) * 0.8 * l, base(zP) * 0.55, zP]}
            rotation={new THREE.Euler(0.9 + bate * l, Math.PI / 2 - 0.55 * l + o.ang(zP), 0, "YXZ")}
          />
          <mesh
            geometry={formaGeo(remo)}
            material={matNad}
            scale={0.8}
            position={[o.x(zV) + larg(zV) * 0.55 * l, base(zV) * 0.85, zV]}
            rotation={new THREE.Euler(1.1 - bate * l * 0.6, Math.PI / 2 - 0.35 * l + o.ang(zV), 0, "YXZ")}
          />
        </group>
      ))}
    </group>
  );
};

// ---------- Lambari ----------
const L_SECOES: readonly Secao[] = [
  { c: [0, 0.0, -0.5], w: 0.012, ht: 0.035, hb: 0.035 },
  { c: [0, 0.0, -0.36], w: 0.03, ht: 0.07, hb: 0.06 },
  { c: [0, 0.01, -0.1], w: 0.06, ht: 0.15, hb: 0.13 },
  { c: [0, 0.01, 0.12], w: 0.065, ht: 0.16, hb: 0.13 },
  { c: [0, 0.0, 0.3], w: 0.05, ht: 0.1, hb: 0.08 },
  { c: [0, -0.01, 0.42], w: 0.03, ht: 0.05, hb: 0.04 },
  { c: [0, -0.01, 0.47], w: 0.01, ht: 0.015, hb: 0.012 },
];
const PRATA = new THREE.Color("#d9e2e2");
const DORSO_L = new THREE.Color("#6f7a62");
const BRANCO = new THREE.Color("#f4f4ee");
const corLambari = (_s: number, ang: number, p: THREE.Vector3) => {
  const cima = Math.sin(ang);
  let k = misturar(BRANCO, PRATA, passo(-0.8, -0.1, cima));
  k = misturar(k, DORSO_L, passo(0.4, 0.95, cima));
  // Mancha umeral (atrás da cabeça) e mancha na base da cauda
  const um = Math.hypot((p.z - 0.18) * 1.6, p.y - 0.05);
  const cd = Math.hypot((p.z + 0.42) * 1.2, p.y);
  if (um < 0.05 || cd < 0.04) k = misturar(k, MANCHA, 0.85);
  return k;
};

export const Lambari: React.FC<{ pos: V3; giro: number; fase: number; amp?: number; escala?: number; rola?: number }> = ({ pos, giro, fase, amp = 0.09, escala = 0.42, rola = 0 }) => {
  const o = onda(fase, amp, -0.5, 0.47);
  const corpo = useGeo(
    () => loft(L_SECOES.map((s) => ({ ...s, c: [s.c[0] + o.x(s.c[2]), s.c[1], s.c[2]] as V3 })), { lados: 24, porTrecho: 5, cor: corLambari }),
    [fase, amp],
  );
  const pele = useMemo(() => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.28, metalness: 0.45 }), []);
  const cauda = useMemo(() => new THREE.MeshStandardMaterial({ color: "#e7b62c", side: THREE.DoubleSide, transparent: true, opacity: 0.9, roughness: 0.5 }), []);
  const nad = useMemo(() => new THREE.MeshStandardMaterial({ color: "#cfd6c6", side: THREE.DoubleSide, transparent: true, opacity: 0.55, roughness: 0.5 }), []);
  return (
    <group position={pos} rotation={[0, giro, rola]} scale={escala}>
      <mesh geometry={corpo} material={pele} castShadow />
      <mesh geometry={formaGeo(caudalForcada)} material={cauda} position={[o.x(-0.5), 0, -0.49]} rotation={[0, Math.PI / 2 + o.ang(-0.5) * 1.3, 0]} />
      <mesh geometry={formaGeo(triangulo)} material={nad} position={[o.x(0), 0.15, -0.08]} rotation={[0, -Math.PI / 2 + o.ang(0), 0]} />
      <mesh geometry={formaGeo(triangulo)} material={nad} position={[o.x(-0.2), -0.1, -0.3]} rotation={[0, -Math.PI / 2 + o.ang(-0.2), 0]} scale={[1.6, -0.8, 1]} />
      {[-1, 1].map((l) => (
        <group key={l} position={[o.x(0.33) + 0.032 * l, 0.02, 0.33]}>
          <mesh>
            <sphereGeometry args={[0.035, 14, 10]} />
            <meshStandardMaterial color="#e8eee8" metalness={0.5} roughness={0.2} />
          </mesh>
          <mesh position={[0.014 * l, 0, 0.004]}>
            <sphereGeometry args={[0.022, 12, 10]} />
            <meshStandardMaterial color="#050505" roughness={0.1} />
          </mesh>
        </group>
      ))}
    </group>
  );
};
