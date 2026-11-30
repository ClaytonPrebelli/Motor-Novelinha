import React, { useMemo } from "react";
import * as THREE from "three";
import { CorFn, loft, misturar, passo, Secao, V3 } from "./forma";
import { OpcoesPelo, Peludo } from "./pelo";

// Jumento nordestino: corpo e pescoço numa malha só, cabeça, orelhas, pernas
// e rabo em peças com pelo por camadas. Olha para +z, cascos em y = 0.
// Toda a pose sai das props, calculadas quadro a quadro.

export type PoseJumento = {
  readonly pos: V3;
  readonly giro?: number; // rotação em Y
  readonly fase?: number; // fase do passo (radianos)
  readonly andar?: number; // 0 parado, 1 andando
  readonly pastar?: number; // 0 cabeça normal, 1 focinho no chão
  readonly erguer?: number; // 0..1 cabeça alta (alerta)
  readonly olhar?: number; // giro da cabeça (radianos)
  readonly orelhas?: number; // -1 deitadas para trás, 0 normais, 1 em pé para a frente
  readonly orelhaE?: number; // ajuste só da orelha esquerda (-1..1)
  readonly orelhaD?: number; // ajuste só da orelha direita (-1..1)
  readonly piscar?: number; // 0..1
  readonly travar?: number; // 0..1 freio: patas da frente fincadas
  readonly coice?: number; // 0..1 traseiras para trás e para o alto
  readonly rabo?: number; // balanço do rabo (-1..1)
  readonly boca?: number; // 0..1 boca aberta (zurro)
  readonly respiro?: number; // fase da respiração (radianos)
  readonly pelagem?: Pelagem; // jumento (padrão), égua ou cabra
  readonly escala?: number;
  readonly calorOrelha?: number; // 1 orelhas quentes (coral), -1 frias (azuladas)
  readonly carga?: boolean; // cangalha com caçuás
  readonly sombra?: number; // força da sombra de contato
};

// O mesmo corpo serve para a égua e as cabras do vídeo, com outra pelagem,
// outro tamanho e orelhas menores
export type Pelagem = "jumento" | "egua" | "cabra";

type Paleta = {
  pelo: THREE.Color;
  pardo: THREE.Color;
  escuro: THREE.Color;
  claro: THREE.Color;
  focinho: THREE.Color;
  pele: THREE.Color;
  listra: number; // força da listra no lombo
  orelha: number; // tamanho da orelha
};

const c = (h: string) => new THREE.Color(h);
const PALETAS: Record<Pelagem, Paleta> = {
  jumento: { pelo: c("#6d625b"), pardo: c("#7b6e64"), escuro: c("#2f2a27"), claro: c("#eee9e1"), focinho: c("#e9e3d9"), pele: c("#2a2523"), listra: 0.85, orelha: 1 },
  egua: { pelo: c("#8a4e2b"), pardo: c("#9a5a31"), escuro: c("#2e1b12"), claro: c("#a8744f"), focinho: c("#6b4632"), pele: c("#24170f"), listra: 0, orelha: 0.5 },
  cabra: { pelo: c("#ece6dc"), pardo: c("#e2d8ca"), escuro: c("#8a7868"), claro: c("#f8f5ef"), focinho: c("#ddd2c4"), pele: c("#5e5048"), listra: 0, orelha: 0.5 },
};

// Pelo curto e denso: dá textura e contorno sem virar pelúcia
const PELO_CORPO: OpcoesPelo = { camadas: 10, comprimento: 0.011, densidade: 400, queda: 0.25, espessura: 0.9, raiz: 0.66 };
const PELO_CABECA: OpcoesPelo = { camadas: 9, comprimento: 0.008, densidade: 480, queda: 0.15, espessura: 0.9, raiz: 0.7 };
const PELO_PERNA: OpcoesPelo = { camadas: 8, comprimento: 0.007, densidade: 520, queda: 0.15, espessura: 0.9, raiz: 0.7 };
const PELO_CRINA: OpcoesPelo = { camadas: 12, comprimento: 0.045, densidade: 210, queda: 0.05, espessura: 0.75, raiz: 0.55 };
const PELO_TUFO: OpcoesPelo = { camadas: 14, comprimento: 0.055, densidade: 170, queda: 0.6, espessura: 0.75, raiz: 0.55 };

