# ==============================================
# CardanoPay Staging Deployment Verification (PowerShell)
# ==============================================
#
# This script verifies that the staging deployment
# is working correctly by checking all endpoints
# and services.
#
# Usage: .\scripts\verify-staging.ps1
#

# Configuration
$BackendUrl = if ($env:BACKEND_URL) { $env:BACKEND_URL } else { "https://cardanopay-staging.up.railway.app" }
$FrontendUrl = if ($env:FRONTEND_URL) { $env:FRONTEND_URL } else { "https://cardanopay-staging.vercel.app" }

# Helper functions
function Write-Header {
    param([string]$Message)
    Write-Host "`n========================================" -ForegroundColor Blue
    Write-Host $Message -ForegroundColor Blue
    Write-Host "========================================`n" -ForegroundColor Blue
}

function Write-Success {
    param([string]$Message)
    Write-Host "✓ $Message" -ForegroundColor Green
}

function Write-Warning {
    param([string]$Message)
    Write-Host "⚠ $Message" -ForegroundColor Yellow
}

function Write-Error {
    param([string]$Message)
    Write-Host "✗ $Message" -ForegroundColor Red
}

function Write-Info {
    param([string]$Message)
    Write-Host "ℹ $Message" -ForegroundColor Cyan
}

# Test HTTP endpoint
function Test-Endpoint {
    param(
        [string]$Url,
        [string]$Description
    )
    
    try {
        $response = Invoke-WebRequest -Uri $Url -UseBasicParsing -TimeoutSec 10
        if ($response.StatusCode -eq 200) {
            return @{ Success = $true; Content = $response.Content }
        }
        return @{ Success = $false; Content = $null }
    }
    catch {
        return @{ Success = $false; Content = $null }
    }
}

