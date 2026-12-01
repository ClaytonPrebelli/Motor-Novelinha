// Palco BAR DO BETO (estilo NOVELINHA).
// Peças em geometria simples e uma marca por posição no chão.
// A cena nunca escreve pixel: só o nome da marca.
import type { FC } from "react";

export type Marca = [x: number, z: number, giro: number];

export const MARCAS: Record<string, Marca> = {
  esq: [-0.55, 0.6, 0.3],
  dir: [0.55, 0.6, -0.3],
  centro: [0, 0.55, 0],
  fundo: [-0.4, -1.2, 0.1],
  balcao: [0.9, -1.45, -0.2],
  porta: [1.7, 0.2, -0.5],
};

const COR = {
  parede: "#edd9b8",
  paredeEsc: "#d9bd93",
  madeira: "#a8703f",
  madeiraEsc: "#7c4f2b",
  balcao: "#c98a52",
  piso: "#8a6440",
  tampo: "#b07d4f",
  metal: "#8b94a3",
  verde: "#2f6b45",
};

export const BarBeto: FC<{ q?: number }> = ({ q = 0 }) => (
  <group>
    {/* piso e parede */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -0.4]} receiveShadow>
      <planeGeometry args={[10, 10]} />
      <meshStandardMaterial color={COR.piso} roughness={1} />
    </mesh>
    <mesh position={[0, 2, -2.45]} receiveShadow>
      <boxGeometry args={[9, 4, 0.12]} />
      <meshStandardMaterial color={COR.parede} roughness={0.95} />
    </mesh>
    <mesh position={[-4.3, 2, -0.4]}>
      <boxGeometry args={[0.12, 4, 5]} />
      <meshStandardMaterial color={COR.paredeEsc} roughness={1} />
    </mesh>

    {/* placa do bar (sem texto: a UI entra por cima) */}
    <mesh position={[0.3, 2.75, -2.36]}>
      <boxGeometry args={[3.4, 0.72, 0.1]} />
      <meshStandardMaterial color="#2b3440" roughness={0.8} />
    </mesh>

    {/* prateleira e garrafas */}
    <mesh position={[1.0, 1.72, -2.3]}>
      <boxGeometry args={[3.6, 0.1, 0.34]} />
      <meshStandardMaterial color={COR.madeiraEsc} roughness={0.9} />
    </mesh>
    {[
      ["#2f855a", 0.0],
      ["#b7791f", 0.34],
      ["#7b341e", 0.68],
      ["#2c5282", 1.02],
      ["#6b46c1", 1.36],
      ["#2f855a", -0.34],
      ["#b7791f", -0.68],
    ].map(([cor, dx], i) => (
      <group key={i} position={[1.0 + Number(dx), 1.77, -2.3]}>
        <mesh position={[0, 0.16, 0]}>
          <cylinderGeometry args={[0.055, 0.06, 0.32, 10]} />
          <meshStandardMaterial color={String(cor)} roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.36, 0]}>
          <cylinderGeometry args={[0.022, 0.03, 0.12, 8]} />
          <meshStandardMaterial color={String(cor)} roughness={0.6} />
        </mesh>
      </group>
    ))}

    {/* balcão */}
    <mesh position={[0.9, 0.56, -0.85]} castShadow receiveShadow>
      <boxGeometry args={[3.6, 1.12, 0.8]} />
      <meshStandardMaterial color={COR.balcao} roughness={0.9} />
    </mesh>
    <mesh position={[0.9, 1.15, -0.85]}>
      <boxGeometry args={[3.8, 0.09, 0.95]} />
      <meshStandardMaterial color={COR.tampo} roughness={0.7} />
    </mesh>
    <mesh position={[0.9, 0.12, -0.85]}>
      <boxGeometry args={[3.7, 0.24, 0.84]} />
      <meshStandardMaterial color={COR.madeiraEsc} roughness={1} />
    </mesh>

    {/* banquetas */}
    {[1.75, 2.35].map((x, i) => (
      <group key={i} position={[x, 0, 0.05]}>
        <mesh position={[0, 0.62, 0]} castShadow>
          <cylinderGeometry args={[0.22, 0.22, 0.09, 16]} />
          <meshStandardMaterial color={COR.metal} roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.31, 0]}>
          <cylinderGeometry args={[0.035, 0.05, 0.62, 10]} />
          <meshStandardMaterial color={COR.metal} roughness={0.5} />
        </mesh>
      </group>
    ))}

    {/* luminária pendurada no canto do balcão: balança devagar e leva a luz
        com ela, para o quadro nunca ficar parado mesmo sem ninguém falando */}
    <group position={[1.95, 2.95, -0.75]} rotation={[0, 0, Math.sin(q / 19) * 0.05]}>
      <mesh position={[0, -0.42, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 0.85, 6]} />
        <meshStandardMaterial color="#2a2320" roughness={1} />
      </mesh>
      <group position={[0, -0.95, 0]}>
        <mesh>
          <coneGeometry args={[0.32, 0.24, 18, 1, true]} />
          <meshStandardMaterial color="#3a2c23" side={2} roughness={0.8} />
        </mesh>
        <mesh position={[0, -0.11, 0]}>
          <sphereGeometry args={[0.12, 14, 12]} />
          <meshStandardMaterial color="#ffe6b0" emissive="#ffcf7a" emissiveIntensity={2.2} />
        </mesh>
        <pointLight position={[0, -0.2, 0]} intensity={13} distance={7} color="#ffcf8a" />
      </group>
    </group>

    {/* luz de palco quente, sem sombra pesada */}
    <pointLight position={[0.4, 2.5, 1.4]} intensity={18} distance={9} color="#ffd9a0" />
    <pointLight position={[-1.6, 2.0, 0.2]} intensity={7} distance={7} color="#ffbf7a" />
  </group>
);
