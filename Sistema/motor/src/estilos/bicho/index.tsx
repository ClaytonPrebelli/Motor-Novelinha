import "@fontsource/fredoka/600.css";
import "@fontsource/fredoka/700.css";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { ThreeCanvas } from "@remotion/three";
import { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { aleatorio, contar, mola } from "../../nucleo/anim";
import { Camera } from "../../nucleo/Camera";
import { limpar, separarDestaque } from "../../nucleo/legenda";
import { ALTURA, LARGURA, type CenaComTempo } from "../../nucleo/tipos";
import type { Estilo, PropsCena, PropsLegenda } from "../tipos";
import { Jumento } from "./modelos/Jumento";
import { Lobo, Veado } from "./modelos/Veado";
import { CenaAgua, CORES_AGUA } from "./agua";
import { CenaQuintal, CORES_TARDE } from "./quintal";

// BICHO: "você é um bicho". O bicho 3D (com pelo) num palco de grama redondo,
// manhã clara, câmera girando em volta. Cada cena diz o que o bicho faz.
const C = { ceu1: "#8FD3E8", ceu2: "#CDEFE6", grama: "#8CC84B", gramaEsc: "#6FA83A", terra: "#B98B5E", pedra: "#A9B0A8", gema: "#FFC531", petroleo: "#16323A", branco: "#FFFFFF" };
const FONTE = "Fredoka, sans-serif";
// Legenda e rótulos no visual do canal: Montserrat, branco com contorno escuro, amarelo nos destaques
const FONTE_CANAL = "Montserrat, sans-serif";
const AMARELO = "#F2C230";
const CONTORNO = "#1a130b";

export const BICHOS = ["veado", "filhote", "lobo", "jumento", "cavalo", "cabra", "traira", "gamba"] as const;
export const ACOES = ["parado", "andando", "correndo", "pastando", "deitado", "alerta", "pulando", "coice", "zurrando"] as const;

// Altura aproximada de cada bicho, para a câmera enquadrar
const ALTURA_BICHO: Record<string, number> = { veado: 2.2, filhote: 1.3, lobo: 1.1, jumento: 1.5, cavalo: 1.7, cabra: 1.1 };
const ESCALA_BICHO: Record<string, number> = { jumento: 1, cavalo: 1.12, cabra: 0.72 };

// Andando ou correndo, o bicho dá a volta no palco; senão, fica no centro.
const posicaoBicho = (acao: string, q: number) => {
  const anda = acao === "andando" || acao === "correndo";
  const t = q * (acao === "correndo" ? 0.05 : 0.018);
  const raio = anda ? 1.6 : 0;
  return { anda, pos: [Math.sin(t) * raio, 0, Math.cos(t) * raio] as [number, number, number], giro: anda ? t + Math.PI / 2 : 0.35 };
};

// Monta a pose do bicho a partir da ação e do quadro.
const Bicho: React.FC<{ nome: string; acao: string; q: number }> = ({ nome, acao, q }) => {
  const { anda, pos, giro } = posicaoBicho(acao, q);
  const fase = q * (acao === "correndo" ? 0.42 : 0.2);
  const piscar = q % 110 < 4 ? 1 : 0;
  const osc = (periodo: number) => (Math.sin((q / periodo) * Math.PI * 2) + 1) / 2;

  if (nome === "lobo") return <Lobo pos={pos} giro={giro} fase={anda ? fase : 0} farejar={acao === "pastando" ? 1 : 0} />;
  if (nome === "veado" || nome === "filhote") {
    return (
      <Veado
        pos={pos}
        giro={giro}
        fase={fase}
        filhote={nome === "filhote"}
        andar={acao === "andando" ? 1 : 0}
        galope={acao === "correndo" ? 1 : 0}
        pastar={acao === "pastando" ? 0.6 + 0.4 * osc(70) : 0}
        deitado={acao === "deitado" ? 1 : 0}
        salto={acao === "pulando" ? Math.max(0, Math.sin(q / 9)) : 0}
        rabo={acao === "alerta" || acao === "correndo" ? 1 : 0.2}
        olhar={acao === "alerta" ? Math.sin(q / 25) : Math.sin(q / 60) * 0.3}
        piscar={piscar}
      />
    );
  }
  const pelagem = nome === "cavalo" ? "egua" : nome === "cabra" ? "cabra" : "jumento";
  return (
    <Jumento
      pos={pos}
      giro={giro}
      fase={fase}
      pelagem={pelagem}
      escala={ESCALA_BICHO[nome] ?? 1}
      andar={anda ? 1 : 0}
      pastar={acao === "pastando" ? 0.6 + 0.4 * osc(70) : 0}
      erguer={acao === "alerta" || acao === "zurrando" ? 1 : 0}
      orelhas={acao === "alerta" ? 1 : 0}
      coice={acao === "coice" ? Math.max(0, Math.sin(q / 8)) : 0}
      boca={acao === "zurrando" ? osc(14) : 0}
      rabo={Math.sin(q / 12)}
      respiro={q / 15}
      piscar={piscar}
      olhar={Math.sin(q / 60) * 0.3}
    />
  );
};

// Palco: disco de grama com borda de terra, pedras e moitas sorteadas.
const Palco: React.FC = () => {
  const enfeites = useMemo(
    () =>
      Array.from({ length: 16 }, (_, i) => {
        const a = aleatorio(i) * Math.PI * 2;
        const r = 3.2 + aleatorio(i + 40) * 1.4;
        return { x: Math.cos(a) * r, z: Math.sin(a) * r, s: 0.25 + aleatorio(i + 80) * 0.35, pedra: i % 3 === 0 };
      }),
    [],
  );
  return (
    <group>
      <mesh position={[0, -0.12, 0]} receiveShadow>
        <cylinderGeometry args={[5, 5, 0.24, 48]} />
        <meshStandardMaterial color={C.grama} roughness={1} />
      </mesh>
      <mesh position={[0, -0.6, 0]}>
        <cylinderGeometry args={[5, 4.4, 0.75, 48]} />
        <meshStandardMaterial color={C.terra} roughness={1} />
      </mesh>
      {enfeites.map((e, i) => (
        <mesh key={i} position={[e.x, e.s * 0.4, e.z]} scale={e.s} castShadow>
          {e.pedra ? <dodecahedronGeometry args={[1, 0]} /> : <icosahedronGeometry args={[1, 0]} />}
          <meshStandardMaterial color={e.pedra ? C.pedra : C.gramaEsc} flatShading roughness={1} />
        </mesh>
      ))}
    </group>
  );
};

const Cena3D: React.FC<{ cena: CenaComTempo; q: number }> = ({ cena, q }) => {
  const nome = cena.bicho && (BICHOS as readonly string[]).includes(cena.bicho) ? cena.bicho : "veado";
  if (nome === "traira") return <CenaAgua cena={cena} q={q} />;
  if (nome === "gamba") return <CenaQuintal cena={cena} q={q} />;
  const acao = cena.acao ?? (cena.tipo === "gancho" ? "alerta" : "parado");
  const h = ALTURA_BICHO[nome] ?? 1.6;
  const perto = cena.tipo === "objeto";
  const longe = cena.tipo === "numero" || cena.tipo === "lista";
  // O corpo tem ~1,6 vezes a altura de comprimento; a distância garante que caiba na largura da tela
  const dist = Math.max(h, 1.4) * (perto ? 2.6 : longe ? 5.6 : 4.6);
  // A câmera acompanha o bicho quando ele anda
  const { pos, giro } = posicaoBicho(acao, q);
  // Na cena "objeto" a câmera chega perto da parte pedida (padrão: a cabeça, onde
  // estão olhos, orelhas e boca), de frente e um pouco de lado.
  // O bicho olha para +Z girado por "giro"; "frente" = quanto a parte fica à frente do centro.
  const parte = cena.parte === "corpo" || cena.parte === "pes" ? cena.parte : "cabeca";
  const frente = parte === "cabeca" ? 0.5 : parte === "pes" ? 0.3 : 0;
  const ang = perto ? giro + (parte === "corpo" ? 1.4 : 0.75) + Math.sin(q / 90) * 0.15 : 0.6 + cena.indice * 1.3 + q * 0.004;
  const alvo: [number, number, number] = perto
    ? [pos[0] + Math.sin(giro) * h * frente, h * (parte === "pes" ? 0.55 : parte === "corpo" ? 0.85 : 0.8), pos[2] + Math.cos(giro) * h * frente]
    : [pos[0], h * (longe ? 1.25 : 1.05), pos[2]];
  return (
    <ThreeCanvas width={LARGURA} height={ALTURA} style={{ position: "absolute", inset: 0 }} gl={{ antialias: true, alpha: true }} shadows>
      <Camera pos={[alvo[0] + Math.sin(ang) * dist, h * 0.6 + dist * 0.16, alvo[2] + Math.cos(ang) * dist]} alvo={alvo} fov={30} />
      <hemisphereLight args={["#FFFFFF", "#8FBF5A", 0.9]} />
      <directionalLight position={[5, 9, 4]} intensity={1.7} color="#FFF6E0" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={6} shadow-camera-bottom={-6} />
      <Palco />
      <Bicho nome={nome} acao={acao} q={q} />
    </ThreeCanvas>
  );
};

// Rótulo-metáfora do canal: CAIXA ALTA amarela, contorno grosso, inclinado.
// "tam" e "top" continuam valendo para quem chama; o resto é fixo do formato.
const Titulo: React.FC<{ texto: string; destaque?: string; tam: number; top: number; q: number; etiqueta?: string }> = ({ texto, tam, top, q, etiqueta }) => {
  const s = mola(q, 0);
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top, display: "flex", flexDirection: "column", alignItems: "center", gap: 14, transform: `rotate(-4deg) scale(${0.8 + s * 0.2})`, opacity: Math.min(1, q / 3) }}>
      {etiqueta ? <div style={{ fontFamily: FONTE_CANAL, fontWeight: 800, fontSize: Math.round(tam * 0.36), letterSpacing: 3, color: "#FFFFFF", WebkitTextStroke: `6px ${CONTORNO}`, paintOrder: "stroke fill", textTransform: "uppercase" }}>{etiqueta}</div> : null}
      <div style={{ fontFamily: FONTE_CANAL, fontWeight: 900, fontSize: tam, lineHeight: 1.04, textAlign: "center", color: AMARELO, letterSpacing: 1, WebkitTextStroke: `${Math.max(8, Math.round(tam / 7))}px #111111`, paintOrder: "stroke fill", textShadow: "0 6px 14px rgba(0,0,0,.45)" }}>
        {texto.toLocaleUpperCase("pt-BR")}
      </div>
    </div>
  );
};