// ---------------------------------------------------------------- corpo

const CORPO: Secao[] = [
  { c: [0, 1.0, -0.69], w: 0.05, ht: 0.05, hb: 0.05 },
  { c: [0, 0.97, -0.63], w: 0.17, ht: 0.12, hb: 0.17 },
  { c: [0, 0.94, -0.48], w: 0.26, ht: 0.17, hb: 0.27 },
  { c: [0, 0.91, -0.22], w: 0.295, ht: 0.2, hb: 0.32, n: 2.2 },
  { c: [0, 0.9, 0.05], w: 0.305, ht: 0.2, hb: 0.335, n: 2.2 },
  { c: [0, 0.92, 0.3], w: 0.27, ht: 0.2, hb: 0.31 },
  { c: [0, 0.95, 0.47], w: 0.2, ht: 0.2, hb: 0.25 },
  // pescoço
  { c: [0, 1.07, 0.6], w: 0.17, ht: 0.16, hb: 0.19 },
  { c: [0, 1.19, 0.74], w: 0.142, ht: 0.135, hb: 0.155 },
  { c: [0, 1.29, 0.87], w: 0.118, ht: 0.105, hb: 0.125 },
  { c: [0, 1.35, 0.94], w: 0.09, ht: 0.078, hb: 0.09 },
  { c: [0, 1.39, 0.97], w: 0.035, ht: 0.03, hb: 0.03 },
];
// Quanto cada seção acompanha o movimento do pescoço
const PESO_PESCOCO = [0, 0, 0, 0, 0, 0, 0.05, 0.3, 0.62, 0.9, 1, 1];
const PIVO_PESCOCO = new THREE.Vector3(0, 1.0, 0.5);
const NUCA = new THREE.Vector3(0, 1.36, 0.955);

const girarPescoco = (p: THREE.Vector3, peso: number, inclina: number, vira: number) =>
  p
    .clone()
    .sub(PIVO_PESCOCO)
    .applyAxisAngle(new THREE.Vector3(1, 0, 0), inclina * peso)
    .applyAxisAngle(new THREE.Vector3(0, 1, 0), vira * peso)
    .add(PIVO_PESCOCO);

const corCorpo =
  (COR: Paleta): CorFn =>
  (_s, ang, p) => {
  const sen = Math.sin(ang);
  const cos = Math.cos(ang);
  // Barriga e parte de dentro clara, costas mais escuras
  let k = misturar(COR.pelo, COR.claro, passo(-0.48, -0.72, sen));
  k = misturar(k, COR.pardo, passo(0.2, 0.7, sen) * 0.5);
  // Listra no lombo e cruz na cernelha, marcas do jumento
  const lombo = Math.abs(cos) < 0.1 && sen > 0 && p.z < 0.62 ? 1 - Math.abs(cos) / 0.1 : 0;
  const cruz = Math.abs(p.z - 0.4) < 0.03 && sen > 0.45 ? 1 - Math.abs(p.z - 0.4) / 0.03 : 0;
  k = misturar(k, COR.escuro, Math.max(lombo, cruz * 0.6) * COR.listra);
  // Manchas suaves no pelo, para não ficar com cara de feltro
  const mancha = Math.sin(p.x * 9 + p.z * 7) * Math.sin(p.y * 11 - p.z * 5) + 0.5 * Math.sin(p.z * 23 + p.y * 17);
  k = k.clone().multiplyScalar(0.95 + 0.06 * mancha);
  // Peito e pescoço por baixo, claros
  if (p.z > 0.45) k = misturar(k, COR.claro, passo(-0.3, -0.8, sen) * 0.4);
  return k;
};

// ---------------------------------------------------------------- cabeça

