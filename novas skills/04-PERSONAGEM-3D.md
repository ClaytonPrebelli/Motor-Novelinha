# F4: Bonequinho 3D suave, com movimento de verdade

## Problema

No motor 2D, `personagem.js` oferece 6 poses (`normal`, `acenando`, `comemorando`, `apontando`, `celular`, `pensando`), um andar no lugar, abertura de braços (`bracos`), olhar, inclinação de cabeça e boca que abre e fecha. O resultado, na contact sheet do Dia 5, são dois bonecos frontais parados, na mesma altura, com a câmera deslizando. O Clayton quer um **bonequinho 3D simples e suave**, com corpo todo vivo.

O motor 3D já existente (`Sistema/motor/`, Remotion + Three.js + React Three Fiber) só faz bichos, com geometria feita em código (ex.: `Gamba.tsx`) e a pose calculada por quadro. A infraestrutura de render, câmera, mola (`mola()` em `nucleo/anim.ts`) e narração já está lá. Falta o **humano**.

## Decisão de arquitetura

Criar um estilo novo `novelinha` dentro de `Sistema/motor/`, reaproveitando **os mesmos arquivos de dados** do motor 2D, para não duplicar a produção:

| Entrada (já existe) | Uso no 3D |
|---|---|
| `roteiro.txt` | quem fala, em que ordem |
| `audio/falas.json`, `audio/palavras.json`, `audio/voz.mp3` | tempo de fala e boca |
| `episodio.json` | HUD, voto, caixa (via `caixaPorFala`, veja `01`), sons, trilha |
| `Minha Serie/SERIE.md` e `personagens/*.json` | elenco, cores, HUD |
| **novo:** `cenas3d.json` | plano de cenas (palco, tomada, elenco e ações por fala) |

`cenas3d.json` substitui o `cenas.js` quando o episódio usa o estilo 3D. O Claude escreve este arquivo, como hoje escreve o `cenas.js`.

### Estrutura de arquivos sugerida

```
Sistema/motor/src/estilos/novelinha/
  index.tsx              # registra o estilo (estender NomeEstilo em nucleo/tipos.ts e estiloDe() em estilos/index.ts)
  Cena.tsx               # palco + elenco + câmera + camada de UI por cima
  elenco/Boneco.tsx      # carrega o GLB, AnimationMixer, camadas de animação
  elenco/rosto.tsx       # olhos, sobrancelhas, boca por visema
  elenco/visemas.ts      # palavras.json -> visema por quadro
  elenco/camadas.ts      # olhar, piscada, gestos de ênfase, mola
  palcos/                # veja 05-CENARIOS-E-CAMERA.md
  camera/diretor.ts      # tomadas automáticas (veja 05)
  ui/Hud.tsx, Legenda.tsx, Cartoes.tsx   # portar do 2D (hud.js, legenda.js, cartoes.js) para React
Sistema/motor/scripts/novelinha-3d.mjs   # prepara props, prévia, render, folha de contato
Sistema/motor-3d-assets/personagens/<id>.glb + <id>.json   # modelo e mapa dos ossos
Sistema/LICENCAS-3D.md                   # origem e licença de cada asset
```

**Áudio e loudness:** o motor 2D mixa voz, trilha e efeitos a -14 LUFS (`mixar.mjs`). Reaproveite esse passo: o Remotion renderiza o vídeo e o `mixar.mjs` faz o áudio final, como no 2D. Leia `render.mjs` e `mixar.mjs` para ver como a junção é feita antes de decidir.

## Como o personagem se move (em camadas)

Um personagem vivo é a soma de camadas. Cada camada é função **pura do quadro** (determinismo do Remotion).

