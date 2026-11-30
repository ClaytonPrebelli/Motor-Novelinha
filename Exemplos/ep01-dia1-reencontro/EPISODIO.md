# Imagenópolis, Dia 1: Trocado por um rico (exemplo aberto)

A estreia do Imagenópolis no estilo **contorno grosso expressivo**, aberta para você estudar e renderizar
logo na primeira conversa. Diga ao Claude: **"renderiza o exemplo do Imagenópolis"**. Em 1 a 3 minutos sai
`saida/video.mp4`.

| Campo | Valor |
|---|---|
| Série | Imagenópolis (`serie/SERIE.md`, `"estilo": "contorno"`, personagens em `serie/personagens/`) |
| Duração | 44,8 s, 15 falas, 155 palavras |
| Voz | ElevenLabs (vozes do canal original), já pronta em `audio/voz.mp3`. Tempos de palavra em `audio/palavras.json` |
| Voto do dia | BARBA ou TRAMPO (uma palavra) |
| Conta (fictícia) | R$ 4,50 |

## De onde vieram os números
`trinta dias`, `R$ 4,50` e a tabela de R$ 1,00 a R$ 4,00 são da história e da regra do jogo (ficção
declarada: "dinheiro fictício, história interativa" na bio e na legenda). Nenhuma métrica real aparece no
vídeo. O resultado real do episódio está no `serie/SERIE.md`, com fonte e data.

## A estrutura (copie para a sua série)
| Fala | Quem | Função |
|---|---|---|
| l01 | narrador | **Gancho** em lembrança: a perda e o prazo ("só tem trinta dias") |
| l02 | narrador | "Olha pro Renato": corte seco para o presente |
| l03 a l05 | narrador | O fundo do poço, com provas na tela (lupa no colchão, na louça, na barba, saldo do banco) |
| l06 | narrador | O gatilho: chega uma mensagem |
| l07 | patricia | A pressão (a boca dela mexe sozinha no retrato) |
| l08 | sofia | O motivo emocional |
| l09 | renato | A promessa do protagonista ("vou chegar lá outro homem") |
| l10 a l11 | narrador | A regra do placar: o público manda |
| l12 | narrador | A pergunta do voto |
| l13 a l14 | narrador | Opção A e opção B, cada uma com o que muda |
| l15 | narrador | **CTA**: "Comenta uma palavra" |

## As cenas (`cenas.js`) e o que é do estilo contorno
Lembrança na rua da mansão (filtro frio e etiqueta), kitnet com câmera que anda (`M.cameraEm`), whip pan com
borrão em cada troca (`M.whipPan`), lupa com círculo tracejado (`M.lupa`), quadro com a mansão (`M.quadro`),
saldo do banco (`M.saldo`), celular vibrando (`M.notificacao`), conversa com áudio e retrato redondo
(`M.conversa`, `M.retrato`), zoom no espelho rachado (cenário `banheiro`), tabela com as linhas que valem
mais em destaque (`M.tabelaPlacar` com selo), pergunta do voto e tela dividida em duas metades coloridas com
o Renato em duas versões (variantes `arrumado` e `trampo` do mesmo personagem).

## Diferenças para o vídeo publicado
- Legenda e textos na fonte Anton e Archivo Black (livres, OFL) no lugar de Impact e Arial Black.
- Destaque da legenda em azul quando um personagem fala (no publicado era sempre amarelo).
- Sons e trilha sintetizados pelo próprio motor (o publicado usou efeitos da ElevenLabs).
- Cartões sem o separador "·" ("CONVITE VIP DO CLUBE", "SALDO NO APP DO BANCO").
- Nenhum arroba aparece no vídeo. Na sua série, comentário na tela usa nome inventado.

## Paradas de aprovação (como foi no canal)
- [x] 1. Roteiro aprovado
- [x] 2. Look aprovado (folha de contato)
- [x] 3. Corte final aprovado
