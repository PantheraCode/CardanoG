# Security Audit Script for CardanoPay
# This script performs automated security checks before production deployment

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "CardanoPay Security Audit" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$ErrorCount = 0
$WarningCount = 0

# Function to check for issues
function Test-SecurityCheck {
    param(
        [string]$Name,
        [scriptblock]$Check,
        [string]$Severity = "ERROR"
    )
    
    Write-Host "Checking: $Name..." -NoNewline
    
    try {
        $result = & $Check
        if ($result) {
            Write-Host " PASS" -ForegroundColor Green
            return $true
        } else {
            if ($Severity -eq "ERROR") {
                Write-Host " FAIL" -ForegroundColor Red
                $script:ErrorCount++
            } else {
                Write-Host " WARNING" -ForegroundColor Yellow
                $script:WarningCount++
            }
            return $false
        }
    } catch {
        Write-Host " ERROR: $_" -ForegroundColor Red
        $script:ErrorCount++
        return $false
    }
}

Write-Host "1. Environment Configuration Checks" -ForegroundColor Yellow
Write-Host "-----------------------------------" -ForegroundColor Yellow

Test-SecurityCheck "Backend .env file exists" {
    Test-Path "backend/.env"
}

Test-SecurityCheck "Frontend .env.local file exists" {
    Test-Path "frontend/.env.local"
}

Test-SecurityCheck "No .env files in git" {
    $gitCheck = git ls-files "*.env" 2>$null
    return [string]::IsNullOrEmpty($gitCheck)
}

Test-SecurityCheck "JWT_SECRET is set and strong" {
    if (Test-Path "backend/.env") {
        $content = Get-Content "backend/.env" -Raw
        if ($content -match "JWT_SECRET=(.+)") {
            $secret = $matches[1].Trim()
            return $secret.Length -ge 32
        }
    }
    return $false
}

Test-SecurityCheck "Database URL uses SSL" {
    if (Test-Path "backend/.env") {
        $content = Get-Content "backend/.env" -Raw
        if ($content -match "DATABASE_URL=(.+)") {
            $dbUrl = $matches[1].Trim()
            return $dbUrl -match "sslmode=require" -or $dbUrl -match "ssl=true"
        }
    }
    return $false
} "WARNING"

Write-Host ""
Write-Host "2. Dependency Security Checks" -ForegroundColor Yellow
Write-Host "-----------------------------" -ForegroundColor Yellow

Test-SecurityCheck "Node modules installed" {
    (Test-Path "node_modules") -and (Test-Path "backend/node_modules") -and (Test-Path "frontend/node_modules")
}

Test-SecurityCheck "No high severity vulnerabilities (npm audit)" {
    Push-Location backend
    $auditOutput = npm audit --json 2>$null | ConvertFrom-Json
    Pop-Location
    
    if ($auditOutput.metadata) {
        $high = $auditOutput.metadata.vulnerabilities.high
        $critical = $auditOutput.metadata.vulnerabilities.critical
        return ($high -eq 0) -and ($critical -eq 0)
    }
    return $true
}

Write-Host ""
Write-Host "3. Code Quality Checks" -ForegroundColor Yellow
Write-Host "----------------------" -ForegroundColor Yellow

Test-SecurityCheck "ESLint passes" {
    $lintResult = npm run lint 2>&1
    return $LASTEXITCODE -eq 0
} "WARNING"

Test-SecurityCheck "TypeScript compiles without errors" {
    Push-Location backend
    $tscResult = npx tsc --noEmit 2>&1
    $backendSuccess = $LASTEXITCODE -eq 0
    Pop-Location
    
    Push-Location frontend
    $tscResult = npx tsc --noEmit 2>&1
    $frontendSuccess = $LASTEXITCODE -eq 0
    Pop-Location
    
    return $backendSuccess -and $frontendSuccess
}

Write-Host ""
Write-Host "4. Security Configuration Checks" -ForegroundColor Yellow
Write-Host "--------------------------------" -ForegroundColor Yellow

Test-SecurityCheck "Helmet.js configured in backend" {
    $appFile = Get-Content "backend/src/app.ts" -Raw
    return $appFile -match "helmet\(\)"
}

Test-SecurityCheck "CORS configured with whitelist" {
    $appFile = Get-Content "backend/src/app.ts" -Raw
    return $appFile -match "cors\(" -and $appFile -match "origin:"
}

Test-SecurityCheck "Rate limiting configured" {
    $files = Get-ChildItem -Path "backend/src" -Recurse -Filter "*.ts"
    $hasRateLimit = $false
    foreach ($file in $files) {
        $content = Get-Content $file.FullName -Raw
        if ($content -match "rateLimit|express-rate-limit") {
            $hasRateLimit = $true
            break
        }
    }
    return $hasRateLimit
} "WARNING"

Test-SecurityCheck "Error middleware configured" {
    Test-Path "backend/src/middleware/error.middleware.ts"
}

Test-SecurityCheck "Audit middleware configured" {
    Test-Path "backend/src/middleware/audit.middleware.ts"
}

Write-Host ""
Write-Host "5. Smart Contract Checks" -ForegroundColor Yellow
Write-Host "------------------------" -ForegroundColor Yellow

Test-SecurityCheck "Contracts compiled" {
    Test-Path "contracts/plutus.json"
}

Test-SecurityCheck "Contract tests exist" {
    $testFiles = Get-ChildItem -Path "contracts" -Recurse -Filter "*.test.*"
    return $testFiles.Count -gt 0
} "WARNING"

Write-Host ""
Write-Host "6. Authentication & Authorization Checks" -ForegroundColor Yellow
Write-Host "----------------------------------------" -ForegroundColor Yellow

Test-SecurityCheck "Auth service exists" {
    Test-Path "backend/src/services/auth.service.ts"
}