1. **Clipe-base** (do GLB): `parado-respirando`, `falando`, `andando`, `sentado-no-balcao`, `tocando-violao`. Quando há clipe de gesto, mistura com o base.
2. **Gestos de ênfase:** a cada palavra com `!` ou `?`, ou a cada palavra mais longa, dispara um gesto curto de mão ou ombro (de uma lista), com antecipação e sobra (*overshoot*). Escolha por semente da fala, nunca aleatório puro.
3. **Cabeça e olhar:** a cabeça gira para quem está falando (*look-at*), com atraso e mola. O personagem que escuta reage: balanço leve, sobrancelha, piscada.
4. **Ritmo da voz:** gere um arquivo `audio/energia.json` (energia de cada ~33 ms, calculada do `voz.mp3` por fala). A cabeça e o tronco se mexem de leve com a energia: o corpo fala junto.
5. **Respiração e piscada:** respiração contínua; piscadas em intervalos por semente.
6. **Movimento secundário:** cabelo (o do Cleitinho é espetado), camisa, braços soltos, com mola amortecida atrás do corpo.
7. **Squash e stretch** na entrada em cena, na surpresa e no pulo (escala curta no eixo vertical).
8. **Ações do roteiro:** vocabulário fixo para o `cenas3d.json`: `parado`, `falando`, `andando`, `sentar`, `levantar`, `dar-de-ombros`, `apontar`, `raiva`, `susto`, `comemorar`, `rir`, `tocar-violao`, `contar-dinheiro`, `cruzar-bracos`, `bater-na-mesa`.

Evitar: pés deslizando no chão (sincronize velocidade do andar com a distância percorrida), poses idênticas nos dois personagens (cada um tem **temperamento**: Cleitinho mexe mais as mãos e se encolhe; Arnaldo, braços cruzados e quase parado; Beto, ombros largos e gestos curtos).

## Rosto e boca (a parte mais difícil)

Rigging automático costuma deixar o **rosto** de fora (a página do Meshy diz que o rig facial de mandíbula, olhos e boca ainda é manual). Portanto:

- O corpo vem do GLB com esqueleto; o **rosto é desenhado em código** por cima de uma cabeça lisa: olhos (esferas ou discos com pálpebra), sobrancelhas (peças móveis), boca como **forma trocável por visema**.
- 7 formas de boca bastam: `fechada` (M B P), `A`, `E`, `I`, `O U`, `FV` (dentes no lábio), `neutra`. Some `sorriso` e `triste` como base.
- `visemas.ts`: para cada palavra de `palavras.json`, divida o intervalo pelas sílabas (a função `silabas()` já existe em `comum.mjs`) e use as vogais de cada sílaba. Consoantes bilabiais (m, b, p) fecham a boca. Suavize a transição entre formas (2 a 3 quadros).
- Bibliotecas prontas de lip-sync 3D que encontrei não trazem português; por isso a boca é guiada pelo `palavras.json` do próprio motor.
- Expressões (`feliz`, `bravo`, `surpreso`, `preocupado`, `esnobe`, `cansado`) são as mesmas do 2D: mantenha os nomes e o mapa `expressao` das cenas.

## Como obter o corpo (modelo 3D)

O Clayton **não** quer desenho chapado e quer algo "simples e mais suave". Estilo sugerido: personagem "vinil" ou massinha, cabeça um pouco grande, mãos simples, cor chapada com sombreamento suave, sem pelos. Peça ao Clayton 2 ou 3 referências visuais antes (decisão 3 do arquivo `00`).

Caminhos, do mais rápido ao mais limpo:

1. **Gerador de personagem por IA com rigging automático.** O Meshy exporta GLB com esqueleto e tem mais de 600 animações prontas; o plano grátis inclui créditos mensais e publica os modelos sob **CC BY 4.0 (exige atribuição)**; o plano pago tira a exigência. **A CONFIRMAR** os termos atuais antes de usar num canal. Pontos de atenção: usar pose em T ou A, olhar manualmente se os dedos e a cabeça saíram limpos, e anotar a licença em `Sistema/LICENCAS-3D.md`.
2. **Blender** (modelar ou ajustar): resultado mais limpo e controlado, mais trabalho. Se o Clayton tiver ou contratar um artista, entregue a ele a ficha do personagem (veja abaixo).
3. **Procedural em código**, como o gambá (`loft` em `modelos/forma.ts`): sem arquivo externo, totalmente ajustável pelo Claude. Menos rico no início. Bom como plano B.

**Não use** o Ready Player Me (serviço encerrado em 31/01/2026). O Mixamo (animações grátis da Adobe) existe, mas há relatos recentes de falha de login e download na comunidade da Adobe; confirme antes de depender dele.

### Ficha do personagem (entregue com o modelo)

Use as descrições dos `personagens/*.json`. Cleitinho: baseado no Clayton, pele clara a média com subtom quente, cabelo escuro curto e espetado, sobrancelhas escuras horizontais, olhos castanhos amendoados, nariz reto de ponta arredondada, boca larga com sorriso amplo, sem barba, camisa azul `#1d4ed8` de manga curta, calça `#2b3a55`, sapato `#1f2937`, relógio preto no pulso esquerdo, anel e aliança. Beto: careca, avental verde `#15803d` com "B". Arnaldo: roupa social preta, cabelo curto, pele branca, sapato social. Mantenha as cores exatas dos JSON.

