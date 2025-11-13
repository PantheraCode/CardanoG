#!/bin/bash

# ==============================================
# CardanoPay Staging Environment Setup Script
# ==============================================
#
# This script helps you set up the staging environment
# by guiding you through the configuration process.
#
# Usage: ./scripts/setup-staging.sh
#

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Helper functions
print_header() {
    echo -e "\n${BLUE}========================================${NC}"
    echo -e "${BLUE}$1${NC}"
    echo -e "${BLUE}========================================${NC}\n"
}

print_success() {
    echo -e "${GREEN}✓ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠ $1${NC}"
}

print_error() {
    echo -e "${RED}✗ $1${NC}"
}

print_info() {
    echo -e "${BLUE}ℹ $1${NC}"
}

# Check if required tools are installed
check_requirements() {
    print_header "Checking Requirements"
    
    local missing_tools=()
    
    if ! command -v node &> /dev/null; then
        missing_tools+=("node")
    fi
    
    if ! command -v npm &> /dev/null; then
        missing_tools+=("npm")
    fi
    
    if ! command -v git &> /dev/null; then
        missing_tools+=("git")
    fi
    
    if [ ${#missing_tools[@]} -gt 0 ]; then
        print_error "Missing required tools: ${missing_tools[*]}"
        echo "Please install them and try again."
        exit 1
    fi
    
    print_success "All required tools are installed"
}

# Generate JWT secret
generate_jwt_secret() {
    if command -v openssl &> /dev/null; then
        openssl rand -base64 32
    else
        # Fallback if openssl is not available
        node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
    fi
}

# Main setup function
main() {
    clear
    echo -e "${GREEN}"
    echo "╔═══════════════════════════════════════════════════╗"
    echo "║                                                   ║"
    echo "║     CardanoPay Staging Environment Setup         ║"
    echo "║                                                   ║"
    echo "╚═══════════════════════════════════════════════════╝"
    echo -e "${NC}\n"
    
    check_requirements
    
    print_header "Setup Overview"
    echo "This script will help you configure:"
    echo "  1. Supabase (PostgreSQL Database)"
    echo "  2. Upstash (Redis Cache)"
    echo "  3. Blockfrost (Cardano API)"
    echo "  4. Railway (Backend Deployment)"
    echo "  5. Vercel (Frontend Deployment)"
    echo ""
    read -p "Press Enter to continue or Ctrl+C to cancel..."
    
    # Step 1: Supabase
    print_header "Step 1: Supabase Configuration"
    print_info "Please create a Supabase project at https://supabase.com"
    echo ""
    read -p "Enter your Supabase connection string (pooled): " SUPABASE_URL
    
    if [ -z "$SUPABASE_URL" ]; then
        print_error "Supabase URL is required"
        exit 1
    fi
    
    print_success "Supabase configured"
    
    # Step 2: Upstash
    print_header "Step 2: Upstash Configuration"
    print_info "Please create an Upstash Redis database at https://upstash.com"
    echo ""
    read -p "Enter your Upstash Redis URL: " UPSTASH_URL
    
    if [ -z "$UPSTASH_URL" ]; then
        print_error "Upstash URL is required"
        exit 1
    fi
    
    print_success "Upstash configured"
    
    # Step 3: Blockfrost
    print_header "Step 3: Blockfrost Configuration"
    print_info "Please create a Preview testnet project at https://blockfrost.io"
    echo ""
    read -p "Enter your Blockfrost API key (preview...): " BLOCKFROST_KEY
    
    if [ -z "$BLOCKFROST_KEY" ]; then
        print_error "Blockfrost API key is required"
        exit 1
    fi
    
    print_success "Blockfrost configured"
    
    # Step 4: Generate JWT Secret
    print_header "Step 4: JWT Secret Generation"
    print_info "Generating a secure JWT secret..."
    JWT_SECRET=$(generate_jwt_secret)
    print_success "JWT secret generated"
    
    # Step 5: Frontend URL
    print_header "Step 5: Frontend URL"
    read -p "Enter your Vercel frontend URL (or press Enter for default): " FRONTEND_URL
    
    if [ -z "$FRONTEND_URL" ]; then
        FRONTEND_URL="https://cardanopay-staging.vercel.app"
    fi
    
    print_success "Frontend URL configured"
    
    # Step 6: Backend URL
    print_header "Step 6: Backend URL"
    read -p "Enter your Railway backend URL (or press Enter for default): " BACKEND_URL
    
    if [ -z "$BACKEND_URL" ]; then
        BACKEND_URL="https://cardanopay-staging.up.railway.app"
    fi
    
    print_success "Backend URL configured"
    
    # Create backend .env file
    print_header "Creating Backend Environment File"
    
    cat > backend/.env.staging << EOF
# CardanoPay Backend - STAGING Environment
# Generated on $(date)

NODE_ENV="staging"
PORT=3001

# Database (Supabase)
DATABASE_URL="${SUPABASE_URL}"

# Redis (Upstash)
REDIS_URL="${UPSTASH_URL}"

# JWT Authentication
JWT_SECRET="${JWT_SECRET}"
JWT_EXPIRES_IN="24h"
JWT_REFRESH_EXPIRES_IN="7d"

# Cardano Blockchain (Blockfrost)
BLOCKFROST_API_KEY="${BLOCKFROST_KEY}"
BLOCKFROST_NETWORK="preview"

# CORS
CORS_ORIGIN="${FRONTEND_URL}"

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
EOF
    
    print_success "Backend .env.staging file created"
    
    # Create frontend .env file
    print_header "Creating Frontend Environment File"
    
    cat > frontend/.env.staging << EOF
# CardanoPay Frontend - STAGING Environment
# Generated on $(date)

NEXT_PUBLIC_API_URL="${BACKEND_URL}"
NEXT_PUBLIC_NETWORK="preview"
EOF
    
    print_success "Frontend .env.staging file created"
    
    # Summary
    print_header "Setup Complete!"
    echo ""
    print_success "Configuration files created:"
    echo "  • backend/.env.staging"
    echo "  • frontend/.env.staging"
    echo ""
    print_info "Next steps:"
    echo "  1. Review the generated .env files"
    echo "  2. Set up Railway environment variables from backend/.env.staging"
    echo "  3. Set up Vercel environment variables from frontend/.env.staging"
    echo "  4. Configure GitHub secrets for CI/CD"
    echo "  5. Push to staging branch to trigger deployment"
    echo ""
    print_info "For detailed instructions, see STAGING_DEPLOYMENT.md"
    echo ""
    
    # Offer to copy to clipboard (if available)
    if command -v pbcopy &> /dev/null; then
        read -p "Copy JWT secret to clipboard? (y/n): " copy_jwt
        if [ "$copy_jwt" = "y" ]; then
            echo -n "$JWT_SECRET" | pbcopy
            print_success "JWT secret copied to clipboard"
        fi
    fi
}

# Run main function
main

