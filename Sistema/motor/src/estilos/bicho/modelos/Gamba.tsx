import React, { useMemo } from "react";
import * as THREE from "three";
import { type CorFn, loft, misturar, passo, type Secao, type V3 } from "./forma";
import { type OpcoesPelo, Peludo } from "./pelo";
import { SombraContato } from "./Jumento";
import { useGeo } from "./Traira";

// Gambá-de-orelha-preta (Didelphis aurita), feito em código.
// Olha para +Z, patas em y = 0, corpo de ~1 unidade (cabeça ao rabo ~2).
// Pelagem grisalha (raiz escura, ponta clara), cara creme com máscara preta
// nos olhos e listra na testa, orelhas pretas peladas, rabo pelado preto na
// base e rosado no resto, patas pretas com dedos claros.

const c = (h: string) => new THREE.Color(h);
const COR = {
  dorso: c("#2c2927"),
  lado: c("#5f5a54"),
  barriga: c("#cdbf9c"),
  pescoco: c("#a69c8a"),
  creme: c("#efe5cf"),
  mascara: c("#1b1716"),
  focinho: c("#efc6bb"),
  pata: c("#1e1c1b"),
  dedo: c("#ecd8cf"),
  raboPreto: c("#1c1918"),
  raboClaro: c("#ecdcd5"),
};

const PELO_CORPO: OpcoesPelo = { camadas: 12, comprimento: 0.03, densidade: 230, queda: 0.35, espessura: 0.85, raiz: 0.42 };
const PELO_CABECA: OpcoesPelo = { camadas: 8, comprimento: 0.011, densidade: 420, queda: 0.1, espessura: 0.9, raiz: 0.75 };
const PELO_PATA: OpcoesPelo = { camadas: 6, comprimento: 0.01, densidade: 420, queda: 0.1, espessura: 0.9, raiz: 0.7 };

const hash = (x: number, y: number, z: number) => {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return s - Math.floor(s);
};

// ---------------------------------------------------------------- corpo
const CORPO: Secao[] = [
  { c: [0, 0.4, -0.52], w: 0.03, ht: 0.03, hb: 0.03 },
  { c: [0, 0.42, -0.47], w: 0.11, ht: 0.12, hb: 0.12 },
  { c: [0, 0.43, -0.36], w: 0.19, ht: 0.18, hb: 0.19 },
  { c: [0, 0.42, -0.18], w: 0.215, ht: 0.2, hb: 0.21, n: 2.1 },
  { c: [0, 0.41, 0.02], w: 0.21, ht: 0.19, hb: 0.2, n: 2.1 },
  { c: [0, 0.42, 0.18], w: 0.18, ht: 0.16, hb: 0.17 },
  { c: [0, 0.45, 0.31], w: 0.14, ht: 0.13, hb: 0.13 },
  { c: [0, 0.48, 0.41], w: 0.1, ht: 0.1, hb: 0.1 },
  { c: [0, 0.5, 0.47], w: 0.07, ht: 0.07, hb: 0.07 },
  { c: [0, 0.505, 0.5], w: 0.02, ht: 0.02, hb: 0.02 },
];

const corCorpo: CorFn = (_s, ang, p) => {
  const sen = Math.sin(ang);
  let k = misturar(COR.lado, COR.dorso, passo(0.1, 0.85, sen));
  k = misturar(k, COR.barriga, passo(-0.35, -0.8, sen));
  // Pescoço e ombros mais claros, puxando para a cara creme
  k = misturar(k, COR.pescoco, passo(0.22, 0.46, p.z) * (0.55 + 0.3 * passo(0.5, -0.4, sen)));
  // Pelos-guarda brancos espalhados: o grisalho do gambá
  const h = hash(Math.floor(p.x * 90), Math.floor(p.y * 90), Math.floor(p.z * 90));
  if (h > 0.97 && sen > -0.3) k = misturar(k, COR.creme, 0.2);
  return k.clone().multiplyScalar(0.94 + 0.08 * Math.sin(p.x * 21 + p.z * 17) * Math.sin(p.y * 19));
};