const CABECA: Secao[] = [
  { c: [0, 0.0, 0.0], w: 0.065, ht: 0.055, hb: 0.065 },
  { c: [0, 0.0, 0.05], w: 0.105, ht: 0.082, hb: 0.13 },
  { c: [0, -0.01, 0.12], w: 0.11, ht: 0.078, hb: 0.155, n: 2.3 },
  { c: [0, -0.005, 0.22], w: 0.088, ht: 0.07, hb: 0.105, n: 2.3 },
  { c: [0, 0.0, 0.33], w: 0.072, ht: 0.063, hb: 0.078, n: 2.2 },
  { c: [0, -0.004, 0.42], w: 0.08, ht: 0.064, hb: 0.08 },
  { c: [0, -0.006, 0.48], w: 0.066, ht: 0.054, hb: 0.064 },
  { c: [0, -0.005, 0.505], w: 0.027, ht: 0.02, hb: 0.02 },
];
const OLHO: V3 = [0.103, 0.044, 0.115];

const corCabeca =
  (COR: Paleta): CorFn =>
  (_s, ang, p) => {
  const sen = Math.sin(ang);
  let k = misturar(COR.pelo, COR.claro, passo(-0.4, -0.85, sen) * 0.6);
  // Focinho claro
  k = misturar(k, COR.focinho, passo(0.37, 0.45, p.z) * 0.9);
  // Anel claro em volta do olho
  const dOlho = Math.hypot(Math.abs(p.x) - OLHO[0], p.y - OLHO[1], p.z - OLHO[2]);
  k = misturar(k, COR.claro, passo(0.045, 0.028, dOlho) * 0.3);
  // Linha da boca dos lados do focinho
  if (p.z > 0.36 && sen < -0.1 && Math.abs(p.y + 0.046) < 0.007) k = misturar(k, COR.pele, 0.65);
  // Ponta do focinho mais escura, perto das narinas
  k = misturar(k, COR.pele, passo(0.455, 0.505, p.z) * 0.7);
  return k;
};

// ---------------------------------------------------------------- orelha

const ORELHA: Secao[] = [
  { c: [0, 0.0, 0], w: 0.032, ht: 0.02, hb: 0.022 },
  { c: [0, 0.045, 0], w: 0.05, ht: 0.03, hb: 0.022 },
  { c: [0, 0.14, 0.004], w: 0.056, ht: 0.026, hb: 0.018 },
  { c: [0, 0.22, 0.004], w: 0.036, ht: 0.018, hb: 0.013 },
  { c: [0, 0.27, 0], w: 0.008, ht: 0.006, hb: 0.006 },
];
const corOrelha =
  (COR: Paleta): CorFn =>
  (s, ang) => {
  const sen = Math.sin(ang);
  // Por dentro (frente) clara, borda e ponta escuras
  let k = misturar(COR.pelo, COR.claro, passo(0.2, 0.75, sen) * 0.25);
  k = misturar(k, COR.escuro, passo(0.72, 0.9, s));
  k = misturar(k, COR.escuro, passo(0.85, 1, Math.abs(Math.cos(ang))) * 0.6);
  return k;
};

// ---------------------------------------------------------------- pernas

const corPerna =
  (COR: Paleta, escuroEmbaixo: number): CorFn =>
  (s, ang) => {
    let k = misturar(COR.pelo, COR.claro, passo(-0.2, 0.9, -Math.cos(ang)) * 0.3);
    k = misturar(k, COR.escuro, passo(0.45, 1, s) * escuroEmbaixo);
    return k;
  };

const matCasco = new THREE.MeshStandardMaterial({ color: "#2a2420", roughness: 0.55 });
const matOlho = new THREE.MeshPhysicalMaterial({ color: "#140c08", roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.05 });
const matPalpebra = new THREE.MeshStandardMaterial({ color: PALETAS.jumento.pelo, roughness: 0.95 });
const matContorno = new THREE.MeshStandardMaterial({ color: "#3a3330", roughness: 0.8 });
const matNarina = new THREE.MeshStandardMaterial({ color: "#1d1715", roughness: 0.7 });
const matBoca = new THREE.MeshStandardMaterial({ color: "#3b2626", roughness: 0.6 });
const geoCasco = new THREE.CylinderGeometry(0.037, 0.047, 0.075, 18);
const geoOlho = new THREE.SphereGeometry(0.019, 24, 16);

