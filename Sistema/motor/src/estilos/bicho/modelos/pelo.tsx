import React, { useEffect } from "react";
import * as THREE from "three";

// Pelo por camadas ("shells"): a mesma malha desenhada várias vezes,
// empurrada para fora pela normal. Em cada camada, só sobram os fios mais
// altos que ela, então o contorno fica felpudo e a raiz mais escura.

export type OpcoesPelo = {
  readonly camadas: number;
  readonly comprimento: number; // em metros
  readonly densidade: number; // fios por metro
  readonly queda?: number; // quanto o fio cai com a gravidade
  readonly espessura?: number; // 0..1, grossura do fio
  readonly raiz?: number; // brilho da raiz (0 preta, 1 igual à ponta)
  readonly tinta?: string; // cor que multiplica a pelagem (efeitos de calor/frio)
};

const cache = new Map<string, THREE.MeshStandardMaterial[]>();

const criar = (camada: number, o: OpcoesPelo) => {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0, color: o.tinta ?? "#ffffff" });
  const uniforms = {
    uCamada: { value: camada / o.camadas },
    uComp: { value: o.comprimento },
    uDens: { value: o.densidade },
    uQueda: { value: o.queda ?? 0.25 },
    uEsp: { value: (o.espessura ?? 0.7) * 0.62 },
    uRaiz: { value: o.raiz ?? 0.5 },
  };
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uniforms);
    sh.vertexShader = sh.vertexShader
      .replace(
        "#include <common>",
        "#include <common>\nuniform float uCamada; uniform float uComp; uniform float uQueda; varying vec3 vBase;",
      )
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
        vBase = position;
        transformed += normalize(objectNormal) * uCamada * uComp;
        transformed.y -= uCamada * uCamada * uComp * uQueda;`,
      );
    sh.fragmentShader = sh.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
        uniform float uCamada; uniform float uDens; uniform float uEsp; uniform float uRaiz; varying vec3 vBase;
        float hashPelo(vec3 p) { p = fract(p * 0.3183099 + vec3(0.11, 0.17, 0.13)); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }`,
      )
      .replace(
        "#include <clipping_planes_fragment>",
        `#include <clipping_planes_fragment>
        // Duas grades de fios, giradas e com o fio sorteado dentro de cada
        // célula, para não formar anéis onde a superfície corta a grade
        mat3 giroPelo = mat3(0.788, -0.459, 0.41, 0.556, 0.818, -0.148, -0.268, 0.346, 0.899);
        vec3 pp = giroPelo * vBase * uDens;
        vec3 cel = floor(pp);
        vec3 alvo = 0.5 + (vec3(hashPelo(cel + 1.3), hashPelo(cel + 2.7), hashPelo(cel + 4.1)) - 0.5) * 0.6;
        float d = length(fract(pp) - alvo);
        vec3 pp2 = pp + 0.5;
        vec3 cel2 = floor(pp2);
        vec3 alvo2 = 0.5 + (vec3(hashPelo(cel2 + 5.9), hashPelo(cel2 + 3.3), hashPelo(cel2 + 8.2)) - 0.5) * 0.6;
        float d2 = length(fract(pp2) - alvo2);
        if (d2 < d) { d = d2; cel = cel2 + 31.0; }
        float alto = mix(0.45, 1.0, hashPelo(cel));
        if (uCamada > 0.0) {
          float raio = uEsp * (1.0 - uCamada / alto);
          if (uCamada > alto || d > raio) discard;
        }`,
      )
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        diffuseColor.rgb *= mix(uRaiz, 1.0, smoothstep(0.0, 0.85, uCamada)) * mix(0.86, 1.1, hashPelo(cel + 7.0));`,
      );
  };
  m.customProgramCacheKey = () => "pelo-camadas";
  return m;
};

export const materiaisPelo = (o: OpcoesPelo) => {
  const chave = JSON.stringify(o);
  let lista = cache.get(chave);
  if (!lista) {
    lista = Array.from({ length: o.camadas + 1 }, (_, i) => criar(i, o));
    cache.set(chave, lista);
  }
  return lista;
};

type PropsPeludo = {
  readonly geo: THREE.BufferGeometry;
  readonly pelo: OpcoesPelo;
  readonly position?: [number, number, number];
  readonly rotation?: [number, number, number];
  readonly descartar?: boolean; // libera a malha quando ela muda
};

export const Peludo: React.FC<PropsPeludo> = ({ geo, pelo, position, rotation, descartar = true }) => {
  const mats = materiaisPelo(pelo);
  useEffect(() => (descartar ? () => geo.dispose() : undefined), [geo, descartar]);
  return (
    <group position={position} rotation={rotation}>
      {mats.map((m, i) => (
        <mesh key={i} geometry={geo} material={m} castShadow={i === 0} receiveShadow />
      ))}
    </group>
  );
};
