---
name: desenho-video
description: Faz um vídeo animado do começo ao fim, de qualquer formato (curiosidade, história narrada, esquete de diálogo, explicação, humor, ou episódio de série interativa), com as 3 paradas de aprovação (roteiro, look, corte final). Use quando o aluno contar uma ideia de vídeo, disser "faz um vídeo sobre ...", "novo vídeo", "quero um vídeo de curiosidade", "conta essa história em vídeo", ou depois da copiar-referencia. Episódio da série ("faz o episódio N", "dia N"): skill novo-episodio.
---

# Fazer um vídeo (qualquer formato)

O fluxo é sempre o mesmo: **o aluno conta a ideia (ou manda uma referência), aprova o roteiro, aprova o
look e recebe o vídeo.** Você faz o resto.

## 0. Entenda o pedido
- **Formato** (pergunte só se não estiver claro, com sugestões):
  `curiosidade` (fato surpreendente, 15 a 35 s) · `historia` (história narrada, 30 a 60 s) ·
  `esquete` (diálogo entre personagens, 15 a 40 s) · `explicacao` (passo a passo, 25 a 50 s) ·
  `humor` (situação e piada, 10 a 30 s) · `serie` (episódio da série interativa: use a skill `desenho-episodio`).
- **Referência**: se ele mandou link ou vídeo, rode antes a skill `copiar-referencia` e siga o `MOLDE.md`.
- **Estilo**: o do `SERIE.md` (campo `estilo`). Quer outro visual? Skill `desenho-estilo` antes. Pode ser só
  para este vídeo (`--estilo <id>`).
- **Personagens**: os de `Minha Serie/personagens/`. Precisa de um novo? Skill `desenho-personagem`.
  Curiosidade e explicação podem não ter personagem nenhum: você desenha o assunto (bicho, objeto, lugar).

## 1. Criar a pasta
`node Sistema/motor-2d/scripts/novo-video.mjs <nome> --formato curiosidade --titulo "O POLVO TEM 3 CORAÇÕES" [--molde Referencias/<nome>] [--estilo <id>]`
Nome curto: `v01-polvo`, `v02-historia-do-cafe`. Sai `Meus Videos/<nome>/` com `roteiro.txt` (estrutura do
formato com lacunas), `episodio.json` (`formato`, `titulo`, sons), `cenas.js` (uma cena por fala, sem HUD) e
`EPISODIO.md`. Vídeo avulso não tem HUD, placar, caixa nem voto.

## 2. Roteiro (PARADA 1)
- Gancho na primeira fala (o fato mais estranho, o momento mais tenso, a pergunta que todo mundo tem).
- Frases curtas e faladas, números por extenso, sem travessão, sem clichê de IA. ~2,6 palavras por segundo:
  10 s são umas 25 palavras; 30 s, umas 75.
- Esquete: `quem: texto` com o id de cada personagem; narrador só se precisar.
- Fato que não é óbvio: fonte (link e data) no `EPISODIO.md`. Nada inventado como se fosse verdade.
- Mostre as falas numeradas e a duração estimada. **Espere "aprovado".**

## 3. Voz
Skill `desenho-voz` (grátis por padrão). Para ajustar a duração: `"pausas": {"l03": 0.4}` no `episodio.json`.

## 4. Cenas e prévia (PARADA 2: look)
- Reescreva o `cenas.js` para o roteiro aprovado. Uma cena por virada (a cada 2 a 4 s num vídeo curto).
- Desenhe o que o roteiro pede: `M.novoCenario('fundo-do-mar', (g, o) => {...})` para lugares e funções
  próprias para bichos e objetos (formas com `M.ell`, `M.rr`, caminhos e `M.fs`, que já pinta no estilo).
  Movimento com `M.onda`, `M.pop`, `M.ease`, `M.cameraEm`. Nada de `Math.random`: use `M.RNG(semente)`.
- Cartões para avulso: `M.manchete` (título grande), `M.balao` (fala no esquete), `M.contador` (número que
  conta), `M.seta`, `M.selo`, `M.quadro`, `M.lupa`. Fecho com `M.manchete` ou `M.balao` ("Comenta aqui!").
- Exemplo completo de curiosidade com bicho desenhado do zero: ver `Sistema/motor-2d/MOTOR.md`, "Vídeo avulso".
- Prévia: `node Sistema/motor-2d/scripts/render.mjs <nome> --previa`. Abra `saida/contact-sheet.png` com Read.
  Confira texto cortado, legenda em cima de algo importante, cena vazia, elemento fora do quadro.
  Conserte e gere de novo. Mostre ao aluno. **Espere "aprovado".**

## 5. Render e capa (PARADA 3)
Skill `desenho-renderizar`. A capa padrão de vídeo avulso usa o `titulo` grande (ou a função `capa` do `cenas.js`).
Entregue `saida/video.mp4`, `saida/capa.png`, a duração e o volume. **Espere "aprovado".**

## 6. Depois de aprovado
- Legenda do post: gancho em uma linha, uma pergunta para comentar e 3 hashtags. Sem travessão.
- Atualize o `EPISODIO.md` (paradas, fontes dos fatos, data).
- O aluno posta pelo app dele. Você nunca publica.