const Casco: React.FC = () => (
  <mesh geometry={geoCasco} material={matCasco} position={[0, -0.0375, 0]} castShadow receiveShadow />
);

// Perna inteira numa malha só, de dentro do corpo até o casco: as juntas
// saem da pose (ângulos em torno de x) e a malha é refeita quando a pose muda
type Junta = { p: THREE.Vector3; w: number; f: number; t: number }; // meia-largura, frente, trás

const dirAng = (a: number) => new THREE.Vector3(0, -Math.cos(a), -Math.sin(a));
const em = (de: THREE.Vector3, a: number, d: number) => de.clone().addScaledVector(dirAng(a), d);

type DadosPerna = { geo: THREE.BufferGeometry; casco: V3; angCasco: number };

const fecharPerna = (pal: Paleta, juntas: Junta[], escuro: number, casco: THREE.Vector3, angCasco: number): DadosPerna => ({
  geo: loft(
    juntas.map((j) => ({ c: j.p.toArray() as V3, w: j.w, ht: j.f, hb: j.t })),
    { cor: corPerna(pal, escuro), ref: [0, 0, 1], lados: 22, porTrecho: 4 },
  ),
  casco: casco.toArray() as V3,
  angCasco,
});

const pernaFrente = (pal: Paleta, x: number, balanco: number, dobra: number): DadosPerna => {
  const l = Math.sign(x);
  const a1 = balanco;
  const a2 = a1 + dobra;
  const a3 = a2 - 0.45 + dobra * 0.5;
  const cotovelo = new THREE.Vector3(x, 0.74, 0.42);
  const joelho = em(cotovelo, a1, 0.31);
  const boleto = em(joelho, a2, 0.21);
  const casco = em(boleto, a3, 0.09);
  return fecharPerna(
    pal,
    [
      { p: cotovelo.clone().add(new THREE.Vector3(-l * 0.05, 0.24, 0)), w: 0.04, f: 0.05, t: 0.05 },
      { p: cotovelo.clone().add(new THREE.Vector3(-l * 0.02, 0.12, 0.01)), w: 0.075, f: 0.11, t: 0.09 },
      { p: cotovelo, w: 0.072, f: 0.085, t: 0.08 },
      { p: em(cotovelo, a1, 0.12), w: 0.056, f: 0.062, t: 0.056 },
      { p: em(cotovelo, a1, 0.25), w: 0.04, f: 0.044, t: 0.04 },
      { p: joelho, w: 0.044, f: 0.048, t: 0.043 },
      { p: em(joelho, a2, 0.045), w: 0.032, f: 0.034, t: 0.035 },
      { p: em(joelho, a2, 0.15), w: 0.029, f: 0.03, t: 0.034 },
      { p: boleto, w: 0.037, f: 0.035, t: 0.045 },
      { p: em(boleto, a3, 0.05), w: 0.031, f: 0.031, t: 0.033 },
      { p: casco, w: 0.034, f: 0.034, t: 0.034 },
      { p: em(casco, a3, 0.012), w: 0.018, f: 0.018, t: 0.018 },
    ],
    0.45,
    casco,
    a3 + 0.45,
  );
};

