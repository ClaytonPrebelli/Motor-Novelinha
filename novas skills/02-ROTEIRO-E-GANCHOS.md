# F2: Roteiro e ganchos

Objetivo: mesma história, contada melhor. Os fatos da `BIBLIA.md` não mudam; muda a cena, a fala e a ordem.

## Diagnóstico dos 5 roteiros atuais

| Problema | Evidência |
|---|---|
| Narrador fala demais | Dias 1 a 4: de 65% a 93% das falas (Dia 1: 13 de 14). Dia 5 caiu para 6 de 14 e ficou melhor. |
| Abertura é recap | Dia 3: as 6 primeiras falas são contas de caixa. Dia 4: 3 falas antes de a história começar. |
| Número recitado | "Caixa em quinhentos e vinte e quatro. Saíram setenta... sobraram quatrocentos e cinquenta e quatro." |
| Tom de novela dramática | O canal promete "rir dos perrengues" (`Meu Canal/voz.md`), mas Dias 4 e 5 giram em dívida, aluguel e denúncia. |
| Premissa parada | Dia 5 de 30, ainda 1 de 10 bares. Dias 3 a 5 foram só o conflito dos irmãos. |
| Votos sem tensão | Os 4 resultados contados deram 100% para um lado (3 a 8 votos). |
| Pouca cena, muita explicação | Falas como "A virada: o dono do imóvel é o Seu Arnaldo." dizem o que a imagem deveria mostrar. |

## Regras do roteiro novo

### Estrutura de cada episódio (35 a 55 s)

1. **Gancho (0 a 3 s).** A primeira fala já é conflito, pergunta ou consequência. Nunca "ontem vocês votaram...".
2. **Recap (no máximo 1 linha, 12 palavras).** Pode vir depois do gancho. O voto de ontem entra na imagem (selo "VOCÊS ESCOLHERAM: EVENTO"), não só na voz.
3. **Complicação (10 a 25 s).** Dois a três beats em cena, com diálogo entre os personagens.
4. **Dilema A ou B (5 a 8 s).** As duas saídas têm benefício e custo. Teste: "se eu fosse o público, as duas me tentariam?"
5. **Gancho de saída (2 a 3 s).** Uma imagem ou frase que deixa pergunta aberta. Depois o CTA único: "Comenta A ou B."
6. **Aviso de dinheiro fictício** na legenda do post e numa linha curta no fim (regra 7 do `CLAUDE.md`).

### Quem fala

- Narrador: no máximo 35% das falas. Ele serve para ligar cenas e fazer o dilema; não para contar o que a cena mostra.
- Personagem fala 8 a 12 palavras por vez. Fala de 20 palavras vira duas.
- Cada cena tem uma **ação visível** (alguém faz algo), não só alguém falando.

### Humor (o canal é de humor)

- Um beat de piada a cada ~8 s (reação, exagero, descoberta).
- Rotinas recorrentes (registre em `BIBLIA.md`): o cabo que chia, o playback salvador, o dono do bar pedindo "mais uma", o repertório que ninguém pediu. Cada episódio usa pelo menos uma, e muda o ângulo.
- O conflito pode ser sério; a cena continua engraçada. Quem sofre é o Cleitinho, de um jeito reconhecível por músico de bar.

### Dilema A/B equilibrado

Ficha obrigatória por episódio, em `EPISODIO.md`:

| | A | B |
|---|---|---|
| Ganha | | |
| Perde | | |
| Risco escondido (revelado no dia seguinte) | | |

- Nenhuma opção pode ser "obviamente a boa".
- No episódio seguinte, **a opção perdedora aparece como consequência** (alguém reclama, algo quebra, uma porta fecha).

### Ritmo da premissa (10 bares em 30 dias)

- Dos 30 dias, planeje a temporada em `BIBLIA.md > Fios abertos`: 1 bar novo a cada 2 ou 3 episódios, com um "bar da semana" que tem cara própria (dono, defeito, piada).
- O conflito Beto x Arnaldo vira **trama de fundo**, com no máximo 1 beat por episódio, até o clímax planejado (a decisão ASSINAR x DENUNCIAR).
- A barra `BARES N%` precisa se mexer a cada 2 ou 3 episódios, senão o HUD vira enfeite.

## Banco de ganchos (use e varie, não repita)

| Tipo | Modelo | Exemplo da série |
|---|---|---|
| Conflito no meio | A primeira fala é uma ameaça ou exigência | "Sábado. Ou o Beto paga tudo, ou eu tomo o bar." |
| Consequência do voto | Mostra o que a escolha causou, sem explicar | O cabo novo chiando também. |
| Pergunta impossível | Pergunta que o público quer responder | "Quem cobra entrada de músico de bar?" |
| Número absurdo | Um valor estranho que pede explicação | "Mil reais de dívida e um microfone." |
| Fio aberto | Retoma a promessa do episódio anterior | "Eu prometi pra você, Arnaldo." |
| Frio e quente | Começa na pior hora e volta no tempo | "Às nove, a mesa de som pifou. Às oito, tudo ia bem." |

## Exemplo: abertura do Dia 5 refeita (mesmos fatos)

```
arnaldo: Sábado. Ou o Beto paga tudo, ou eu tomo o bar.
cleitinho: Ele vai pagar. Eu apostei com você, lembra?
narrador: Ontem vocês escolheram o evento com portaria.
```

Observação de continuidade: a aposta precisa ser **plantada** no Dia 4 (uma fala curta de Cleitinho para Arnaldo) antes de ser cobrada no Dia 5. Registre isso como fio aberto.

## Entrega: verificador `Sistema/motor-2d/scripts/lint-roteiro.mjs`

Roda sobre `roteiro.txt` + `episodio.json` + `BIBLIA.md` + `caixa.json` e imprime avisos (não bloqueia):

- % de falas do narrador (> 35% é aviso).
- Tamanho da fala (> 14 palavras é aviso).
- Primeira fala começa com "ontem", "vocês votaram" ou número (aviso de gancho fraco).
- Número por extenso na fala do narrador (aviso: mover para cartão).
- Palavras estranhas: lista de palavras que não existem em português (para pegar "dissim"); use uma lista simples e deixe o Claude revisar os avisos.
- Divergência entre número dito, número do HUD e `caixa.json`.
- Estimativa de duração (palavras / ~2,6 por segundo, valor já usado em `MOTOR.md`).
- Fio aberto da bíblia que não foi retomado nem fechado há mais de 3 episódios.
- Falta de ficha A/B ou de consequência do voto anterior.

Integre o verificador nas skills `desenho-episodio` e `desenho-video`: roda antes da parada 1 (aprovação do roteiro) e mostra o resultado ao Clayton em português simples.

## Entrega: atualizar as skills

- `desenho-episodio` e `desenho-video`: ler `BIBLIA.md` e `caixa.json` primeiro; aplicar a estrutura acima; rodar o verificador; atualizar a ata no fim.
- `desenho-votos`: gravar o resultado também em `caixa.json` (lançamentos `caixinha`) e em `BIBLIA.md > Linha do tempo`.
- Acrescente em `Meu Canal/regras-canal.md` as regras desta página que forem do canal (tom, limite do narrador).

## Critérios de aceite

- O Dia 5 refeito em `Meus Videos/_testes/` passa no verificador sem avisos.
- O Clayton aprova a abertura nova (parada 1) antes de qualquer re-render.
