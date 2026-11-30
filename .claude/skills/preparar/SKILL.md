---
name: preparar
description: >-
  Primeira conversa do kit Método 3D Viral: confere o computador do
  aluno, instala sozinho o que falta (Node.js portátil, bibliotecas do motor,
  navegador de render, reconhecimento de voz, voz grátis) e, enquanto instala,
  faz a entrevista do canal. Use na primeira mensagem do
  aluno ("oi", "olá", "começar", "quero fazer meu primeiro vídeo") quando o
  kit ainda não estiver pronto, ou quando ele pedir "prepare o kit",
  "instale", "conferir o computador".
---

# preparar — do "oi" ao kit pronto

O aluno só abriu esta pasta no Claude e escreveu alguma coisa. Ele **não rodou
nada** e não sabe o que é Node.js. Você confere, instala e explica em
português simples. Nada de nomes técnicos na conversa: "o motor de vídeo",
"o reconhecimento de voz".

## 1. Conferir (rápido)

Rode o verificador e leia o resultado:

```bash
powershell -NoProfile -ExecutionPolicy Bypass -File Sistema/ferramentas/verificar.ps1
```

Mostre ao aluno uma lista curta, com ✅ no que está certo e ⏳ no que falta.
Exemplo:

> Oi! Conferi o seu computador:
> ✅ Windows 11, 16 GB de memória, espaço de sobra
> ⏳ Motor de vídeo: vou instalar agora
> ⏳ Reconhecimento de voz: vou instalar agora

Se o verificador disser **tudo pronto**, pule para o passo 3.

## 2. Instalar o que falta (em segundo plano)

Diga em uma frase: "Vou instalar o que falta. Leva de 10 a 30 minutos e não
precisa fazer nada; enquanto isso, a gente monta o seu canal." Se o Claude
pedir permissão para rodar o comando, diga ao aluno para clicar em
**Permitir**.

Rode **em segundo plano** (não trave a conversa esperando):

```bash
powershell -NoProfile -ExecutionPolicy Bypass -File Sistema/ferramentas/preparar.ps1
```

- O script não faz perguntas. A última linha é `RESULTADO: pronto` ou
  `RESULTADO: faltou ...`.
- No fim ele testa se o reconhecimento de voz abre. Se faltar o **Microsoft
  Visual C++** (comum em computador novo ou formatado), ele baixa o instalador
  oficial da Microsoft e o **Windows abre uma janela perguntando se permite
  alterações**. Avise o aluno antes, em uma frase: "Pode aparecer uma janela
  do Windows pedindo permissão para instalar o Microsoft Visual C++: clique
  em Sim." Se ele clicar em Não, o script termina com `faltou componente do
  Windows (Visual C++)`: explique e rode de novo.
- Ele baixa o Node.js portátil para `Sistema/node` quando o computador não tem
  um Node.js novo o bastante. Não precisa de administrador.
- Pode rodar de novo: o que já está instalado é pulado.

## 3. Enquanto instala: o canal e a voz

- Mostre o que vai sair: abra o exemplo pronto para o aluno assistir
  `powershell -NoProfile -Command "Start-Process 'Exemplos\gambaideo.mp4'"`
  (se ainda não existir `video.mp4`, abra a pasta `Exemplos`).
- `Meu Canal/voz.md` ainda com `{{...}}`: faça a entrevista curta do canal
  (até 5 perguntas, uma por vez: nome do canal, @, público, jeito de falar,
  o que nunca fazer) e preencha `voz.md` e `regras-canal.md`.
- Quando a etapa da voz terminar, ofereça as amostras:
  `node Sistema/motor/scripts/voz.mjs amostras` e abra
  `Meus Videos/_amostras-de-voz`. Guarde a voz escolhida em `voz.md`.

## 4. Quando a instalação terminar

- `RESULTADO: pronto` → rode o verificador de novo para confirmar e diga:
  "Tudo pronto! ✅ Qual vai ser o tema do seu primeiro vídeo?" Daí em diante,
  skill **`fazer-video`**.
- `RESULTADO: faltou ...` → use a skill **`consertar`**. Falha de download
  quase sempre é internet: rode `preparar.ps1` de novo uma vez antes de
  qualquer outra coisa.

## Depois de instalar o Node.js portátil

O app do Claude foi aberto antes da instalação, então o comando `node` pode
não ser encontrado nesta conversa. Nesse caso, use o caminho completo no
lugar de `node`:

```bash
Sistema/node/node.exe Sistema/motor/scripts/previa.mjs <nome>
```

Não peça ao aluno para fechar e abrir o Claude por causa disso.

## Não fazer

- Não peça ao aluno para abrir arquivos `.bat`, terminal ou PowerShell.
- Não instale nada além do que o `preparar.ps1` instala sem o "sim" do aluno.
- Não despeje a saída do script na conversa: resuma em ✅ / ⏳ / ❌.
