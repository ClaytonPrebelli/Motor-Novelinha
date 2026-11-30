# Funções usadas pelo preparar.ps1 e pelo verificar.ps1.
$ErrorActionPreference = "Continue"
$Kit = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
$Motor = Join-Path $Kit "Sistema\motor"
# Node.js portátil do kit (baixado pelo preparar.ps1 para Sistema\node, sem
# pedir permissão de administrador). Se existir, ele vem antes no PATH.
$NodeKit = Join-Path $Kit "Sistema\node"
if (Test-Path (Join-Path $NodeKit "node.exe")) { $env:Path = "$NodeKit;$env:Path" }

# Voz grátis (Kokoro). Tudo fica dentro de Sistema\voz: o uv (gerenciador
# de Python, portátil), um Python próprio, as bibliotecas e o modelo da voz.
# Nada é instalado no Windows; apagar a pasta do Método remove tudo.
$Voz = Join-Path $Kit "Sistema\voz"
$UvExe = Join-Path $Voz "uv\uv.exe"
$VozPy = Join-Path $Voz ".venv\Scripts\python.exe"

function VozPronta {
  if (-not (Test-Path $VozPy)) { return $false }
  & $VozPy -I -c "import kokoro, soundfile" 2>$null | Out-Null
  return ($LASTEXITCODE -eq 0) -and (Test-Path (Join-Path $Voz "modelos"))
}

