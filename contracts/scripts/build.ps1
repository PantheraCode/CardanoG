# Build script for CardanoPay smart contracts (Windows PowerShell)
# This script compiles Aiken validators and prepares them for deployment

$ErrorActionPreference = "Stop"

Write-Host "🔨 Building CardanoPay Smart Contracts..." -ForegroundColor Cyan
Write-Host ""

# Check if Aiken is installed
if (-not (Get-Command aiken -ErrorAction SilentlyContinue)) {
    Write-Host "❌ Error: Aiken is not installed" -ForegroundColor Red
    Write-Host "Please install Aiken from: https://aiken-lang.org/installation-instructions"
    exit 1
}

# Display Aiken version
Write-Host "📦 Aiken version:" -ForegroundColor Yellow
aiken --version
Write-Host ""

# Clean previous build artifacts
Write-Host "🧹 Cleaning previous build artifacts..." -ForegroundColor Yellow
if (Test-Path "plutus.json") { Remove-Item "plutus.json" -Force }
if (Test-Path "artifacts") { Remove-Item "artifacts" -Recurse -Force }
Write-Host ""

# Build contracts
Write-Host "🔧 Compiling validators..." -ForegroundColor Yellow
aiken build

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "✅ Build successful!" -ForegroundColor Green
    Write-Host ""
    
    # Display generated artifacts
    Write-Host "📄 Generated artifacts:" -ForegroundColor Yellow
    if (Test-Path "plutus.json") {
        Get-Item "plutus.json" | Format-Table Name, Length, LastWriteTime
    }
    Write-Host ""
    
    if (Test-Path "artifacts") {
        Write-Host "📁 Validator artifacts:" -ForegroundColor Yellow
        Get-ChildItem "artifacts" | Format-Table Name, Length, LastWriteTime
        Write-Host ""
    }
    
    # Copy plutus.json to backend
    $backendPath = "..\backend\src\contracts"
    if (Test-Path $backendPath) {
        Write-Host "📋 Copying plutus.json to backend..." -ForegroundColor Yellow
        Copy-Item "plutus.json" -Destination "$backendPath\plutus.json" -Force
        Write-Host "✅ Copied to backend\src\contracts\plutus.json" -ForegroundColor Green
    } else {
        Write-Host "⚠️  Backend contracts directory not found" -ForegroundColor Yellow
        Write-Host "   Create ..\backend\src\contracts\ and copy plutus.json manually"
    }
    
    Write-Host ""
    Write-Host "🎉 Build complete!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Next steps:"
    Write-Host "1. Review the generated script addresses above"
    Write-Host "2. Update backend configuration with contract addresses"
    Write-Host "3. Run tests with: npm run test"
    Write-Host "4. See DEPLOYMENT.md for deployment instructions"
} else {
    Write-Host ""
    Write-Host "❌ Build failed!" -ForegroundColor Red
    Write-Host "Please check the error messages above"
    exit 1
}
