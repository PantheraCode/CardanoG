# ==============================================
# CardanoPay Staging Environment Setup Script (PowerShell)
# ==============================================
#
# This script helps you set up the staging environment
# by guiding you through the configuration process.
#
# Usage: .\scripts\setup-staging.ps1
#

# Colors for output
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

# Check if required tools are installed
function Test-Requirements {
    Write-Header "Checking Requirements"
    
    $missingTools = @()
    
    if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
        $missingTools += "node"
    }
    
    if (-not (Get-Command npm -ErrorAction SilentlyContinue)) {
        $missingTools += "npm"
    }
    
    if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
        $missingTools += "git"
    }
    
    if ($missingTools.Count -gt 0) {
        Write-Error "Missing required tools: $($missingTools -join ', ')"
        Write-Host "Please install them and try again."
        exit 1
    }
    
    Write-Success "All required tools are installed"
}

# Generate JWT secret
function New-JwtSecret {
    $bytes = New-Object byte[] 32
    $rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
    $rng.GetBytes($bytes)
    return [Convert]::ToBase64String($bytes)
}

# Main setup function
function Start-Setup {
    Clear-Host
    Write-Host @"
╔═══════════════════════════════════════════════════╗
║                                                   ║
║     CardanoPay Staging Environment Setup         ║
║                                                   ║
╚═══════════════════════════════════════════════════╝
"@ -ForegroundColor Green
    
    Write-Host ""
    
    Test-Requirements
    
    Write-Header "Setup Overview"
    Write-Host "This script will help you configure:"
    Write-Host "  1. Supabase (PostgreSQL Database)"
    Write-Host "  2. Upstash (Redis Cache)"
    Write-Host "  3. Blockfrost (Cardano API)"
    Write-Host "  4. Railway (Backend Deployment)"
    Write-Host "  5. Vercel (Frontend Deployment)"
    Write-Host ""
    Read-Host "Press Enter to continue or Ctrl+C to cancel"
    
    # Step 1: Supabase
    Write-Header "Step 1: Supabase Configuration"
    Write-Info "Please create a Supabase project at https://supabase.com"
    Write-Host ""
    $supabaseUrl = Read-Host "Enter your Supabase connection string (pooled)"
    
    if ([string]::IsNullOrWhiteSpace($supabaseUrl)) {
        Write-Error "Supabase URL is required"
        exit 1
    }
    
    Write-Success "Supabase configured"
    
    # Step 2: Upstash
    Write-Header "Step 2: Upstash Configuration"
    Write-Info "Please create an Upstash Redis database at https://upstash.com"
    Write-Host ""
    $upstashUrl = Read-Host "Enter your Upstash Redis URL"
    
    if ([string]::IsNullOrWhiteSpace($upstashUrl)) {
        Write-Error "Upstash URL is required"
        exit 1
    }
    
    Write-Success "Upstash configured"
    
    # Step 3: Blockfrost
    Write-Header "Step 3: Blockfrost Configuration"
    Write-Info "Please create a Preview testnet project at https://blockfrost.io"
    Write-Host ""
    $blockfrostKey = Read-Host "Enter your Blockfrost API key (preview...)"
    
    if ([string]::IsNullOrWhiteSpace($blockfrostKey)) {
        Write-Error "Blockfrost API key is required"
        exit 1
    }
    
    Write-Success "Blockfrost configured"
    
    # Step 4: Generate JWT Secret
    Write-Header "Step 4: JWT Secret Generation"
    Write-Info "Generating a secure JWT secret..."
    $jwtSecret = New-JwtSecret
    Write-Success "JWT secret generated"
    
    # Step 5: Frontend URL
    Write-Header "Step 5: Frontend URL"
    $frontendUrl = Read-Host "Enter your Vercel frontend URL (or press Enter for default)"
    
    if ([string]::IsNullOrWhiteSpace($frontendUrl)) {
        $frontendUrl = "https://cardanopay-staging.vercel.app"
    }
    
    Write-Success "Frontend URL configured"
    
    # Step 6: Backend URL
    Write-Header "Step 6: Backend URL"
    $backendUrl = Read-Host "Enter your Railway backend URL (or press Enter for default)"
    
    if ([string]::IsNullOrWhiteSpace($backendUrl)) {
        $backendUrl = "https://cardanopay-staging.up.railway.app"
    }
    
    Write-Success "Backend URL configured"
    
    # Create backend .env file
    Write-Header "Creating Backend Environment File"
    
    $backendEnv = @"
# CardanoPay Backend - STAGING Environment
# Generated on $(Get-Date -Format "yyyy-MM-dd HH:mm:ss")

NODE_ENV="staging"
PORT=3001

# Database (Supabase)
DATABASE_URL="$supabaseUrl"

# Redis (Upstash)
REDIS_URL="$upstashUrl"

# JWT Authentication
JWT_SECRET="$jwtSecret"
JWT_EXPIRES_IN="24h"
JWT_REFRESH_EXPIRES_IN="7d"

# Cardano Blockchain (Blockfrost)
BLOCKFROST_API_KEY="$blockfrostKey"
BLOCKFROST_NETWORK="preview"

# CORS
CORS_ORIGIN="$frontendUrl"

# Logging
LOG_LEVEL="info"

# Rate Limiting
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX_REQUESTS=100

# Session
SESSION_TTL=86400
CHALLENGE_TTL=300

# Webhook
WEBHOOK_TIMEOUT=10000
WEBHOOK_MAX_RETRIES=5

# Indexer
INDEXER_POLL_INTERVAL=20000
INDEXER_ENABLED=true
"@
    
    $backendEnv | Out-File -FilePath "backend\.env.staging" -Encoding UTF8
    Write-Success "Backend .env.staging file created"
    
    # Create frontend .env file
    Write-Header "Creating Frontend Environment File"
    
    $frontendEnv = @"
# CardanoPay Frontend - STAGING Environment
# Generated on $(Get-Date -Format "yyyy-MM-dd HH:mm:ss")

NEXT_PUBLIC_API_URL="$backendUrl"
NEXT_PUBLIC_NETWORK="preview"
"@
    
    $frontendEnv | Out-File -FilePath "frontend\.env.staging" -Encoding UTF8
    Write-Success "Frontend .env.staging file created"
    
    # Summary
    Write-Header "Setup Complete!"
    Write-Host ""
    Write-Success "Configuration files created:"
    Write-Host "  • backend\.env.staging"
    Write-Host "  • frontend\.env.staging"
    Write-Host ""
    Write-Info "Next steps:"
    Write-Host "  1. Review the generated .env files"
    Write-Host "  2. Set up Railway environment variables from backend\.env.staging"
    Write-Host "  3. Set up Vercel environment variables from frontend\.env.staging"
    Write-Host "  4. Configure GitHub secrets for CI/CD"
    Write-Host "  5. Push to staging branch to trigger deployment"
    Write-Host ""
    Write-Info "For detailed instructions, see STAGING_DEPLOYMENT.md"
    Write-Host ""
    
    # Offer to copy JWT secret to clipboard
    $copyJwt = Read-Host "Copy JWT secret to clipboard? (y/n)"
    if ($copyJwt -eq "y") {
        $jwtSecret | Set-Clipboard
        Write-Success "JWT secret copied to clipboard"
    }
}

# Run main function
Start-Setup

