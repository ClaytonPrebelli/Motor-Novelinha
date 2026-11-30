---
name: desenho-serie
description: Monta a série ou o canal do aluno conversando (formato: série interativa ou vídeos avulsos; o estilo visual entre os 2 do Método ou um estilo novo, premissa "30 dias para X", personagem, prazo, dinheiro fictício, tabela do placar, HUD, CTA "comenta A ou B") e grava em Minha Serie/SERIE.md. Use quando o aluno disser "quero criar minha série", "minha premissa", "muda o placar" ou quando SERIE.md ainda tiver "configurada": false.
---

# Criar a série

Uma pergunta por vez, com 2 ou 3 sugestões prontas para ele escolher. Nada de formulário.
Modelos prontos para mostrar: `Exemplos/ep03-dia3-vizinha/serie/SERIE.md` (Fogão da Jé, estilo chapado) e
`Exemplos/ep01-dia1-reencontro/serie/SERIE.md` (Imagenópolis, estilo contorno).

## A conversa (nesta ordem)

- **Antes de tudo: série ou vídeos avulsos?** A série interativa ("30 dias para X", voto A ou B, placar) faz o público
   voltar para ver o resultado do voto. Quem quer só vídeos soltos (curiosidade, histórias, esquetes) grava
   `"formato": "avulso"` no json, escolhe o estilo (passo 0), cria os personagens que quiser e pula os passos
   1 a 7: cada vídeo sai pela skill `desenho-video`. Mandou um vídeo de referência? Skill `copiar-referencia` antes.
0. **O estilo** (pergunte primeiro e MOSTRE os dois antes de pedir a escolha):
   - Abra com Read as duas folhas de contato e mostre ao aluno, uma depois da outra:
     `Exemplos/ep03-dia3-vizinha/saida/contact-sheet.png` (cartoon chapado, o do Fogão da Jé) e
     `Exemplos/ep01-dia1-reencontro/saida/contact-sheet.png` (contorno grosso expressivo, o do Imagenópolis).
     Se alguma não existir, gere antes: `node Sistema/motor-2d/scripts/render.mjs exemplos/<pasta> --previa`.
   - Explique em uma linha cada: **chapado** é leve e alegre (contorno fino, cores chapadas, HUD de pílulas);
     **contorno** é dramático (contorno grosso, rosto com olheira e suor, whip pan, lupa, legenda grande,
     HUD `DIAS RESTANTES` · `VIRADA %` · `CONTA R$`, tela final em duas metades coloridas).
   - Dica: história de superação com drama (família, separação, dívida) combina com **contorno**; história
     de negócio pequeno e humor combina com **chapado**. A decisão é do aluno.
   - Quer outro visual (papel recortado, massinha, anime, cores da marca, parecido com uma referência)? Skill
     `desenho-estilo`: ela cria o estilo, mostra o look e grava o id dele aqui.
   - Grave em `"estilo": "chapado"`, `"estilo": "contorno"` ou o id do estilo novo. Dá para trocar depois: o motor redesenha tudo
     no outro estilo, mas as cenas já escritas podem precisar de ajuste de posição.
1. **O objetivo** ("30 dias para ___"): algo concreto, que dá para medir e que o público entende em 2 segundos.
   Sugestões: abrir uma marmitaria, sair do aluguel, abrir uma barbearia, montar um food truck, pagar a
   dívida da mãe. Começa do zero: o personagem tem pouco ou nenhum dinheiro.
2. **O personagem principal**: nome curto, quem é, por que começa do zero. Ele terá um filho, amigo ou
   parente que faz a pergunta do público? E um vilão (vizinha, cunhado, concorrente)? 2 a 4 personagens bastam.
3. **O prazo**: 30 dias é o padrão (o HUD mostra `DIA N DE 30`).
4. **O dinheiro (fictício)**: caixa inicial (R$ 0,00 é o mais forte) e a meta (quanto custa o objetivo,
   com fonte real se der). Explique: o dinheiro é de mentira, é placar de apoio, e isso vai na legenda.
5. **A tabela do placar**: quanto vale cada ação. Sugira a padrão (seguiu R$ 1,00, curtiu R$ 0,10,
   comentou R$ 0,25, salvou R$ 1,00, compartilhou R$ 2,00) e explique que dá para mudar no meio da série
   como "regra nova" (vira episódio).
6. **O HUD**: no chapado, nome curto na pílula (até ~18 letras) e o rótulo da barra (MARMITARIA, BARBEARIA,
   META). No contorno, o rótulo da barra (VIRADA, OFICINA, META) e o do saldo (CONTA, CAIXA, COFRE).
7. **O voto**: todo episódio termina com "Comenta A ou B". Combine o tom das opções (duas saídas com risco).

## Gravar

- Atualize o texto de `Minha Serie/SERIE.md` (troque todos os `{{...}}`).
- Atualize o bloco ```json no fim (o motor lê só ele): `configurada: true`, `formato` (`serie` ou `avulso`), `estilo`, `nome`, `premissa`,
  `protagonista` (id do personagem), `totalDias`, `caixaInicial`, `meta: {rotulo, valor}`, `placar`,
  `hud.nome` (MAIÚSCULAS), `hud.rotuloBarra`, `hud.rotuloCaixa`, `cenarios` (os 3 ou 4 lugares da série:
  no chapado `cozinha`, `rua`, `quarto`, `loja`, `sala`...; no contorno `kitnet`, `mansao`, `banheiro`,
  `barbearia`, `cidade`, que aguentam zoom e pan; cenário novo o Claude desenha), `narrador.gratis`.
  JSON válido: aspas duplas, sem vírgula sobrando.
- Em seguida chame a skill `desenho-personagem` para cada personagem (o protagonista primeiro).

## Regras
- Não prometa viral nem renda. O objetivo do personagem é ficção; o dinheiro é fictício.
- Nada de pessoa real como personagem sem autorização por escrito dela.
- Texto público sem travessão, frases curtas.