function InstalarVoz {
  [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
  $env:UV_PYTHON_INSTALL_DIR = Join-Path $Voz "python"
  $env:UV_CACHE_DIR = Join-Path $Voz "cache"
  if (-not (Test-Path $UvExe)) {
    Info "Baixando o gerenciador de Python (cerca de 20 MB)..."
    $zip = Join-Path $env:TEMP "uv-kit.zip"
    Invoke-WebRequest "https://github.com/astral-sh/uv/releases/latest/download/uv-x86_64-pc-windows-msvc.zip" -OutFile $zip -UseBasicParsing
    Expand-Archive $zip (Join-Path $Voz "uv") -Force
    Remove-Item $zip -Force -ErrorAction SilentlyContinue
  }
  if (-not (Test-Path $VozPy)) {
    Info "Criando o Python da voz..."
    & $UvExe venv (Join-Path $Voz ".venv") --python 3.11 --quiet
  }
  Info "Instalando a voz (cerca de 1 GB; de 5 a 20 minutos)..."
  & $UvExe pip install --python $VozPy --quiet "kokoro==0.9.4" "soundfile"
  Info "Baixando o modelo da voz (cerca de 330 MB) e testando..."
  $env:HF_HOME = Join-Path $Voz "modelos"; $env:HF_HUB_DISABLE_SYMLINKS_WARNING = "1"; $env:PYTHONWARNINGS = "ignore"
  $teste = Join-Path $env:TEMP "voz-teste-kit.wav"
  & $VozPy -I (Join-Path $Voz "kokoro.py") --texto "Teste da voz." --voz pm_alex --saida $teste | Out-Null
  Remove-Item $teste -Force -ErrorAction SilentlyContinue
  & $UvExe cache clean --quiet 2>$null | Out-Null
}

function Titulo($texto) { Write-Host ""; Write-Host "== $texto ==" -ForegroundColor Cyan }
function Ok($texto) { Write-Host "  [OK]    $texto" -ForegroundColor Green }
function Falta($texto, $solucao) { Write-Host "  [FALTA] $texto" -ForegroundColor Red; if ($solucao) { Write-Host "          -> $solucao" -ForegroundColor Yellow } }
function Aviso($texto) { Write-Host "  [AVISO] $texto" -ForegroundColor Yellow }
function Info($texto) { Write-Host "          $texto" }

# Atualiza o PATH desta janela depois de instalar um programa.
function AtualizarPath {
  $env:Path = [Environment]::GetEnvironmentVariable("Path", "Machine") + ";" + [Environment]::GetEnvironmentVariable("Path", "User")
  if (Test-Path (Join-Path $NodeKit "node.exe")) { $env:Path = "$NodeKit;$env:Path" }
}

# Baixa o Node.js LTS portátil (.zip oficial) para Sistema\node e coloca a
# pasta no PATH do usuário (para o Claude achar o "node"). Não precisa de
# administrador e não instala nada no Windows.
function InstalarNodePortatil {
  [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
  $lts = (Invoke-RestMethod "https://nodejs.org/dist/index.json") | Where-Object { $_.lts } | Select-Object -First 1
  $nome = "node-$($lts.version)-win-x64"
  $zip = Join-Path $env:TEMP "$nome.zip"
  Info "Baixando o Node.js $($lts.version) do site oficial (cerca de 35 MB)..."
  Invoke-WebRequest "https://nodejs.org/dist/$($lts.version)/$nome.zip" -OutFile $zip -UseBasicParsing
  $tmp = Join-Path $env:TEMP "node-portatil-kit"
  if (Test-Path $tmp) { Remove-Item $tmp -Recurse -Force }
  Expand-Archive $zip $tmp -Force
  if (Test-Path $NodeKit) { Remove-Item $NodeKit -Recurse -Force }
  Move-Item (Join-Path $tmp $nome) $NodeKit
  Remove-Item $zip, $tmp -Recurse -Force -ErrorAction SilentlyContinue
  $pathUsuario = [Environment]::GetEnvironmentVariable("Path", "User")
  if (-not ($pathUsuario -split ";" | Where-Object { $_ -eq $NodeKit })) {
    [Environment]::SetEnvironmentVariable("Path", ($NodeKit + ";" + $pathUsuario).TrimEnd(";"), "User")
  }
  $env:Path = "$NodeKit;$env:Path"
}

function VersaoNode {
  $node = Get-Command node -ErrorAction SilentlyContinue
  if (-not $node) { return $null }
  $v = (& node -v) -replace "^v", ""
  return [version]($v -replace "-.*$", "")
}

# Node 20.19+ ou 22.13+ (exigência do motor)
function NodeServe($v) {
  if (-not $v) { return $false }
  return ($v.Major -ge 24) -or ($v.Major -eq 22 -and $v.Minor -ge 13) -or ($v.Major -eq 20 -and $v.Minor -ge 19) -or ($v.Major -eq 23)
}

# O reconhecimento de voz (whisper.cpp) precisa do Microsoft Visual C++
# (msvcp140, vcruntime140 e vcruntime140_1), que não vem no Windows limpo.
function VcRuntimeOk {
  $sys = Join-Path $env:WINDIR "System32"
  return (Test-Path "$sys\msvcp140.dll") -and (Test-Path "$sys\vcruntime140.dll") -and (Test-Path "$sys\vcruntime140_1.dll")
}

# Roda o whisper de verdade (só a ajuda, leva 1 segundo). Sem o Visual C++
# ele nem abre: sai com o código 0xC0000135 (DLL não encontrada).
function WhisperRoda {
  $exe = Join-Path $Motor "whisper.cpp\main.exe"
  if (-not (Test-Path $exe)) { return $false }
  & $exe -h *> $null
  return ($LASTEXITCODE -eq 0)
}

# Instalador oficial da Microsoft. Precisa de administrador: o Windows mostra
# uma janela pedindo permissão e o aluno clica em "Sim".
function InstalarVcRuntime {
  [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
  $ProgressPreference = "SilentlyContinue"
  $exe = Join-Path $env:TEMP "vc_redist.x64.exe"
  Invoke-WebRequest "https://aka.ms/vs/17/release/vc_redist.x64.exe" -OutFile $exe -UseBasicParsing
  $p = Start-Process $exe -ArgumentList "/install", "/passive", "/norestart" -Verb RunAs -Wait -PassThru
  Remove-Item $exe -Force -ErrorAction SilentlyContinue
  # 0 = instalado, 1638 = já tinha uma versão mais nova, 3010 = pede reiniciar
  return @(0, 1638, 3010) -contains $p.ExitCode
}

function MemoriaGB { [math]::Round((Get-CimInstance Win32_ComputerSystem).TotalPhysicalMemory / 1GB) }
function DiscoLivreGB { $d = (Get-Item $Kit).PSDrive.Name; [math]::Round((Get-PSDrive $d).Free / 1GB) }
function PlacasDeVideo { (Get-CimInstance Win32_VideoController | Select-Object -ExpandProperty Name) -join ", " }
function TemPlacaDedicada { (PlacasDeVideo) -match "NVIDIA|GeForce|RTX|GTX|Radeon RX|Radeon Pro|Arc A" }
