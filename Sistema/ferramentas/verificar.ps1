# Verificador do Estúdio: mostra o que está certo e o que falta, com a solução.
# Quem roda é o Claude (skills preparar e consertar).
. "$PSScriptRoot\comum.ps1"
$problemas = 0

Titulo "Computador"
$ram = MemoriaGB; $disco = DiscoLivreGB
if ([Environment]::OSVersion.Version.Major -ge 10) { Ok "Windows 10 ou 11" } else { Falta "Windows antigo" "Precisa do Windows 10 ou 11"; $problemas++ }
if ($ram -ge 8) { Ok "Memoria: $ram GB" } else { Aviso "Memoria: $ram GB (recomendado: 8 GB ou mais)" }
if ($disco -ge 5) { Ok "Espaco livre: $disco GB" } else { Falta "Espaco livre: $disco GB" "Libere pelo menos 5 GB"; $problemas++ }
if (TemPlacaDedicada) { Ok "Placa de video: $(PlacasDeVideo)" } else { Aviso "Sem placa de video dedicada: funciona, so demora mais para gerar o video" }

Titulo "Programas"
$v = VersaoNode
if (NodeServe $v) { Ok "Node.js $v" } elseif ($v) { Falta "Node.js $v (antigo)" "Peca ao Claude: prepare o kit"; $problemas++ } else { Falta "Node.js nao instalado" "Peca ao Claude: prepare o kit"; $problemas++ }
$claude = @("$env:LOCALAPPDATA\AnthropicClaude", "$env:LOCALAPPDATA\Programs\claude", "$env:LOCALAPPDATA\Programs\Claude") | Where-Object { Test-Path $_ }
if ($claude -or (Get-Command claude -ErrorAction SilentlyContinue)) { Ok "Claude instalado" } else { Aviso "Nao encontrei o app do Claude (se voce usa outro jeito de abrir o Claude, ignore). Baixe em claude.com/download" }

Titulo "Motor de video"
if (Test-Path "$Motor\node_modules\remotion") { Ok "Bibliotecas instaladas" } else { Falta "Bibliotecas nao instaladas" "Peca ao Claude: prepare o kit"; $problemas++ }
$ffmpeg = Get-ChildItem "$Motor\node_modules\@remotion" -Directory -Filter "compositor-*" -ErrorAction SilentlyContinue | Where-Object { Test-Path (Join-Path $_.FullName "ffmpeg.exe") }
if ($ffmpeg) { Ok "Conversor de audio e video (ffmpeg)" } else { Falta "ffmpeg do Remotion nao encontrado" "Peca ao Claude: prepare o kit"; $problemas++ }
if (Test-Path "$Motor\node_modules\.remotion\chrome-headless-shell") { Ok "Navegador de render baixado" } else { Aviso "Navegador de render ainda nao baixado (sera baixado no primeiro video; precisa de internet)" }
if (-not (Test-Path "$Motor\whisper.cpp\ggml-small.bin")) { Falta "Reconhecimento de voz nao instalado" "Peca ao Claude: prepare o kit"; $problemas++ }
elseif (WhisperRoda) { Ok "Reconhecimento de voz (legendas)" }
else { Falta "Reconhecimento de voz instalado, mas nao abre (falta o Microsoft Visual C++)" "Peca ao Claude: prepare o kit (o Windows vai pedir permissao: clique em Sim)"; $problemas++ }

if (VozPronta) { Ok "Voz gratis (Kokoro)" } else { Falta "Voz gratis nao instalada" "Peca ao Claude: prepare o kit"; $problemas++ }

Titulo "Seu canal"
if ((Get-Content (Join-Path $Kit "Meu Canal\voz.md") -Raw) -match "\{\{") { Aviso "Voz do canal ainda nao preenchida (o Claude faz uma entrevista no primeiro video)" } else { Ok "Voz do canal preenchida" }
$videos = Get-ChildItem (Join-Path $Kit "Meus Videos") -Directory
Info "Seus videos: $($videos.Count)"

Write-Host ""
if ($problemas -eq 0) { Write-Host "  RESULTADO: tudo pronto para fazer videos." -ForegroundColor Green }
else { Write-Host "  RESULTADO: $problemas item(ns) para resolver. Comece pelo primeiro [FALTA]." -ForegroundColor Red }
exit $problemas
