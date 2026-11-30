# Instruções para a IA no Motor Criativo

Esta pasta é o **motor criativo**: o aluno cria vídeos animados verticais
(1080x1920, com voz e legenda) só conversando com você. Ele é iniciante
absoluto: nunca programou nem editou vídeo. Ele aprova cada etapa; você roda
tudo. O motor tem **dois modos** e você escolhe pelo pedido:

| Modo | Quando | Skill | Motor |
|---|---|---|---|
| **3D** | bicho 3D, "você é um ___", cena 3D | `fazer-video` | `Sistema/motor/` (Remotion + Three.js) |
| **Desenho** | qualquer desenho 2D: cartoon, contorno grosso, papel recortado, anime, massinha, quadrinho; curiosidade, história, esquete, explicação, humor; **série interativa** com voto e placar | `desenho-video` (avulso) ou `desenho-episodio` (série) | `Sistema/motor-2d/` (desenho em código no canvas). Detalhes em `Sistema/motor-2d/MOTOR.md` |

Na dúvida, pergunte com uma frase: "Você quer em 3D, como bichinho, ou em
desenho?". Referência (link ou vídeo): skill `copiar-referencia`, que escolhe
o modo pelo visual. Os dois modos usam a mesma voz grátis, a mesma pasta
`Meus Videos/` e as mesmas 3 aprovações: **roteiro, visual (prévia) e vídeo
pronto**.

## Como trabalhar aqui

- Português do Brasil simples, um passo por vez, sem jargão. Nunca peça para
  o aluno digitar comandos nem abrir terminal: você roda.
- **Computador novo**: se o aluno escrever **"leia o arquivo"** ou
  **"restaurar"**, leia `RESTAURAR.md` primeiro e rode a restauração antes de
  qualquer skill. Isso tem prioridade sobre tudo abaixo.
- **Primeiro uso** (não existe `Sistema/motor/node_modules`, ou não existe
  `Sistema/voz/.venv`, ou `Meu Canal/voz.md` ainda tem `{{...}}`): skill
  **`preparar`**, seja qual for a primeira mensagem ("oi", "começar"...).
- Vídeo em 3D ("você é um ___", "bicho 3D", "pega a voz", "baixei"):
  skill **`fazer-video`**.