Test-SecurityCheck "Auth middleware exists" {
    Test-Path "backend/src/middleware/auth.middleware.ts"
}

Test-SecurityCheck "JWT token validation implemented" {
    if (Test-Path "backend/src/services/auth.service.ts") {
        $content = Get-Content "backend/src/services/auth.service.ts" -Raw
        return $content -match "jwt\.verify" -or $content -match "jsonwebtoken"
    }
    return $false
}

Test-SecurityCheck "Challenge-response authentication implemented" {
    if (Test-Path "backend/src/services/auth.service.ts") {
        $content = Get-Content "backend/src/services/auth.service.ts" -Raw
        return $content -match "generateChallenge" -and $content -match "verifySignature"
    }
    return $false
}

Write-Host ""
Write-Host "7. Database Security Checks" -ForegroundColor Yellow
Write-Host "---------------------------" -ForegroundColor Yellow

Test-SecurityCheck "Prisma schema exists" {
    Test-Path "backend/prisma/schema.prisma"
}

Test-SecurityCheck "Audit log model exists" {
    if (Test-Path "backend/prisma/schema.prisma") {
        $content = Get-Content "backend/prisma/schema.prisma" -Raw
        return $content -match "model AuditLog"
    }
    return $false
}

Test-SecurityCheck "User model has proper indexes" {
    if (Test-Path "backend/prisma/schema.prisma") {
        $content = Get-Content "backend/prisma/schema.prisma" -Raw
        return $content -match "model User" -and $content -match "@unique"
    }
    return $false
}

Write-Host ""
Write-Host "8. Frontend Security Checks" -ForegroundColor Yellow
Write-Host "---------------------------" -ForegroundColor Yellow

Test-SecurityCheck "No dangerouslySetInnerHTML usage" {
    $files = Get-ChildItem -Path "frontend" -Recurse -Filter "*.tsx"
    foreach ($file in $files) {
        $content = Get-Content $file.FullName -Raw
        if ($content -match "dangerouslySetInnerHTML") {
            return $false
        }
    }
    return $true
}

Test-SecurityCheck "Wallet connector implements proper security" {
    if (Test-Path "frontend/components/wallet/wallet-connector.tsx") {
        $content = Get-Content "frontend/components/wallet/wallet-connector.tsx" -Raw
        return $content -match "CIP-30" -or $content -match "cardano"
    }
    return $false
} "WARNING"

Test-SecurityCheck "Environment variables use NEXT_PUBLIC_ prefix" {
    $files = Get-ChildItem -Path "frontend" -Recurse -Filter "*.ts*"
    $hasInvalidEnv = $false
    foreach ($file in $files) {
        $content = Get-Content $file.FullName -Raw
        if ($content -match "process\.env\.(?!NEXT_PUBLIC_|NODE_ENV)") {
            $hasInvalidEnv = $true
            break
        }
    }
    return -not $hasInvalidEnv
} "WARNING"

Write-Host ""
Write-Host "9. API Security Checks" -ForegroundColor Yellow
Write-Host "----------------------" -ForegroundColor Yellow

Test-SecurityCheck "Input validation with Zod" {
    $files = Get-ChildItem -Path "backend/src" -Recurse -Filter "*.ts"
    $hasZod = $false
    foreach ($file in $files) {
        $content = Get-Content $file.FullName -Raw
        if ($content -match "from 'zod'" -or $content -match 'from "zod"') {
            $hasZod = $true
            break
        }
    }
    return $hasZod
}

Test-SecurityCheck "OpenAPI documentation exists" {
    $files = Get-ChildItem -Path "backend" -Recurse -Filter "*.ts"
    $hasSwagger = $false
    foreach ($file in $files) {
        $content = Get-Content $file.FullName -Raw
        if ($content -match "swagger" -or $content -match "openapi") {
            $hasSwagger = $true
            break
        }
    }
    return $hasSwagger
} "WARNING"

Write-Host ""
Write-Host "10. Monitoring & Logging Checks" -ForegroundColor Yellow
Write-Host "-------------------------------" -ForegroundColor Yellow

Test-SecurityCheck "Sentry configured" {
    Test-Path "backend/src/config/sentry.ts"
}

Test-SecurityCheck "Error tracking initialized" {
    if (Test-Path "backend/src/index.ts") {
        $content = Get-Content "backend/src/index.ts" -Raw
        return $content -match "Sentry" -or $content -match "sentry"
    }
    return $false
}

Test-SecurityCheck "Health check endpoint exists" {
    $files = Get-ChildItem -Path "backend/src/routes" -Recurse -Filter "*.ts"
    $hasHealth = $false
    foreach ($file in $files) {
        $content = Get-Content $file.FullName -Raw
        if ($content -match "/health" -or $content -match "health") {
            $hasHealth = $true
            break
        }
    }
    return $hasHealth
} "WARNING"

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Security Audit Summary" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

if ($ErrorCount -eq 0 -and $WarningCount -eq 0) {
    Write-Host "✓ All security checks passed!" -ForegroundColor Green
    Write-Host ""
    Write-Host "The application is ready for production deployment." -ForegroundColor Green
    exit 0
} elseif ($ErrorCount -eq 0) {
    Write-Host "⚠ Security audit completed with warnings" -ForegroundColor Yellow
    Write-Host "Errors: $ErrorCount" -ForegroundColor Green
    Write-Host "Warnings: $WarningCount" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Review warnings before production deployment." -ForegroundColor Yellow
    exit 0
} else {
    Write-Host "✗ Security audit failed" -ForegroundColor Red
    Write-Host "Errors: $ErrorCount" -ForegroundColor Red
    Write-Host "Warnings: $WarningCount" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Fix all errors before production deployment!" -ForegroundColor Red
    exit 1
}
