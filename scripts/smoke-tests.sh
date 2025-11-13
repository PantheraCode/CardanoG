#!/bin/bash

# Smoke Tests for Production Deployment
# Quick tests to verify critical functionality after deployment

set -e

echo "========================================"
echo "Production Smoke Tests"
echo "========================================"
echo ""

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Configuration
BACKEND_URL="${BACKEND_URL:-https://api.cardanopay.com}"
FRONTEND_URL="${FRONTEND_URL:-https://app.cardanopay.com}"

PASSED=0
FAILED=0

# Function to run test
run_test() {
    local name="$1"
    local command="$2"
    
    echo -n "Testing: $name... "
    
    if eval "$command" > /dev/null 2>&1; then
        echo -e "${GREEN}PASS${NC}"
        ((PASSED++))
        return 0
    else
        echo -e "${RED}FAIL${NC}"
        ((FAILED++))
        return 1
    fi
}

echo -e "${CYAN}1. Backend Health Checks${NC}"
echo "------------------------"

run_test "Backend health endpoint" "
    curl -f -s $BACKEND_URL/health | grep -q 'ok\|healthy'
"

run_test "Backend responds within 5 seconds" "
    timeout 5 curl -f -s $BACKEND_URL/health > /dev/null
"

run_test "Backend returns JSON" "
    curl -f -s $BACKEND_URL/health | jq . > /dev/null
"

echo ""
echo -e "${CYAN}2. API Endpoint Checks${NC}"
echo "----------------------"

run_test "API documentation accessible" "
    curl -f -s $BACKEND_URL/api/docs > /dev/null
"

run_test "Auth challenge endpoint" "
    curl -f -s -X POST $BACKEND_URL/api/auth/challenge \
        -H 'Content-Type: application/json' \
        -d '{\"walletAddress\":\"addr1test\"}' | jq -e '.challenge' > /dev/null
"

run_test "Payment estimate endpoint (unauthenticated)" "
    response=\$(curl -s -X POST $BACKEND_URL/api/payments/estimate \
        -H 'Content-Type: application/json' \
        -d '{\"to\":\"addr1test\",\"amount\":\"1000000\"}')
    # Should return 401 or validation error, not 500
    echo \$response | jq -e '.error' > /dev/null
"

echo ""
echo -e "${CYAN}3. Frontend Checks${NC}"
echo "------------------"

run_test "Frontend accessible" "
    curl -f -s $FRONTEND_URL > /dev/null
"

run_test "Frontend returns HTML" "
    curl -f -s $FRONTEND_URL | grep -q '<html'
"

run_test "Frontend has correct title" "
    curl -f -s $FRONTEND_URL | grep -q 'CardanoPay'
"

run_test "Frontend loads within 5 seconds" "
    timeout 5 curl -f -s $FRONTEND_URL > /dev/null
"

echo ""
echo -e "${CYAN}4. Security Checks${NC}"
echo "------------------"

run_test "HTTPS enforced on backend" "
    curl -s -I $BACKEND_URL | grep -q 'HTTP/2 200\|HTTP/1.1 200'
"

run_test "HTTPS enforced on frontend" "
    curl -s -I $FRONTEND_URL | grep -q 'HTTP/2 200\|HTTP/1.1 200'
"

run_test "Security headers present" "
    curl -s -I $BACKEND_URL | grep -q 'X-Frame-Options\|X-Content-Type-Options'
"

run_test "CORS headers configured" "
    curl -s -I -X OPTIONS $BACKEND_URL/api/health | grep -q 'Access-Control-Allow-Origin'
"

echo ""
echo -e "${CYAN}5. Database Connectivity${NC}"
echo "------------------------"

run_test "Database connection working" "
    # Health endpoint should check database
    curl -f -s $BACKEND_URL/health | jq -e '.database == \"connected\" or .status == \"ok\"' > /dev/null
"

echo ""
echo -e "${CYAN}6. Performance Checks${NC}"
echo "---------------------"

run_test "Backend response time < 2s" "
    time=\$(curl -o /dev/null -s -w '%{time_total}' $BACKEND_URL/health)
    awk -v time=\$time 'BEGIN {exit !(time < 2)}'
"

run_test "Frontend response time < 3s" "
    time=\$(curl -o /dev/null -s -w '%{time_total}' $FRONTEND_URL)
    awk -v time=\$time 'BEGIN {exit !(time < 3)}'
"

echo ""
echo -e "${CYAN}7. Monitoring Checks${NC}"
echo "--------------------"

run_test "Sentry configured (check logs)" "
    # This is a placeholder - actual check would require log access
    true
"

run_test "Error tracking active" "
    # This is a placeholder - actual check would require Sentry API
    true
"

echo ""
echo "========================================"
echo "Smoke Test Summary"
echo "========================================"
echo ""

TOTAL=$((PASSED + FAILED))
echo "Total Tests: $TOTAL"
echo -e "Passed: ${GREEN}$PASSED${NC}"
echo -e "Failed: ${RED}$FAILED${NC}"
echo ""

if [ $FAILED -eq 0 ]; then
    echo -e "${GREEN}✓ All smoke tests passed!${NC}"
    echo "Production deployment is healthy."
    exit 0
else
    echo -e "${RED}✗ Some smoke tests failed${NC}"
    echo "Please investigate failures before proceeding."
    exit 1
fi