const pernaTras = (pal: Paleta, x: number, balanco: number, dobra: number): DadosPerna => {
  const l = Math.sign(x);
  const g1 = balanco + 0.38;
  const g2 = g1 - 0.38 + dobra;
  const g3 = g2 - 0.45 - dobra * 0.4;
  const joelho = new THREE.Vector3(x, 0.745, -0.42);
  const jarrete = em(joelho, g1, 0.3);
  const boleto = em(jarrete, g2, 0.24);
  const casco = em(boleto, g3, 0.09);
  return fecharPerna(
    pal,
    [
      { p: joelho.clone().add(new THREE.Vector3(-l * 0.06, 0.26, 0.02)), w: 0.05, f: 0.06, t: 0.06 },
      { p: joelho.clone().add(new THREE.Vector3(-l * 0.01, 0.12, -0.03)), w: 0.11, f: 0.15, t: 0.16 },
      { p: joelho, w: 0.095, f: 0.11, t: 0.11 },
      { p: em(joelho, g1, 0.14), w: 0.066, f: 0.062, t: 0.08 },
      { p: em(joelho, g1, 0.26), w: 0.042, f: 0.04, t: 0.05 },
      { p: jarrete, w: 0.046, f: 0.042, t: 0.062 },
      { p: em(jarrete, g2, 0.06), w: 0.034, f: 0.034, t: 0.038 },
      { p: em(jarrete, g2, 0.17), w: 0.03, f: 0.031, t: 0.034 },
      { p: boleto, w: 0.037, f: 0.035, t: 0.045 },
      { p: em(boleto, g3, 0.05), w: 0.031, f: 0.031, t: 0.033 },
      { p: casco, w: 0.034, f: 0.034, t: 0.034 },
      { p: em(casco, g3, 0.012), w: 0.018, f: 0.018, t: 0.018 },
    ],
    0.45,
    casco,
    g3 + 0.45,
  );
};

const Perna: React.FC<{ d: DadosPerna }> = ({ d }) => (
  <>
    <Peludo geo={d.geo} pelo={PELO_PERNA} />
    <group position={d.casco} rotation={[d.angCasco, 0, 0]}>
      <Casco />
    </group>
  </>
);

type Pecas = {
  cabeca: THREE.BufferGeometry;
  orelha: THREE.BufferGeometry;
  rabo: THREE.BufferGeometry;
  tufo: THREE.BufferGeometry;
};

const pecasCache = new Map<Pelagem, Pecas>();
const pecas = (pelagem: Pelagem): Pecas => {
  const pronto = pecasCache.get(pelagem);
  if (pronto) return pronto;
  const COR = PALETAS[pelagem];
  const novas: Pecas = {
    cabeca: loft(CABECA, { cor: corCabeca(COR), lados: 34, porTrecho: 6 }),
    orelha: loft(ORELHA, { cor: corOrelha(COR), ref: [0, 0, 1], lados: 24, porTrecho: 6 }),
    rabo: loft(
      [
        { c: [0, 0.02, 0.01], w: 0.03, ht: 0.03, hb: 0.03 },
        { c: [0, -0.08, -0.03], w: 0.026, ht: 0.026, hb: 0.026 },
        { c: [0, -0.25, -0.045], w: 0.021, ht: 0.021, hb: 0.021 },
        { c: [0, -0.4, -0.03], w: 0.018, ht: 0.018, hb: 0.018 },
        { c: [0, -0.43, -0.028], w: 0.008, ht: 0.008, hb: 0.008 },
      ],
      { cor: () => COR.pelo, ref: [0, 0, 1], lados: 14, porTrecho: 5 },
    ),
    tufo: loft(
      [
        { c: [0, -0.3, -0.04], w: 0.012, ht: 0.012, hb: 0.012 },
        { c: [0, -0.36, -0.035], w: 0.032, ht: 0.032, hb: 0.032 },
        { c: [0, -0.46, -0.03], w: 0.03, ht: 0.03, hb: 0.03 },
        { c: [0, -0.52, -0.03], w: 0.008, ht: 0.008, hb: 0.008 },
      ],
      { cor: () => COR.escuro, ref: [0, 0, 1], lados: 14, porTrecho: 5 },
    ),
  };
  pecasCache.set(pelagem, novas);
  return novas;
};

// Cangalha: manta, armação de madeira e dois caçuás (cestos) de cada lado
const matManta = new THREE.MeshStandardMaterial({ color: "#8c3b2a", roughness: 0.9 });
const matMadeira = new THREE.MeshStandardMaterial({ color: "#7a5636", roughness: 0.8 });
const matCesto = new THREE.MeshStandardMaterial({ color: "#b48a52", roughness: 0.95 });
const matCestoEscuro = new THREE.MeshStandardMaterial({ color: "#8c6838", roughness: 0.95 });