// ---------------------------------------------------------------- cabeça
const CABECA: Secao[] = [
  { c: [0, 0.0, -0.02], w: 0.05, ht: 0.05, hb: 0.05 },
  { c: [0, 0.01, 0.03], w: 0.105, ht: 0.095, hb: 0.085 },
  { c: [0, 0.01, 0.09], w: 0.115, ht: 0.09, hb: 0.08 },
  { c: [0, 0.0, 0.16], w: 0.09, ht: 0.07, hb: 0.055 },
  { c: [0, -0.01, 0.23], w: 0.06, ht: 0.05, hb: 0.035 },
  { c: [0, -0.015, 0.3], w: 0.042, ht: 0.038, hb: 0.025 },
  { c: [0, -0.018, 0.36], w: 0.03, ht: 0.028, hb: 0.02 },
  { c: [0, -0.02, 0.395], w: 0.02, ht: 0.02, hb: 0.015 },
  { c: [0, -0.02, 0.405], w: 0.006, ht: 0.006, hb: 0.005 },
];
const OLHO: V3 = [0.079, 0.034, 0.14];

const corCabeca: CorFn = (_s, ang, p) => {
  const sen = Math.sin(ang);
  let k = COR.creme.clone();
  // Máscara: do olho para trás, em direção à orelha
  const ax = Math.abs(p.x);
  const linhaY = OLHO[1] + (OLHO[2] - p.z) * 0.25;
  const naFaixa = p.z < OLHO[2] + 0.05 && p.z > -0.01 && ax > 0.035;
  if (naFaixa) k = misturar(k, COR.mascara, passo(0.04, 0.018, Math.abs(p.y - linhaY)) * 0.95);
  const dOlho = Math.hypot(ax - OLHO[0], p.y - OLHO[1], p.z - OLHO[2]);
  k = misturar(k, COR.mascara, passo(0.05, 0.03, dOlho));
  // Listra escura no meio da testa
  if (sen > 0.3 && p.z < 0.24) k = misturar(k, COR.mascara, passo(0.024, 0.01, ax) * 0.85);
  // Nuca puxando para o cinza do corpo
  k = misturar(k, COR.pescoco, passo(0.04, -0.02, p.z) * 0.7);
  // Focinho rosado na ponta
  k = misturar(k, COR.focinho, passo(0.3, 0.38, p.z) * 0.8);
  return k;
};

const MANDIBULA: Secao[] = [
  { c: [0, 0, 0], w: 0.07, ht: 0.02, hb: 0.04 },
  { c: [0, -0.005, 0.08], w: 0.065, ht: 0.018, hb: 0.035 },
  { c: [0, -0.01, 0.17], w: 0.045, ht: 0.015, hb: 0.025 },
  { c: [0, -0.012, 0.26], w: 0.03, ht: 0.012, hb: 0.016 },
  { c: [0, -0.012, 0.31], w: 0.018, ht: 0.01, hb: 0.01 },
  { c: [0, -0.012, 0.325], w: 0.005, ht: 0.005, hb: 0.005 },
];
const DOBRA: V3 = [0, -0.045, 0.06];

// ---------------------------------------------------------------- pata e rabo
const PATA: Secao[] = [
  { c: [0, 0.08, 0], w: 0.065, ht: 0.075, hb: 0.075 },
  { c: [0, -0.04, 0.005], w: 0.07, ht: 0.075, hb: 0.07 },
  { c: [0, -0.16, 0.015], w: 0.055, ht: 0.058, hb: 0.055 },
  { c: [0, -0.27, 0.025], w: 0.045, ht: 0.046, hb: 0.044 },
  { c: [0, -0.31, 0.04], w: 0.04, ht: 0.04, hb: 0.04 },
];
const corPata: CorFn = (s) => misturar(COR.lado, COR.pata, passo(0.0, 0.35, s));

