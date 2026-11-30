import React, { useMemo } from "react";
import { random } from "remotion";
import { COR } from "./cores";

// Veado (e o lobo predador) feitos de primitivas. Olha para +z, patas no
// chão em y = 0. Toda a pose sai das props, calculadas quadro a quadro.

export type PoseVeado = {
  readonly pos: [number, number, number];
  readonly giro?: number; // rotação em Y
  readonly fase?: number; // fase do passo (radianos)
  readonly andar?: number; // 0 parado, 1 andando
  readonly galope?: number; // 0..1: troca o passo pelo galope
  readonly salto?: number; // 0..1: patas encolhidas do salto
  readonly inclinacao?: number; // arfagem do corpo (radianos)
  readonly pastar?: number; // 0 cabeça alta, 1 focinho no chão
  readonly olhar?: number; // giro da cabeça
  readonly rabo?: number; // 0 abaixado, 1 levantado (bandeira)
  readonly deitado?: number; // 0 em pé, 1 deitado
  readonly piscar?: number; // 0..1
  readonly filhote?: boolean;
  readonly opacidade?: number;
  readonly brilhoCascos?: number;
  readonly almofada?: number; // 0..1: realce da almofada dentária
};

type Mat = { color: string; opacidade: number; emissivo?: string; brilho?: number };

const Material: React.FC<Mat> = ({ color, opacidade, emissivo, brilho = 0 }) => (
  <meshStandardMaterial
    color={color}
    roughness={0.85}
    transparent={opacidade < 1}
    opacity={opacidade}
    depthWrite={opacidade > 0.5}
    emissive={emissivo ?? "#000000"}
    emissiveIntensity={brilho}
  />
);

const Elipse: React.FC<{
  p: [number, number, number];
  s: [number, number, number];
  cor: string;
  o: number;
  r?: [number, number, number];
}> = ({ p, s, cor, o, r = [0, 0, 0] }) => (
  <mesh position={p} scale={s} rotation={r} castShadow>
    <sphereGeometry args={[1, 20, 14]} />
    <Material color={cor} opacidade={o} />
  </mesh>
);

const Pata: React.FC<{
  quadril: [number, number, number];
  coxa: number;
  joelho: number;
  o: number;
  brilho: number;
  cor?: string;
  corBaixo?: string;
  comprimento?: number;
}> = ({ quadril, coxa, joelho, o, brilho, cor = COR.pelo, corBaixo = COR.creme, comprimento = 0.44 }) => (
  <group position={quadril} rotation={[coxa, 0, 0]}>
    <mesh position={[0, -comprimento / 2, 0]} castShadow>
      <cylinderGeometry args={[0.075, 0.055, comprimento, 10]} />
      <Material color={cor} opacidade={o} />
    </mesh>
    <group position={[0, -comprimento, 0]} rotation={[joelho, 0, 0]}>
      <mesh position={[0, -comprimento / 2, 0]} castShadow>
        <cylinderGeometry args={[0.045, 0.038, comprimento, 8]} />
        <Material color={corBaixo} opacidade={o} />
      </mesh>
      <mesh position={[0, -comprimento, 0.01]} castShadow>
        <sphereGeometry args={[0.05, 10, 8]} />
        <Material color={COR.preto} opacidade={o} emissivo={COR.cheiro} brilho={brilho} />
      </mesh>
    </group>
  </group>
);

// Um lado da galhada: haste principal curva para fora e duas pontas
const Galhada: React.FC<{ lado: 1 | -1; o: number }> = ({ lado, o }) => {
  const seg = (p: [number, number, number], r: [number, number, number], len: number, raio: number) => (
    <mesh position={p} rotation={r} castShadow>
      <cylinderGeometry args={[raio * 0.7, raio, len, 7]} />
      <Material color={COR.chifre} opacidade={o} />
    </mesh>
  );
  return (
    <group position={[lado * 0.07, 0.17, -0.04]} scale={[lado, 1, 1]}>
      {seg([0.07, 0.13, -0.02], [-0.2, 0, -0.55], 0.3, 0.03)}
      {seg([0.2, 0.36, -0.08], [-0.35, 0, -0.25], 0.32, 0.024)}
      {seg([0.27, 0.6, -0.15], [-0.4, 0, 0.1], 0.26, 0.018)}
      {seg([0.15, 0.36, 0.06], [0.7, 0, -0.1], 0.2, 0.016)}
      {seg([0.25, 0.55, 0.0], [0.5, 0, -0.3], 0.18, 0.014)}
    </group>
  );
};

