---
name: consertar
description: >-
  Diagnostica e resolve problemas do Método 3D Viral: erro na
  instalação, no render, na prévia, na narração ou no alinhamento, vídeo
  travado, comando que não funciona. Use quando aparecer qualquer mensagem
  de erro, quando o aluno disser "deu erro", "não funciona", "travou",
  "apareceu uma mensagem vermelha", ou colar um texto de erro.
---

# consertar — quando algo dá errado

Fale com calma e sem jargão. Primeiro **descubra**, depois **conserte**,
depois **confira**. Uma tentativa por hipótese; se não resolver em duas,
explique ao aluno o que você sabe e o que ele pode fazer (ver "Pedir ajuda").

## 1. Rodar o verificador

```bash
powershell -ExecutionPolicy Bypass -File Sistema/ferramentas/verificar.ps1
```

Ele lista o que está certo e o que falta. Comece pelo primeiro ❌.

## 2. Erros comuns

| Sintoma / mensagem | Causa provável | O que fazer |
|---|---|---|
| `'node' não é reconhecido` / `node: command not found` | Node.js não instalado, ou instalado nesta conversa (o Claude não vê o PATH novo) | Se existe `Sistema/node/node.exe`, usar `Sistema/node/node.exe` no lugar de `node`; se não existe, rodar `Sistema/ferramentas/preparar.ps1` (skill `preparar`) |
| `Cannot find module` / falta `node_modules` | Dependências não instaladas | `npm install --prefix Sistema/motor` |
| `Não achei Meus Videos/<tema>/video.json` | Nome da pasta errado | Listar `Meus Videos/` e usar o nome exato |
| `Não achei "..." (cena N) no roteiro` | `comeca` não bate com o roteiro | Copiar as primeiras palavras exatas da frase no `roteiro.txt`; conferir a ordem das cenas |
| `A cena N precisa do campo "comeca"` | Faltou `comeca` | Acrescentar |
| `Unexpected token` / `JSON` | `video.json` com vírgula ou aspas erradas | Reescrever o arquivo inteiro com JSON válido |
| `O Whisper ainda não foi instalado` | Modelo de voz não baixado | `node Sistema/motor/scripts/transcrever.mjs preparar` (~500 MB) |
| `No transcription was created (process exited with code 3221225781)` ou verificador: "Reconhecimento de voz instalado, mas nao abre" | Falta o Microsoft Visual C++ no Windows (o whisper não abre) | Avisar que vai aparecer uma janela do Windows pedindo permissão (clicar em **Sim**) e rodar `powershell -NoProfile -ExecutionPolicy Bypass -File Sistema/ferramentas/preparar.ps1`; depois repetir o `transcrever.mjs` |
| Muitas palavras "estimadas" no transcrever | MP3 de outro roteiro, ou roteiro mudou depois da voz | Confirmar o MP3; se o roteiro mudou, gerar a voz de novo |
| Vídeo muito curto (menos de 25 s) ou longo (mais de 40 s) | Roteiro fora do tamanho | Ajustar para 80 a 95 palavras e gerar a voz de novo |
| `A voz grátis ainda não está instalada` ou `A voz falhou` | Instalação da voz incompleta ou internet caiu no download do modelo | Rodar `Sistema/ferramentas/preparar.ps1` de novo (pula o que já está pronto) e repetir o `voz.mjs` |
| A voz lê um número ou sigla errado | O Kokoro lê o que está escrito | Escrever por extenso no `roteiro.txt` ("três mil", "dê-ene-á") e gerar de novo |
| Render muito lento | Computador sem placa de vídeo | Avisar que pode levar até 3 vezes mais; rodar em segundo plano |
| `Failed to launch the browser` / `Chrome Headless Shell` | Download do navegador de render falhou ou antivírus bloqueou | Rodar de novo com internet; liberar a pasta do kit no antivírus |
| `EPERM` / `operation not permitted` / `EBUSY` | Arquivo aberto em outro programa (ex.: vídeo aberto no player) | Fechar o vídeo e tentar de novo |
| Tela preta ou bicho sumido na prévia | Câmera dentro ou longe do bicho, ou driver de vídeo | Conferir `quadros.mjs` num quadro da cena; se for tudo preto em toda cena, atualizar o driver de vídeo |
| Letras com fonte errada | Fonte não carregou | Rodar `npm install --prefix Sistema/motor` de novo |
| `ENOSPC` / disco cheio | Pouco espaço | Liberar pelo menos 5 GB |
| Rótulo cortado ou em cima da cara do bicho | Rótulo longo demais | Encurtar o `texto` da cena (1 a 3 palavras) |
| `pegar-audio`: "Não há nenhum MP3" | O ElevenLabs salvou em outra pasta | Pedir para o aluno arrastar o MP3 para `Meus Videos/<tema>/` e renomear para `narracao.mp3`, ou usar a voz grátis |

## 3. Conferir

Depois de consertar, rode de novo o comando que falhou e mostre o resultado.
Só diga "resolvido" se o comando passou.

## 4. Pedir ajuda

Se não resolver: peça ao aluno um print da mensagem e o resultado do
verificador, e indique o suporte descrito em `Aulas/SUPORTE.md`.
Nunca peça senha, token ou acesso remoto ao computador.

## Não fazer

- Não apagar `Meus Videos/` nem vídeos do aluno.
- Não reinstalar tudo "por garantia" sem necessidade.
- Não instalar programas além dos do `preparar.ps1` sem o "sim" do aluno.