export const Cangalha: React.FC = () => (
  <group position={[0, 1.08, 0.12]}>
    <mesh material={matManta} position={[0, 0.0, 0]} scale={[1, 0.25, 1]} castShadow>
      <sphereGeometry args={[0.33, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
    </mesh>
    {[-0.16, 0.16].map((z) => (
      <mesh key={z} material={matMadeira} position={[0, -0.06, z]} rotation={[0, Math.PI / 2, 0]} castShadow>
        <torusGeometry args={[0.31, 0.03, 8, 24, Math.PI]} />
      </mesh>
    ))}
    {[1, -1].map((l) => (
      <group key={l} position={[l * 0.42, -0.2, 0]}>
        <mesh material={matCesto} castShadow receiveShadow>
          <cylinderGeometry args={[0.16, 0.13, 0.38, 18, 1, true]} />
        </mesh>
        {[-0.12, 0, 0.12].map((y) => (
          <mesh key={y} material={matCestoEscuro} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.15 - y * 0.08, 0.012, 6, 24]} />
          </mesh>
        ))}
        <mesh material={matCestoEscuro} position={[0, -0.19, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.13, 18]} />
        </mesh>
        <mesh material={matMadeira} position={[-l * 0.2, 0.2, 0]} rotation={[0, 0, l * 0.9]}>
          <cylinderGeometry args={[0.012, 0.012, 0.3, 6]} />
        </mesh>
      </group>
    ))}
  </group>
);

// Sombra de contato: mancha escura e macia embaixo do bicho
let texSombra: THREE.CanvasTexture | null = null;
const sombra = () => {
  if (texSombra) return texSombra;
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext("2d") as CanvasRenderingContext2D;
  const gr = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
  gr.addColorStop(0, "rgba(40,25,15,0.85)");
  gr.addColorStop(0.5, "rgba(40,25,15,0.4)");
  gr.addColorStop(1, "rgba(40,25,15,0)");
  ctx.fillStyle = gr;
  ctx.fillRect(0, 0, 128, 128);
  texSombra = new THREE.CanvasTexture(c);
  return texSombra;
};

export const SombraContato: React.FC<{ largura: number; comprimento: number; forca?: number }> = ({
  largura,
  comprimento,
  forca = 0.6,
}) => (
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]}>
    <planeGeometry args={[largura, comprimento]} />
    <meshBasicMaterial map={sombra()} transparent opacity={forca} depthWrite={false} />
  </mesh>
);

// Acréscimo do kit: chifres curvos para trás e barbicha, para a cabra não
// parecer um cavalo pequeno. Coordenadas da cabeça (focinho para +z).
const ChifresEBarbicha: React.FC = () => {
  const seg = (p: V3, r: V3, len: number, raio: number, key: string) => (
    <mesh key={key} position={p} rotation={r} castShadow>
      <cylinderGeometry args={[raio * 0.72, raio, len, 10]} />
      <meshStandardMaterial color="#b9a78c" roughness={0.6} />
    </mesh>
  );
  return (
    <>
      {([1, -1] as const).map((l) => (
        <group key={l} position={[0.042 * l, 0.07, 0.06]} rotation={[0, 0, -0.18 * l]}>
          {seg([0, 0.05, -0.01], [-0.35, 0, 0], 0.11, 0.024, "a")}
          {seg([0, 0.12, -0.06], [-0.95, 0, 0], 0.1, 0.018, "b")}
          {seg([0, 0.15, -0.14], [-1.6, 0, 0], 0.09, 0.013, "c")}
        </group>
      ))}
      <mesh position={[0, -0.1, 0.36]} rotation={[0.25, 0, 0]} castShadow>
        <coneGeometry args={[0.03, 0.13, 10]} />
        <meshStandardMaterial color="#e6ddcf" roughness={0.9} />
      </mesh>
    </>
  );
};

// Corpo mais baixo e pernas mais curtas que o desenho original (proporção de jumento)
const BAIXA = 0.07;
const CABECA_BASE = 1.0; // inclinação natural da cabeça (radianos, para baixo)

