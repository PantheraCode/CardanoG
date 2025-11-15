#!/usr/bin/env pwsh
# Script to cleanly restart the development server

Write-Host "🔄 Restarting CardanoPay Development Server..." -ForegroundColor Cyan
Write-Host ""

# Stop any running node processes
Write-Host "Stopping running processes..." -ForegroundColor Yellow
Get-Process -Name "node" -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
Start-Sleep -Seconds 2

# Clear Next.js cache
Write-Host "Clearing Next.js cache..." -ForegroundColor Yellow
if (Test-Path "frontend/.next") {
    Remove-Item -Recurse -Force "frontend/.next" -ErrorAction SilentlyContinue
    Write-Host "✓ Cleared .next directory" -ForegroundColor Green
}

# Clear node cache
if (Test-Path "frontend/node_modules/.cache") {
    Remove-Item -Recurse -Force "frontend/node_modules/.cache" -ErrorAction SilentlyContinue
    Write-Host "✓ Cleared node_modules cache" -ForegroundColor Green
}

Write-Host ""
Write-Host "✅ Cache cleared successfully!" -ForegroundColor Green
Write-Host ""
Write-Host "Now run:" -ForegroundColor Cyan
Write-Host "  cd frontend" -ForegroundColor White
Write-Host "  npm run dev" -ForegroundColor White
Write-Host ""
