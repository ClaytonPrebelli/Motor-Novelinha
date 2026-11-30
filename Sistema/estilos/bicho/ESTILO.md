# BICHO: o formato "Você é um ___"

O espectador é chamado de bicho, como amigo zoando amigo, e o vídeo prova
com fatos reais que o apelido é quase um elogio. Bicho 3D em código, cenário
claro, legenda de uma palavra e rótulo amarelo inclinado. Vídeo de ~30 s.

Exemplos prontos e abertos: `Exemplos/gamba` ("Você é um gambá") e
`Exemplos/traira` ("Você é uma traíra"). Leia o `roteiro.txt` e o
`video.json` dos dois antes do primeiro vídeo.

## Visual

| Elemento | Como sai |
|---|---|
| Legenda | Uma palavra por vez a ~73% da altura, Montserrat branca com contorno escuro. As palavras do `destaque` da cena saem em amarelo `#F2C230` |
| Rótulo-metáfora | O `texto` da cena em CAIXA ALTA amarela, contorno grosso, inclinado −4°, no terço de cima |
| Número | Cartão com o número contando (cena `numero`) |
| Cenário | Dia ou fim de tarde claro, com contraste entre o bicho e o fundo |

Não use pílula branca nem título centralizado em cima de gradiente.

## Bichos e ações

No topo do `video.json`: `"bicho": "<bicho>"`. Em cada cena: `"acao": "<ação>"`.

| Bicho | Cenário | Ações |
|---|---|---|
| `gamba` | quintal, fim de tarde | fedido, amigavel, ameaca, pum, glandula, queda, morto, sofa, jararaca, sangue, filharada, bolsa, costas, mochila, cheiroso, capa |
| `traira` | lagoa | espreita, encarando, bote, presa, boca, sorriso, inocente, parada, hipoxia, zen, coracao, costas, capa |
| `jumento`, `cavalo`, `cabra` | palco de grama | parado, andando, pastando, alerta, coice, zurrando |
| `veado`, `filhote` | palco de grama | parado, andando, correndo, pastando, deitado, alerta, pulando |
| `lobo` | palco de grama | parado, andando, pastando (fareja o chão) |

Ação que o bicho não faz vira `parado`. O que cada ação mostra está no
arquivo do cenário (`Sistema/motor/src/estilos/bicho/quintal.tsx`,
`agua.tsx`) e é o melhor jeito de entender antes de planejar as cenas.

Bicho que não está na tabela: siga `BICHO-NOVO.md` (o Claude modela em código).

## Tipos de cena

| Tipo | Aparece | Dica |
|---|---|---|
| `gancho` | Rótulo grande ("GAMBÁ FEDIDO") | Sempre a 1ª cena, sem `comeca` |
| `frase` | Rótulo-metáfora ("MODO SOFÁ") | 1 a 3 palavras |
| `objeto` | Nome da parte em branco + apelido em amarelo | `etiqueta` = parte do corpo, `texto` = apelido |
| `numero` | Cartão com o número | Só número de verdade |
| `final` | Rótulo do CTA | "Manda pra um ___" ou "Marca aquele(a) ___" |

## Roteiro e voz

- Segunda pessoa desde a 1ª palavra: "Você é um gambá fedido."
- 80 a 95 palavras, uma frase por linha, ~30 s.
- Trocadilho e fato técnico andam juntos ("É uma glândula do lado do fiofó").
- Voz padrão `pm_alex` na velocidade 1.1. Pausas curtas; nada de silêncio
  longo entre frases.