const caminhoRabo = (erguido: number, balanco: number, enrola: number): Secao[] => {
  const out: Secao[] = [];
  let p = new THREE.Vector3(0, 0.4, -0.47);
  let a = -0.35 + erguido * 1.5; // ângulo para cima (0 = reto para trás)
  const N = 12;
  for (let i = 0; i <= N; i++) {
    const s = i / N;
    const w = 0.052 * (1 - s) + 0.011 * s;
    out.push({ c: [p.x + balanco * 0.14 * Math.sin(s * 2.6) * s, p.y, p.z], w, ht: w, hb: w });
    a += (-0.12 - erguido * 0.05 + enrola * 0.55) * (0.5 + s);
    p = p.clone().add(new THREE.Vector3(0, Math.sin(a) * 0.085, -Math.cos(a) * 0.085));
    if (p.y < 0.035) p.y = 0.035;
  }
  return out;
};
const corRabo: CorFn = (s) => {
  const k = misturar(COR.raboPreto, COR.raboClaro, passo(0.3, 0.42, s));
  return k.clone().multiplyScalar(0.93 + 0.07 * Math.sin(s * 140));
};

// ---------------------------------------------------------------- materiais
const matOlho = new THREE.MeshPhysicalMaterial({ color: "#070505", roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.04 });
const matPalpebra = new THREE.MeshStandardMaterial({ color: "#2a2422", roughness: 0.9 });
const matOrelha = new THREE.MeshStandardMaterial({ color: "#151212", roughness: 0.55 });
const matOrelhaDentro = new THREE.MeshStandardMaterial({ color: "#3b2a2a", roughness: 0.6 });
const matNariz = new THREE.MeshPhysicalMaterial({ color: "#e49aa0", roughness: 0.3, clearcoat: 0.6 });
const matNarina = new THREE.MeshStandardMaterial({ color: "#3a1c1e", roughness: 0.6 });
const matBocaDentro = new THREE.MeshStandardMaterial({ color: "#7a2a33", roughness: 0.6 });
const matLingua = new THREE.MeshPhysicalMaterial({ color: "#ff9fb0", roughness: 0.35, clearcoat: 0.5 });
const matDente = new THREE.MeshStandardMaterial({ color: "#f6f0e2", roughness: 0.3 });
const matDedo = new THREE.MeshStandardMaterial({ color: COR.dedo, roughness: 0.7 });
const matBigode = new THREE.LineBasicMaterial({ color: "#2a2422" });

const geoOlho = new THREE.SphereGeometry(0.026, 24, 16);
const geoEsfera = new THREE.SphereGeometry(1, 20, 14);
const geoDente = new THREE.ConeGeometry(0.0045, 0.015, 6);