export const Jumento: React.FC<PoseJumento> = ({
  pos,
  giro = 0,
  fase = 0,
  andar = 0,
  pastar = 0,
  erguer = 0,
  olhar = 0,
  orelhas = 0,
  orelhaE = 0,
  orelhaD = 0,
  piscar = 0,
  travar = 0,
  coice = 0,
  rabo = 0,
  boca = 0,
  respiro = 0,
  pelagem = "jumento",
  escala = 1,
  calorOrelha = 0,
  carga = false,
  sombra: forcaSombra = 0.55,
}) => {
  const p = pecas(pelagem);
  const COR = PALETAS[pelagem];
  // Pescoço: desce para pastar, sobe em alerta, vira para olhar
  const inclina = 1.35 * pastar - 0.3 * erguer + 0.12 * coice;
  const vira = olhar * 0.6;
  const q3 = (v: number) => Math.round(v * 1000) / 1000;
  const chave = `${pelagem}|${q3(inclina)}|${q3(vira)}|${q3(respiro)}`;
  const { corpo, crina, nuca } = useMemo(() => {
    const folego = 1 + 0.012 * Math.sin(respiro);
    const secoes = CORPO.map((s, i) => {
      const c = girarPescoco(new THREE.Vector3(...s.c), PESO_PESCOCO[i], inclina, vira);
      const barriga = i >= 3 && i <= 5 ? folego : 1;
      return { ...s, c: c.toArray() as V3, w: s.w * barriga, hb: s.hb * barriga };
    });
    const topo = CORPO.slice(6, 11).map((s, k) => {
      const i = k + 6;
      const c = girarPescoco(new THREE.Vector3(s.c[0], s.c[1] + s.ht * 0.82, s.c[2] - 0.01), PESO_PESCOCO[i], inclina, vira);
      return { c: c.toArray() as V3, w: 0.022, ht: k === 0 || k === 4 ? 0.012 : 0.045, hb: 0.02 };
    });
    return {
      corpo: loft(secoes, { cor: corCorpo(COR), lados: 40, porTrecho: 6 }),
      crina: loft(topo, { cor: () => COR.escuro, lados: 16, porTrecho: 5 }),
      nuca: girarPescoco(NUCA, 1, inclina, vira),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chave]);

  // Passo lateral: TE, FE, TD, FD
  const perna = (desloc: number, amp: number) => {
    const fi = fase + desloc * Math.PI * 2;
    return { b: amp * Math.sin(fi) * andar, d: andar * Math.pow(Math.max(0, Math.cos(fi)), 1.5) };
  };
  const fe = perna(0.25, 0.3);
  const fd = perna(0.75, 0.3);
  const te = perna(0, 0.27);
  const td = perna(0.5, 0.27);
  const sobe = 0.012 * andar * Math.sin(fase * 2);
  // Freio: patas da frente fincadas à frente, corpo jogado para trás
  const freioF = -0.32 * travar;
  const freioT = 0.12 * travar;
  // Coice: o corpo gira para a frente sobre as patas dianteiras
  const giroCoice = 0.32 * coice;
  const traseira = 0.9 * coice;
  // Pernas: malha refeita só quando a pose muda
  const q2 = (v: number) => Math.round(v * 500) / 500;
  const fe1 = q2(fe.b + freioF);
  const fe2 = q2(0.9 * fe.d);
  const fd1 = q2(fd.b + freioF);
  const fd2 = q2(0.9 * fd.d);
  const te1 = q2(te.b + freioT + traseira);
  const te2 = q2(0.7 * te.d - 0.3 * coice);
  const td1 = q2(td.b + freioT + traseira * 0.92);
  const td2 = q2(0.7 * td.d - 0.3 * coice);
  const pernaFE = useMemo(() => pernaFrente(COR, 0.13, fe1, fe2), [COR, fe1, fe2]);
  const pernaFD = useMemo(() => pernaFrente(COR, -0.13, fd1, fd2), [COR, fd1, fd2]);
  const pernaTE = useMemo(() => pernaTras(COR, 0.14, te1, te2), [COR, te1, te2]);
  const pernaTD = useMemo(() => pernaTras(COR, -0.14, td1, td2), [COR, td1, td2]);
  // Orelhas: -1 para trás, 1 em pé para a frente
  const orelhaRot = (lado: 1 | -1, extra: number) => {
    const o = Math.max(-1, Math.min(1, orelhas + extra));
    const tras = -0.55 + 0.5 * o; // inclinação para trás
    const abre = (0.42 - 0.22 * o) * lado;
    return [-CABECA_BASE + tras, lado * (0.25 - 0.35 * o), -abre] as [number, number, number];
  };

  // Calor nas orelhas: a pelagem esquenta (coral) ou esfria (azulada)
  const calor = Math.round(Math.max(-1, Math.min(1, calorOrelha)) * 10) / 10;
  const tintaOrelha =
    calor > 0
      ? `#${new THREE.Color("#ffffff").lerp(new THREE.Color("#ffa58a"), calor).getHexString()}`
      : `#${new THREE.Color("#ffffff").lerp(new THREE.Color("#b3d0ff"), -calor).getHexString()}`;
  const peloOrelha = calor === 0 ? PELO_CABECA : { ...PELO_CABECA, tinta: tintaOrelha };

  return (
    <group position={pos} rotation={[0, giro, 0]} scale={escala}>
      <SombraContato largura={0.95} comprimento={1.9} forca={forcaSombra} />
      <group position={[0, 0, 0.42]} rotation={[giroCoice - 0.04 * travar, 0, 0]}>
        <group position={[0, sobe - BAIXA, -0.42]}>
          <Peludo geo={corpo} pelo={PELO_CORPO} />
          <Peludo geo={crina} pelo={PELO_CRINA} />
          {carga ? <Cangalha /> : null}
          {/* Rabo */}
          <group position={[0, 0.99, -0.68]} rotation={[0.15 + 0.5 * coice, 0, 0.3 * rabo]}>
            <Peludo geo={p.rabo} pelo={PELO_PERNA} descartar={false} />
            <Peludo geo={p.tufo} pelo={PELO_TUFO} descartar={false} />
          </group>
          {/* Cabeça */}
          <group position={nuca.toArray()} rotation={[CABECA_BASE + inclina * 0.35, vira * 0.7, 0, "YXZ"]}>
            <Peludo geo={p.cabeca} pelo={PELO_CABECA} descartar={false} />
            {([1, -1] as const).map((l) => (
              <group key={l}>
                <mesh geometry={geoOlho} material={matOlho} position={[OLHO[0] * l, OLHO[1], OLHO[2]]} />
                <mesh
                  geometry={geoOlho}
                  material={matPalpebra}
                  position={[OLHO[0] * l * 1.01, OLHO[1] + 0.003, OLHO[2]]}
                  scale={[1.12, Math.max(0.001, piscar) * 1.1, 1.12]}
                />
                <mesh material={matContorno} position={[OLHO[0] * l, OLHO[1], OLHO[2]]} rotation={[0, (l * Math.PI) / 2, 0]}>
                  <torusGeometry args={[0.0195, 0.0035, 8, 28]} />
                </mesh>
                <mesh material={matNarina} position={[0.036 * l, 0.008, 0.497]} rotation={[0, l * 0.45, l * 0.5]} scale={[0.5, 1.3, 0.3]}>
                  <sphereGeometry args={[0.016, 14, 10]} />
                </mesh>
                <group position={[0.058 * l, 0.075, 0.035]} rotation={orelhaRot(l, l === 1 ? orelhaE : orelhaD)} scale={COR.orelha}>
                  <Peludo geo={p.orelha} pelo={peloOrelha} descartar={false} />
                </group>
              </group>
            ))}
            {pelagem === "cabra" ? <ChifresEBarbicha /> : null}
            {/* Boca: fresta escura que abre no zurro */}
            <mesh material={matBoca} position={[0, -0.05 - 0.025 * boca, 0.44]} scale={[1, 0.15 + 2.2 * boca, 1]}>
              <boxGeometry args={[0.07, 0.012, 0.09]} />
            </mesh>
          </group>
          <Perna d={pernaFE} />
          <Perna d={pernaFD} />
          <Perna d={pernaTE} />
          <Perna d={pernaTD} />
        </group>
      </group>
    </group>
  );
};
