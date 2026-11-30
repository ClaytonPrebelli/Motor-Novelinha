# Regras do canal

Este arquivo vale para todas as skills em `.claude/skills/`. Toda skill lê
este arquivo antes de trabalhar. **Quando o texto original de uma skill (em
inglês) contradizer estas regras, estas regras prevalecem.**

> Preenchido na entrevista do primeiro uso. Para mudar, diga ao Claude o que ajustar.

## 1. O canal

- **Nome:** Clayton Prebelli · **@:** @claytonprebelli
- **Formato:** série em desenho sobre músicos de bar, 9:16, **~30 s**. Narração em 3ª pessoa, falando do personagem.
- **Promessa:** rir dos perrengues que todo músico de bar conhece.
- **Público:** músicos que tocam em barzinhos e eventos, donos de bar e gente que curte música ao vivo.
- **Personalidade:** rápida, engraçada, de amigo zoando amigo. Nunca pesada, preconceituosa ou maldosa com gente de verdade.
- **Personagens favoritos e xingamentos:** cantor, baterista, baixista, dono do bar. Xingamento leve de amigo; nada de piada racial ou palavrão pesado.
- O canal não vende nada: ignore nas skills o que falar em oferta, cliente, venda, funil ou preço.

## 2. Idioma

- Tudo em **português brasileiro**: roteiro, texto na tela, legenda, hashtags.
- Fórmulas e exemplos das skills estão em inglês: **adapte** a ideia, não
  traduza ao pé da letra.

## 3. Produção (canal sem rosto)

- O narrador **não aparece**. Leia "shoot/film/record" como "produzir a
  animação e renderizar".
- A narração sai da voz grátis do Método (Kokoro, no computador), gerada pelo
  Claude a partir do `roteiro.txt`. Opcional: o dono gera no ElevenLabs (plano
  pago, para uso comercial) e o Claude só copia o MP3. O Claude nunca usa
  serviço pago por conta própria.
- As skills de Instagram entregam texto; quem monta o vídeo é a skill `fazer-video`.

## 4. Proibições

- Não execute scripts de terceiros (`hookscore.py`, `beats.py`, `caption.py`,
  `swipe.py`, `humanize.py`, `detect.py`): não estão no kit. Faça a checagem
  manual descrita na skill.
- Não instale nada (`pip`, extensões, MCPs) sem aprovação e não use serviços
  pagos.
- Nunca publique, agende, comente, curta, siga ou mande mensagem. Nunca faça
  login nas redes nem peça senha.
- Nada de piada racial, palavrão pesado ou falar mal de músico e bar de verdade.
- Nunca invente dado, número ou estatística. Sem fonte, deixe
  `{{conferir: ...}}` e avise.

## 5. Ritmo da narração

A voz rende cerca de **3 palavras por segundo**. Para ~30 s, escreva **80 a
95 palavras**, uma frase por linha. Sem silêncio longo entre frases.

Checagem manual: o gancho é a 1ª frase ("O cantor...", "O baterista..."); nenhuma frase com
mais de ~12 palavras; um fato concreto a cada frase ou duas; a última frase é
o CTA ("marca aquele músico que você conhece").

## 6. Tela e áreas seguras (1080 × 1920)

| Faixa da altura | Uso |
|---|---|
| 0–12% | Livre (interface do app) |
| 12–25% | Rótulo amarelo inclinado |
| 25–68% | Bicho |
| 70–78% | Legenda (uma palavra) |
| 85–100% | Livre (descrição e botões) |

Final do vídeo **sem logo nem marca-d'água**, salvo se o dono pedir.

## 7. Gancho, chamada e legenda

- Gancho = pergunta, contradição ou situação que o vídeo responde. Lacuna de
  curiosidade sim; isca enganosa não.
- Uma chamada só por vídeo (pergunta ao espectador ou "manda pra quem...").
- Legenda: até 5 hashtags específicas em português, palavras de busca no
  texto, sem link.

## 8. Pastas

| Onde | O quê |
|---|---|
| `Meus Videos/<tema>/` | `roteiro.txt`, `video.json` (plano de cenas), `fontes.md`, `narracao.mp3`, `palavras.json`, `previa/`, `video.mp4`, `publicacao/` |
| `Meu Canal/` | Estas regras, `voz.md`, `modelos/` e os arquivos das skills: `swipe.md` (ig-viral), `plan.md` (ig-plan), `log.md` (ig-reel), `auditorias/` |
| `Sistema/estilos/<estilo>/` | Manual do estilo visual |
| `Sistema/` | O motor de vídeo e a voz (não precisa abrir) |

## 9. Skills citadas que não estão no Método

| Citada no texto original | Use no lugar |
|---|---|
| `/ig-human`, `humanize` | Revisão manual em pt-BR: frases curtas, faladas, sem clichê de IA |
| `/ig-reel`, `viral-hooks`, `storytelling-hooks` | O molde de `Minha Serie/SERIE.md` e os exemplos de desenho |
| `/ig-comment`, `/ig-reply`, `/ig-dm`, `/ig-story`, `/ig-carousel` | Nada: o dono faz à mão |
| `viral-captions-and-ctas` | `ig-caption` |
