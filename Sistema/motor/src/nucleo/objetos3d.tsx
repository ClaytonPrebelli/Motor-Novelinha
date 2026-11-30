import { useMemo } from "react";
import * as THREE from "three";

// Biblioteca de objetos 3D feitos com formas simples. Cada estilo decide o
// material de cada papel ("base", "destaque", "detalhe", "vidro"), então o
// mesmo objeto vira raio-X num estilo e maquete de brinquedo no outro.
// Para criar um objeto novo, copie um destes e registre em OBJETOS_3D.

export type FabricaMaterial = (papel: "base" | "destaque" | "detalhe" | "vidro") => React.ReactElement;
type PropsObjeto = { m: FabricaMaterial };

const Lampada: React.FC<PropsObjeto> = ({ m }) => {
  const vidro = useMemo(() => {
    const perfil = [[0.38, 0], [0.4, 0.18], [0.46, 0.42], [0.62, 0.66], [0.85, 0.92], [0.98, 1.2], [1.0, 1.45], [0.94, 1.78], [0.76, 2.06], [0.46, 2.28], [0.001, 2.36]]
      .map(([x, y]) => new THREE.Vector2(x, y));
    return new THREE.LatheGeometry(new THREE.SplineCurve(perfil).getPoints(60), 56);
  }, []);
  const filamento = useMemo(() => {
    class Helice extends THREE.Curve<THREE.Vector3> {
      constructor() {
        super();
      }
      getPoint(t: number, o = new THREE.Vector3()) {
        const a = t * Math.PI * 2 * 14;
        return o.set(-0.26 + 0.52 * t, 1.36 + 0.045 * Math.sin(a), 0.045 * Math.cos(a));
      }
    }
    return new THREE.TubeGeometry(new Helice(), 300, 0.016, 8);
  }, []);
  return (
    <group position={[0, -1, 0]}>
      <mesh geometry={vidro}>{m("vidro")}</mesh>
      <mesh position={[0, -0.27, 0]}><cylinderGeometry args={[0.38, 0.36, 0.55, 40]} />{m("base")}</mesh>
      {[-0.05, -0.17, -0.29, -0.41].map((y) => (
        <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.39, 0.035, 10, 40]} />{m("base")}</mesh>
      ))}
      <mesh position={[0, -0.6, 0]}><sphereGeometry args={[0.13, 20, 10]} />{m("detalhe")}</mesh>
      <mesh position={[0, 0.35, 0]}><cylinderGeometry args={[0.1, 0.2, 0.7, 24]} />{m("vidro")}</mesh>
      {[-0.21, 0.21].map((x) => (
        <mesh key={x} position={[x, 0.86, 0]} rotation={[0, 0, -x * 0.3]}><cylinderGeometry args={[0.013, 0.013, 1, 6]} />{m("detalhe")}</mesh>
      ))}
      <mesh geometry={filamento}>{m("destaque")}</mesh>
    </group>
  );
};

const Planeta: React.FC<PropsObjeto> = ({ m }) => (
  <group rotation={[0.35, 0, 0.25]}>
    <mesh><icosahedronGeometry args={[1, 2]} />{m("base")}</mesh>
    <mesh rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.08]}><torusGeometry args={[1.6, 0.22, 3, 48]} />{m("destaque")}</mesh>
    <mesh position={[1.9, 0.9, -0.4]}><icosahedronGeometry args={[0.22, 1]} />{m("detalhe")}</mesh>
  </group>
);

const Gota: React.FC<PropsObjeto> = ({ m }) => {
  const geo = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i <= 30; i++) {
      const t = i / 30;
      const y = 2 * t - 1;
      const r = Math.sin(Math.PI * t) * (1 - t) * 1.35 + 0.0001;
      pts.push(new THREE.Vector2(r, y));
    }
    return new THREE.LatheGeometry(pts, 40);
  }, []);
  return <mesh geometry={geo} position={[0, 0.1, 0]}>{m("base")}</mesh>;
};