## Contrato do `cenas3d.json`

```json
{
  "cenas": [
    {
      "de": "l01",
      "palco": "bar-beto",
      "tomada": "duplo-medio",
      "elenco": {
        "arnaldo":   { "marca": "esq", "acao": "cruzar-bracos", "olhar": "cleitinho" },
        "cleitinho": { "marca": "dir", "acao": "falando",       "expressao": "preocupado" }
      },
      "camera": { "move": "push-in", "dur": 3.0 },
      "ui": [{ "tipo": "selo", "texto": "A APOSTA", "em": "l01+0.2" }]
    }
  ]
}
```

- `de` é uma fala (ou fala+segundos), como no 2D.
- `marca` é uma **posição nomeada no palco** (veja `05`), nunca coordenada em pixel.
- Falta de ação = respiração e olhar automáticos.
- A UI (selo, cartão, extrato, voto) usa os mesmos nomes do 2D, portados para React.

## Desempenho (o notebook do Clayton é fraco)

Intel UHD 620 e 8 GB compartilhados. Regras de desempenho **desde o início**:

- Sem pelo, sem sombras projetadas pesadas, sem pós-processamento caro. Materiais toon ou standard com 2 a 3 luzes e uma sombra de contato falsa (disco escuro suave no chão).
- Prévia leve (escala 0,5, poucos quadros por cena) para aprovar o visual; render final só depois da aprovação. O Remotion tem opção de escala e de concorrência; **A CONFIRMAR** qual valor de `gl` do Chromium roda melhor nesta máquina (teste `angle` e o padrão) e **meça o tempo por quadro** com 1 cena real.
- Registre em `Sistema/NOTAS-UPGRADE.md`: tempo por quadro, tempo estimado de um episódio de 55 s (cerca de 1.650 quadros a 30 fps) e uso de memória.
- Se o tempo ficar inviável: reduzir geometria, resolução da prévia, e discutir com o Clayton render em outra máquina (por exemplo, serviço de render na nuvem do Remotion). Não decida sozinho gastar dinheiro.
- Cuidado com o GLB: poucos polígonos (alvo abaixo de ~15 mil por personagem) e texturas até 1024.

## Plano em 3 passos

1. **Spike técnico (meio dia de trabalho):** carregar 1 GLB em `Sistema/motor`, tocar 1 clipe em função do quadro do Remotion e renderizar 2 s. Isto prova o pipeline e mede o tempo. Dica de implementação: dentro do `ThreeCanvas`, clone o modelo com `SkeletonUtils.clone` e avance o `AnimationMixer` com `mixer.setTime(quadro / FPS)`, nunca com tempo acumulado (o Remotion renderiza quadros fora de ordem).
2. **Piloto de 15 s:** Cleitinho e Beto no bar do Beto, usando as falas `l01` a `l05` do Dia 5 com a voz atual (ou a nova, se a F3 já estiver pronta). Inclua: entrada em cena, troca de tomada por fala, uma reação de quem escuta, uma ênfase de mão, boca sincronizada, HUD e legenda portados.
3. **Aprovação do Clayton** com o checklist abaixo. Só então expandir para os outros personagens e episódios.

### Checklist da aprovação (mostre em imagens ou vídeo curto)

- A silhueta de cada personagem se distingue de longe.
- Os dois não ficam parados ao mesmo tempo.
- A boca acompanha a fala e fecha nas pausas.
- Os pés não deslizam.
- A legenda e o HUD não cobrem o rosto nem os pés.
- A cor e o visual são "suaves e simples", não plástico duro nem cartoon chapado.
- O tempo de render é aceitável.

## Se o 3D não passar

Plano B, sem jogar fora o trabalho de F1 a F3: melhorar o 2D com personagem em peças articuladas, andar de verdade, giro de cabeça, squash e stretch e paralaxe nos cenários. Avise o Clayton do motivo e peça a decisão.

## Critérios de aceite da F4

- Piloto de 15 s aprovado e salvo em `Meus Videos/_testes/piloto-3d/`.
- Os arquivos de dados do 2D continuam servindo (sem formato novo de voz ou de roteiro).
- `LICENCAS-3D.md` preenchido para cada asset.
- Tempo de render medido e anotado.