const Cabeca: React.FC<{ o: number; piscar: number; filhote: boolean; almofada: number }> = ({
  o,
  piscar,
  filhote,
  almofada,
}) => (
  <group>
    {/* Almofada dentária: gengiva dura no lugar dos dentes de cima */}
    {almofada > 0 ? (
      <mesh position={[0, -0.105, 0.29]} scale={[0.07, 0.03, 0.075]}>
        <sphereGeometry args={[1, 16, 10]} />
        <meshStandardMaterial color={COR.destaque} emissive={COR.destaque} emissiveIntensity={0.6 * almofada} transparent opacity={almofada} />
      </mesh>
    ) : null}
    <Elipse p={[0, 0.05, 0.04]} s={[0.15, 0.15, 0.19]} cor={COR.pelo} o={o} />
    <Elipse p={[0, -0.01, 0.22]} s={[0.1, 0.095, 0.16]} cor={COR.pelo} o={o} />
    <Elipse p={[0, -0.06, 0.25]} s={[0.085, 0.06, 0.13]} cor={COR.focinho} o={o} />
    <mesh position={[0, 0.0, 0.37]} castShadow>
      <sphereGeometry args={[0.055, 16, 12]} />
      <meshStandardMaterial color={COR.preto} roughness={0.25} transparent={o < 1} opacity={o} />
    </mesh>
    {([1, -1] as const).map((l) => (
      <group key={l}>
        <Elipse p={[l * 0.115, 0.09, 0.12]} s={[0.05, 0.065 * (1 - piscar * 0.9), 0.06]} cor="#ffffff" o={o} />
        <mesh position={[l * 0.155, 0.09, 0.14]} scale={[1, 1 - piscar * 0.9, 1]}>
          <sphereGeometry args={[0.03, 12, 10]} />
          <meshStandardMaterial color={COR.preto} roughness={0.2} transparent={o < 1} opacity={o} />
        </mesh>
        <group position={[l * 0.14, 0.18, -0.04]} rotation={[0.1, l * 0.3, l * -1.0]}>
          <Elipse p={[0, 0.1, 0]} s={[0.065, 0.14, 0.03]} cor={COR.pelo} o={o} />
          <Elipse p={[0, 0.1, 0.012]} s={[0.045, 0.11, 0.022]} cor={COR.creme} o={o} />
        </group>
        {filhote ? null : <Galhada lado={l} o={o} />}
      </group>
    ))}
  </group>
);

const Pintas: React.FC<{ o: number }> = ({ o }) => {
  const pintas = useMemo(
    () =>
      Array.from({ length: 34 }).map((_, i) => {
        // Na superfície do corpo: dorso e alto dos flancos
        const lado = i % 2 === 0 ? 1 : -1;
        const z = (-0.8 + random(`pa${i}`) * 1.5) * 0.64;
        const teta = 0.35 + random(`pb${i}`) * 0.75; // ângulo a partir do topo
        const k = Math.sqrt(1 - (z / 0.64) ** 2);
        return {
          p: [lado * 0.34 * Math.sin(teta) * k, 1.0 + 0.36 * Math.cos(teta) * k, z] as [number, number, number],
          r: 0.022 + random(`pr${i}`) * 0.015,
        };
      }),
    [],
  );
  return (
    <>
      {pintas.map((p, i) => (
        <mesh key={i} position={p.p}>
          <sphereGeometry args={[p.r, 8, 6]} />
          <Material color="#fbf6ea" opacidade={o} />
        </mesh>
      ))}
    </>
  );
};

