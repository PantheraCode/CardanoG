# Test script for CardanoPay smart contracts (Windows PowerShell)
# Runs all Aiken tests and displays results

$ErrorActionPreference = "Stop"

Write-Host "🧪 Testing CardanoPay Smart Contracts..." -ForegroundColor Cyan
Write-Host ""

# Check if Aiken is installed
if (-not (Get-Command aiken -ErrorAction SilentlyContinue)) {
    Write-Host "❌ Error: Aiken is not installed" -ForegroundColor Red
    Write-Host "Please install Aiken from: https://aiken-lang.org/installation-instructions"
    exit 1
}

# Run tests
Write-Host "🔍 Running validator tests..." -ForegroundColor Yellow
Write-Host ""

aiken check

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "✅ All tests passed!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Test coverage:" -ForegroundColor Yellow
    Write-Host "- Escrow validator: Release, Cancel, Approve"
    Write-Host "- Payroll validator: Distribute, Cancel"
    Write-Host "- Treasury validator: Propose, Approve, Execute"
    Write-Host ""
    Write-Host "🎉 Smart contracts are ready for deployment!" -ForegroundColor Green
} else {
    Write-Host ""
    Write-Host "❌ Tests failed!" -ForegroundColor Red
    Write-Host "Please review the error messages above and fix the issues"
    exit 1
}
