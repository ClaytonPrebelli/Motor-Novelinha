---
name: fazer-video
description: >-
  Conduz a produção de um reel "Você é um ___" do começo ao fim no Método 3D
  Viral: tema, roteiro, plano de cenas com o bicho 3D, voz grátis (ou a do
  ElevenLabs que o aluno baixou), legenda, prévias, render e capa. Use quando
  o aluno disser "quero fazer um vídeo", "você é um ___", "próximo vídeo",
  "continuar o vídeo", "renderizar", "pega a voz", "baixei a narração", ou
  qualquer pedido de produção de vídeo.
argument-hint: "[bicho ou tema]"
---

# fazer-video: do tema ao MP4

Você conduz um **iniciante absoluto**. Português simples, um passo por vez, e
**você** roda todos os comandos (da pasta do Método, sem `cd`). Se `node` não
for encontrado e existir `Sistema/node/node.exe`, use esse caminho no lugar.

## Antes de começar

1. Motor instalado? (existe `Sistema/motor/node_modules`). Se não, skill `preparar`.
2. Leia `Sistema/estilos/bicho/ESTILO.md` e `Meu Canal/regras-canal.md` e
   `Meu Canal/voz.md`. Se ainda tiverem `{{...}}`, faça a entrevista curta
   (até 5 perguntas, uma por vez) e preencha.
3. Vídeo em andamento? Veja o que já existe em `Meus Videos/<tema>/` e siga
   pela tabela.

| Existe na pasta | Próximo passo |
|---|---|
| nada | 1 |
| `roteiro.txt` sem aprovação | 2 |
| roteiro aprovado, sem cenas no `video.json` | 3 |
| cenas, sem `narracao.mp3` | 4 |
| `narracao.mp3`, sem `palavras.json` | 5 |
| `palavras.json`, sem `video.mp4` | 6 e 7 |
| `video.mp4` aprovado | 8 |

## 1. Tema

O formato é **"Você é um ___"**: o espectador é chamado de bicho como amigo
zoando amigo (vaca, cobra, jumento, piranha, gambá, lesma...) e o vídeo prova,
com fatos reais do bicho, que o apelido é quase um elogio. Sem ideia? Ofereça
5 bichos com xingamento popular. Crie a pasta:

```bash
node Sistema/motor/scripts/novo-video.mjs "voce-e-um-<bicho>"
```

## 2. Roteiro (~30 s)

Molde (veja `Exemplos/gamba/roteiro.txt` e `Exemplos/traira/roteiro.txt`):

1. **Gancho, já na 1ª palavra:** "Você é um(a) <bicho> <xingamento>."
2. **"Mas..."**: o lado bom que ninguém conhece.
3. **3 a 5 fatos reais**, cada um com um trocadilho ou comparação humana
   ("Pochete e mochila ao mesmo tempo", "Igual você no sofá depois do almoço").
4. **Virada:** o fato mais impressionante.
5. **Fecho com CTA único:** "Manda pra um(a) <bicho> que você conhece" ou
   "Marca aquele(a) <bicho>".

Regras:
- **80 a 95 palavras**, frases curtas, **uma frase por linha** (cada linha vira
  uma cena e a voz respira entre elas).
- Fato básico e conhecido não precisa de fonte. **Número ou fato pouco
  conhecido** vai com link em `fontes.md`. Sem prova, não use. Nunca invente.
- Espécie certa. Humor de amigo pra amigo; nada de piada racial.
- Números por extenso quando a voz precisar ler ("três mil").
- Sem emoji, sem título, sem marcação no `roteiro.txt`: só o que é falado.

Mostre o roteiro e pergunte: "Quer mudar alguma coisa ou posso seguir?".

## 3. Plano de cenas (`video.json`)

**Uma cena por linha do roteiro** (troca de plano a cada 2 a 3 s), às vezes
duas numa linha longa. Molde completo em `Exemplos/gamba/video.json`.

```json
{
  "estilo": "bicho",
  "titulo": "Você é um gambá",
  "bicho": "gamba",
  "cenas": [
    { "tipo": "gancho", "texto": "Gambá fedido", "destaque": "fedido", "acao": "fedido" },
    { "tipo": "frase", "comeca": "Mas pelo menos", "texto": "Amigável", "destaque": "amigável", "acao": "amigavel" },
    { "tipo": "objeto", "comeca": "É uma glândula", "etiqueta": "Glândula", "texto": "Arma secreta", "destaque": "secreta", "acao": "glandula" }
  ]
}
```

