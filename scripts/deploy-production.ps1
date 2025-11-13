# Production Deployment Script for CardanoPay
# This script guides through the production deployment process

$ErrorActionPreference = "Stop"

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "CardanoPay Production Deployment" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check if running in production mode
if ($env:NODE_ENV -ne "production") {
    Write-Host "⚠️  Warning: NODE_ENV is not set to 'production'" -ForegroundColor Yellow
    $continue = Read-Host "Continue anyway? (y/N)"
    if ($continue -ne "y" -and $continue -ne "Y") {
        exit 1
    }
}

Write-Host "Step 1: Pre-Deployment Checks" -ForegroundColor Cyan
Write-Host "------------------------------" -ForegroundColor Cyan

# Run security audit
Write-Host "Running security audit..."
if (Test-Path "scripts/security-audit.ps1") {
    $auditResult = & "scripts/security-audit.ps1"
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✓ Security audit passed" -ForegroundColor Green
    } else {
        Write-Host "✗ Security audit failed" -ForegroundColor Red
        exit 1
    }
} else {
    Write-Host "⚠️  Security audit script not found" -ForegroundColor Yellow
}

# Run tests
Write-Host ""
Write-Host "Running tests..."
npm run test
if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ All tests passed" -ForegroundColor Green
} else {
    Write-Host "✗ Tests failed" -ForegroundColor Red
    exit 1
}

# Build check
Write-Host ""
Write-Host "Checking builds..."
npm run build
if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ Build successful" -ForegroundColor Green
} else {
    Write-Host "✗ Build failed" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "Step 2: Smart Contract Deployment" -ForegroundColor Cyan
Write-Host "----------------------------------" -ForegroundColor Cyan
Write-Host ""
Write-Host "⚠️  Smart contracts must be deployed to mainnet manually" -ForegroundColor Yellow
Write-Host ""
Write-Host "To deploy contracts:"
Write-Host "1. cd contracts"
Write-Host "2. Ensure you have mainnet wallet with sufficient ADA"
Write-Host "3. Run: npm run deploy:mainnet"
Write-Host "4. Save contract addresses to contracts/addresses.json"
Write-Host ""
$deployed = Read-Host "Have you deployed contracts to mainnet? (y/N)"
if ($deployed -ne "y" -and $deployed -ne "Y") {
    Write-Host "Please deploy contracts before continuing" -ForegroundColor Red
    exit 1
}

# Verify contract addresses exist
if (-not (Test-Path "contracts/addresses.json")) {
    Write-Host "✗ Contract addresses file not found" -ForegroundColor Red
    Write-Host "Please create contracts/addresses.json with deployed contract addresses"
    exit 1
}

Write-Host "✓ Contract addresses verified" -ForegroundColor Green

Write-Host ""
Write-Host "Step 3: Database Setup" -ForegroundColor Cyan
Write-Host "----------------------" -ForegroundColor Cyan
Write-Host ""

# Check database connection
Write-Host "Checking database connection..."
Push-Location backend
$dbCheck = npx prisma db pull 2>&1
$dbSuccess = $LASTEXITCODE -eq 0
Pop-Location

if ($dbSuccess) {
    Write-Host "✓ Database connection successful" -ForegroundColor Green
} else {
    Write-Host "✗ Database connection failed" -ForegroundColor Red
    Write-Host "Please check DATABASE_URL in backend/.env"
    exit 1
}

# Run migrations
Write-Host ""
Write-Host "Running database migrations..."
$runMigrations = Read-Host "Run migrations on production database? (y/N)"
if ($runMigrations -eq "y" -or $runMigrations -eq "Y") {
    Push-Location backend
    npx prisma migrate deploy
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✓ Migrations completed" -ForegroundColor Green
    } else {
        Write-Host "✗ Migrations failed" -ForegroundColor Red
        Pop-Location
        exit 1
    }
    Pop-Location
} else {
    Write-Host "⚠️  Skipping migrations" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Step 4: Backend Deployment" -ForegroundColor Cyan
Write-Host "--------------------------" -ForegroundColor Cyan
Write-Host ""

# Check Railway CLI
$railwayInstalled = Get-Command railway -ErrorAction SilentlyContinue
if (-not $railwayInstalled) {
    Write-Host "Installing Railway CLI..."
    npm install -g @railway/cli
}

# Deploy backend
Write-Host "Deploying backend to Railway..."
$deployBackend = Read-Host "Deploy backend now? (y/N)"
if ($deployBackend -eq "y" -or $deployBackend -eq "Y") {
    railway up --service backend
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✓ Backend deployed" -ForegroundColor Green
    } else {
        Write-Host "✗ Backend deployment failed" -ForegroundColor Red
        exit 1
    }
} else {
    Write-Host "⚠️  Skipping backend deployment" -ForegroundColor Yellow
}

