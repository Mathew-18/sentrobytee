$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Parent $PSScriptRoot
Push-Location $projectRoot
try {
  $env:SITE_URL = 'https://mathew-18.github.io/sentrobytee'
  node scripts/build-portable.mjs
  if ($LASTEXITCODE -ne 0) { throw 'Static build failed. The publishing directory was not updated.' }
  Get-ChildItem -Force -LiteralPath (Join-Path $projectRoot 'dist/portable') | ForEach-Object {
    Copy-Item -LiteralPath $_.FullName -Destination $projectRoot -Recurse -Force
  }
  Write-Host 'Ready to publish the repository root to GitHub Pages.'
} finally { Pop-Location }