- 1ª cena `gancho`, sem `comeca`. Última `final`.
- `comeca` = as 2 a 4 primeiras palavras **exatas** da linha em que a cena entra.
- `texto` = o **rótulo-metáfora**: 1 a 3 palavras que aparecem em CAIXA ALTA
  amarela inclinada no alto da tela ("ARMA SECRETA", "MODO SOFÁ"). É a piada
  resumida, não a frase falada.
- `destaque` = 1 ou 2 palavras **faladas** naquela cena que saem em amarelo
  na legenda (a palavra-chave do fato).
- `numero` com `valor` (+ `sufixo`) só para número de verdade.
- `objeto` com `etiqueta` para mostrar uma parte do corpo (a etiqueta é o nome
  da parte, o `texto` é o apelido).
- `quadros` (opcional): quadro da cena em que um evento acontece, para cair na
  palavra falada (ex.: `{ "pum": 13 }`).

**Bichos prontos:** `gamba`, `traira`, `jumento`, `cavalo`, `cabra`, `veado`,
`filhote`, `lobo`. As ações de cada um estão em `ESTILO.md`.
**Bicho que não existe:** você modela em código seguindo
`Sistema/estilos/bicho/BICHO-NOVO.md`. Avise o aluno que leva mais tempo
(30 a 90 min) e mostre prévias no caminho. Se ele tiver pressa, ofereça um
bicho pronto.

## 4. Voz

**Padrão: voz grátis que vem no Método** (roda no computador, sem conta):

```bash
node Sistema/motor/scripts/voz.mjs <tema> pm_alex
```

Vozes: `pm_alex` (masculina, padrão), `pf_dora` (feminina), `pm_santa`
(masculina, grave). Se o aluno quiser ouvir antes: `node
Sistema/motor/scripts/voz.mjs amostras` e abra `Meus Videos/_amostras-de-voz`.
Guarde a escolha em `Meu Canal/voz.md`. Na 1ª vez demora mais (baixa a voz).

**Opcional: ElevenLabs**, se o aluno já usa. Para vender ou monetizar, só no
plano pago (o grátis não permite uso comercial). Explique numerado: abrir
elevenlabs.io, Text to Speech, escolher a voz, colar o roteiro (mostre num
bloco), gerar e baixar. Quando ele disser "baixei" ou "pega a voz":

```bash
node Sistema/motor/scripts/pegar-audio.mjs <tema>
```

Confira o nome e a hora do arquivo; se for antigo, pergunte.

## 5. Alinhar a voz com a legenda

```bash
node Sistema/motor/scripts/transcrever.mjs <tema>
```

O texto da legenda vem do roteiro; o reconhecimento de voz só marca o tempo
de cada palavra. Muitas palavras "estimadas" = o áudio não é deste roteiro.

## 6. Prévias

```bash
node Sistema/motor/scripts/previa.mjs <tema>
```

Abra **todas** as fotos de `previa/` e confira você mesmo antes de mostrar:
bicho cortado ou pequeno, rótulo em cima da cara do bicho, bicho escuro sem
contraste, cena que não combina com a fala. Para um trecho específico:
`node Sistema/motor/scripts/quadros.mjs <tema> 120 135`. Corrija e mostre.
Traduza pedido vago ("tá estranho") em pergunta concreta (qual cena? o
bicho, o rótulo, a cor?).

## 7. Render

```bash
node Sistema/motor/scripts/renderizar.mjs <tema>
```

Avise antes: de 1 a 5 minutos; em computador mais simples pode levar até 3
vezes mais. Rode em segundo plano e mantenha o aluno informado. Depois:

```bash
node Sistema/motor/scripts/capa.mjs <tema>
explorer "Meus Videos\<tema>"
```

Peça para ele assistir com som, no celular se puder.

## 8. Publicar

Vídeo aprovado: skill `pacote-publicacao` (legenda do post, hashtags, horário).

## Regras fixas

- Você roda os comandos; o aluno nunca abre terminal.
- Nunca publique, agende ou faça login em rede social por ele.
- Nunca invente dado. Sem logo e sem marca-d'água no vídeo.
- Prévias conferidas e aprovadas antes do render final.
- Algo falhou: skill `consertar`. Não repita a mesma tentativa.