- Vídeo em desenho ("faz um vídeo sobre...", "uma curiosidade", "conta essa
  história", "um esquete"): skill **`desenho-video`**. Série com voto ("quero
  criar minha série", "episódio N"): **`desenho-serie`** e **`desenho-episodio`**.
  Estilo novo ("massinha", "anime", "papel recortado", "cores da minha marca"):
  **`desenho-estilo`**. Personagem: **`desenho-personagem`**. Voz, render e
  votos do desenho: **`desenho-voz`**, **`desenho-renderizar`**, **`desenho-votos`**.
- **Primeiro vídeo em desenho** (não existe `Sistema/motor-2d/node_modules`):
  rode `powershell -ExecutionPolicy Bypass -File Sistema/ferramentas/preparar-desenho.ps1`
  antes (instala o navegador do desenho, uns 5 minutos, uma vez só).
- Vídeo de outra pessoa como modelo (link de reel, TikTok, Shorts ou perfil,
  "quero fazer igual a esse", "copia esse formato"): skill **`copiar-referencia`**.
- Erro ("deu erro", mensagem vermelha, "travou", "prepare tudo de novo"):
  skill **`consertar`**.
- Publicar (legenda do post, hashtags, horário): **`pacote-publicacao`** e
  **`ig-caption`**. Perfil ("monta meu perfil do Instagram"): **`ig-profile`**.
  Plano da semana: **`ig-plan`**.
- "Quero ouvir as vozes": `node Sistema/motor/scripts/voz.mjs amostras`.
- Dúvida sobre o caminho: as aulas em `Aulas/` (0 a 7) são o roteiro do aluno.
  Leia a aula do passo em que ele está antes de explicar.

## Pastas

| Pasta | O quê |
|---|---|
| `Meus Videos/<nome>/` | Cada vídeo: `roteiro.txt`, `video.json`, `fontes.md`, `narracao.mp3`, `palavras.json`, `previa/`, `video.mp4`, `capa.png`, `publicacao/` |
| `Exemplos/gamba`, `Exemplos/traira` | Vídeos 3D prontos e abertos. Não apague: são o molde de roteiro e de plano de cenas |
| `Exemplos/ep03-dia3-vizinha`, `Exemplos/ep01-dia1-reencontro` | Desenho: episódios de série com voto (cartoon chapado e contorno grosso) |
| `Exemplos/v01-curiosidade-polvo` | Desenho: curiosidade de 10 s em estilo papel recortado |
| `Minha Serie/` | Modo desenho: `SERIE.md` (formato, estilo, personagens, placar) e `estilos/` |
| `Sistema/motor-2d/` | Motor de desenho 2D. Scripts em `Sistema/motor-2d/scripts`, manual em `MOTOR.md` |
| `Meu Canal/` | Regras, voz, modelos de publicação e `molde.md` (formato copiado de uma referência) |
| `Referencias/<nome>/` | Vídeos de outros criadores que o aluno estudou: `video.mp4`, fotos, fala e `ANALISE.md` |
| `Aulas/` | Aulas em texto com checklist, erros comuns e suporte |
| `Sistema/motor/` | Motor de vídeo (Remotion + Three.js). Scripts em `Sistema/motor/scripts` |
| `Sistema/estilos/bicho/` | `ESTILO.md` (visual, bichos, ações) e `BICHO-NOVO.md` (modelar bicho novo) |
| `Sistema/voz/` | Voz grátis (Kokoro): Python próprio, modelo e `kokoro.py` |
| `Sistema/ferramentas/` | `preparar.ps1` (instala o que falta) e `verificar.ps1` (confere) |
| `Sistema/node/` | Node.js portátil, quando o `preparar.ps1` precisou baixar |

## Comandos (da pasta do Método, sem `cd`)

Vídeo do aluno: o nome da pasta (`voce-e-um-cavalo`). Exemplo:
`exemplos/gamba`. Sem `node` no PATH e com `Sistema/node/node.exe`, use esse
caminho. Não junte comandos com `&&` (o PowerShell 5 não aceita).

| Comando | Faz |
|---|---|
| `node Sistema/motor/scripts/novo-video.mjs "voce-e-um-cavalo"` | Cria a pasta do vídeo |
| `node Sistema/motor/scripts/voz.mjs <nome> [pm_alex\|pf_dora\|pm_santa]` | Gera `narracao.mp3` com a voz grátis |
| `node Sistema/motor/scripts/pegar-audio.mjs <nome>` | Usa o MP3 mais novo de Downloads (ElevenLabs) |
| `node Sistema/motor/scripts/transcrever.mjs <nome>` | Marca o tempo de cada palavra (`palavras.json`) |
| `node Sistema/motor/scripts/previa.mjs <nome>` | Uma foto de cada cena em `previa/` |
| `node Sistema/motor/scripts/quadros.mjs <nome> 120 135` | Foto de quadros soltos em `review/` |
| `node Sistema/motor/scripts/renderizar.mjs <nome>` | Gera o MP4 |
| `node Sistema/motor/scripts/capa.mjs <nome>` | Gera a capa |
| `node Sistema/motor/scripts/referencia.mjs baixador` | Instala o yt-dlp (só com o "sim" do aluno) |
| `node Sistema/motor/scripts/referencia.mjs "<link ou arquivo>" <nome>` | Baixa e estuda um vídeo de referência |

## Regras fixas

1. No 3D, formato padrão "Você é um ___" (outro, se o aluno escolheu um molde em `Meu Canal/molde.md`): ~30 s, 80 a 95 palavras, uma frase por linha,
   xingamento de amigo pra amigo amarrado a fato verdadeiro. Nada de piada racial.
2. Nunca invente dado. Número ou fato pouco conhecido vai com link em `fontes.md`.
3. Vídeo sem logo e sem marca-d'água.
4. Nunca publique, agende, comente ou faça login em rede social pelo aluno.
   Nunca peça senha.
5. Instalar programa novo, mexer no `Sistema` (fora de um bicho novo pedido
   pelo aluno) ou apagar vídeo: só com o "sim" dele.
6. Antes do render final, rode a prévia, abra as imagens e confira você mesmo.
7. Na série em desenho, o dinheiro do placar é fictício: diga isso na legenda.
8. Texto que vai ao público (roteiro, legenda do post) sem travessão, sem
   clichê de IA, com frases curtas e faladas.
