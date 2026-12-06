$ErrorActionPreference = "Stop"

Write-Host "1/3 Installing dependencies..." -ForegroundColor Cyan
npm --prefix web install
npm --prefix app install

Write-Host "2/3 Building ReBot 2.0 Web & ReBot OS App..." -ForegroundColor Cyan
npm --prefix web run build
npm --prefix app run build

Write-Host "3/3 Assembling unified dist/ bundle..." -ForegroundColor Cyan
if (Test-Path "dist") { Remove-Item "dist" -Recurse -Force }
New-Item -ItemType Directory -Force -Path "dist/app" | Out-Null
Copy-Item -Path "web/dist/*" -Destination "dist" -Recurse -Force
Copy-Item -Path "app/dist/*" -Destination "dist/app" -Recurse -Force

Write-Host "Done! Unified production site ready at ./dist (WebApp linked at ./dist/app/index.html)" -ForegroundColor Green
