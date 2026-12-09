$ErrorActionPreference = 'Stop'

$projectDirectory = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$sourceDirectory = Join-Path $projectDirectory 'src'
$workDirectory = [System.IO.Path]::GetFullPath((Join-Path $projectDirectory 'work'))
$buildDirectory = [System.IO.Path]::GetFullPath((Join-Path $workDirectory 'engine-build'))
$outputFile = Join-Path $projectDirectory 'assets\js\game.js'
$pathPrefix = $workDirectory.TrimEnd('\') + '\'
if (-not $buildDirectory.StartsWith($pathPrefix, [System.StringComparison]::OrdinalIgnoreCase)) {
    throw 'O diretório de compilação precisa permanecer dentro de work.'
}

$sourceFiles = @(
    'game/balanceamento.ts', 'game/batalha.ts', 'game/cenarios.ts', 'game/efeitos.ts', 'game/saves.ts',
    'game/excecoes.ts', 'game/habilidades.ts', 'game/ia.ts', 'game/jogo.ts', 'game/personagens.ts',
    'data/game-data.ts', 'animations/types.ts', 'animations/sprite-sheet.ts', 'animations/animation-config.ts',
    'animations/animation-controller.ts', 'ui/trilhas.ts', 'ui/main-scene.ts', 'ui/game-engine.ts', 'ui/combat-animations.ts',
    'ui/navigation.ts', 'ui/app.ts'
)

New-Item -ItemType Directory -Force -Path $buildDirectory | Out-Null
try {
    $compiler = (Get-Command tsc -ErrorAction Stop).Source
    & $compiler --project (Join-Path $projectDirectory 'tsconfig.json') --pretty false
    if ($LASTEXITCODE -ne 0) { throw 'A compilação TypeScript do jogo falhou.' }

    $factories = foreach ($fileName in $sourceFiles) {
        $compiledRelative = $fileName -replace '\.ts$', '.js'
        $moduleId = $compiledRelative.Replace('\', '/')
        $compiledFile = Join-Path $buildDirectory $compiledRelative
        $compiledSource = Get-Content -LiteralPath $compiledFile -Raw -Encoding UTF8
        "    '$moduleId': function (module, exports, require) {`n$compiledSource`n    }"
    }

    $bundle = @'
(function () {
  "use strict";
  const factories = {
'@ + ($factories -join ",`n") + @'
  };
  const cache = Object.create(null);
  function resolveModule(from, request) {
    const parts = request.startsWith(".") ? from.split("/").slice(0, -1) : [];
    for (const segment of request.split("/")) {
      if (!segment || segment === ".") continue;
      if (segment === "..") parts.pop();
      else parts.push(segment);
    }
    const resolved = parts.join("/");
    return resolved.endsWith(".js") ? resolved : resolved + ".js";
  }
  function load(id, from) {
    const key = from ? resolveModule(from, id) : id;
    if (cache[key]) return cache[key].exports;
    const factory = factories[key];
    if (!factory) throw new Error("Módulo TypeScript compilado não encontrado: " + key);
    const module = { exports: {} };
    cache[key] = module;
    factory(module, module.exports, function (request) { return load(request, key); });
    return module.exports;
  }
  load("ui/app.js");
}());
'@

    Set-Content -LiteralPath $outputFile -Value $bundle -Encoding utf8
    Write-Output "Aplicação TypeScript compilada em $outputFile"
}
finally {
    if (Test-Path -LiteralPath $buildDirectory) {
        $resolvedBuildDirectory = (Resolve-Path -LiteralPath $buildDirectory).Path
        if ($resolvedBuildDirectory -ne $buildDirectory) { throw 'O diretório temporário mudou inesperadamente.' }
        Remove-Item -LiteralPath $resolvedBuildDirectory -Recurse -Force
    }
}
