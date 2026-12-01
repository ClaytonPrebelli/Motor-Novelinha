// Boneco 3D procedural do estilo NOVELINHA.
// Sem GLB e sem osso importado: o corpo é feito de cápsulas e esferas,
// articulado por grupos (ombro, cotovelo, quadril, joelho, pescoço).
// Tudo é função pura do quadro: nada de aleatório nem de relógio.
import { useMemo } from "react";
import { FPS } from "../../nucleo/tipos";
import { aleatorio } from "../../nucleo/anim";
import type { Acao, SpecElenco, Visema } from "../../nucleo/tiposNovelinha";

const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
const lerp = (a: number, b: number, x: number) => a + (b - a) * clamp(x, 0, 1);

// Sombra de contato falsa: um disco escuro no chão (barato, sem shadow map).
const Chao: React.FC = () => (
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0.05]}>
    <circleGeometry args={[0.42, 24]} />
    <meshBasicMaterial color="#000000" transparent opacity={0.2} depthWrite={false} />
  </mesh>
);

// Violão preso ao corpo (para a ação "tocar-violao").
const Violao: React.FC<{ t: number }> = ({ t }) => (
  <group position={[-0.06, 0.18, 0.3]} rotation={[0.12, 0, 0.55]}>
    <mesh position={[0, -0.06, 0]} scale={[1, 1.25, 0.24]}>
      <sphereGeometry args={[0.23, 18, 12]} />
      <meshStandardMaterial color="#c98a52" roughness={0.8} />
    </mesh>
    <mesh position={[0, 0.34, 0]}>
      <boxGeometry args={[0.06, 0.56, 0.055]} />
      <meshStandardMaterial color="#8a5a3c" roughness={0.8} />
    </mesh>
    <mesh position={[0, 0.66, 0]}>
      <boxGeometry args={[0.1, 0.17, 0.07]} />
      <meshStandardMaterial color="#7a4a2e" roughness={0.8} />
    </mesh>
    <mesh position={[0, -0.03, 0.16]}>
      <circleGeometry args={[0.075, 20]} />
      <meshStandardMaterial color="#2b1d16" roughness={1} />
    </mesh>
    {[-0.03, -0.01, 0.01, 0.03].map((x, i) => (
      <mesh key={i} position={[x, 0.28, 0.165]} rotation={[0, 0, 0]}>
        <boxGeometry args={[0.008, 0.62, 0.008]} />
        <meshStandardMaterial color="#f4e6c8" roughness={0.5} />
      </mesh>
    ))}
  </group>
);

export type PropsBoneco = {
  spec: SpecElenco;
  q: number;
  pos: [number, number, number];
  giro: number;
  acao: Acao;
  falando: boolean;
  visema?: Visema;
  olharYaw: number;
  olharPitch: number;
  expressao: string;
  violao?: boolean;
};

