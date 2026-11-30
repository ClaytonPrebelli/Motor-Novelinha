---
name: desenho-episodio
description: Faz um episódio da série interativa (HUD, placar, voto A ou B) do começo ao fim com as 3 paradas de aprovação (roteiro, look, corte final). Cria a pasta, escreve o roteiro, gera a voz, escreve as cenas em cenas.js, mostra a prévia e renderiza. Use quando o aluno disser "faz o episódio N", "próximo episódio", "dia N" ou "quero fazer o episódio de hoje". Vídeo avulso (curiosidade, história, esquete, explicação, humor): skill novo-video.
---

# Fazer um episódio

Este é o episódio da **série interativa**. Para vídeo avulso, sem HUD, sem placar e sem voto (curiosidade,
história narrada, esquete, explicação, humor), use a skill `desenho-video`: o fluxo e as 3 paradas são os mesmos.
O estilo pode ser um dos 2 do Método ou um estilo novo do aluno (`Minha Serie/estilos/`, skill `desenho-estilo`):
o molde de cenas sai na base do estilo (chapado ou contorno).

Antes de tudo: leia `Minha Serie/SERIE.md` e os personagens. Episódio 2 em diante: leia o `EPISODIO.md` e o
`votos/RESULTADO.md` do episódio anterior (o voto vencedor e o caixa novo entram neste).
Molde completo do mesmo estilo da série (`"estilo"` no SERIE.md): `Exemplos/ep03-dia3-vizinha/` (chapado) ou
`Exemplos/ep01-dia1-reencontro/` (contorno). Cada um tem `roteiro.txt`, `EPISODIO.md` com a estrutura e `cenas.js`.

## 1. Criar a pasta
`node Sistema/motor-2d/scripts/novo-episodio.mjs ep0N-diaN --dia N --caixa <caixa novo> --a OPCAO_A --b OPCAO_B`
Preencha `episodio.json`: `titulo`, `caixaAnterior`, `caixa`, `progresso` (0 a 100), `voto`.
O `cenas.js` criado já vem no estilo da série e é um ponto de partida para 8 falas; reescreva para o roteiro aprovado.

## 2. Roteiro (PARADA 1)
- 12 a 16 falas, 120 a 160 palavras, 35 a 55 s. Uma fala por linha: `quem: texto`.
- Estrutura do exemplo: gancho (problema do dia), voto de ontem, placar (quanto entrou), por que ainda
  não dá, a virada, fala do vilão, a pergunta do filho ou amigo, a protagonista chama o público,
  regra do placar, pergunta do voto, opção A com risco, opção B com risco, "Comenta A ou B" e um motivo.
- Números no roteiro: só o que veio do Insights do aluno (com data) e preço real com fonte no `EPISODIO.md`.
- Escreva como se fala (números por extenso: "dezenove e vinte e cinco"), frases curtas, sem travessão.
- Mostre as falas numeradas com quem fala e a duração estimada. **Espere "aprovado".**

## 3. Voz
Skill `desenho-voz` (grátis por padrão). Confira a duração e os avisos.

## 4. Cenas e prévia (PARADA 2: look)
- Escreva `cenas.js`: uma `cena('lNN', ...)` por virada da história (8 a 12 cenas). Use `Sistema/motor-2d/MOTOR.md`.
  Troque de cenário ou de enquadramento a cada 3 a 5 s. Cartão de UI quando entra número (extrato,
  celular, placar). Quem fala na cena fica com `boca: 'auto'` (padrão) e a boca mexe sozinha.
  No estilo contorno: câmera que anda (`M.cameraEm`), `M.whipPan` no fim de cada cena, `M.lupa` para
  provar o que o narrador diz, `M.conversa` / `M.notificacao` / `M.retrato` para mensagens, tudo entre
  x 60 e 940, e o CTA sai sozinho em y 1300 (acima da legenda).
- `episodio.json`, campo `sons`: pop nos selos, whoosh nas trocas, moedas no dinheiro, queda no susto.
- Prévia: `node Sistema/motor-2d/scripts/render.mjs <ep> --previa`. Abra `saida/contact-sheet.png` com Read.
  Confira: selo tampando rosto, legenda em cima de cartão, texto cortado, cena vazia, HUD sobre selo.
  Conserte e gere de novo. Para ver um momento exato: `--de 12 --ate 14 --previa`.
- Mostre ao aluno. **Espere "aprovado".**

## 5. Render e capa (PARADA 3: corte final)
Skill `desenho-renderizar`. Entregue `saida/video.mp4`, `saida/capa.png` e o volume medido. **Espere "aprovado".**

## 6. Depois de aprovado
- Legenda do post: uma linha de gancho, o voto ("Comenta A ou B"), a frase "o dinheiro da série é
  fictício" e 3 hashtags. Sem travessão. Horário sugerido para postar: 18h30 de Brasília, todo dia igual.
- Atualize o `EPISODIO.md` (checklist das 3 paradas, de onde vieram os números, data e hora).
- Lembre: o aluno posta pelo app dele. Você nunca publica.
