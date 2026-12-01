import { useEffect, useState } from "react";
import { AbsoluteFill, Audio, Sequence, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { estiloDe } from "../estilos";
import { FPS, type PropsVideo } from "./tipos";

// Monta o vídeo: uma Sequence por cena, a legenda por cima e a narração.
export const Video: React.FC<PropsVideo> = ({ dados }) => {
  const quadro = useCurrentFrame();
  const estilo = dados ? estiloDe(dados.estilo) : null;

  // Espera as fontes do estilo carregarem antes de desenhar o primeiro quadro.
  const [espera] = useState(() => delayRender("Carregando as fontes do estilo"));
  useEffect(() => {
    if (!estilo) return continueRender(espera);
    Promise.all(estilo.fontes.map((f) => document.fonts.load(f)))
      .catch(() => undefined)
      .then(() => continueRender(espera));
  }, [espera, estilo]);

  if (!dados || !estilo) return null;
  const ms = (quadro / FPS) * 1000;
  const cenaAtual = dados.cenas.find((c) => quadro >= c.deQuadro && quadro < c.ateQuadro);

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {estilo.CenaUnica && dados.cenas[0] ? (
        <estilo.Cena cena={dados.cenas[0]} dados={dados} />
      ) : (
        dados.cenas.map((c) =>
          c.ateQuadro > c.deQuadro ? (
            <Sequence key={c.indice} from={c.deQuadro} durationInFrames={c.ateQuadro - c.deQuadro} name={`${c.indice + 1} · ${c.tipo}`}>
              <estilo.Cena cena={c} dados={dados} />
            </Sequence>
          ) : null,
        )
      )}
      {!estilo.CenaUnica && cenaAtual && !dados.semTexto && estilo.legendaNasCenas.includes(cenaAtual.tipo) ? <estilo.Legenda dados={dados} ms={ms} /> : null}
      {dados.temAudio && !dados.semTexto ? <Audio src={staticFile(`${dados.tema}/${dados.audioArquivo || "narracao.mp3"}`)} /> : null}
      {dados.provisorio && !dados.semTexto ? (
        <div style={{ position: "absolute", top: 40, right: 40, padding: "10px 18px", borderRadius: 12, background: "rgba(0,0,0,.55)", color: "#fff", font: "700 26px sans-serif", letterSpacing: 2 }}>
          PRÉVIA SEM VOZ
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
