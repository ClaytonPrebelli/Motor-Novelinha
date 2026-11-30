# Perrengues do Cleitinho, Dia 2: O chiado disfarçado

| Campo | Valor |
|---|---|
| Série | Perrengues do Cleitinho (`Minha Serie/SERIE.md`, personagens em `Minha Serie/personagens/`) |
| Voto de ontem | ACEITA venceu (8 votos A, 0 votos B, 1 comentário com A e B) |
| Voto do dia | ARRUMAR ou TROCAR (TROCAR venceu: 6 votos a 0) |
| Estilo | `cleitinho-suave` (amostra aprovada; traço fino, textura leve, sombra macia) |
| Caixa (fictício) | R$ 132,00 → R$ 432,00 (R$ 132,00 da caixinha + R$ 300,00 de cachê) |
| Duração | 17 falas, 153 palavras, 55,0 s (voz do ElevenLabs fornecida pelo aluno, tempos pelo Whisper) |

## De onde vêm os números do placar
O aluno colou os comentários e leu os números do painel do Instagram em 26/11/2026:
curtidas 13, comentários 17, salvamentos 3, compartilhamentos 7.
Seguidores novos não foram informados, então `seguiu` não entrou no extrato.
Curtida vale R$ 1,00; comentário R$ 2,00; salvamento R$ 5,00; compartilhamento R$ 10,00.
Tudo isso é caixinha de comentários, só placar de apoio.
O cachê de R$ 300,00 do show avulso entra no caixa na fala 6 e soma com a caixinha: 132 + 300 = 432.
Os preços de R$ 25,00 para arrumar o cabo e R$ 70,00 para comprar um novo foram dados pelo aluno em
26/11/2026. São valores da história, não orçamento real.
Os votos do Dia 1 estão em `Meus Videos/ep01-dia1/votos/RESULTADO.md`.
O aluno colou os comentários do Dia 2 e leu o painel do Instagram em 27/11/2026: curtidas 14,
comentários 14, salvamentos 6, compartilhamentos 2. Isso deu R$ 92,00 em caixinha de comentários.
Seguidores novos não informados. TROCAR venceu com 6 votos; resultado em `votos/RESULTADO.md`.

## Personagens
Seu Beto (`personagens/dono-do-bar.json`) é o dono do bar da esquina onde Cleitinho tocou no Dia 1.
Seu Arnaldo (`personagens/arnaldo.json`) é dono de **outro** bar. O visual dele, roupa social, camisa
preta, cabelo curto e pele branca, serve para criar o personagem e não aparece como fala no roteiro.

## Cenários novos deste episódio
Criados em `cenas.js` com `M.novoCenario`: `bar-beto` (bar quente do Dia 1), `bar-arnaldo` (outro bar,
mais frio e moderno) e `palco-chiado` (palco com cabo, caixas de som e foco de luz). Eles usam degradês,
sombras macias e linhas de piso convergentes para dar profundidade sem virar 3D.

## Paradas de aprovação
- [x] 1. Roteiro aprovado (roteiro.txt)
- [x] 2. Look aprovado (saida/contact-sheet.png)
- [x] 3. Corte final aprovado (saida/video.mp4)

## Registro
26/11/2026: votos do Dia 1 contados no modo manual; A venceu; caixa fechou em R$ 132,00.
26/11/2026: roteiro do Dia 2 refeito com voto e caixinha no começo, Seu Beto no bar da esquina,
Seu Arnaldo em outro bar e as duas saídas para o cabo.
26/11/2026: voz grátis gerada (45,4 s) e prévia renderizada em `saida/contact-sheet.png`.
26/11/2026: extrato ajustado para mostrar R$ 132,00 e cachê de R$ 300,00 somado ao caixa (R$ 432,00).
26/11/2026: folha de contato completa gerada de novo em `saida/contact-sheet.png`.
26/11/2026: vídeo final renderizado (45,4 s, 1362 quadros, -14 LUFS, pico -1,4 dBTP) e capas geradas.
26/11/2026: corte final aprovado; aluno regravou a voz no ElevenLabs e já colocou em `audio/voz.mp3`.
26/11/2026: tempos refeitos com `--so-tempos`; vídeo re-renderizado (55,1 s, -14,1 LUFS, pico -1,3 dBTP).
26/11/2026: falas l04 e l05 reforçadas em 1,5x na mixagem (`ganhos` no episodio.json); som refeito sem gerar voz nova.
26/11/2026: l05 "Ninguém percebeu..." passou de narrador para Cleitinho, como gravado pelo aluno; vídeo re-renderizado.
27/11/2026: votos e caixinha do Dia 2 contados no modo manual; TROCAR venceu; caixa fechou em R$ 524,00.
