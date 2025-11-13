#!/bin/bash

# CardanoPay Staging Integration Tests Runner
# This script runs comprehensive integration tests against the staging environment

set -e

echo "======================================"
echo "CardanoPay Staging Integration Tests"
echo "======================================"
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if .env.staging exists
if [ ! -f ".env.staging" ]; then
    echo -e "${RED}Error: .env.staging file not found${NC}"
    echo "Please create .env.staging with your staging environment configuration"
    echo "See .env.staging for template"
    exit 1
fi

# Load environment variables
export $(cat .env.staging | grep -v '^#' | xargs)

# Verify required environment variables
REQUIRED_VARS=("STAGING_FRONTEND_URL" "STAGING_BACKEND_URL")
MISSING_VARS=()

for var in "${REQUIRED_VARS[@]}"; do
    if [ -z "${!var}" ]; then
        MISSING_VARS+=("$var")
    fi
done

if [ ${#MISSING_VARS[@]} -ne 0 ]; then
    echo -e "${RED}Error: Missing required environment variables:${NC}"
    for var in "${MISSING_VARS[@]}"; do
        echo "  - $var"
    done
    exit 1
fi

echo "Environment Configuration:"
echo "  Frontend: $STAGING_FRONTEND_URL"
echo "  Backend:  $STAGING_BACKEND_URL"
echo "  Network:  ${CARDANO_NETWORK:-preview}"
echo ""

# Check if staging is accessible
echo "Checking staging environment accessibility..."
if curl -s -f -o /dev/null "$STAGING_BACKEND_URL/health"; then
    echo -e "${GREEN}✓ Backend is accessible${NC}"
else
    echo -e "${RED}✗ Backend is not accessible${NC}"
    echo "Please verify your staging deployment"
    exit 1
fi

if curl -s -f -o /dev/null "$STAGING_FRONTEND_URL"; then
    echo -e "${GREEN}✓ Frontend is accessible${NC}"
else
    echo -e "${RED}✗ Frontend is not accessible${NC}"
    echo "Please verify your staging deployment"
    exit 1
fi

echo ""
echo "======================================"
echo "Running Integration Tests"
echo "======================================"
echo ""

# Run tests with Playwright
TEST_SUITE="${1:-all}"

case $TEST_SUITE in
    wallet)
        echo "Running wallet integration tests..."
        npx playwright test e2e/staging/wallet-integration.spec.ts --config=e2e/staging-integration.config.ts
        ;;
    payment)
        echo "Running payment integration tests..."
        npx playwright test e2e/staging/payment-integration.spec.ts --config=e2e/staging-integration.config.ts
        ;;
    payroll)
        echo "Running payroll integration tests..."
        npx playwright test e2e/staging/payroll-integration.spec.ts --config=e2e/staging-integration.config.ts
        ;;
    treasury)
        echo "Running treasury integration tests..."
        npx playwright test e2e/staging/treasury-integration.spec.ts --config=e2e/staging-integration.config.ts
        ;;
    webhook)
        echo "Running webhook integration tests..."
        npx playwright test e2e/staging/webhook-integration.spec.ts --config=e2e/staging-integration.config.ts
        ;;
    performance)
        echo "Running performance tests..."
        npx playwright test e2e/staging/performance-integration.spec.ts --config=e2e/staging-integration.config.ts
        ;;
    all)
        echo "Running all integration tests..."
        npx playwright test e2e/staging/ --config=e2e/staging-integration.config.ts
        ;;
    *)
        echo -e "${RED}Unknown test suite: $TEST_SUITE${NC}"
        echo "Available options: wallet, payment, payroll, treasury, webhook, performance, all"
        exit 1
        ;;
esac

TEST_EXIT_CODE=$?

echo ""
echo "======================================"
echo "Test Results"
echo "======================================"

if [ $TEST_EXIT_CODE -eq 0 ]; then
    echo -e "${GREEN}✓ All tests passed${NC}"
else
    echo -e "${RED}✗ Some tests failed${NC}"
    echo "Check the test report for details:"
    echo "  npx playwright show-report test-results/staging-report"
fi

echo ""
echo "Test artifacts saved to: test-results/"
echo "View HTML report: npx playwright show-report test-results/staging-report"
echo ""

exit $TEST_EXIT_CODE
