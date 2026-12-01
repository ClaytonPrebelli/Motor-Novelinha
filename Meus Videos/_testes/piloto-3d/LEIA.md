# Piloto 3D: A aposta do Arnaldo

Teste do motor novo (`Sistema/motor`, estilo `novelinha`), não é episódio para publicar.

- Falas `l01` a `l05` do Dia 5, 19,8 s, com Cleitinho e Arnaldo no bar do Beto.
- Áudio: o `voz.mp3` atual do Dia 5, cortado em 19,8 s.
- **Erro conhecido:** o `l02` ainda diz "mil quatrocentos e vinte e um" com o caixa em
  R$ 921. O HUD mostra 921; a voz será refeita no F3 (ElevenLabs).

## Como mexer

- `cenas3d.json`: quem entra, em que marca do palco, qual ação e qual tomada.
  Marcas do bar: `esq`, `dir`, `centro`, `balcao`, `porta`.
  Tomadas: `geral`, `duplo-medio`, `close`, `sobre-o-ombro`, `plongee`,
  `contra-plongee`, `inserto`.
- `elenco.json`: gerado a partir de `Minha Serie/personagens/*.json` pelo script
  `Sistema/motor/scripts/piloto-3d.mjs`. Mudou o personagem? Rode o script de novo.
- `audio/falas.json`, `audio/palavras.json`, `audio/voz.mp3`: cópia do Dia 5.

## Como conferir

```
cd Sistema/motor
node scripts/conferir-enquadramento.mjs _testes/piloto-3d
node scripts/trecho.mjs _testes/piloto-3d 171 252 0.5
node scripts/quadros.mjs _testes/piloto-3d 60 100 280 450 550
node scripts/renderizar.mjs _testes/piloto-3d
```

As fotos saem em `review/`; o vídeo em `video.mp4` (20,4 s, 1080x1920, 30 fps,
2,7 MB). Render do piloto: 1,6 min.

## O que olhar

- O Cleitinho e o Arnaldo se mexem o tempo todo (respiração, piscada, peso do
  corpo, mão que pontua a frase).
- A boca abre e fecha junto com as palavras.
- Cada fala tem um enquadramento diferente; o inserto do bar empurra para o balcão.
- HUD no alto (dia, caixa, bares) e legenda embaixo, sem cobrir rosto nem pés.
- A caixa mostra R$ 921 do começo ao fim, porque o evento de +500 só acontece
  na `l07`, que ficou fora deste corte.