const geoBigode = (() => {
  const pts: number[] = [];
  for (const l of [1, -1]) {
    for (let i = 0; i < 6; i++) {
      const y = -0.02 + i * 0.008;
      const base = new THREE.Vector3(0.028 * l, y, 0.33 - i * 0.008);
      const dir = new THREE.Vector3(0.95 * l, (i - 2.5) * 0.12, -0.25 - i * 0.04).normalize();
      const ponta = base.clone().addScaledVector(dir, 0.15 + (i % 3) * 0.03);
      pts.push(base.x, base.y, base.z, ponta.x, ponta.y, ponta.z);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
  return g;
})();

const DENTES_CIMA = Array.from({ length: 10 }, (_, i) => ({ z: 0.15 + i * 0.024, canino: i === 8 }));
const DENTES_BAIXO = Array.from({ length: 9 }, (_, i) => ({ z: 0.07 + i * 0.026, canino: i === 7 }));

// ---------------------------------------------------------------- props
export type PoseGamba = {
  readonly pos?: V3;
  readonly giro?: number;
  readonly escala?: number;
  readonly fase?: number; // fase do passo
  readonly andar?: number; // 0..1
  readonly inclina?: number; // cabeça para baixo (+) / para cima (-)
  readonly olhar?: number; // giro da cabeça
  readonly entorta?: number; // cabeça inclinada de lado (fofura)
  readonly boca?: number; // 0..1
  readonly lingua?: number; // 0..1 língua para fora
  readonly dentes?: number; // 0..1 brilho creme nos dentes (ameaça)
  readonly piscar?: number; // 0..1
  readonly palpebra?: number; // 0..1 olho meio fechado (fingindo de morto)
  readonly raboErguido?: number; // 0..1
  readonly raboBalanco?: number; // -1..1
  readonly raboEnrola?: number; // 0..1 ponta enrolada
  readonly deitado?: number; // 0..1 tomba de lado (tanatose)
  readonly barrigaPraCima?: number; // 0..1 deitado de costas (sofá)
  readonly respiro?: number; // fase
  readonly patasDuras?: number; // 0..1 patas esticadas (tanatose)
  readonly glandula?: number; // 0..1 brilho nas glândulas do lado do rabo
  readonly raioX?: number; // 0..1 pele translúcida
  readonly bolsa?: number; // 0..1 bolsa com filhotes visível
  readonly sangue?: number; // 0..1 vasos e proteína no raio X
  readonly q?: number; // quadro (para partículas internas)
  readonly filhotes?: number; // quantos filhotes nas costas
  readonly simples?: boolean; // filhote: sem bigode nem dentes
  readonly sombra?: number;
};

// Pernas curtas: o corpo desce e as patas encolhem
const BAIXA = 0.09;
const q3 = (v: number) => Math.round(v * 200) / 200;

// Ameaçado, o gambá abre a boca e mostra os dentes (pose de "ameaca")
export const Gamba: React.FC<PoseGamba> = ({
  pos = [0, 0, 0],
  giro = 0,
  escala = 1,
  fase = 0,
  andar = 0,
  inclina = 0,
  olhar = 0,
  entorta = 0,
  boca = 0,
  lingua = 0,
  dentes = 0,
  piscar = 0,
  palpebra = 0,
  raboErguido = 0,
  raboBalanco = 0,
  raboEnrola = 0,
  deitado = 0,
  barrigaPraCima = 0,
  respiro = 0,
  patasDuras = 0,
  glandula = 0,
  raioX = 0,
  bolsa = 0,
  sangue = 0,
  q = 0,
  filhotes = 0,
  simples = false,
  sombra = 0.5,
}) => {
  const corpo = useMemo(() => loft(CORPO, { cor: corCorpo, lados: 40, porTrecho: 6 }), []);
  const cabeca = useMemo(() => loft(CABECA, { cor: corCabeca, lados: 34, porTrecho: 6 }), []);
  const mandibula = useMemo(() => loft(MANDIBULA, { cor: () => COR.creme, lados: 24, porTrecho: 5 }), []);
  const pata = useMemo(() => loft(PATA, { cor: corPata, ref: [0, 0, 1], lados: 18, porTrecho: 4 }), []);
  const re = q3(raboErguido), rb = q3(raboBalanco), rn = q3(raboEnrola);
  const rabo = useGeo(() => loft(caminhoRabo(re, rb, rn), { cor: corRabo, lados: 16, porTrecho: 4 }), [re, rb, rn]);

  const matRaioX = useMemo(() => new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, depthWrite: false, roughness: 0.6, emissive: "#6fb8ff" }), []);
  matRaioX.opacity = 1 - 0.5 * raioX;
  matRaioX.emissiveIntensity = 0.35 * raioX;
  const matTabelaRabo = useMemo(() => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55 }), []);
  const matGland = useMemo(() => new THREE.MeshStandardMaterial({ color: "#fff1c4", emissive: "#fff0b0", emissiveIntensity: 0 }), []);
  matGland.emissiveIntensity = 0.3 + 2.4 * glandula;
  matDente.emissive = new THREE.Color("#fff3cf");
  matDente.emissiveIntensity = dentes * 1.2;

  // Passo: diagonais juntas
  const balanco = (desloc: number) => 0.45 * andar * Math.sin(fase + desloc * Math.PI);
  const sobe = 0.012 * andar * Math.abs(Math.sin(fase));
  const duro = patasDuras * 0.55;
  const folego = 1 + 0.03 * Math.sin(respiro);
  const abre = boca * 0.75;

  // Tanatose: gira em torno da lateral esquerda, que fica no chão
  const angTomba = deitado * (Math.PI / 2) * 0.96;
  const angCostas = barrigaPraCima * Math.PI * 0.92;
  const transluz = raioX > 0.01;

  const patas: { p: V3; l: number; d: number; frente: boolean }[] = [
    { p: [0.12, 0.33, 0.2], l: 1, d: 0, frente: true },
    { p: [-0.12, 0.33, 0.2], l: -1, d: 1, frente: true },
    { p: [0.14, 0.33, -0.3], l: 1, d: 1, frente: false },
    { p: [-0.14, 0.33, -0.3], l: -1, d: 0, frente: false },
  ];

  return (
    <group position={pos} rotation={[0, giro, 0]} scale={escala}>
      {sombra > 0 ? <SombraContato largura={0.75 + 0.3 * deitado} comprimento={1.5} forca={sombra} /> : null}
      <group position={[-0.2, 0, 0]} rotation={[0, 0, angTomba]}>
        <group position={[0.2, 0, 0]}>
          <group position={[0, 0.41 - 0.2 * barrigaPraCima, 0]} rotation={[0, 0, angCostas]}>
            <group position={[0, sobe - 0.41, 0]}>
            <group position={[0, -BAIXA, 0]}>
              {/* Corpo */}
              <group scale={[folego, folego, 1]} position={[0, 0.41 * (1 - folego), 0]}>
                {transluz ? (
                  <mesh geometry={corpo} material={matRaioX} />
                ) : (
                  <Peludo geo={corpo} pelo={PELO_CORPO} descartar={false} />
                )}
              </group>
              {/* Rabo pelado */}
              <mesh geometry={rabo} material={matTabelaRabo} castShadow receiveShadow />
              {/* Glândulas paracloacais, dos dois lados da base do rabo */}
              {glandula > 0.01
                ? [1, -1].map((l) => (
                    <group key={l} position={[0.05 * l, 0.31, -0.5]}>
                      <mesh geometry={geoEsfera} material={matGland} scale={0.018} />
                      <mesh geometry={geoEsfera} scale={0.03 + 0.015 * glandula}>
                        <meshBasicMaterial color="#FFC531" transparent opacity={0.45 * glandula} depthWrite={false} blending={THREE.AdditiveBlending} />
                      </mesh>
                    </group>
                  ))
                : null}
              {/* Bolsa com os filhotes (aparece no raio X) */}
              {bolsa > 0.01 ? <Bolsa forca={bolsa} q={q} /> : null}
              {sangue > 0.01 ? <Sangue forca={sangue} q={q} /> : null}
            </group>
              {/* Patas */}
              {patas.map((pt, i) => (
                <group key={i} position={[pt.p[0], pt.p[1] - BAIXA, pt.p[2]]} scale={[1, 1 - BAIXA / 0.31, 1]} rotation={[balanco(pt.d) * (pt.frente ? 1 : -1) - (pt.frente ? duro : -duro) * 0.6, 0, pt.l * duro * 0.5]}>
                  {transluz ? <mesh geometry={pata} material={matRaioX} /> : <Peludo geo={pata} pelo={PELO_PATA} descartar={false} />}
                  <group position={[0, -0.31, 0.05]}>
                    <mesh geometry={geoEsfera} material={matDedo} scale={[0.045, 0.016, 0.055]} castShadow />
                    {[-2, -1, 0, 1, 2].map((k) => (
                      <mesh key={k} geometry={geoEsfera} material={matDedo} position={[k * 0.017, -0.004, 0.05 - Math.abs(k) * 0.008]} scale={[0.009, 0.008, 0.016]} />
                    ))}
                  </group>
                </group>
              ))}
              {/* Cabeça */}
              <group position={[0, 0.53 - BAIXA, 0.43]} rotation={[0.22 + inclina, olhar, entorta, "YXZ"]}>
                {transluz ? <mesh geometry={cabeca} material={matRaioX} /> : <Peludo geo={cabeca} pelo={PELO_CABECA} descartar={false} />}
                {/* Boca por dentro e dentes */}
                {boca > 0.03 ? (
                  <>
                    <mesh geometry={geoEsfera} material={matBocaDentro} position={[0, -0.05, 0.19]} scale={[0.03, 0.01 + abre * 0.035, 0.13]} />
                    {simples || boca < 0.3
                      ? null
                      : DENTES_CIMA.map((d, i) =>
                          [1, -1].map((l) => (
                            <mesh key={`c${i}${l}`} geometry={geoDente} material={matDente} position={[l * (0.032 - d.z * 0.05), -0.045 - (0.24 - d.z) * 0.02, d.z]} rotation={[Math.PI, 0, 0]} scale={d.canino ? [1.5, 2.2, 1.5] : 1} />
                          )),
                        )}
                  </>
                ) : null}
                <group position={DOBRA} rotation={[abre, 0, 0]}>
                  <mesh geometry={mandibula} castShadow>
                    <meshStandardMaterial vertexColors roughness={0.85} transparent={transluz} opacity={1 - 0.5 * raioX} />
                  </mesh>
                  {boca > 0.3 && !simples
                    ? DENTES_BAIXO.map((d, i) =>
                        [1, -1].map((l) => (
                          <mesh key={`b${i}${l}`} geometry={geoDente} material={matDente} position={[l * (0.04 - d.z * 0.07), 0.018, d.z]} scale={d.canino ? [1.5, 2.2, 1.5] : 1} />
                        )),
                      )
                    : null}
                  {lingua > 0.01 ? (
                    <group position={[0.0, 0.0, 0.22 + 0.2 * lingua]} rotation={[0.45 * lingua, 0.1, 0]}>
                      <mesh geometry={geoEsfera} material={matLingua} scale={[0.022, 0.006, 0.07]} />
                    </group>
                  ) : null}
                </group>
                {/* Olhos */}
                {([1, -1] as const).map((l) => (
                  <group key={l}>
                    <mesh geometry={geoOlho} material={matOlho} position={[OLHO[0] * l, OLHO[1], OLHO[2]]} />
                    <mesh
                      geometry={geoOlho}
                      material={matPalpebra}
                      position={[OLHO[0] * l * 1.02, OLHO[1] + 0.004, OLHO[2]]}
                      scale={[1.12, Math.max(0.001, Math.max(piscar, palpebra * 0.75)) * 1.1, 1.12]}
                    />
                    {/* Orelha preta, pelada e arredondada */}
                    <group position={[0.068 * l, 0.085, 0.035]} rotation={[-0.15, -0.55 * l, -0.45 * l]}>
                      <mesh geometry={geoEsfera} material={matOrelha} position={[0, 0.045, 0]} scale={[0.05, 0.06, 0.011]} castShadow />
                      <mesh geometry={geoEsfera} material={matOrelhaDentro} position={[0, 0.045, 0.006]} scale={[0.036, 0.045, 0.006]} />
                    </group>
                  </group>
                ))}
                {/* Nariz rosa */}
                <mesh geometry={geoEsfera} material={matNariz} position={[0, -0.012, 0.402]} scale={[0.024, 0.019, 0.018]} />
                {[1, -1].map((l) => (
                  <mesh key={l} geometry={geoEsfera} material={matNarina} position={[0.009 * l, -0.012, 0.418]} scale={[0.005, 0.006, 0.003]} />
                ))}
                {simples ? null : <lineSegments geometry={geoBigode} material={matBigode} />}
              </group>
              {/* Filhotes nas costas, agarrados no pelo */}
              {Array.from({ length: Math.min(6, Math.floor(filhotes)) }, (_, i) => {
                const z = 0.18 - (i % 3) * 0.2;
                const x = (i < 3 ? 1 : -1) * (0.07 + (i % 2) * 0.02);
                return (
                  <Gamba
                    key={i}
                    pos={[x, 0.5 - BAIXA + 0.06 * Math.cos((z + 0.1) * 2), z]}
                    giro={(i % 2 ? 0.25 : -0.2) * (i < 3 ? 1 : -1)}
                    escala={0.24}
                    simples
                    sombra={0}
                    inclina={0.1 + 0.15 * Math.sin(q / 17 + i)}
                    olhar={0.3 * Math.sin(q / 23 + i * 2)}
                    raboErguido={-0.3}
                    raboBalanco={0.3 * Math.sin(q / 15 + i)}
                    piscar={(q + i * 37) % 97 < 4 ? 1 : 0}
                  />
                );
              })}
            </group>
          </group>
        </group>
      </group>
    </group>
  );
};

