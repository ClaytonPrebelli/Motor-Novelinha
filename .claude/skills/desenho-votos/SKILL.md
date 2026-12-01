---
name: desenho-votos
description: Conta os votos "A ou B" dos comentários do episódio (colados pelo aluno ou lidos pela API do Instagram dele, opcional), aplica a tabela do placar às métricas (curtidas, comentários, salvamentos, compartilhamentos e seguidores novos) e monta o extrato do próximo dia (dinheiro fictício). Use quando o aluno disser "conta os votos", "quem ganhou", "monta o extrato", "lê os comentários" ou "quanto entrou no caixa".
---

# Contar os votos

## 1. Os comentários (escolha um caminho)
**Colar (padrão, funciona para todo mundo):**
- Peça para o aluno abrir o Reel no computador (instagram.com), rolar até carregar todos os comentários,
  selecionar tudo com o mouse, copiar e colar aqui no chat. Você grava em `<ep>/votos/comentarios.txt`.
  Pode vir bagunçado (nome, "2 h", "Responder"): o contador entende.
- No celular: ele pode mandar prints da lista de comentários. Você lê os prints e escreve um comentário
  por linha no `comentarios.txt` (`nome: texto`).

**API do Instagram (opcional, conta profissional do aluno):**
- O aluno gera o token da conta dele (API do Instagram com login do Instagram) e cola no `.env` dele:
  `IG_ACCESS_TOKEN=...`. Nunca peça o token no chat. Se o token for de Facebook Login, ele também cola
  `IG_API_BASE=https://graph.facebook.com/v24.0` (ou a versão que o app dele estiver usando).
- `node Sistema/motor-2d/scripts/votos.mjs <ep> --api <id_do_reel>` lê os comentários e as caixinhas
  do Reel (curtidas, comentários, salvamentos e compartilhamentos). Só leitura: nunca comenta nem publica.
- Seguidores novos: a API devolve o total de seguidores. O contador guarda a base em
  `Minha Serie/votos/seguidores-base.json` e, na próxima leitura, conta a diferença. Na primeira vez
  ele avisa que ainda não tem `seguiu`; se o aluno tiver o número do Insights, passe `--metricas "seguiu=N"`.

## 2. As métricas do placar
Sem API, peça os números do Insights do Reel e do perfil desde o episódio anterior: seguidores novos,
curtidas, comentários, salvamentos, compartilhamentos. Com `--api`, eles vêm sozinhos, menos `seguiu`
quando ainda não existe base. Anote no `EPISODIO.md` **de onde e quando** leu.

## 3. Rodar
`node Sistema/motor-2d/scripts/votos.mjs <ep> --metricas "seguiu=2,curtiu=18,comentou=13,salvou=3,compartilhou=0"`
Sai `votos/RESULTADO.md` (tabela do voto, vencedor, extrato) e `votos/resultado.json`.
Cada linha que tem só a opção A (ou só a B) é um voto; linha com as duas não conta. Quando dá para saber
quem comentou, o resultado mostra também as contas diferentes (mais justo que só os votos).

## 4. Mostrar e usar
- Mostre ao aluno: vencedor, porcentagem, caixa de ontem e caixa novo. Empate: ele decide e o episódio conta.
- O script já grava a caixinha no livro-caixa (`Minha Serie/caixa.json`) como lançamento do dia do episódio.
  Se rodar de novo com métrica corrigida, ele **atualiza** o mesmo lançamento, não duplica.
- Confira: `node Sistema/motor-2d/scripts/caixa.mjs saldo <dia>` e `caixa.mjs abertura <dia+1>`.
- Atualize a **bíblia** (`Minha Serie/BIBLIA.md`): linha do tempo do dia (voto, resultado, caixa) e fios fechados.
  A caixinha entra na abertura do episódio seguinte, nunca no meio do episódio que já foi publicado.
- O próximo episódio (`novo-episodio.mjs ... --dia <dia+1>`) pega a abertura do livro sozinho.
  Para o HUD do próximo episódio subir na hora certa, rode `caixa.mjs aplicar <dia+1>` depois de escrever o roteiro.
- No `cenas.js`, `M.extrato` e `M.placarVoto` mostram os números na tela. O cartão do extrato do dia anterior
  pode citar a caixinha; dinheiro de história só aparece na cena que justifica.
- No vídeo, nunca mostre o arroba de quem comentou sem autorização: use nome inventado.
- O dinheiro é fictício: repita isso na legenda do post.
