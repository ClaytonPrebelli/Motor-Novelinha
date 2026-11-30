# Prepara o MODO DESENHO (2D) do motor criativo. Roda depois do preparar.ps1 (que ja instalou
# Node e a voz gratis). Quem roda e a IA, no primeiro video em desenho. Pode rodar de novo.
# A ultima linha diz o resultado: "RESULTADO: pronto" ou "RESULTADO: faltou ...".
#   powershell -ExecutionPolicy Bypass -File Sistema/ferramentas/preparar-desenho.ps1
. "$PSScriptRoot\comum.ps1"
$Motor2D = Join-Path $Kit "Sistema\motor-2d"
$Navegador = Join-Path $Kit "Sistema\navegador"
$env:PLAYWRIGHT_BROWSERS_PATH = $Navegador
$faltou = @()
function NavegadorPronto { (Get-ChildItem $Navegador -Directory -Filter "chromium*" -ErrorAction SilentlyContinue).Count -gt 0 }
function FfmpegServe {
  $f = Join-Path $Motor2D "node_modules\ffmpeg-static\ffmpeg.exe"
  if (-not (Test-Path $f)) { return $false }
  $cfg = (& $f -hide_banner -buildconf 2>&1) -join " "
  $filtros = (& $f -hide_banner -filters 2>&1) -join " "
  return ($cfg -match "libx264") -and ($filtros -match "loudnorm") -and ($filtros -match "sidechaincompress")
}

Titulo "1/4 Bibliotecas do desenho"
if (-not (NodeServe (VersaoNode))) { Falta "Node.js nao encontrado." "Rode antes o preparar.ps1."; Write-Host "RESULTADO: faltou Node.js"; exit 1 }
Push-Location $Motor2D
if ((Test-Path "node_modules\playwright") -and (Test-Path "node_modules\ffmpeg-static\ffmpeg.exe")) { Ok "Ja instaladas" }
else {
  Info "Baixando (cerca de 90 MB)..."
  & npm install --no-audit --no-fund --no-update-notifier --loglevel=error
  if (Test-Path "node_modules\playwright") { Ok "Bibliotecas instaladas" } else { Falta "A instalacao falhou." "Confira a internet e rode de novo."; Pop-Location; Write-Host "RESULTADO: faltou bibliotecas do desenho"; exit 1 }
}

Titulo "2/4 Navegador que desenha os quadros (cerca de 300 MB)"
if (NavegadorPronto) { Ok "Ja instalado" }
else {
  & npx --no-install playwright install chromium --only-shell 2>&1 | Out-Null
  if (NavegadorPronto) { Ok "Instalado" } else { Falta "Nao consegui baixar o navegador." "Confira a internet e rode de novo."; $faltou += "navegador" }
}

Titulo "3/4 ffmpeg, sons e teste (desenha a folha do exemplo do polvo)"
if (FfmpegServe) { Ok "ffmpeg pronto" } else { Falta "O ffmpeg do desenho nao funciona." "Rode de novo."; $faltou += "ffmpeg" }
& node scripts/sons.mjs | Out-Null
& node scripts/render.mjs "exemplos/v01-curiosidade-polvo" --previa 2>&1 | ForEach-Object { Info $_ }
if ($LASTEXITCODE -eq 0) { Ok "O motor desenhou o exemplo" } else { Falta "O teste do desenho falhou." "Peca a IA: deu erro no preparar do desenho."; $faltou += "teste do desenho" }
Pop-Location

Titulo "4/4 Tempo de cada palavra na legenda (opcional, cerca de 500 MB)"
if (-not (Test-Path $VozPy)) { Aviso "Voz gratis nao instalada: a legenda usa tempos estimados. Quem usa ElevenLabs pode seguir assim." }
else {
  & $VozPy -I -c "import faster_whisper" 2>$null | Out-Null
  if ($LASTEXITCODE -eq 0) { Ok "Ja instalado" }
  else {
    & $UvExe pip install --python $VozPy --quiet "faster-whisper>=1.1,<2"
    & $VozPy -I -c "import faster_whisper" 2>$null | Out-Null
    if ($LASTEXITCODE -eq 0) { Ok "Instalado" } else { Aviso "Nao instalou: a legenda usa tempos estimados (funciona)." }
  }
}

Write-Host ""
if ($faltou.Count -eq 0) { Write-Host "RESULTADO: pronto" } else { Write-Host "RESULTADO: faltou $($faltou -join ', ')" }