// Bolsa (marsúpio) com filhotes rosados, só no raio X
const Bolsa: React.FC<{ forca: number; q: number }> = ({ forca, q }) => (
  <group position={[0, 0.25, -0.12]}>
    <mesh geometry={geoEsfera} scale={[0.13, 0.065, 0.16]}>
      <meshStandardMaterial color="#f2a3ad" emissive="#ff8fa0" emissiveIntensity={0.5 * forca} transparent opacity={0.55 * forca} depthWrite={false} />
    </mesh>
    {Array.from({ length: 8 }, (_, i) => {
      const a = (i / 8) * Math.PI * 2;
      return (
        <mesh key={i} geometry={geoEsfera} position={[Math.cos(a) * 0.07, 0.005 + 0.008 * Math.sin(q / 6 + i), Math.sin(a) * 0.09]} rotation={[0, a, 0]} scale={[0.018 * forca, 0.015 * forca, 0.03 * forca]}>
          <meshStandardMaterial color="#ffb3be" emissive="#ff9aaa" emissiveIntensity={0.8} toneMapped={false} />
        </mesh>
      );
    })}
  </group>
);

// Raio X do sangue: veneno verde subindo pela pata; a proteína (amarela)
// gruda em cada gota e ela apaga
const VEIA = new THREE.CatmullRomCurve3([
  new THREE.Vector3(0.12, 0.03, 0.25),
  new THREE.Vector3(0.12, 0.2, 0.22),
  new THREE.Vector3(0.1, 0.38, 0.15),
  new THREE.Vector3(0.05, 0.43, 0.0),
  new THREE.Vector3(-0.02, 0.42, -0.2),
  new THREE.Vector3(-0.06, 0.4, -0.38),
]);
const geoVeia = new THREE.TubeGeometry(VEIA, 60, 0.024, 10, false);
const geoVeia2 = new THREE.TubeGeometry(
  new THREE.CatmullRomCurve3([new THREE.Vector3(-0.12, 0.05, 0.22), new THREE.Vector3(-0.1, 0.3, 0.18), new THREE.Vector3(-0.04, 0.47, 0.25), new THREE.Vector3(0, 0.5, 0.42)]),
  40,
  0.014,
  8,
  false,
);
const Sangue: React.FC<{ forca: number; q: number }> = ({ forca, q }) => (
  <group>
    <mesh geometry={geoVeia}>
      <meshStandardMaterial color="#c4142a" emissive="#ff2038" emissiveIntensity={0.9} transparent opacity={0.85 * forca} toneMapped={false} />
    </mesh>
    <mesh geometry={geoVeia2}>
      <meshStandardMaterial color="#c4142a" emissive="#ff2038" emissiveIntensity={0.7} transparent opacity={0.8 * forca} toneMapped={false} />
    </mesh>
    {Array.from({ length: 9 }, (_, i) => {
      const u = ((q * 0.012 + i / 9) % 1) * 0.95;
      const p = VEIA.getPoint(u);
      const preso = passo(0.25, 0.45, u);
      const lado = new THREE.Vector3(Math.cos(i * 2.1), Math.sin(i * 1.7), Math.sin(i * 2.9)).multiplyScalar(0.12 * (1 - preso) + 0.035);
      const verde = new THREE.Color("#5dff3a").lerp(new THREE.Color("#7a7a6a"), preso);
      return (
        <group key={i}>
          <mesh geometry={geoEsfera} position={p.toArray()} scale={0.03 * forca}>
            <meshBasicMaterial color={verde} toneMapped={false} depthTest={false} />
          </mesh>
          <mesh geometry={geoEsfera} position={p.clone().add(lado).toArray()} scale={0.024 * forca}>
            <meshBasicMaterial color="#FFC531" toneMapped={false} depthTest={false} />
          </mesh>
        </group>
      );
    })}
  </group>
);
