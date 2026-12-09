param(
    [ValidateRange(1, 65535)]
    [int]$Port = 8000
)

$ErrorActionPreference = 'Stop'
$projectDirectory = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path

& (Join-Path $PSScriptRoot 'build-engine.ps1')
if ($LASTEXITCODE -ne 0) { throw 'A compilação do jogo falhou.' }

$python = Get-Command python -ErrorAction Stop
Write-Output "Jogo disponível em http://127.0.0.1:$Port/index.html (Ctrl+C para encerrar)."
Push-Location $projectDirectory
try {
    & $python.Source -m http.server $Port --bind 127.0.0.1
}
finally {
    Pop-Location
}
