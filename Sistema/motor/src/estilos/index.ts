import type { NomeEstilo } from "../nucleo/tipos";
import { bicho } from "./bicho";
import { novelinha } from "./novelinha";
import type { Estilo } from "./tipos";

// O Método vem com o estilo BICHO. Os estilos extras (manchete, papel,
// raio-x, miniatura) chegam no Pack Criador, no dia 8: o INSTALAR.md dele
// diz quais linhas acrescentar aqui.
export const ESTILOS: Partial<Record<NomeEstilo, Estilo>> = {
  bicho,
  novelinha,
};

export const estiloDe = (nome: NomeEstilo): Estilo => ESTILOS[nome] ?? bicho;
