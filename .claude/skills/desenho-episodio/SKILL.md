---
name: desenho-episodio
description: Faz um episódio da série interativa (HUD, placar, voto A ou B) do começo ao fim com as 3 paradas de aprovação (roteiro, look, corte final). Cria a pasta, escreve o roteiro, gera a voz, escreve as cenas em cenas.js, mostra a prévia e renderiza. Use quando o aluno disser "faz o episódio N", "próximo episódio", "dia N" ou "quero fazer o episódio de hoje". Vídeo avulso (curiosidade, história, esquete, explicação, humor): skill novo-video.
---

# Fazer um episódio

Este é o episódio da **série interativa**. Para vídeo avulso, sem HUD, sem placar e sem voto (curiosidade,
história narrada, esquete, explicação, humor), use a skill `desenho-video`: o fluxo e as 3 paradas são os mesmos.
O estilo pode ser um dos 2 do Método ou um estilo novo do aluno (`Minha Serie/estilos/`, skill `desenho-estilo`):
o molde de cenas sai na base do estilo (chapado ou contorno).

## 0. Ler a memória da série (sempre, antes de escrever qualquer fala)

1. `Minha Serie/SERIE.md`: premissa, placar, estilo, personagens.
2. `Minha Serie/BIBLIA.md`: o que já aconteceu, fios abertos, piadas recorrentes e o que é proibido.
   A bíblia é a verdade. Se o roteiro novo contradiz a bíblia, o roteiro está errado.
3. `Minha Serie/caixa.json`: o dinheiro. Nunca calcule saldo de cabeça nem copie número de episódio antigo.
   `node Sistema/motor-2d/scripts/caixa.mjs saldo <dia-1>` mostra a abertura do dia.
4. Episódio 2 em diante: `EPISODIO.md` e `votos/RESULTADO.md` do anterior (voto vencedor e consequência).

Molde completo do mesmo estilo da série (`"estilo"` no SERIE.md): `Exemplos/ep03-dia3-vizinha/` (chapado) ou
`Exemplos/ep01-dia1-reencontro/` (contorno). Cada um tem `roteiro.txt`, `EPISODIO.md` com a estrutura e `cenas.js`.

## 1. Criar a pasta
`node Sistema/motor-2d/scripts/novo-episodio.mjs ep0N-diaN --dia N --a OPCAO_A --b OPCAO_B`
O caixa vem do livro-caixa (não passe `--caixa`). Preencha `titulo` e `progresso` (0 a 100) no `episodio.json`.
O `cenas.js` criado já vem no estilo da série e é um ponto de partida; reescreva para o roteiro aprovado.
Preencha a **ficha A/B** do `EPISODIO.md` (Ganha, Perde e Risco escondido das duas opções). Se uma opção for
claramente melhor que a outra, o voto não vale: reescreva uma delas.

## 2. Roteiro (PARADA 1)
- 12 a 16 falas, 120 a 160 palavras, 35 a 55 s. Uma fala por linha: `quem: texto`.
- Estrutura: gancho (problema do dia, nunca "ontem vocês votaram"), a consequência do voto de ontem **em cena**,
  o placar, por que ainda não dá, a virada, a fala do vilão, a pergunta do filho ou amigo, a protagonista chama
  o público, a regra do placar, a pergunta do voto, opção A com risco, opção B com risco, "Comenta A ou B",
  e a linha curta de que o dinheiro é fictício.
- Narrador no máximo em 35% das falas. Fala com 14 palavras ou menos. Frases curtas, sem travessão.
- **Dinheiro só entra na fala do evento.** Se o Beto paga na fala `l07`, o caixa novo aparece no `l07`,
  nunca na abertura. O saldo final não é recitado antes.
- **Números na voz: no máximo 2 por episódio.** O resto vai para cartão na tela (`M.extrato`, `M.saldo`).
- Números só com fonte: Insights do aluno (com data), `SERIE.md` ou `EPISODIO.md` anterior.
- Escreva como se fala (números por extenso: "mil quatrocentos e vinte e um").
- Rode o verificador **antes** de mostrar:
  `node Sistema/motor-2d/scripts/lint-roteiro.mjs ep0N-diaN`
  Ele aponta gancho, narrador demais, fala longa, número na voz, dinheiro antes da hora, ficha A/B faltando,
  voto de ontem sem consequência, CTA e fio esquecido. Conserte o que ele apontar (o que for de propósito, explique).
- Mostre as falas numeradas com quem fala, a duração estimada e os avisos que sobraram. **Espere "aprovado".**

## 3. Voz
Skill `desenho-voz` (grátis por padrão). Confira a duração e os avisos.

## 4. Cenas e prévia (PARADA 2: look)
- Escreva `cenas.js`: uma `cena('lNN', ...)` por virada da história (8 a 12 cenas). Use `Sistema/motor-2d/MOTOR.md`.
  Troque de cenário ou de enquadramento a cada 3 a 5 s. Cartão de UI quando entra número (extrato,
  celular, placar). Quem fala na cena fica com `boca: 'auto'` (padrão) e a boca mexe sozinha.
  No estilo contorno: câmera que anda (`M.cameraEm`), `M.whipPan` no fim de cada cena, `M.lupa` para
  provar o que o narrador diz, `M.conversa` / `M.notificacao` / `M.retrato` para mensagens, tudo entre
  x 60 e 940, e o CTA sai sozinho em y 1300 (acima da legenda).
- O HUD já recebe o caixa por fala (`caixaPorFala`). **Não escreva `hud:` no `cenas.js` para mexer no caixa**,
  nem some dinheiro na mão. Se o número do HUD estiver errado, o erro está no livro-caixa, não na cena.
- `episodio.json`, campo `sons`: pop nos selos, whoosh nas trocas, moedas no dinheiro, queda no susto.
- Prévia: `node Sistema/motor-2d/scripts/render.mjs <ep> --previa`. Abra `saida/contact-sheet.png` com Read.
  Confira: selo tampando rosto, legenda em cima de cartão, texto cortado, cena vazia, HUD sobre selo.
  Conserte e gere de novo. Para ver um momento exato: `--de 12 --ate 14 --previa`.
- Confira o caixa na prévia: número da abertura, número depois da fala que traz dinheiro e número do fim.
- Mostre ao aluno. **Espere "aprovado".**

## 5. Render e capa (PARADA 3: corte final)
Skill `desenho-renderizar`. Entregue `saida/video.mp4`, `saida/capa.png` e o volume medido. **Espere "aprovado".**

## 6. Depois de aprovado
- Legenda do post: uma linha de gancho, o voto ("Comenta A ou B"), a frase "o dinheiro da série é
  fictício" e 3 hashtags. Sem travessão. Horário sugerido para postar: 18h30 de Brasília, todo dia igual.
- Atualize o `EPISODIO.md` (checklist das 3 paradas, de onde vieram os números, data e hora).
- Atualize a bíblia: nova linha na linha do tempo, fios fechados e abertos, piada nova.
- O caixa entra quando os votos chegarem (skill `desenho-votos`), nunca antes.
- Lembre: o aluno posta pelo app dele. Você nunca publica.
