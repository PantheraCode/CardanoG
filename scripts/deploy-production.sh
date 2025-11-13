#!/bin/bash

# Production Deployment Script for CardanoPay
# This script guides through the production deployment process

set -e

echo "========================================"
echo "CardanoPay Production Deployment"
echo "========================================"
echo ""

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Check if running in production mode
if [ "$NODE_ENV" != "production" ]; then
    echo -e "${YELLOW}⚠️  Warning: NODE_ENV is not set to 'production'${NC}"
    read -p "Continue anyway? (y/N) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
fi

echo -e "${CYAN}Step 1: Pre-Deployment Checks${NC}"
echo "------------------------------"

# Run security audit
echo "Running security audit..."
if [ -f "scripts/security-audit.sh" ]; then
    chmod +x scripts/security-audit.sh
    if ./scripts/security-audit.sh; then
        echo -e "${GREEN}✓ Security audit passed${NC}"
    else
        echo -e "${RED}✗ Security audit failed${NC}"
        exit 1
    fi
else
    echo -e "${YELLOW}⚠️  Security audit script not found${NC}"
fi

# Run tests
echo ""
echo "Running tests..."
if npm run test; then
    echo -e "${GREEN}✓ All tests passed${NC}"
else
    echo -e "${RED}✗ Tests failed${NC}"
    exit 1
fi

# Build check
echo ""
echo "Checking builds..."
if npm run build; then
    echo -e "${GREEN}✓ Build successful${NC}"
else
    echo -e "${RED}✗ Build failed${NC}"
    exit 1
fi

echo ""
echo -e "${CYAN}Step 2: Smart Contract Deployment${NC}"
echo "----------------------------------"
echo ""
echo -e "${YELLOW}⚠️  Smart contracts must be deployed to mainnet manually${NC}"
echo ""
echo "To deploy contracts:"
echo "1. cd contracts"
echo "2. Ensure you have mainnet wallet with sufficient ADA"
echo "3. Run: npm run deploy:mainnet"
echo "4. Save contract addresses to contracts/addresses.json"
echo ""
read -p "Have you deployed contracts to mainnet? (y/N) " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo -e "${RED}Please deploy contracts before continuing${NC}"
    exit 1
fi

# Verify contract addresses exist
if [ ! -f "contracts/addresses.json" ]; then
    echo -e "${RED}✗ Contract addresses file not found${NC}"
    echo "Please create contracts/addresses.json with deployed contract addresses"
    exit 1
fi

echo -e "${GREEN}✓ Contract addresses verified${NC}"

echo ""
echo -e "${CYAN}Step 3: Database Setup${NC}"
echo "----------------------"
echo ""

# Check database connection
echo "Checking database connection..."
if cd backend && npx prisma db pull > /dev/null 2>&1; then
    echo -e "${GREEN}✓ Database connection successful${NC}"
    cd ..
else
    echo -e "${RED}✗ Database connection failed${NC}"
    echo "Please check DATABASE_URL in backend/.env"
    cd ..
    exit 1
fi

# Run migrations
echo ""
echo "Running database migrations..."
read -p "Run migrations on production database? (y/N) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    if cd backend && npx prisma migrate deploy; then
        echo -e "${GREEN}✓ Migrations completed${NC}"
        cd ..
    else
        echo -e "${RED}✗ Migrations failed${NC}"
        cd ..
        exit 1
    fi
else
    echo -e "${YELLOW}⚠️  Skipping migrations${NC}"
    cd ..
fi

echo ""
echo -e "${CYAN}Step 4: Backend Deployment${NC}"
echo "--------------------------"
echo ""

# Check Railway CLI
if ! command -v railway &> /dev/null; then
    echo "Installing Railway CLI..."
    npm install -g @railway/cli
fi

# Deploy backend
echo "Deploying backend to Railway..."
read -p "Deploy backend now? (y/N) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    if railway up --service backend; then
        echo -e "${GREEN}✓ Backend deployed${NC}"
    else
        echo -e "${RED}✗ Backend deployment failed${NC}"
        exit 1
    fi
