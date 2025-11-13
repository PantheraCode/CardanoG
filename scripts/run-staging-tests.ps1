# CardanoPay Staging Integration Tests Runner (PowerShell)
# This script runs comprehensive integration tests against the staging environment

$ErrorActionPreference = "Stop"

Write-Host "======================================" -ForegroundColor Cyan
Write-Host "CardanoPay Staging Integration Tests" -ForegroundColor Cyan
Write-Host "======================================" -ForegroundColor Cyan
Write-Host ""

# Check if .env.staging exists
if (-not (Test-Path ".env.staging")) {
    Write-Host "Error: .env.staging file not found" -ForegroundColor Red
    Write-Host "Please create .env.staging with your staging environment configuration"
    Write-Host "See .env.staging for template"
    exit 1
}

# Load environment variables from .env.staging
Get-Content ".env.staging" | ForEach-Object {
    if ($_ -match '^([^#][^=]+)=(.*)$') {
        $name = $matches[1].Trim()
        $value = $matches[2].Trim()
        [Environment]::SetEnvironmentVariable($name, $value, "Process")
    }
}

# Verify required environment variables
$requiredVars = @("STAGING_FRONTEND_URL", "STAGING_BACKEND_URL")
$missingVars = @()

foreach ($var in $requiredVars) {
    if (-not [Environment]::GetEnvironmentVariable($var)) {
        $missingVars += $var
    }
}

if ($missingVars.Count -gt 0) {
    Write-Host "Error: Missing required environment variables:" -ForegroundColor Red
    foreach ($var in $missingVars) {
        Write-Host "  - $var"
    }
    exit 1
}

$frontendUrl = [Environment]::GetEnvironmentVariable("STAGING_FRONTEND_URL")
$backendUrl = [Environment]::GetEnvironmentVariable("STAGING_BACKEND_URL")
$network = [Environment]::GetEnvironmentVariable("CARDANO_NETWORK")
if (-not $network) { $network = "preview" }

Write-Host "Environment Configuration:"
Write-Host "  Frontend: $frontendUrl"
Write-Host "  Backend:  $backendUrl"
Write-Host "  Network:  $network"
Write-Host ""

# Check if staging is accessible
Write-Host "Checking staging environment accessibility..."

try {
    $response = Invoke-WebRequest -Uri "$backendUrl/health" -Method Get -UseBasicParsing -TimeoutSec 10
    if ($response.StatusCode -eq 200) {
        Write-Host "✓ Backend is accessible" -ForegroundColor Green
    }
} catch {
    Write-Host "✗ Backend is not accessible" -ForegroundColor Red
    Write-Host "Please verify your staging deployment"
    exit 1
}

try {
    $response = Invoke-WebRequest -Uri $frontendUrl -Method Get -UseBasicParsing -TimeoutSec 10
    if ($response.StatusCode -eq 200) {
        Write-Host "✓ Frontend is accessible" -ForegroundColor Green
    }
} catch {
    Write-Host "✗ Frontend is not accessible" -ForegroundColor Red
    Write-Host "Please verify your staging deployment"
    exit 1
}

Write-Host ""
Write-Host "======================================" -ForegroundColor Cyan
Write-Host "Running Integration Tests" -ForegroundColor Cyan
Write-Host "======================================" -ForegroundColor Cyan
Write-Host ""

# Get test suite from argument
$testSuite = if ($args.Count -gt 0) { $args[0] } else { "all" }

switch ($testSuite) {
    "wallet" {
        Write-Host "Running wallet integration tests..."
        npx playwright test e2e/staging/wallet-integration.spec.ts --config=e2e/staging-integration.config.ts
    }
    "payment" {
        Write-Host "Running payment integration tests..."
        npx playwright test e2e/staging/payment-integration.spec.ts --config=e2e/staging-integration.config.ts
    }
    "payroll" {
        Write-Host "Running payroll integration tests..."
        npx playwright test e2e/staging/payroll-integration.spec.ts --config=e2e/staging-integration.config.ts
    }
    "treasury" {
        Write-Host "Running treasury integration tests..."
        npx playwright test e2e/staging/treasury-integration.spec.ts --config=e2e/staging-integration.config.ts
    }
    "webhook" {
        Write-Host "Running webhook integration tests..."
        npx playwright test e2e/staging/webhook-integration.spec.ts --config=e2e/staging-integration.config.ts
    }
    "performance" {
        Write-Host "Running performance tests..."
        npx playwright test e2e/staging/performance-integration.spec.ts --config=e2e/staging-integration.config.ts
    }
    "all" {
        Write-Host "Running all integration tests..."
        npx playwright test e2e/staging/ --config=e2e/staging-integration.config.ts
    }
    default {
        Write-Host "Unknown test suite: $testSuite" -ForegroundColor Red
        Write-Host "Available options: wallet, payment, payroll, treasury, webhook, performance, all"
        exit 1
    }
}

$testExitCode = $LASTEXITCODE

Write-Host ""
Write-Host "======================================" -ForegroundColor Cyan
Write-Host "Test Results" -ForegroundColor Cyan
Write-Host "======================================" -ForegroundColor Cyan

if ($testExitCode -eq 0) {
    Write-Host "✓ All tests passed" -ForegroundColor Green
} else {
    Write-Host "✗ Some tests failed" -ForegroundColor Red
    Write-Host "Check the test report for details:"
    Write-Host "  npx playwright show-report test-results/staging-report"
}

Write-Host ""
Write-Host "Test artifacts saved to: test-results/"
Write-Host "View HTML report: npx playwright show-report test-results/staging-report"
Write-Host ""

exit $testExitCode
