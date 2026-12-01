# F5: Cenários e câmera melhores

## Problema (visto nas folhas de contato)

- Os cenários 2D são fundos planos com poucos elementos (`sala` serve de bar; `bar-beto` e `bar-arnaldo` foram improvisados com `M.novoCenario` no Dia 2).
- O elenco é posicionado por **pixel** em cada cena (`M.personagem(g, 'je', x, yDoChao, escala)`); por isso os dois bonecos ficam na mesma altura e cada cena reinventa onde cada um fica.
- A câmera só desliza de lado. Não há tomada de quem fala nem reação de quem escuta.
- A legenda cai sobre os pés dos personagens e o HUD encosta no letreiro (visível nas folhas de contato do Dia 5); no voto A/B, o rótulo "DENUNCIAR" aparece cortado no meio da tela dividida (frame de 40,5 s).

## Entrega 1: palcos reutilizáveis com marcas

Um **palco** é um conjunto de peças + luz + **marcas** (posições nomeadas no chão). Você escreve o palco uma vez e as cenas só dizem a marca.

Estrutura (3D, em `Sistema/motor/src/estilos/novelinha/palcos/`):

```ts
export type Palco = {
  nome: string;
  monta: () => JSX.Element;               // peças e luz
  marcas: Record<string, [x: number, z: number, giro: number]>;
  tomadas: Record<string, Tomada>;        // câmeras prontas deste palco
};
```

Marcas mínimas em todo palco: `esq`, `dir`, `centro`, `fundo`, `porta`, `balcao` (se houver). Palcos novos nascem copiando um existente.

### Palcos do que já aconteceu na história

| Palco | O que tem | Usado em |
|---|---|---|
| `bar-beto` | balcão de madeira, banquetas, mesa de som, aviso colado na mesa de som, luz quente, letreiro "BAR DO BETO" | Dias 1, 2, 4, 5 |
| `bar-arnaldo` | mais frio e moderno, palco pequeno, luz fria, paredes escuras | Dias 2, 3 e o clímax |
| `palco` | palco com cabo, caixas de som, microfone, foco de luz, banquinho, violão no suporte | Dia 2, shows |
| `rua` | calçada na frente do bar, poste, portão | transições |
| `casa-cleitinho` (quarto/sala) | cama, cabo de violão, estojo | momentos de decisão |
| `loja-de-equipamento` | prateleiras com cabos, pedais, cordas | episódios de compra |

Peças reutilizáveis (um catálogo `props.tsx`): balcão, banqueta, mesa, cadeira, caixa de som, microfone com pedestal, mesa de som com canais, pedal, cabo, violão, guitarra, cartaz, letreiro, luz de palco (spot), garrafa, copo, quadro na parede. Faça cada uma com poucas formas geométricas e cor chapada suave. Evite detalhe que o vídeo vertical em 1080 px não mostra.

## Entrega 2: o diretor de câmera

`camera/diretor.ts` escolhe a tomada de cada momento. O Claude só marca o que quer; o resto é automático.

| Tomada | Quando |
|---|---|
| `geral` | abertura de cena e contexto |
| `duplo-medio` | conversa entre dois, mostra os dois |
| `sobre-o-ombro` | quem fala em primeiro plano, o outro de costas, desfocado |
| `close` | reação forte, punchline, susto |
| `plongee` (de cima) | humilhação, dívida, pressão |
| `contra-plongee` | poder (Arnaldo quando exige) |
| `inserto` | detalhe: cabo, mesa de som, aviso, dinheiro |

Regras automáticas (podem ser sobrescritas por cena):

- **Quem fala** ganha a tomada; troca de falante troca de tomada, com corte seco ou whip pan de 4 a 6 quadros. Evite cortar mais que 1 vez a cada 1,5 s.
- **Push-in lento** em momentos de tensão (de 3% a 8% de aproximação em 3 s).
- **Narrador:** quando só o narrador fala, mostre `inserto` ou `geral` com a UI (cartão ou selo), nunca um personagem calado olhando para a câmera.
- **Reação** de quem escuta: um corte rápido de 0,6 a 1,0 s depois de uma fala forte.
- **Respiro:** pelo menos uma tomada `geral` a cada 15 s para o público se situar.
- **Regra dos 180°:** em conversa, não cruze a linha de ação entre dois personagens sem motivo; o palco define de que lado cada um fica (`esq` e `dir`).
- Profundidade de campo leve nas tomadas `sobre-o-ombro` e `close` se o desempenho permitir. Meça antes.

## Entrega 3: UI sem atropelar o rosto

Áreas seguras (para o vídeo vertical 1080x1920, observação do `MOTOR.md`: o Instagram cobre o lado direito com botões e o rodapé com a legenda do post):

- Rosto dos personagens fica entre 22% e 62% da altura do quadro.
- HUD de y 168 a 330 (chapado) ou 250 a 352 (contorno); no 3D, reserve a mesma faixa e **nunca** ponha letreiro de cenário embaixo dela.
- Legenda fica abaixo dos pés ou do corpo na tomada atual: o diretor de câmera informa ao componente de legenda onde está o chão do personagem naquele quadro.
- Tela dividida de voto: cada metade com largura própria, texto com `textoAjustado` para nunca ser cortado pelo centro.

## Entrega 4: melhorias rápidas no 2D (enquanto o 3D não chega)

Se o Clayton quiser publicar o Dia 6 antes de o 3D estar pronto, o motor 2D pode ganhar sem grande risco:

- Fundos em camadas (fundo, meio, primeiro plano) com paralaxe leve na câmera.
- Marcas nomeadas também no 2D (`esq`, `dir`, `centro`) com alturas diferentes por personagem (`porte`/`altura` dos JSON já existem).
- Mais poses: `braços cruzados`, `mãos na cintura`, `de ombros`, `batendo na mesa`, `rindo`, `contando dinheiro`, `sentado no balcão`. Cada pose é um parâmetro de `personagem.js`, mantendo os nomes atuais.
- Reação de quem escuta (olhar, sobrancelha) automática por quem fala.
- Entrada e saída de cena com mola (pop, escorregar) em vez de só aparecer.

Mantenha isso em PR separado (`F5-2d`), sem misturar com o 3D.

## Entrega 5: ferramenta de palco

Script `node Sistema/motor/scripts/palco.mjs <nome> [--marcas]`: renderiza **uma imagem** do palco vazio (e outra com as marcas numeradas) para o Clayton aprovar o cenário antes de cada episódio. Barato de rodar, evita refazer episódio por causa de cenário.

## Critérios de aceite

- Os palcos `bar-beto`, `bar-arnaldo` e `palco` renderizam como imagem e passam na aprovação do Clayton.
- `cenas3d.json` usa só `marca` e `tomada`, sem pixel.
- A tela dividida do voto não corta texto.
- O Dia 5 do piloto usa pelo menos 4 tomadas diferentes sem passar do limite de cortes.
