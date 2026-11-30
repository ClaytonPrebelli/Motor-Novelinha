---
name: copiar-referencia
description: Estuda um vídeo viral que o aluno quer usar de modelo (link do Instagram, TikTok ou YouTube, ou um vídeo salvo no computador) e transforma o formato dele no molde do canal do aluno. Use quando o aluno colar um link de vídeo ou perfil, disser "quero fazer igual a esse", "copia o formato desse vídeo", "olha esse perfil", "quero um canal assim", ou mandar um arquivo de vídeo de outra pessoa.
---

# Copiar o formato de um vídeo viral

O aluno escolhe um vídeo que está viralizando e quer fazer algo no mesmo jeito.
Você estuda o vídeo de verdade (imagem, fala, ritmo) e devolve um molde que ele
consegue usar. **Copiamos o formato, nunca o vídeo:** personagem, marca, nome
da série, arte e texto do outro criador ficam de fora.

Fale simples, um passo por vez. O aluno não roda nada; você roda.

## 1. Pegue o vídeo

- **Link de um vídeo** (reel, TikTok, Shorts): use direto.
- **Link de um perfil:** peça o link do vídeo do perfil que ele mais quer imitar
  (o que tem mais visualizações). Um vídeo por vez.
- **Arquivo:** se ele já salvou o vídeo, peça para arrastar para a pasta
  `Referencias` e use o caminho do arquivo.

## 2. Baixe e estude

Na primeira vez com link, o baixador ainda não existe
(`Sistema/ferramentas/yt-dlp.exe`). Peça licença antes, com estas palavras:

> Para baixar vídeos pelo link eu preciso instalar um programa gratuito, o
> yt-dlp (uns 18 MB). Posso instalar?

Com o "sim", rode `node Sistema/motor/scripts/referencia.mjs baixador`.

Depois:

```bash
node Sistema/motor/scripts/referencia.mjs "<link ou caminho do arquivo>" <nome-curto>
```

Leva de 1 a 4 minutos. O script cria `Referencias/<nome>/` com `video.mp4`,
`gancho/` (4 fotos por segundo nos 3 primeiros segundos), `quadros/` (uma foto
a cada 2 segundos), `fala.txt` (a fala com o tempo) e `dados.json` (duração,
cortes, palavras por minuto).

Se a rede não deixar baixar (o Instagram às vezes pede login), explique e peça
o vídeo salvo no computador ou um link do TikTok ou do YouTube. **Nunca** peça
a senha da rede social nem faça login por ele.

## 3. Assista e escreva a análise

Abra **todas** as fotos de `gancho/` e de `quadros/`, leia `fala.txt` e
`dados.json`. Não tire conclusão visual só pela fala. Escreva
`Referencias/<nome>/ANALISE.md` com:

1. **Gancho (0 a 3 s):** o que aparece na tela, o que é dito, o texto escrito.
2. **Estrutura:** as partes do vídeo com o tempo de cada uma.
3. **Ritmo:** duração, um plano novo a cada quantos segundos, palavras por minuto.
4. **Visual:** estilo (3D, desenho, filmagem), câmera, cores, legenda (posição,
   cor, quantas palavras por vez).
5. **Voz e som:** narrador ou personagem, tom, música.
6. **Fecho:** o pedido do final (marcar, compartilhar, seguir, comentar).
7. **Por que funciona:** 3 motivos curtos.
8. **O molde:** a estrutura em uma página, com lacunas para preencher.
9. **O que não copiar:** personagens, nomes, marca, artes e frases do criador.

Mostre ao aluno um resumo de 5 linhas e o molde.

## 4. Leve para o canal dele

Guarde o molde em `Meu Canal/molde.md` e diga com sinceridade o que dá para
fazer hoje:

Escolha o modo pelo visual da referência (item 4 da análise):

- **3D** (bicho ou "você é um ___", cena 3D): **modo 3D**, skill `fazer-video`
  seguindo o molde (duração, ritmo, gancho, fecho).
- **Desenho 2D** (cartoon, contorno, papel recortado, anime, massinha, quadrinho,
  história narrada, curiosidade, esquete, série com voto): **modo desenho**.
  Se o traço for diferente dos estilos que já existem, rode a skill
  `desenho-estilo` com `--de-referencia <nome>` (mostra o look antes); depois a
  skill `desenho-video` seguindo o molde.
- **Outro tema em 3D** (objeto, comida, profissão, lugar): adapte com um bicho
  como personagem, crie um bicho novo (30 a 90 minutos) ou faça em desenho 2D,
  que desenha qualquer coisa.

Nunca prometa um visual que o motor não faz. Antes do render, mostre a prévia.
As regras do Método continuam valendo: fato verdadeiro (com fonte se não for
básico), sem logo, sem pessoa real, sem piada racial.
