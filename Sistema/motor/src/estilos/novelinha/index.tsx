// Estilo NOVELINHA: o episódio inteiro num 3D contínuo.
// Um palco, bonecos articulados, câmera escolhida pelo diretor e legenda
// desenhada por cima. Lê os mesmos dados do motor 2D (roteiro, falas, palavras).
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { ThreeCanvas } from "@remotion/three";
import { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Camera } from "../../nucleo/Camera";
import { ALTURA, FPS, LARGURA, type Palavra } from "../../nucleo/tipos";
import type { DadosNovelinha } from "../../nucleo/tiposNovelinha";
import type { Estilo, PropsCena, PropsLegenda } from "../tipos";
import { Boneco } from "./Boneco";
import { estadoNoTempo } from "./diretor";
import { BarBeto } from "./palcos/barBeto";

const FONTE = "Montserrat, sans-serif";
const TINTA = "#17110d";
const AMARELO = "#F2C230";

// Junta as palavras em blocos curtos de legenda (no máximo 3 palavras ou
// 22 letras), quebrando também nas pausas maiores que meio segundo.
const gruposDeLegenda = (palavras: Palavra[]) => {
  const grupos: { texto: string; inicio: number; fim: number }[] = [];
  let atual: Palavra[] = [];
  const fechar = () => {
    if (!atual.length) return;
    grupos.push({
      texto: atual.map((p) => p.texto).join(" "),
      inicio: atual[0].inicio,
      fim: atual[atual.length - 1].fim + 260,
    });
    atual = [];
  };
  for (const p of palavras) {
    const anterior = atual[atual.length - 1];
    const letras = atual.reduce((s, w) => s + w.texto.length + 1, 0) + p.texto.length;
    if (anterior && (p.inicio - anterior.fim > 500 || letras > 22 || atual.length >= 3)) fechar();
    atual.push(p);
  }
  fechar();
  return grupos;
};

const caixaNoTempo = (dados: DadosNovelinha, ms: number) => {
  let caixa = dados.hud.caixaInicial;
  for (const e of dados.hud.eventos) {
    const fala = dados.falas.find((f) => f.id === e.fala);
    if (fala && ms >= fala.t0 * 1000) caixa += e.soma;
  }
  return caixa;
};

const moeda = (v: number) => `R$ ${v.toLocaleString("pt-BR")}`;

const Chip: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div
    style={{
      background: "rgba(23, 17, 13, 0.62)",
      border: "2px solid rgba(255, 236, 205, 0.25)",
      borderRadius: 999,
      padding: "10px 24px",
      fontFamily: FONTE,
      fontWeight: 800,
      fontSize: 34,
      letterSpacing: 1,
      color: "#FFF6E7",
      whiteSpace: "nowrap",
    }}
  >
    {children}
  </div>
);

const Hud: React.FC<{ dados: DadosNovelinha; ms: number }> = ({ dados, ms }) => (
  <div style={{ position: "absolute", left: 48, right: 48, top: 176, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
    <Chip>DIA {dados.hud.dia}</Chip>
    <Chip>{moeda(caixaNoTempo(dados, ms))}</Chip>
    <Chip>{dados.hud.bares} DE {dados.hud.totalBares} BARES</Chip>
  </div>
);

const LegendaDaLinha: React.FC<{ grupos: { texto: string; inicio: number; fim: number }[]; ms: number }> = ({ grupos, ms }) => {
  const g = grupos.find((x) => ms >= x.inicio - 90 && ms < x.fim + 60);
  if (!g) return null;
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: Math.round(ALTURA * 0.84), transform: "translateY(-50%)", display: "flex", justifyContent: "center" }}>
      <span
        style={{
          fontFamily: FONTE,
          fontWeight: 900,
          fontSize: 68,
          lineHeight: 1.05,
          textAlign: "center",
          color: "#FFFFFF",
          letterSpacing: 0.5,
          WebkitTextStroke: `9px ${TINTA}`,
          paintOrder: "stroke fill",
          textShadow: "0 8px 22px rgba(0,0,0,.55)",
        }}
      >
        {g.texto.toLocaleUpperCase("pt-BR")}
      </span>
    </div>
  );
};

const Cena: React.FC<PropsCena> = ({ dados }) => {
  const q = useCurrentFrame();
  const nv = dados.novelinha;
  const ms = (q / FPS) * 1000;
  const grupos = useMemo(() => gruposDeLegenda(dados.palavras), [dados.palavras]);
  const estado = useMemo(() => (nv ? estadoNoTempo(nv, ms) : null), [nv, ms]);
  if (!nv || !estado) return null;

  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #241610 0%, #33201400 45%), radial-gradient(circle at 50% 40%, #3a2418 0%, #150e0b 78%)" }}>
      <ThreeCanvas width={LARGURA} height={ALTURA} style={{ position: "absolute", inset: 0 }} gl={{ antialias: true }}>
        <Camera pos={estado.camera.pos} alvo={estado.camera.alvo} fov={estado.camera.fov} />
        <hemisphereLight args={["#FFEAD0", "#2A1A12", 1.35]} />
        <directionalLight position={[4, 7, 6]} intensity={1.9} color="#FFF0D2" />
        <directionalLight position={[-5, 4, -3]} intensity={0.6} color="#9FBCFF" />
        <BarBeto q={q} />
        {estado.atores.map((a) => (
          <Boneco
            key={a.id}
            spec={a.spec}
            q={q}
            pos={a.pos}
            giro={a.giro}
            acao={a.acao}
            falando={a.falando}
            visema={a.visema}
            olharYaw={a.olharYaw}
            olharPitch={a.olharPitch}
            expressao={a.expressao}
            violao={a.acao === "tocar-violao"}
          />
        ))}
      </ThreeCanvas>

      {/* vinheta suave: fecha as bordas e joga o olho no centro */}
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 44%, rgba(0,0,0,0) 46%, rgba(8,5,4,.52) 100%)" }} />

      <Hud dados={nv} ms={ms} />
      <LegendaDaLinha grupos={grupos} ms={ms} />
    </AbsoluteFill>
  );
};

// A legenda do estilo é desenhada dentro da Cena (precisa do chão da tomada).
const Legenda: React.FC<PropsLegenda> = () => null;

export const novelinha: Estilo = {
  nome: "Novelinha",
  fontes: ["800 40px Montserrat", "900 76px Montserrat"],
  Cena,
  Legenda,
  legendaNasCenas: [],
  CenaUnica: true,
};