export const Boneco: React.FC<PropsBoneco> = ({ spec, q, pos, giro, acao, falando, visema, olharYaw, olharPitch, expressao, violao }) => {
  const t = q / FPS;
  const semente = useMemo(() => 7 + (spec.id || spec.nome).split("").reduce((s, c) => s + c.charCodeAt(0), 0), [spec.id, spec.nome]);
  const alt = spec.altura ?? 1;
  const larg = spec.porte ?? 1;
  const pele = spec.pele;
  const camisa = spec.roupa?.cor || "#1d4ed8";
  const calca = spec.calca || "#2b3a55";
  const sapato = spec.sapato?.cor || "#1f2937";
  const cabelo = spec.cabelo?.cor || "#171419";
  const estiloCabelo = spec.cabelo?.estilo || "curto";
  const ex = expressao || "neutro";

  // ---------- camadas de vida ----------
  const resp = Math.sin(t * 1.5 + semente) * 0.012;
  const falaBob = falando ? Math.sin(t * 7.6 + semente) * 0.014 : 0;
  const bal = Math.sin(t * 1.05 + semente) * 0.014;
  const pisca = (q + semente * 37) % 118 < 3;
  const enfase = falando ? Math.max(0, Math.sin(t * 3.1 + semente)) ** 4 : 0;

  // ---------- braços (x: frente/trás, z: abre/fecha) ----------
  let bracoE = { x: -0.04, z: 0.14 };
  let bracoD = { x: -0.04, z: -0.14 };
  let anteE = { x: -0.22, z: 0 };
  let anteD = { x: -0.22, z: 0 };
  let maoE = 0;
  let maoD = 0;

  const erguer = (lado: "E" | "D", x: number, z: number, ax: number, az = 0) => {
    if (lado === "E") {
      bracoE = { x, z };
      anteE = { x: ax, z: az };
      maoE = 1;
    } else {
      bracoD = { x, z };
      anteD = { x: ax, z: az };
      maoD = 1;
    }
  };

  // Cada pose tem um restinho de vida: nada fica congelado no ar.
  if (acao === "apontar") {
    // o dedo pontua a frase, subindo e descendo um dedo
    erguer("D", -1.15 + Math.sin(t * 2.2 + semente) * 0.07, -0.08, -0.18 - Math.sin(t * 2.2 + semente) * 0.05, 0);
    erguer("E", -0.04 + Math.sin(t * 1.1) * 0.03, 0.14, -0.22, 0);
  } else if (acao === "comemorar") {
    erguer("E", -0.15, 2.25 + Math.sin(t * 9) * 0.12, -0.5);
    erguer("D", -0.15, -2.25 - Math.sin(t * 9 + 0.6) * 0.12, -0.5);
  } else if (acao === "cruzar-bracos") {
    const p = Math.sin(t * 1.35 + semente) * 0.035;
    erguer("E", -0.95 + p, -0.35 - p, -1.55, -0.35);
    erguer("D", -0.95 - p, 0.35 + p, -1.55, 0.35);
  } else if (acao === "raiva") {
    const treme = Math.sin(t * 11) * 0.02;
    erguer("E", -0.35 + treme, 0.75, -1.5, 0.25);
    erguer("D", -0.35 - treme, -0.75, -1.5, -0.25);
  } else if (acao === "susto") {
    erguer("E", -0.6, 1.7, -0.9);
    erguer("D", -0.6, -1.7, -0.9);
  } else if (acao === "rir") {
    erguer("D", -0.7, 0.2, -1.7, 0.2);
    erguer("E", 0.1, 0.3, -0.5);
  } else if (acao === "dar-de-ombros") {
    erguer("E", -0.2, 0.85, -1.1, 0.2);
    erguer("D", -0.2, -0.85, -1.1, -0.2);
  } else if (acao === "tocar-violao" || violao) {
    erguer("E", -0.75, 0.55, -0.85, 0.15);
    erguer("D", -0.85, -0.1, -0.75, 0.15);
  } else if (acao === "contar-dinheiro") {
    // as mãos contam nota por nota
    const c = Math.sin(t * 4.2 + semente);
    erguer("E", -0.65 + c * 0.09, 0.2, -1.2 - c * 0.12, 0.1);
    erguer("D", -0.75 - c * 0.09, -0.15, -1.3 + c * 0.12, -0.1);
  } else if (acao === "bater-na-mesa") {
    erguer("D", -0.95, -0.1, -0.35, 0);
  } else if (acao === "falando") {
    // a mão direita pontua as frases, sem sair do lugar
    bracoD = { x: -0.28 - enfase * 0.5, z: -0.16 - enfase * 0.2 };
    anteD = { x: -0.55 - enfase * 0.7, z: 0.05 };
  } else if (acao === "sentar" || acao === "andando" || acao === "levantar" || acao === "parado") {
    // parado: peso do corpo trocando de lado
    bracoE.x += bal * 0.6;
    bracoD.x -= bal * 0.6;
  }

  // ---------- tronco e cabeça ----------
  const lean = acao === "susto" ? -0.16 : acao === "rir" ? 0.05 + Math.sin(t * 12) * 0.02 : acao === "raiva" ? 0.08 : 0.01;
  const twist = acao === "rir" ? Math.sin(t * 1.6) * 0.05 : 0;
  const ombros = acao === "dar-de-ombros" ? 0.05 : 0;
  const yawCabeca = clamp(olharYaw, -0.75, 0.75) + Math.sin(t * 0.7 + semente) * 0.02;
  const pitchCabeca = clamp(olharPitch, -0.3, 0.35) + (falando ? falaBob : Math.sin(t * 0.9 + semente) * 0.015);

  // ---------- boca ----------
  const abre = falando ? visema?.abre ?? 0.06 : 0;
  const larguraBoca = falando ? visema?.larg ?? 1 : 1;

  // ---------- sobrancelhas por expressão ----------
  const sobE = { y: 0.105, r: 0 };
  const sobD = { y: 0.105, r: 0 };
  if (ex === "bravo") { sobE.r = 0.3; sobD.r = -0.3; sobE.y = 0.098; sobD.y = 0.098; }
  else if (ex === "preocupado") { sobE.r = -0.26; sobD.r = 0.26; sobE.y = 0.108; sobD.y = 0.108; }
  else if (ex === "surpreso") { sobE.y = 0.128; sobD.y = 0.128; sobE.r = 0.05; sobD.r = -0.05; }
  else if (ex === "feliz" || ex === "confiante") { sobE.r = 0.08; sobD.r = -0.08; sobE.y = 0.112; sobD.y = 0.112; }
  else if (ex === "esnobe") { sobD.y = 0.132; sobD.r = -0.18; }
  else if (ex === "cansado") { sobE.y = 0.1; sobD.y = 0.1; sobE.r = -0.08; sobD.r = 0.08; }

  const olhoAberto = pisca ? 0.12 : ex === "surpreso" ? 1.15 : ex === "cansado" ? 0.7 : 1;
  const olhoX = clamp(olharYaw, -0.7, 0.7) * 0.018;
  const olhoY = clamp(olharPitch, -0.3, 0.3) * 0.012;

  return (
    <group position={pos} rotation={[0, giro, 0]} scale={alt}>
      <Chao />
      <group position={[0, 0.88, 0]} rotation={[0, 0, bal * 0.7]}>
        {/* pernas */}
        {[-1, 1].map((lado) => (
          <group key={lado} position={[lado * 0.1, -0.02, 0]} rotation={[0, 0, lado * 0.02]}>
            <mesh position={[0, -0.2, 0]} castShadow>
              <capsuleGeometry args={[0.082, 0.24, 4, 10]} />
              <meshStandardMaterial color={calca} roughness={0.9} />
            </mesh>
            <group position={[0, -0.42, 0]} rotation={[0.06, 0, 0]}>
              <mesh position={[0, -0.2, 0]} castShadow>
                <capsuleGeometry args={[0.072, 0.24, 4, 10]} />
                <meshStandardMaterial color={calca} roughness={0.9} />
              </mesh>
              <mesh position={[0, -0.42, 0.05]} castShadow>
                <boxGeometry args={[0.15, 0.09, 0.27]} />
                <meshStandardMaterial color={sapato} roughness={0.7} />
              </mesh>
            </group>
          </group>
        ))}

        {/* tronco */}
        <group position={[0, resp, 0]} rotation={[lean, twist, 0]}>
          <mesh position={[0, 0.27, 0]} scale={[larg, 1, larg * 0.86]} castShadow>
            <capsuleGeometry args={[0.17, 0.24, 6, 14]} />
            <meshStandardMaterial color={camisa} roughness={0.85} />
          </mesh>
          {/* avental do Beto */}
          {spec.roupa?.avental ? (
            <>
              <mesh position={[0, 0.2, 0.15 * larg]}>
                <boxGeometry args={[0.3 * larg, 0.5, 0.05]} />
                <meshStandardMaterial color={spec.roupa.avental} roughness={0.9} />
              </mesh>
              <mesh position={[0.07, 0.34, 0.185 * larg]}>
                <circleGeometry args={[0.045, 16]} />
                <meshStandardMaterial color="#f8fafc" roughness={0.9} />
              </mesh>
            </>
          ) : null}
          {/* pescoço */}
          <mesh position={[0, 0.56, 0]}>
            <cylinderGeometry args={[0.055, 0.065, 0.1, 10]} />
            <meshStandardMaterial color={pele} roughness={0.85} />
          </mesh>

          {/* cabeça */}
          <group position={[0, 0.66, 0]} rotation={[pitchCabeca, yawCabeca, 0]}>
            <mesh scale={[1, 1.04, 0.96]} castShadow>
              <sphereGeometry args={[0.245, 28, 20]} />
              <meshStandardMaterial color={pele} roughness={0.8} />
            </mesh>
            {/* orelhas */}
            {[-1, 1].map((lado) => (
              <mesh key={lado} position={[lado * 0.235, 0.0, 0.0]} scale={[0.5, 0.8, 0.6]}>
                <sphereGeometry args={[0.06, 10, 8]} />
                <meshStandardMaterial color={pele} roughness={0.85} />
              </mesh>
            ))}
            {/* cabelo */}
            {estiloCabelo === "espetado" ? (
              <>
                <mesh position={[0, 0.045, -0.01]} scale={[1.02, 0.7, 1.02]}>
                  <sphereGeometry args={[0.248, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.42]} />
                  <meshStandardMaterial color={cabelo} roughness={0.9} />
                </mesh>
                {[-0.13, -0.05, 0.05, 0.13].map((x, i) => (
                  <mesh key={i} position={[x, 0.26, 0.0 - Math.abs(x) * 0.3]} rotation={[0, 0, -x * 3]}>
                    <coneGeometry args={[0.05, 0.2, 8]} />
                    <meshStandardMaterial color={cabelo} roughness={0.9} />
                  </mesh>
                ))}
              </>
            ) : estiloCabelo === "careca" ? null : (
              <mesh position={[0, 0.03, 0]} scale={[1.01, 0.78, 1.01]}>
                <sphereGeometry args={[0.248, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
                <meshStandardMaterial color={cabelo} roughness={0.9} />
              </mesh>
            )}

            {/* olhos */}
            {[-1, 1].map((lado) => (
              <group key={lado} position={[lado * 0.085, 0.025, 0.205]} scale={[1, olhoAberto, 0.6]}>
                <mesh>
                  <sphereGeometry args={[0.045, 16, 12]} />
                  <meshStandardMaterial color="#f8fafc" roughness={0.35} />
                </mesh>
                <mesh position={[olhoX, olhoY, 0.03]}>
                  <sphereGeometry args={[0.022, 12, 10]} />
                  <meshStandardMaterial color="#3b2418" roughness={0.4} />
                </mesh>
              </group>
            ))}
            {/* sobrancelhas */}
            {([[-1, sobE], [1, sobD]] as const).map(([lado, s], i) => (
              <mesh key={i} position={[lado * 0.088, s.y, 0.212]} rotation={[0, 0, s.r]}>
                <boxGeometry args={[0.085, 0.019, 0.03]} />
                <meshStandardMaterial color={cabelo} roughness={0.9} />
              </mesh>
            ))}
            {/* nariz */}
            <mesh position={[0, -0.02, 0.238]} scale={[0.9, 1.1, 0.8]}>
              <sphereGeometry args={[0.033, 12, 10]} />
              <meshStandardMaterial color={pele} roughness={0.8} />
            </mesh>
            {/* boca (abre por sílaba) */}
            <mesh position={[0, -0.098, 0.222]} scale={[larguraBoca, 0.45 + abre * 2.4, 1]}>
              <circleGeometry args={[0.056, 18]} />
              <meshStandardMaterial color="#5b1b22" roughness={0.6} />
            </mesh>
            {abre > 0.35 ? (
              <mesh position={[0, -0.135, 0.226]} scale={[larguraBoca * 0.55, 0.6, 1]}>
                <circleGeometry args={[0.025, 12]} />
                <meshStandardMaterial color="#d9a3a3" roughness={0.7} />
              </mesh>
            ) : null}
          </group>

          {/* ombros e braços */}
          {([["E", 1, bracoE, anteE, maoE], ["D", -1, bracoD, anteD, maoD]] as const).map(([lado, s, braco, ante, mao]) => (
            <group key={lado}>
              <mesh position={[s * 0.2, 0.44 + ombros, 0]} scale={[1, 0.9, 1]}>
                <sphereGeometry args={[0.078 * larg, 12, 10]} />
                <meshStandardMaterial color={camisa} roughness={0.85} />
              </mesh>
              <group position={[s * 0.2, 0.44 + ombros, 0]} rotation={[braco.x, 0, braco.z + s * 0.02]}>
                <mesh position={[0, -0.15, 0]} castShadow>
                  <capsuleGeometry args={[0.062, 0.16, 4, 10]} />
                  <meshStandardMaterial color={camisa} roughness={0.85} />
                </mesh>
                <group position={[0, -0.3, 0]} rotation={[ante.x, 0, ante.z]}>
                  <mesh position={[0, -0.13, 0]} castShadow>
                    <capsuleGeometry args={[0.053, 0.14, 4, 10]} />
                    <meshStandardMaterial color={pele} roughness={0.8} />
                  </mesh>
                  <mesh position={[0, -0.28, 0]} scale={[1, mao ? 1.05 : 0.95, 1]}>
                    <sphereGeometry args={[0.065, 12, 10]} />
                    <meshStandardMaterial color={pele} roughness={0.8} />
                  </mesh>
                </group>
              </group>
            </group>
          ))}

          {violao ? <Violao t={t} /> : null}
        </group>
      </group>
    </group>
  );
};

// Semente determinística para piscadas e gestos (exportada para o diretor).
export const sementeDe = (id: string) => Math.round(aleatorio(id.length + 1) * 1000);
export { lerp };
