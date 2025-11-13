#!/bin/bash

# Security Audit Script for CardanoPay
# This script performs automated security checks before production deployment

set -e

echo "========================================"
echo "CardanoPay Security Audit"
echo "========================================"
echo ""

ERROR_COUNT=0
WARNING_COUNT=0

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Function to check for issues
check_security() {
    local name="$1"
    local command="$2"
    local severity="${3:-ERROR}"
    
    echo -n "Checking: $name..."
    
    if eval "$command" > /dev/null 2>&1; then
        echo -e " ${GREEN}PASS${NC}"
        return 0
    else
        if [ "$severity" = "ERROR" ]; then
            echo -e " ${RED}FAIL${NC}"
            ((ERROR_COUNT++))
        else
            echo -e " ${YELLOW}WARNING${NC}"
            ((WARNING_COUNT++))
        fi
        return 1
    fi
}

echo -e "${YELLOW}1. Environment Configuration Checks${NC}"
echo "-----------------------------------"

check_security "Backend .env file exists" "test -f backend/.env"
check_security "Frontend .env.local file exists" "test -f frontend/.env.local"
check_security "No .env files in git" "[ -z \"\$(git ls-files '*.env' 2>/dev/null)\" ]"

check_security "JWT_SECRET is set and strong" "
    if [ -f backend/.env ]; then
        secret=\$(grep '^JWT_SECRET=' backend/.env | cut -d'=' -f2)
        [ \${#secret} -ge 32 ]
    else
        false
    fi
"

check_security "Database URL uses SSL" "
    if [ -f backend/.env ]; then
        grep -q 'sslmode=require\|ssl=true' backend/.env
    else
        false
    fi
" "WARNING"

echo ""
echo -e "${YELLOW}2. Dependency Security Checks${NC}"
echo "-----------------------------"

check_security "Node modules installed" "
    test -d node_modules && test -d backend/node_modules && test -d frontend/node_modules
"

check_security "No high severity vulnerabilities (npm audit)" "
    cd backend && npm audit --audit-level=high > /dev/null 2>&1
    result=\$?
    cd ..
    [ \$result -eq 0 ]
"

echo ""
echo -e "${YELLOW}3. Code Quality Checks${NC}"
echo "----------------------"

check_security "ESLint passes" "npm run lint > /dev/null 2>&1" "WARNING"

check_security "TypeScript compiles without errors" "
    (cd backend && npx tsc --noEmit > /dev/null 2>&1) && \
    (cd frontend && npx tsc --noEmit > /dev/null 2>&1)
"

echo ""
echo -e "${YELLOW}4. Security Configuration Checks${NC}"
echo "--------------------------------"

check_security "Helmet.js configured in backend" "grep -q 'helmet()' backend/src/app.ts"

check_security "CORS configured with whitelist" "
    grep -q 'cors(' backend/src/app.ts && grep -q 'origin:' backend/src/app.ts
"

check_security "Rate limiting configured" "
    find backend/src -name '*.ts' -exec grep -l 'rateLimit\|express-rate-limit' {} \; | grep -q .
" "WARNING"

check_security "Error middleware configured" "test -f backend/src/middleware/error.middleware.ts"

check_security "Audit middleware configured" "test -f backend/src/middleware/audit.middleware.ts"

echo ""
echo -e "${YELLOW}5. Smart Contract Checks${NC}"
echo "------------------------"

check_security "Contracts compiled" "test -f contracts/plutus.json"

check_security "Contract tests exist" "
    find contracts -name '*.test.*' | grep -q .
" "WARNING"

echo ""
echo -e "${YELLOW}6. Authentication & Authorization Checks${NC}"
echo "----------------------------------------"

check_security "Auth service exists" "test -f backend/src/services/auth.service.ts"

check_security "Auth middleware exists" "test -f backend/src/middleware/auth.middleware.ts"

check_security "JWT token validation implemented" "
    grep -q 'jwt\.verify\|jsonwebtoken' backend/src/services/auth.service.ts
"

check_security "Challenge-response authentication implemented" "
    grep -q 'generateChallenge' backend/src/services/auth.service.ts && \
    grep -q 'verifySignature' backend/src/services/auth.service.ts
"

echo ""
echo -e "${YELLOW}7. Database Security Checks${NC}"
echo "---------------------------"

check_security "Prisma schema exists" "test -f backend/prisma/schema.prisma"

check_security "Audit log model exists" "
    grep -q 'model AuditLog' backend/prisma/schema.prisma
"

check_security "User model has proper indexes" "
    grep -q 'model User' backend/prisma/schema.prisma && \
    grep -q '@unique' backend/prisma/schema.prisma
"

echo ""
echo -e "${YELLOW}8. Frontend Security Checks${NC}"
echo "---------------------------"

check_security "No dangerouslySetInnerHTML usage" "
    ! find frontend -name '*.tsx' -exec grep -l 'dangerouslySetInnerHTML' {} \; | grep -q .
"

check_security "Wallet connector implements proper security" "
    grep -q 'CIP-30\|cardano' frontend/components/wallet/wallet-connector.tsx
" "WARNING"

check_security "Environment variables use NEXT_PUBLIC_ prefix" "
    ! find frontend -name '*.ts*' -exec grep -l 'process\.env\.[^N]' {} \; | \
    xargs grep -v 'NEXT_PUBLIC_\|NODE_ENV' | grep -q .
" "WARNING"

echo ""
echo -e "${YELLOW}9. API Security Checks${NC}"
echo "----------------------"

check_security "Input validation with Zod" "
    find backend/src -name '*.ts' -exec grep -l \"from 'zod'\|from \\\"zod\\\"\" {} \; | grep -q .
"

check_security "OpenAPI documentation exists" "
    find backend -name '*.ts' -exec grep -l 'swagger\|openapi' {} \; | grep -q .
" "WARNING"

echo ""
echo -e "${YELLOW}10. Monitoring & Logging Checks${NC}"
echo "-------------------------------"

check_security "Sentry configured" "test -f backend/src/config/sentry.ts"

check_security "Error tracking initialized" "
    grep -q 'Sentry\|sentry' backend/src/index.ts
"

check_security "Health check endpoint exists" "
    find backend/src/routes -name '*.ts' -exec grep -l '/health\|health' {} \; | grep -q .
" "WARNING"

echo ""
echo -e "${CYAN}========================================${NC}"
echo -e "${CYAN}Security Audit Summary${NC}"
echo -e "${CYAN}========================================${NC}"
echo ""

if [ $ERROR_COUNT -eq 0 ] && [ $WARNING_COUNT -eq 0 ]; then
    echo -e "${GREEN}✓ All security checks passed!${NC}"
    echo ""
    echo -e "${GREEN}The application is ready for production deployment.${NC}"
    exit 0
elif [ $ERROR_COUNT -eq 0 ]; then
    echo -e "${YELLOW}⚠ Security audit completed with warnings${NC}"
    echo -e "Errors: ${GREEN}$ERROR_COUNT${NC}"
    echo -e "Warnings: ${YELLOW}$WARNING_COUNT${NC}"
    echo ""
    echo -e "${YELLOW}Review warnings before production deployment.${NC}"
    exit 0
else
    echo -e "${RED}✗ Security audit failed${NC}"
    echo -e "Errors: ${RED}$ERROR_COUNT${NC}"
    echo -e "Warnings: ${YELLOW}$WARNING_COUNT${NC}"
    echo ""
    echo -e "${RED}Fix all errors before production deployment!${NC}"
    exit 1
fi