export const Veado: React.FC<PoseVeado> = ({
  pos,
  giro = 0,
  fase = 0,
  andar = 0,
  galope = 0,
  salto = 0,
  inclinacao = 0,
  pastar = 0,
  olhar = 0,
  rabo = 0,
  deitado = 0,
  piscar = 0,
  filhote = false,
  opacidade = 1,
  brilhoCascos = 0,
  almofada = 0,
}) => {
  const o = opacidade;
  // Passo: diagonais em fase. Galope: dianteiras juntas, traseiras em oposição.
  const passo = (desloc: number) => andar * 0.45 * Math.sin(fase + desloc);
  const gal = (traseira: boolean) => galope * 0.9 * Math.sin(fase + (traseira ? Math.PI * 0.85 : 0));
  const mix = (a: number, b: number, t: number) => a + (b - a) * t;
  const coxa = (desloc: number, traseira: boolean) => {
    const base = mix(passo(desloc), gal(traseira), galope);
    const noAr = traseira ? 1.05 : -1.15;
    const deit = traseira ? 1.45 : -1.45;
    return mix(mix(base, noAr, salto), deit, deitado);
  };
  const joelho = (desloc: number, traseira: boolean) => {
    const dobra = Math.max(0, Math.sin(fase + desloc + 1.2)) * (andar * 0.5 + galope * 0.9);
    const base = traseira ? -dobra : dobra;
    const noAr = traseira ? -0.3 : 2.1;
    const deit = traseira ? -2.7 : 2.7;
    return mix(mix(base, noAr, salto), deit, deitado);
  };
  const quique = galope * 0.08 * Math.abs(Math.sin(fase)) + andar * 0.02 * Math.abs(Math.sin(fase));
  const pescoco = mix(0.35, 2.15, pastar) - deitado * 0.15;
  const corpoY = quique - deitado * 0.62;
  const escala = filhote ? 0.58 : 1;

  return (
    <group position={pos} rotation={[0, giro, 0]} scale={escala}>
      <group position={[0, corpoY, 0]} rotation={[inclinacao, 0, 0]}>
        {/* Corpo */}
        <Elipse p={[0, 1.0, 0]} s={[0.34, 0.36, 0.64]} cor={COR.pelo} o={o} />
        <Elipse p={[0, 0.86, 0.02]} s={[0.27, 0.24, 0.52]} cor={COR.creme} o={o} />
        <Elipse p={[0, 1.04, 0.5]} s={[0.21, 0.27, 0.17]} cor={COR.creme} o={o} />
        <Elipse p={[0, 1.06, -0.6]} s={[0.1, 0.13, 0.06]} cor={COR.creme} o={o} />
        {filhote ? <Pintas o={o} /> : null}
        {/* Rabo: em cima marrom, embaixo branco; levantado mostra o branco */}
        <group position={[0, 1.13, -0.6]} rotation={[mix(-2.75, -0.35, rabo), 0, 0]}>
          <Elipse p={[0, 0.17, 0.018]} s={[0.115, 0.22, 0.045]} cor={COR.peloEscuro} o={o} />
          <Elipse p={[0, 0.17, -0.02]} s={[0.1, 0.2, 0.045]} cor="#fbf8f0" o={o} />
        </group>
        {/* Pescoço e cabeça */}
        <group position={[0, 1.12, 0.42]} rotation={[pescoco, olhar * 0.3, 0]}>
          <mesh position={[0, 0.28, 0]} castShadow>
            <cylinderGeometry args={[0.11, 0.17, 0.62, 12]} />
            <Material color={COR.pelo} opacidade={o} />
          </mesh>
          <mesh position={[0, 0.28, 0.07]} castShadow>
            <cylinderGeometry args={[0.07, 0.12, 0.58, 10]} />
            <Material color={COR.creme} opacidade={o} />
          </mesh>
          <group position={[0, 0.6, 0]} rotation={[-pescoco + 0.15 + pastar * 0.5, olhar * 0.7, 0]} scale={filhote ? 1.3 : 1}>
            <Cabeca o={o} piscar={piscar} filhote={filhote} almofada={almofada} />
          </group>
        </group>
        {/* Patas */}
        <Pata quadril={[0.19, 0.86, 0.4]} coxa={coxa(0, false)} joelho={joelho(0, false)} o={o} brilho={brilhoCascos} />
        <Pata quadril={[-0.19, 0.86, 0.4]} coxa={coxa(Math.PI, false)} joelho={joelho(Math.PI, false)} o={o} brilho={brilhoCascos} />
        <Pata quadril={[0.19, 0.86, -0.42]} coxa={coxa(Math.PI, true)} joelho={joelho(Math.PI, true)} o={o} brilho={brilhoCascos} />
        <Pata quadril={[-0.19, 0.86, -0.42]} coxa={coxa(0, true)} joelho={joelho(0, true)} o={o} brilho={brilhoCascos} />
      </group>
    </group>
  );
};

