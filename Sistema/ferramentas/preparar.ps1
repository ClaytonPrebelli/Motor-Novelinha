# Prepara o kit: instala o que falta para fazer vídeos. Quem roda é o Claude,
# na primeira conversa (skill "preparar"); o aluno não precisa abrir nada.
# Pode rodar de novo quantas vezes quiser: o que já estiver instalado é pulado.
# Não faz perguntas. A última linha diz o resultado: "RESULTADO: pronto" ou
# "RESULTADO: faltou ...".
. "$PSScriptRoot\comum.ps1"
$faltou = @()

# 1. Computador
Titulo "1/6 Computador"
$ram = MemoriaGB; $disco = DiscoLivreGB
if ([Environment]::OSVersion.Version.Major -ge 10) { Ok "Windows 10 ou 11" } else { Falta "Windows antigo" "O kit precisa do Windows 10 ou 11." }
if ($ram -ge 8) { Ok "Memoria: $ram GB" } else { Aviso "Memoria: $ram GB (o recomendado e 8 GB ou mais; os videos podem demorar)" }
if ($disco -ge 5) { Ok "Espaco livre: $disco GB" } else { Falta "Espaco livre: $disco GB" "Libere pelo menos 5 GB."; Write-Host "RESULTADO: faltou espaco no disco"; exit 1 }
if (TemPlacaDedicada) { Ok "Placa de video: $(PlacasDeVideo)" } else { Aviso "Sem placa de video dedicada ($(PlacasDeVideo)). Funciona, so demora mais para gerar o video (ate 3 vezes)." }

# 2. Node.js
Titulo "2/6 Node.js (o programa que roda o motor de video)"
$v = VersaoNode
if (NodeServe $v) {
  Ok "Node.js $v ja instalado"
} else {
  if ($v) { Aviso "Node.js $v e antigo. Vou baixar a versao nova." } else { Info "Node.js nao encontrado. Baixando..." }
  # Versão portátil dentro do kit: não pede permissão e não mexe no Windows
  try { InstalarNodePortatil; $v = VersaoNode } catch { Aviso "Falha no download: $($_.Exception.Message)" }
  if (NodeServe $v) { Ok "Node.js $v pronto (dentro da pasta do kit)" }
  else { Falta "Nao consegui baixar o Node.js." "Confira a internet e rode de novo."; Write-Host "RESULTADO: faltou Node.js"; exit 1 }
}

# 3. Bibliotecas do motor
Titulo "3/6 Bibliotecas do motor de video"
Push-Location $Motor
if (Test-Path "node_modules\remotion") {
  Ok "Ja instaladas"
} else {
  Info "Baixando (cerca de 300 MB)..."
  & npm install --no-audit --no-fund --no-update-notifier --loglevel=error
  if (Test-Path "node_modules\remotion") { Ok "Bibliotecas instaladas" }
  else { Falta "A instalacao das bibliotecas falhou." "Confira a internet e rode de novo."; Pop-Location; Write-Host "RESULTADO: faltou bibliotecas do motor"; exit 1 }
}

# 4. Navegador de render
Titulo "4/6 Navegador interno que desenha os videos"
& npx remotion browser ensure 2>&1 | Out-Null
if ($LASTEXITCODE -eq 0) { Ok "Pronto" } else { Aviso "Nao consegui baixar agora. Ele sera baixado no primeiro video." }

# 5. Reconhecimento de voz (legendas)
Titulo "5/6 Reconhecimento de voz para as legendas (cerca de 500 MB)"
if (Test-Path "whisper.cpp\ggml-small.bin") {
  Ok "Ja instalado"
} else {
  & node scripts/transcrever.mjs preparar
  if (Test-Path "whisper.cpp\ggml-small.bin") { Ok "Instalado" } else { Aviso "Nao terminou."; $faltou += "reconhecimento de voz" }
}
# Testa se o reconhecimento de voz abre de verdade. Sem o Microsoft Visual C++
# ele está instalado mas não roda, e a legenda falharia só no primeiro vídeo.
if ((Test-Path "whisper.cpp\ggml-small.bin") -and -not (WhisperRoda)) {
  if (-not (VcRuntimeOk)) {
    Info "Falta um componente do Windows (Microsoft Visual C++). Vou instalar o oficial da Microsoft."
    Info "O Windows vai abrir uma janela perguntando se permite alteracoes: clique em Sim."
    try { if (-not (InstalarVcRuntime)) { Aviso "O instalador do Visual C++ nao terminou." } } catch { Aviso "Nao consegui instalar: $($_.Exception.Message)" }
  }
  if (WhisperRoda) { Ok "Reconhecimento de voz testado e funcionando" }
  else { Falta "O reconhecimento de voz nao abre (falta o Microsoft Visual C++)." "Rode de novo e clique em Sim na janela do Windows."; $faltou += "componente do Windows (Visual C++)" }
} elseif (Test-Path "whisper.cpp\ggml-small.bin") {
  Ok "Reconhecimento de voz testado e funcionando"
}
Pop-Location

# 6. Voz grátis (Kokoro)
Titulo "6/6 Voz gratis que narra os videos (cerca de 1,5 GB)"
if (VozPronta) {
  Ok "Ja instalada"
} else {
  try { InstalarVoz } catch { Aviso "Falha: $($_.Exception.Message)" }
  if (VozPronta) { Ok "Voz instalada e testada" } else { Falta "A voz nao terminou de instalar." "Confira a internet e rode de novo."; $faltou += "voz" }
}

Write-Host ""
if ($faltou.Count -eq 0) { Write-Host "RESULTADO: pronto" } else { Write-Host "RESULTADO: faltou $($faltou -join ', ')" }
