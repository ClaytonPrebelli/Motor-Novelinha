import type { CenaComTempo, DadosVideo, TipoCena } from "../nucleo/tipos";

// Contrato de um estilo: como desenhar cada cena e a legenda.
// Dentro de <Cena>, useCurrentFrame() conta a partir do início da cena.
export type PropsCena = { cena: CenaComTempo; dados: DadosVideo };
export type PropsLegenda = { dados: DadosVideo; ms: number };

export type Estilo = {
  nome: string;
  fontes: string[]; // ex.: "400 80px Anton", para esperar o carregamento
  Cena: React.FC<PropsCena>;
  Legenda: React.FC<PropsLegenda>;
  legendaNasCenas: TipoCena[];
  // Estilos com um 3D contínuo (NOVELINHA): uma cena só, do começo ao fim,
  // com palco, elenco e câmera calculados por quadro.
  CenaUnica?: boolean;
};