# Main verification function
function Start-Verification {
    Clear-Host
    Write-Host @"
╔═══════════════════════════════════════════════════╗
║                                                   ║
║   CardanoPay Staging Deployment Verification     ║
║                                                   ║
╚═══════════════════════════════════════════════════╝
"@ -ForegroundColor Green
    
    Write-Host ""
    Write-Info "Backend URL: $BackendUrl"
    Write-Info "Frontend URL: $FrontendUrl"
    Write-Host ""
    
    $allPassed = $true
    
    # Test 1: Backend Health Check
    Write-Header "Test 1: Backend Health Check"
    $result = Test-Endpoint -Url "$BackendUrl/health" -Description "Backend Health"
    if ($result.Success) {
        $json = $result.Content | ConvertFrom-Json
        Write-Host ($json | ConvertTo-Json -Depth 10)
        Write-Success "Backend health check passed"
    }
    else {
        Write-Error "Backend health check failed"
        $allPassed = $false
    }
    
    # Test 2: Backend Readiness Check
    Write-Header "Test 2: Backend Readiness Check"
    $result = Test-Endpoint -Url "$BackendUrl/health/ready" -Description "Backend Readiness"
    if ($result.Success) {
        $json = $result.Content | ConvertFrom-Json
        Write-Host ($json | ConvertTo-Json -Depth 10)
        
        if ($json.status -eq "ready") {
            Write-Success "All services are ready"
        }
        else {
            Write-Warning "Some services may not be connected"
            $allPassed = $false
        }
    }
    else {
        Write-Error "Backend readiness check failed"
        $allPassed = $false
    }
    
    # Test 3: API Documentation
    Write-Header "Test 3: API Documentation"
    $result = Test-Endpoint -Url "$BackendUrl/api/docs" -Description "API Documentation"
    if ($result.Success) {
        Write-Success "API documentation is accessible"
        Write-Info "View at: $BackendUrl/api/docs"
    }
    else {
        Write-Warning "API documentation may not be accessible"
    }
    
    # Test 4: OpenAPI Spec
    Write-Header "Test 4: OpenAPI Specification"
    $result = Test-Endpoint -Url "$BackendUrl/api/docs.json" -Description "OpenAPI Spec"
    if ($result.Success) {
        Write-Success "OpenAPI spec is accessible"
        Write-Info "View at: $BackendUrl/api/docs.json"
    }
    else {
        Write-Warning "OpenAPI spec may not be accessible"
    }
    
    # Test 5: Frontend Accessibility
    Write-Header "Test 5: Frontend Accessibility"
    $result = Test-Endpoint -Url $FrontendUrl -Description "Frontend"
    if ($result.Success) {
        Write-Success "Frontend is accessible"
        Write-Info "View at: $FrontendUrl"
    }
    else {
        Write-Error "Frontend is not accessible"
        $allPassed = $false
    }
    
    # Test 6: Database Connection
    Write-Header "Test 6: Database Connection"
    $result = Test-Endpoint -Url "$BackendUrl/health/ready" -Description "Database Check"
    if ($result.Success) {
        $json = $result.Content | ConvertFrom-Json
        if ($json.services.database -eq "connected") {
            Write-Success "Database is connected"
        }
        else {
            Write-Error "Database connection failed"
            Write-Info "Check DATABASE_URL in Railway"
            $allPassed = $false
        }
    }
    
    # Test 7: Redis Connection
    Write-Header "Test 7: Redis Connection"
    if ($result.Success) {
        $json = $result.Content | ConvertFrom-Json
        if ($json.services.redis -eq "connected") {
            Write-Success "Redis is connected"
        }
        else {
            Write-Error "Redis connection failed"
            Write-Info "Check REDIS_URL in Railway"
            $allPassed = $false
        }
    }
    
    # Test 8: Cardano Service
    Write-Header "Test 8: Cardano Service"
    if ($result.Success) {
        $json = $result.Content | ConvertFrom-Json
        if ($json.services.cardano -eq "connected") {
            Write-Success "Cardano service is connected"
        }
        else {
            Write-Error "Cardano service connection failed"
            Write-Info "Check BLOCKFROST_API_KEY and BLOCKFROST_NETWORK in Railway"
            $allPassed = $false
        }
    }
    
    # Test 9: SSL/TLS
    Write-Header "Test 9: SSL/TLS Configuration"
    if ($BackendUrl -match "^https://") {
        Write-Success "Backend is using HTTPS"
    }
    else {
        Write-Warning "Backend is not using HTTPS"
    }
    
    if ($FrontendUrl -match "^https://") {
        Write-Success "Frontend is using HTTPS"
    }
    else {
        Write-Warning "Frontend is not using HTTPS"
    }
    
    # Summary
    Write-Header "Verification Summary"
    if ($allPassed) {
        Write-Host @"
╔═══════════════════════════════════════════════════╗
║                                                   ║
║          ✓ All Critical Tests Passed!            ║
║                                                   ║
╚═══════════════════════════════════════════════════╝
"@ -ForegroundColor Green
        
        Write-Host ""
        Write-Success "Staging deployment is healthy and ready to use"
        Write-Host ""
        Write-Info "Quick Links:"
        Write-Host "  • Frontend:  $FrontendUrl"
        Write-Host "  • Backend:   $BackendUrl"
        Write-Host "  • API Docs:  $BackendUrl/api/docs"
        Write-Host "  • Health:    $BackendUrl/health"
        Write-Host "  • Readiness: $BackendUrl/health/ready"
        exit 0
    }
    else {
        Write-Host @"
╔═══════════════════════════════════════════════════╗
║                                                   ║
║          ✗ Some Tests Failed                     ║
║                                                   ║
╚═══════════════════════════════════════════════════╝
"@ -ForegroundColor Red
        
        Write-Host ""
        Write-Error "Staging deployment has issues that need attention"
        Write-Host ""
        Write-Info "Troubleshooting:"
        Write-Host "  1. Check Railway logs for backend errors"
        Write-Host "  2. Check Vercel logs for frontend errors"
        Write-Host "  3. Verify all environment variables are set correctly"
        Write-Host "  4. Review STAGING_DEPLOYMENT.md for setup instructions"
        exit 1
    }
}

# Run main function
Start-Verification

