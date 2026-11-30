---
name: desenho-estilo
description: Cria um estilo visual novo do motor (paleta, contorno, proporção, textura, tipografia da legenda, HUD ou sem HUD) a partir de uma descrição ("massinha", "anime", "papel recortado", "cores da minha marca") ou de um vídeo de referência, grava em Minha Serie/estilos/ e mostra o look para aprovação. Use quando o aluno disser "quero outro estilo", "quero um visual de ...", "muda o estilo", "usa as cores da minha marca" ou "quero o visual parecido com a referência".
---

# Criar um estilo novo

Um estilo é um arquivo `Minha Serie/estilos/<id>.json`. Ele parte de uma **base** (`chapado` ou `contorno`:
decide o jeito de selos, CTA e tela dividida) e de um **preset** opcional, e muda o que quiser.
Os personagens, cenários e cartões são os mesmos: o estilo muda como tudo é pintado.
Referência de todos os campos: `Sistema/motor-2d/MOTOR.md`, seção "Estilos novos".

## 1. Entenda o que ele quer (uma pergunta por vez, com sugestões)
- Pela descrição: "papel recortado", "massinha", "anime", "minimalista", "cores da minha marca"...
- Pela referência: rode antes a skill `copiar-referencia` (precisa de `Referencias/<nome>/dados.json`).
- HUD (placar no alto): série interativa costuma ter; vídeo avulso, não (`"hud": "nenhum"`).

## 2. Crie o arquivo
Escolha o preset mais perto do pedido:

| Pedido | Comando |
|---|---|
| papel recortado, colagem, artesanal | `node Sistema/motor-2d/scripts/estilo.mjs novo papel-recortado --preset papel --titulo "papel recortado colorido"` |
| massinha, stop motion, fofinho | `... novo massinha --preset massinha` |
| anime, mangá, cabeça grande | `... novo anime --preset anime` |
| cores da marca | `... novo minha-marca --preset marca --cores "amarelo=#ffcc00,vermelho=#d62828,azul=#003049"` |
| parecido com a referência | `... novo <id> --de-referencia <nome> [--preset ...] [--hud paineis]` |
| outro (minimalista, sombrio...) | `... novo <id> --base chapado` (ou `contorno`) e ajuste o JSON à mão |

Depois ajuste o JSON pelo pedido (você edita; o aluno só aprova):
- `cores`: `tinta` (contorno e texto), `creme`, `amarelo` (destaque e manchete), `vermelho` (selo), `verde`,
  `azul`, `azulEscuro`, `roxo`, `rosa`, `laranja`, `noite`, `painel`.
- `traco` (grossura do contorno: 0,3 fino a 1,3 grosso), `sombra` (sombra dura dos cartões, 0 tira),
  `recorte` (sombra macia embaixo de cada peça: `{ "x": 5, "y": 9, "blur": 9, "cor": "rgba(0,0,0,0.3)" }`).
- `textura`: `papel`, `massinha`, `granulado` (+ `texturaForca` 0 a 1).
- `quadrosPorSegundo`: 12 deixa com cara de stop motion ou desenho à mão; `tremor`: 1 a 3 (traço vivo).
- Proporção: `cabeca` (1 normal, 1,2 cabeça grande), `rosto` ([largura, altura]), `sobrancelha`, `bochecha`.
- Legenda: `legenda: { "y": 1560, "tam": 84, "fam": "titulo" | "legenda", "fundo": "#fff" (faixa atrás),
  "cor": "#fff", "destaque": "#ffd23a", "contorno": null (sem contorno) }`.
- Fontes: `fontes: { "titulo": "\"Fredoka\"", "texto": "\"Nunito\"", "legenda": "\"Anton\"" }` (vêm com o
  Método: Fredoka, Nunito, Anton, Archivo Black). Fonte própria: o aluno coloca o .ttf (licença livre, como
  as do Google Fonts) em `Minha Serie/estilos/` e você acrescenta
  `"fontesArquivos": [{ "familia": "Minha Fonte", "arquivo": "MinhaFonte.ttf" }]`.
- `hud`: `nenhum`, `pilulas` (do Fogão) ou `paineis` (do Imagenópolis). `trilha`: `trilha` ou `trilha-drama`.

## 3. Mostre o look (PARADA de aprovação)
`node Sistema/motor-2d/scripts/estilo.mjs look <id>` gera `Minha Serie/estilos/<id>-look.png`: amostra do estilo
(manchete, selo, balão, número, paleta, legenda), o personagem e dois cenários nesse estilo.
Abra com Read, confira (contraste do texto, legenda legível, cores que não brigam, rosto visível) e conserte
antes de mostrar. Pergunte "aprovado ou quer mudar algo?". Ajuste e gere de novo até aprovar.

## 4. Use
- Para todos os vídeos: `node Sistema/motor-2d/scripts/estilo.mjs usar <id>` (grava no `SERIE.md`).
- Só num vídeo: `"estilo": "<id>"` no `episodio.json` dele (ou `--estilo <id>` no `novo-video.mjs`).
- Dá para trocar depois: o motor redesenha tudo no estilo novo. Cenas já escritas podem pedir ajuste de
  posição se a base mudar (chapado e contorno usam áreas diferentes do quadro).

## Regras
- Estilo inspirado em referência copia jeito e cores, nunca personagem, logo ou arte do outro criador.
- Marca do aluno: só a marca dele. Logo de terceiros não.