const Cartao: React.FC<{ q: number; top: number; children: React.ReactNode }> = ({ q, top, children }) => (
  <div style={{ position: "absolute", left: 90, right: 90, top, background: C.branco, borderRadius: 48, padding: "34px 44px", fontFamily: FONTE, color: C.petroleo, boxShadow: `0 16px 0 ${C.petroleo}`, transform: `translateY(${(1 - mola(q, 4)) * -60}px) rotate(-1.5deg)`, opacity: mola(q, 4) }}>
    {children}
  </div>
);

const fundoCena = (cena: PropsCena["cena"]) => {
  if (cena.bicho === "gamba") return `linear-gradient(${CORES_TARDE.topo}, ${CORES_TARDE.meio} 55%, ${CORES_TARDE.fundo})`;
  if (cena.bicho !== "traira") return `linear-gradient(${C.ceu1}, ${C.ceu2} 70%)`;
  const k = ["hipoxia", "zen", "coracao"].includes(cena.acao ?? "") ? CORES_AGUA.turva : CORES_AGUA.limpa;
  return `linear-gradient(${k.topo}, ${k.meio} 45%, ${k.fundo})`;
};

const Cena: React.FC<PropsCena> = ({ cena, dados }) => {
  const q = useCurrentFrame();
  const texto = cena.texto ?? "";
  const valor = typeof cena.valor === "number" ? contar(cena.valor, q) : cena.valor ?? "";
  return (
    <AbsoluteFill style={{ background: fundoCena(cena) }}>
      <Cena3D cena={cena} q={q} />
      {cena.bicho === "traira" || cena.bicho === "gamba" ? <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 52%, rgba(4,22,18,.55) 100%)" }} /> : null}
      {dados.semTexto ? null : <>
      {cena.tipo === "gancho" ? (
        <>
          {cena.etiqueta ? <div style={{ position: "absolute", left: "50%", top: 150, transform: "translateX(-50%)", background: C.gema, color: C.petroleo, fontFamily: FONTE, fontWeight: 700, fontSize: 40, padding: "10px 30px", borderRadius: 999, whiteSpace: "nowrap" }}>{cena.etiqueta}</div> : null}
          <Titulo texto={texto} destaque={cena.destaque} tam={96} top={300} q={q} />
        </>
      ) : null}
      {cena.tipo === "frase" || cena.tipo === "final" ? <Titulo texto={texto} destaque={cena.destaque} tam={84} top={300} q={q} /> : null}
      {cena.tipo === "numero" ? (
        <Cartao q={q} top={200}>
          <div style={{ fontWeight: 700, fontSize: 200, lineHeight: 1, color: C.petroleo }}>
            {cena.prefixo ?? ""}{valor}<span style={{ fontSize: 90, color: C.gema, WebkitTextStroke: `3px ${C.petroleo}` }}>{cena.sufixo ?? ""}</span>
          </div>
          <div style={{ fontWeight: 600, fontSize: 54, marginTop: 10 }}>{texto}</div>
          {cena.subtexto ? <div style={{ fontWeight: 600, fontSize: 38, opacity: 0.65 }}>{cena.subtexto}</div> : null}
        </Cartao>
      ) : null}
      {cena.tipo === "lista" ? (
        <Cartao q={q} top={200}>
          <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
            <div style={{ flex: "none", width: 150, height: 150, borderRadius: "50%", background: C.gema, display: "grid", placeItems: "center", fontWeight: 700, fontSize: 100, border: `6px solid ${C.petroleo}` }}>{cena.numero ?? cena.indice}</div>
            <div style={{ fontWeight: 700, fontSize: 78, lineHeight: 1.02 }}>
              {separarDestaque(texto, cena.destaque).map((p, i) => <span key={i} style={p.destaque ? { background: C.gema, borderRadius: 16, padding: "0 10px" } : {}}>{p.texto} </span>)}
            </div>
          </div>
        </Cartao>
      ) : null}
      {cena.tipo === "objeto" && (cena.etiqueta || texto) ? <Titulo texto={texto} destaque={cena.destaque} tam={84} top={280} q={q} etiqueta={cena.etiqueta} /> : null}
      </>}
    </AbsoluteFill>
  );
};