# Verify backend health
Write-Host ""
Write-Host "Verifying backend health..."
Start-Sleep -Seconds 10
try {
    $response = Invoke-WebRequest -Uri "https://api.cardanopay.com/health" -UseBasicParsing
    if ($response.StatusCode -eq 200) {
        Write-Host "✓ Backend is healthy" -ForegroundColor Green
    } else {
        Write-Host "✗ Backend health check failed" -ForegroundColor Red
        exit 1
    }
} catch {
    Write-Host "✗ Backend health check failed" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "Step 5: Frontend Deployment" -ForegroundColor Cyan
Write-Host "---------------------------" -ForegroundColor Cyan
Write-Host ""

# Check Vercel CLI
$vercelInstalled = Get-Command vercel -ErrorAction SilentlyContinue
if (-not $vercelInstalled) {
    Write-Host "Installing Vercel CLI..."
    npm install -g vercel
}

# Deploy frontend
Write-Host "Deploying frontend to Vercel..."
$deployFrontend = Read-Host "Deploy frontend now? (y/N)"
if ($deployFrontend -eq "y" -or $deployFrontend -eq "Y") {
    vercel --prod
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✓ Frontend deployed" -ForegroundColor Green
    } else {
        Write-Host "✗ Frontend deployment failed" -ForegroundColor Red
        exit 1
    }
} else {
    Write-Host "⚠️  Skipping frontend deployment" -ForegroundColor Yellow
}

# Verify frontend
Write-Host ""
Write-Host "Verifying frontend..."
Start-Sleep -Seconds 10
try {
    $response = Invoke-WebRequest -Uri "https://app.cardanopay.com" -UseBasicParsing
    if ($response.StatusCode -eq 200) {
        Write-Host "✓ Frontend is accessible" -ForegroundColor Green
    } else {
        Write-Host "✗ Frontend verification failed" -ForegroundColor Red
        exit 1
    }
} catch {
    Write-Host "✗ Frontend verification failed" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "Step 6: Smoke Tests" -ForegroundColor Cyan
Write-Host "-------------------" -ForegroundColor Cyan
Write-Host ""

# Run smoke tests
Write-Host "Running smoke tests..."
npm run test:e2e:smoke
if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ Smoke tests passed" -ForegroundColor Green
} else {
    Write-Host "⚠️  Some smoke tests failed" -ForegroundColor Yellow
    $continue = Read-Host "Continue anyway? (y/N)"
    if ($continue -ne "y" -and $continue -ne "Y") {
        exit 1
    }
}

Write-Host ""
Write-Host "Step 7: Post-Deployment Verification" -ForegroundColor Cyan
Write-Host "-------------------------------------" -ForegroundColor Cyan
Write-Host ""

# Check all endpoints
Write-Host "Verifying endpoints..."
$endpoints = @(
    "https://api.cardanopay.com/health",
    "https://api.cardanopay.com/api/docs",
    "https://app.cardanopay.com"
)

$allHealthy = $true
foreach ($endpoint in $endpoints) {
    Write-Host "Checking $endpoint... " -NoNewline
    try {
        $response = Invoke-WebRequest -Uri $endpoint -UseBasicParsing
        if ($response.StatusCode -eq 200) {
            Write-Host "✓" -ForegroundColor Green
        } else {
            Write-Host "✗" -ForegroundColor Red
            $allHealthy = $false
        }
    } catch {
        Write-Host "✗" -ForegroundColor Red
        $allHealthy = $false
    }
}

if ($allHealthy) {
    Write-Host "✓ All endpoints healthy" -ForegroundColor Green
} else {
    Write-Host "✗ Some endpoints failed" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "Step 8: Monitoring Setup" -ForegroundColor Cyan
Write-Host "-----------------------" -ForegroundColor Cyan
Write-Host ""

Write-Host "Verify the following monitoring services are configured:"
Write-Host "- Sentry error tracking"
Write-Host "- Uptime monitoring (UptimeRobot, Pingdom, etc.)"
Write-Host "- CloudWatch alarms (if using AWS)"
Write-Host "- Log aggregation"
Write-Host ""
$monitoring = Read-Host "Is monitoring configured? (y/N)"
if ($monitoring -ne "y" -and $monitoring -ne "Y") {
    Write-Host "⚠️  Please configure monitoring" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "✓ Production Deployment Complete!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Deployment Summary:"
Write-Host "- Backend: https://api.cardanopay.com"
Write-Host "- Frontend: https://app.cardanopay.com"
Write-Host "- API Docs: https://api.cardanopay.com/api/docs"
Write-Host ""
Write-Host "Next Steps:"
Write-Host "1. Monitor error rates in Sentry"
Write-Host "2. Check application logs"
Write-Host "3. Verify transaction processing"
Write-Host "4. Test with real wallets"
Write-Host "5. Announce launch to users"
Write-Host ""
Write-Host "⚠️  Keep monitoring the application for the next 24 hours" -ForegroundColor Yellow
Write-Host ""