else
    echo -e "${YELLOW}⚠️  Skipping backend deployment${NC}"
fi

# Verify backend health
echo ""
echo "Verifying backend health..."
sleep 10
if curl -f https://api.cardanopay.com/health > /dev/null 2>&1; then
    echo -e "${GREEN}✓ Backend is healthy${NC}"
else
    echo -e "${RED}✗ Backend health check failed${NC}"
    exit 1
fi

echo ""
echo -e "${CYAN}Step 5: Frontend Deployment${NC}"
echo "---------------------------"
echo ""

# Check Vercel CLI
if ! command -v vercel &> /dev/null; then
    echo "Installing Vercel CLI..."
    npm install -g vercel
fi

# Deploy frontend
echo "Deploying frontend to Vercel..."
read -p "Deploy frontend now? (y/N) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    if vercel --prod; then
        echo -e "${GREEN}✓ Frontend deployed${NC}"
    else
        echo -e "${RED}✗ Frontend deployment failed${NC}"
        exit 1
    fi
else
    echo -e "${YELLOW}⚠️  Skipping frontend deployment${NC}"
fi

# Verify frontend
echo ""
echo "Verifying frontend..."
sleep 10
if curl -f https://app.cardanopay.com > /dev/null 2>&1; then
    echo -e "${GREEN}✓ Frontend is accessible${NC}"
else
    echo -e "${RED}✗ Frontend verification failed${NC}"
    exit 1
fi

echo ""
echo -e "${CYAN}Step 6: Smoke Tests${NC}"
echo "-------------------"
echo ""

# Run smoke tests
echo "Running smoke tests..."
if npm run test:e2e:smoke; then
    echo -e "${GREEN}✓ Smoke tests passed${NC}"
else
    echo -e "${YELLOW}⚠️  Some smoke tests failed${NC}"
    read -p "Continue anyway? (y/N) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
fi

echo ""
echo -e "${CYAN}Step 7: Post-Deployment Verification${NC}"
echo "-------------------------------------"
echo ""

# Check all endpoints
echo "Verifying endpoints..."
endpoints=(
    "https://api.cardanopay.com/health"
    "https://api.cardanopay.com/api/docs"
    "https://app.cardanopay.com"
)

all_healthy=true
for endpoint in "${endpoints[@]}"; do
    echo -n "Checking $endpoint... "
    if curl -f -s "$endpoint" > /dev/null; then
        echo -e "${GREEN}✓${NC}"
    else
        echo -e "${RED}✗${NC}"
        all_healthy=false
    fi
done

if [ "$all_healthy" = true ]; then
    echo -e "${GREEN}✓ All endpoints healthy${NC}"
else
    echo -e "${RED}✗ Some endpoints failed${NC}"
    exit 1
fi

echo ""
echo -e "${CYAN}Step 8: Monitoring Setup${NC}"
echo "-----------------------"
echo ""

echo "Verify the following monitoring services are configured:"
echo "- Sentry error tracking"
echo "- Uptime monitoring (UptimeRobot, Pingdom, etc.)"
echo "- CloudWatch alarms (if using AWS)"
echo "- Log aggregation"
echo ""
read -p "Is monitoring configured? (y/N) " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo -e "${YELLOW}⚠️  Please configure monitoring${NC}"
fi

echo ""
echo "========================================"
echo -e "${GREEN}✓ Production Deployment Complete!${NC}"
echo "========================================"
echo ""
echo "Deployment Summary:"
echo "- Backend: https://api.cardanopay.com"
echo "- Frontend: https://app.cardanopay.com"
echo "- API Docs: https://api.cardanopay.com/api/docs"
echo ""
echo "Next Steps:"
echo "1. Monitor error rates in Sentry"
echo "2. Check application logs"
echo "3. Verify transaction processing"
echo "4. Test with real wallets"
echo "5. Announce launch to users"
echo ""
echo -e "${YELLOW}⚠️  Keep monitoring the application for the next 24 hours${NC}"
echo ""