// Legenda do canal: uma palavra por vez a ~73% da altura. As palavras do
// "destaque" da cena atual saem em amarelo. Pausa maior que 0,5 s apaga a palavra.
const caixaDeTitulo = (t: string) => (/^[A-Z]{2,5}$/.test(t) ? t : t.charAt(0).toLocaleUpperCase("pt-BR") + t.slice(1).toLocaleLowerCase("pt-BR"));
const semAcento = (t: string) => t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

const Legenda: React.FC<PropsLegenda> = ({ dados, ms }) => {
  const ps = dados.palavras;
  let k = -1;
  for (let i = 0; i < ps.length; i++) {
    const prox = ps[i + 1];
    const fim = prox && prox.inicio - ps[i].fim <= 500 ? prox.inicio : ps[i].fim + 200;
    if (ms >= ps[i].inicio && ms < fim) k = i;
  }
  if (k < 0) return null;
  const p = ps[k];
  const quadro = Math.floor((ms / 1000) * 30);
  const cena = dados.cenas.find((c) => quadro >= c.deQuadro && quadro < c.ateQuadro);
  const alvo = (cena?.destaque ?? "").split(/\s+/).map((w) => semAcento(limpar(w))).filter(Boolean);
  const amarela = alvo.includes(semAcento(limpar(p.texto)));
  const f = Math.max(0, ((ms - p.inicio) / 1000) * 30);
  const escala = 0.8 + 0.2 * Math.min(1, 1 - Math.pow(1 - Math.min(1, f / 3), 3));
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: Math.round(ALTURA * 0.73), display: "flex", justifyContent: "center", transform: `translateY(-50%) scale(${escala})` }}>
      <span style={{ fontFamily: FONTE_CANAL, fontWeight: 800, fontSize: 94, lineHeight: 1.05, whiteSpace: "nowrap", color: amarela ? AMARELO : "#FFFFFF", WebkitTextStroke: `3.5px ${CONTORNO}`, paintOrder: "stroke fill", textShadow: "0 4px 12px rgba(0,0,0,.5)", letterSpacing: 1 }}>
        {caixaDeTitulo(limpar(p.texto))}
      </span>
    </div>
  );
};

export const bicho: Estilo = {
  nome: "Bicho",
  fontes: ["700 80px Fredoka", "600 40px Fredoka", "800 94px Montserrat", "900 84px Montserrat"],
  Cena,
  Legenda,
  legendaNasCenas: ["gancho", "numero", "lista", "objeto", "frase", "final"],
};