const Moedas: React.FC<PropsObjeto> = ({ m }) => (
  <group rotation={[0.25, 0, 0]}>
    {[0, 1, 2, 3].map((i) => (
      <group key={i} position={[i === 3 ? 0.5 : 0, -0.6 + i * 0.22, i === 3 ? 0.3 : 0]} rotation={[0, i * 0.4, i === 3 ? 0.4 : 0]}>
        <mesh><cylinderGeometry args={[0.9, 0.9, 0.18, 36]} />{m("destaque")}</mesh>
        <mesh position={[0, 0.095, 0]}><cylinderGeometry args={[0.68, 0.68, 0.02, 36]} />{m("base")}</mesh>
      </group>
    ))}
  </group>
);

const Casa: React.FC<PropsObjeto> = ({ m }) => (
  <group position={[0, -0.5, 0]}>
    <mesh position={[0, 0.55, 0]}><boxGeometry args={[1.6, 1.1, 1.3]} />{m("base")}</mesh>
    <mesh position={[0, 1.55, 0]} rotation={[0, Math.PI / 4, 0]}><coneGeometry args={[1.35, 0.9, 4]} />{m("destaque")}</mesh>
    <mesh position={[0, 0.38, 0.66]}><boxGeometry args={[0.36, 0.72, 0.04]} />{m("detalhe")}</mesh>
    <mesh position={[0.5, 0.7, 0.66]}><boxGeometry args={[0.32, 0.32, 0.04]} />{m("detalhe")}</mesh>
  </group>
);

const Vulcao: React.FC<PropsObjeto> = ({ m }) => (
  <group position={[0, -0.8, 0]}>
    <mesh position={[0, 0.7, 0]}><cylinderGeometry args={[0.32, 1.4, 1.4, 9, 2]} />{m("base")}</mesh>
    <mesh position={[0, 1.42, 0]}><cylinderGeometry args={[0.28, 0.28, 0.06, 9]} />{m("destaque")}</mesh>
    {[0, 1, 2, 3].map((i) => (
      <mesh key={i} position={[Math.sin(i * 2) * 0.25, 1.75 + i * 0.32, Math.cos(i * 2) * 0.2]}><icosahedronGeometry args={[0.26 + i * 0.05, 0]} />{m("detalhe")}</mesh>
    ))}
  </group>
);

const Celular: React.FC<PropsObjeto> = ({ m }) => (
  <group rotation={[0, -0.4, 0.08]}>
    <mesh><boxGeometry args={[1.1, 2.2, 0.12]} />{m("base")}</mesh>
    <mesh position={[0, 0.02, 0.065]}><planeGeometry args={[0.96, 1.96]} />{m("destaque")}</mesh>
    <mesh position={[-0.32, 0.86, -0.075]}><cylinderGeometry args={[0.12, 0.12, 0.04, 20]} />{m("detalhe")}</mesh>
  </group>
);

const Coracao: React.FC<PropsObjeto> = ({ m }) => {
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, -0.9);
    s.bezierCurveTo(-0.6, -0.4, -1.1, 0, -1.1, 0.45);
    s.bezierCurveTo(-1.1, 0.95, -0.55, 1.15, 0, 0.7);
    s.bezierCurveTo(0.55, 1.15, 1.1, 0.95, 1.1, 0.45);
    s.bezierCurveTo(1.1, 0, 0.6, -0.4, 0, -0.9);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.4, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.12, bevelSegments: 3 });
    g.center();
    return g;
  }, []);
  return <mesh geometry={geo}>{m("destaque")}</mesh>;
};

export const OBJETOS_3D: Record<string, React.FC<PropsObjeto>> = {
  lampada: Lampada,
  planeta: Planeta,
  gota: Gota,
  moeda: Moedas,
  casa: Casa,
  vulcao: Vulcao,
  celular: Celular,
  coracao: Coracao,
};

export const Objeto3D: React.FC<{ nome?: string; m: FabricaMaterial }> = ({ nome, m }) => {
  const C = (nome && OBJETOS_3D[nome]) || Planeta;
  return <C m={m} />;
};
