# F1: Continuidade: bíblia da série e livro-caixa

## Por que

Os episódios 1 a 5 têm erros de continuidade, e todos vêm do mesmo problema: os fatos e os números moram só dentro de cada `EPISODIO.md` e de cada `roteiro.txt`, escritos à mão.

Exemplos reais:
- Dia 5, fala `l02`: o narrador diz "Caixa em mil quatrocentos e vinte e um" antes do evento que soma os R$ 500. O HUD mostra R$ 921 até o evento e R$ 1.421 depois.
- Dia 1: o roteiro tem "dissim" (provável "disser").
- A aposta do Arnaldo no Dia 5 aparece como se já existisse, sem ter sido plantada antes.
- Progresso de 1 em 10 bares parado desde o Dia 3.

## Entrega 1: `Minha Serie/BIBLIA.md`

Crie o arquivo com as seções abaixo e preencha com os fatos desta página. O Claude lê este arquivo **antes de escrever qualquer roteiro** e **atualiza ao fim de cada episódio** (nova linha na linha do tempo, novos fatos, ganchos abertos).

### Seções

1. **Premissa e regras fixas** (30 dias, 10 bares, cachê base R$ 300, dinheiro de caixinha é fictício, 18h30 de Brasília).
2. **Personagens** (quem é, o que quer, o que esconde, como fala, relação com cada um). Detalhe visual continua nos `personagens/*.json`.
3. **Linha do tempo** (um bloco por dia: o que aconteceu, voto, vencedor, números).
4. **Fios abertos** (promessas feitas e ainda não cumpridas).
5. **Piadas e rotinas recorrentes** (running gags).
6. **Proibido** (o que não pode mais acontecer ou ser dito).

### Fatos canônicos já gravados (confira nos `EPISODIO.md` e `roteiro.txt`)

| Dia | O que aconteceu | Voto (resultado) |
|---|---|---|
| 1 | Convite do bar da esquina (Seu Beto) para a sexta, R$ 300. Cabo do violão chiou ontem. | ACEITA x NEGOCIA: ACEITA, 8 a 0 |
| 2 | Aceitou. O cabo chiou no meio da música; Cleitinho foi só no playback e ninguém percebeu. Beto pagou R$ 300 (show avulso, ainda não é bar fixo). Seu Arnaldo (outro bar) chama para o sábado. Cabo: arrumar R$ 25 ou trocar R$ 70. | ARRUMAR x TROCAR: TROCAR, 6 a 0 |
| 3 | Trocou o cabo (R$ 70). Sábado no bar do Arnaldo: som limpo, cachê R$ 300. Arnaldo e Beto são irmãos e não se falam há anos. Arnaldo oferece sábado fixo com exclusividade; Beto, sábado fixo sem exclusividade. | ARNALDO x BETO: BETO, 5 a 0. Bar fixo 1 de 10. |
| 4 | Cleitinho fecha com o Beto. Na mesa de som: um canal falha e um botão não responde. Aviso de aluguel atrasado: o bar fecha na segunda. Beto tinha escondido. O dono do imóvel é o Arnaldo, que oferece perdoar o aluguel e cuidar da mesa em troca de exclusividade. Cleitinho propõe ao Beto um evento com portaria. | ARNALDO x EVENTO: EVENTO, 3 a 0 |
| 5 | Aposta: se o Beto pagasse, o bar ficava com ele e Cleitinho ficava livre. Dívida R$ 1.000, conserto da mesa R$ 300. Evento lotou: faturou R$ 2.200. Beto paga mesa, cachê e mais R$ 200 a Cleitinho e quita a dívida. Arnaldo volta atrás: já alugou o espaço para outra banda e exige exclusividade, senão os dois saem. | ASSINAR x DENUNCIAR: **aberto** |

Números de caixa (fictício + história), conforme os `EPISODIO.md`: Dia 1 fecha R$ 132; Dia 2 R$ 432 antes da contagem e R$ 524 depois; cabo −R$ 70 = R$ 454; cachê do Arnaldo +R$ 300 = R$ 754; caixinha do Dia 3 +R$ 83 = R$ 837; caixinha do Dia 4 +R$ 84 = R$ 921; evento +R$ 500 = R$ 1.421.

**Pontos que precisam do Clayton confirmar ao montar a bíblia** (não decida sozinho): quem paga o cabo (o Cleitinho, dentro do caixa), e se os R$ 300 do Dia 2 e do Dia 3 são cachês diferentes (parecem ser). Anote a resposta.

## Entrega 2: livro-caixa `Minha Serie/caixa.json`

Um arquivo, uma lista de lançamentos. O saldo é sempre calculado, nunca digitado.

```json
{
  "moeda": "R$",
  "lancamentos": [
    { "dia": 1, "tipo": "caixinha", "descricao": "curtidas, comentários, salvamentos e compartilhamentos do Dia 1", "valor": 132.00 },
    { "dia": 2, "tipo": "historia", "descricao": "cachê do Seu Beto (show avulso)", "valor": 300.00 },
    { "dia": 3, "tipo": "historia", "descricao": "cabo novo", "valor": -70.00 }
  ]
}
```

- `tipo` é `caixinha` (placar fictício do público, vem do `desenho-votos`) ou `historia` (dinheiro dentro do enredo).
- Cada lançamento tem `dia` e, quando aparecer na tela, `fala` (ex.: `"l06"`), para o HUD saber **em que instante** o saldo muda.
- Escreva o script `Sistema/motor-2d/scripts/caixa.mjs` com: `saldo <dia>`, `extrato <dia>` (alimenta o cartão `M.extrato`) e `validar` (apontar saldo que não bate com o `episodio.json`).
- O `episodio.json` passa a aceitar `"caixaPorFala"` gerado por esse script; o HUD usa isso em vez de um número único. Assim o HUD e a narração nunca divergem.
- Preencha `caixa.json` retroativamente com os números da tabela acima e rode `validar` para provar que 1.421 fecha.

## Entrega 3: números na narração vêm do livro, não da mão

No `roteiro.txt`, aceite marcadores que o `voz.mjs` resolve antes de gerar a voz:

- `{caixa}` e `{caixa:anterior}` (saldo naquele ponto do episódio)
- `{valor:cabo}` (um lançamento pelo apelido)
- `{extenso:1421}` converte para "mil quatrocentos e vinte e um"

Regra: **narração não recita conta.** Dois números no máximo por episódio na voz; o resto vai para cartão na tela.

## Entrega 4: ata automática no fim de cada episódio

Ao terminar a parada 3 (vídeo aprovado), a skill `desenho-episodio` acrescenta à bíblia: linha na linha do tempo, fios abertos novos, fios fechados. Depois do `desenho-votos`, acrescenta o resultado do voto e a consequência a mostrar no episódio seguinte.

## Critérios de aceite

- `BIBLIA.md` e `caixa.json` existem e batem com os 5 episódios.
- `caixa.mjs validar` passa.
- O Dia 5 refeito de teste (em `Meus Videos/_testes/`) não tem divergência entre HUD e narração.
