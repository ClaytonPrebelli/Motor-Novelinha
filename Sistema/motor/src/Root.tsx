import { Composition } from "remotion";
import { carregarVideo } from "./nucleo/dados";
import { ALTURA, FPS, LARGURA, type PropsVideo } from "./nucleo/tipos";
import { Video } from "./nucleo/Video";

// Uma composição só. O vídeo a mostrar vem da propriedade "tema", que é o
// nome da pasta dentro de "Meus Videos" (ex.: { "tema": "meu-primeiro-video" }).
export const Root: React.FC = () => (
  <Composition
    id="Video"
    component={Video}
    width={LARGURA}
    height={ALTURA}
    fps={FPS}
    durationInFrames={FPS * 60}
    defaultProps={{ tema: "meu-primeiro-video" } as PropsVideo}
    calculateMetadata={async ({ props }) => {
      const dados = await carregarVideo(props.tema);
      return { durationInFrames: dados.duracaoQuadros, props: { ...props, dados } };
    }}
  />
);