// Lobo cinzento: mesmo esqueleto de patas, corpo mais baixo e comprido
export const Lobo: React.FC<{ pos: [number, number, number]; giro: number; fase: number; farejar?: number }> = ({
  pos,
  giro,
  fase,
  farejar = 0,
}) => {
  const coxa = (d: number) => 0.45 * Math.sin(fase + d);
  const joelho = (d: number, tr: boolean) => (tr ? -1 : 1) * 0.5 * Math.max(0, Math.sin(fase + d + 1.2));
  return (
    <group position={pos} rotation={[0, giro, 0]}>
      <Elipse p={[0, 0.66, 0]} s={[0.22, 0.25, 0.58]} cor={COR.lobo} o={1} />
      <Elipse p={[0, 0.56, 0.05]} s={[0.17, 0.16, 0.45]} cor={COR.loboClaro} o={1} />
      <Elipse p={[0, 0.72, 0.42]} s={[0.24, 0.26, 0.2]} cor={COR.lobo} o={1} />
      <group position={[0, 0.82 - farejar * 0.25, 0.68]} rotation={[farejar * 0.5, 0, 0]}>
        <Elipse p={[0, 0, 0]} s={[0.15, 0.14, 0.16]} cor={COR.lobo} o={1} />
        <mesh position={[0, -0.03, 0.2]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <coneGeometry args={[0.08, 0.26, 10]} />
          <Material color={COR.loboClaro} opacidade={1} />
        </mesh>
        <mesh position={[0, -0.01, 0.33]}>
          <sphereGeometry args={[0.03, 8, 6]} />
          <meshStandardMaterial color={COR.preto} />
        </mesh>
        {([1, -1] as const).map((l) => (
          <group key={l}>
            <mesh position={[l * 0.08, 0.15, -0.02]} rotation={[0, 0, l * -0.2]} castShadow>
              <coneGeometry args={[0.05, 0.14, 4]} />
              <Material color={COR.lobo} opacidade={1} />
            </mesh>
            <mesh position={[l * 0.075, 0.04, 0.1]}>
              <sphereGeometry args={[0.022, 8, 6]} />
              <meshStandardMaterial color="#e8b800" emissive="#5a4200" />
            </mesh>
          </group>
        ))}
      </group>
      <mesh position={[0, 0.6, -0.72]} rotation={[-0.9, 0, 0]} castShadow>
        <cylinderGeometry args={[0.03, 0.08, 0.45, 8]} />
        <Material color={COR.lobo} opacidade={1} />
      </mesh>
      {(
        [
          [0.13, 0.4, 0, false],
          [-0.13, 0.4, Math.PI, false],
          [0.13, -0.4, Math.PI, true],
          [-0.13, -0.4, 0, true],
        ] as const
      ).map(([x, z, d, tr], i) => (
        <Pata
          key={i}
          quadril={[x, 0.58, z]}
          coxa={coxa(d)}
          joelho={joelho(d, tr)}
          o={1}
          brilho={0}
          cor={COR.lobo}
          corBaixo={COR.loboClaro}
          comprimento={0.29}
        />
      ))}
    </group>
  );
};
