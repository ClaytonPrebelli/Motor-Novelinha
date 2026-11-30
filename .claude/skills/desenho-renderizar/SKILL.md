---
name: desenho-renderizar
description: Renderiza o episódio em vídeo 1080x1920 30 fps com voz, trilha e efeitos a -14 LUFS, gera a folha de contato e a capa, e confere tudo antes de entregar (parada 3, corte final). Use quando o aluno disser "renderiza", "faz o vídeo", "a capa", "abaixa a música" ou "renderiza o exemplo".
---

# Renderizar

## Vídeo
`node Sistema/motor-2d/scripts/render.mjs <ep>` (exemplos: `exemplos/ep03-dia3-vizinha`, `exemplos/ep01-dia1-reencontro`).
Leva de 30 s a 3 min. Sai `saida/video.mp4` (1080x1920, 30 fps, H.264, áudio AAC) e `saida/contact-sheet.png`.
O final mostra o volume: o alvo é **-14 LUFS** e pico real abaixo de **-1 dBTP**.

Só um pedaço (para conferir rápido): `--de 10 --ate 18` (sai `saida/trecho.mp4`).
Só a folha de contato: `--previa`. Computador lento: `--trabalhos 2`.

## Capa
`node Sistema/motor-2d/scripts/capa.mjs <ep>` gera `saida/capa.png` (1080x1920) e `saida/capa-4x5.png`
(o miolo que aparece na grade do perfil, y 285 a 1635). A capa vem da função `capa` do `cenas.js`;
sem ela, o motor monta uma capa padrão. Capa boa de série: rosto grande com emoção, `DIA N DE 30`, o número do
caixa e 2 ou 3 palavras do conflito. Vídeo avulso: a capa padrão usa o `titulo` do `episodio.json` grande, sem
DIA N nem caixa (`"capa": { "titulo": "...", "subtitulo": "...", "cenario": "...", "personagem": "id" }` muda).

## Conferir antes de mostrar (sempre)
1. Abra `saida/contact-sheet.png` com Read. Procure: selo ou legenda tampando rosto, texto cortado,
   cena vazia, HUD em cima de selo, personagem fora do quadro. Conserte no `cenas.js` e renderize de novo.
2. Volume dentro do alvo (a mensagem do render mostra).
3. Abra a capa com Read.

## Som
- Trilha alta ou baixa: `SERIE.md` (json), `volumeTrilha` (1.0 padrão; 0.7 mais baixa), ou só no episódio:
  `episodio.json`, `volumeTrilha`. Depois: `node Sistema/motor-2d/scripts/mixar.mjs <ep>` (refaz só o som).
- A trilha "padrao" muda com o estilo: alegre (`trilha`) no chapado, tensa (`trilha-drama`) no contorno.
  Dá para escolher a outra: `"trilha": "trilha-drama"` no json da série ou no `episodio.json`.
- Sem trilha: `"trilha": false` no `episodio.json`. Trilha própria: arquivo em `Minha Serie/sons/` e
  `"trilha": "nome-do-arquivo"` no json da série. Use só música que o aluno tem direito de usar.

## Entregar (PARADA 3)
Mostre onde está o vídeo e a capa, a duração e o volume. Pergunte "aprovado ou quer mudar algo?".
Você nunca publica: o aluno posta pelo app, no horário da série.
