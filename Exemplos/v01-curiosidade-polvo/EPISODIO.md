# O polvo tem 3 corações (exemplo aberto de vídeo avulso)

Curiosidade de 10 s, sem HUD, sem placar e sem voto, num estilo novo (papel recortado) criado por descrição.
Nenhum personagem pronto: o polvo e o fundo do mar foram desenhados do zero no `cenas.js`.
Diga ao Claude: **"renderiza o exemplo do polvo"**. Em menos de 1 minuto sai `saida/video.mp4`.

| Campo | Valor |
|---|---|
| Formato | curiosidade (`episodio.json`, `"formato": "curiosidade"`) |
| Estilo | `papel-recortado` (`serie/estilos/papel-recortado.json`, preset `papel`) |
| Duração | 9,8 s, 4 falas, 28 palavras |
| Voz | grátis do motor (Kokoro, `pm_alex`), com pausas antes das falas 2, 3 e 4 (`episodio.json`, `pausas`) |

## Como foi feito (o mesmo fluxo de qualquer vídeo)
1. `node Sistema/motor/scripts/estilo.mjs novo papel-recortado --preset papel --titulo "papel recortado colorido"` e `estilo.mjs look papel-recortado` (look aprovado).
2. `node Sistema/motor/scripts/novo-video.mjs v01-polvo --formato curiosidade --titulo "O polvo tem 3 corações"`.
3. Roteiro de 4 falas (gancho, explicação, detalhe surpresa, fecho com pergunta).
4. Voz grátis, `cenas.js` com `M.novoCenario('fundo-do-mar')`, a função `polvo()` e os cartões `M.manchete`,
   `M.selo` e `M.balao`; prévia, render e capa.

## Fontes do fato
Fato de biologia básica (polvos têm dois corações que bombeiam o sangue para as brânquias e um que bombeia
para o corpo; o sangue é azul por causa da hemocianina). Antes de publicar um vídeo assim, anote aqui o link
de uma fonte confiável (enciclopédia, museu ou universidade) e a data em que leu.

Exemplo do Método, para estudo. Não publique como se fosse seu.
