#!/bin/bash

# Production Rollback Script for CardanoPay
# Use this script to rollback to a previous deployment

set -e

echo "========================================"
echo "CardanoPay Production Rollback"
echo "========================================"
echo ""

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

echo -e "${RED}⚠️  WARNING: This will rollback production deployment${NC}"
echo ""
read -p "Are you sure you want to continue? (yes/NO) " -r
echo
if [[ ! $REPLY =~ ^[Yy][Ee][Ss]$ ]]; then
    echo "Rollback cancelled"
    exit 0
fi

echo ""
echo -e "${CYAN}Step 1: Identify Rollback Target${NC}"
echo "---------------------------------"
echo ""

# Get recent deployments
echo "Recent Railway deployments:"
railway status --service backend

echo ""
read -p "Enter deployment ID to rollback to: " DEPLOYMENT_ID

if [ -z "$DEPLOYMENT_ID" ]; then
    echo -e "${RED}No deployment ID provided${NC}"
    exit 1
fi

echo ""
echo -e "${CYAN}Step 2: Rollback Backend${NC}"
echo "-----------------------"
echo ""

echo "Rolling back backend to deployment $DEPLOYMENT_ID..."
if railway rollback --service backend --deployment $DEPLOYMENT_ID; then
    echo -e "${GREEN}✓ Backend rolled back${NC}"
else
    echo -e "${RED}✗ Backend rollback failed${NC}"
    exit 1
fi

# Verify backend health
echo ""
echo "Verifying backend health..."
sleep 10
if curl -f https://api.cardanopay.com/health > /dev/null 2>&1; then
    echo -e "${GREEN}✓ Backend is healthy${NC}"
else
    echo -e "${RED}✗ Backend health check failed${NC}"
    echo "Manual intervention required!"
    exit 1
fi

echo ""
echo -e "${CYAN}Step 3: Rollback Frontend${NC}"
echo "-------------------------"
echo ""

echo "Recent Vercel deployments:"
vercel ls

echo ""
read -p "Enter Vercel deployment URL to rollback to: " VERCEL_URL

if [ -z "$VERCEL_URL" ]; then
    echo -e "${RED}No deployment URL provided${NC}"
    exit 1
fi

echo ""
echo "Promoting deployment to production..."
if vercel promote $VERCEL_URL; then
    echo -e "${GREEN}✓ Frontend rolled back${NC}"
else
    echo -e "${RED}✗ Frontend rollback failed${NC}"
    exit 1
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
echo -e "${CYAN}Step 4: Database Rollback (if needed)${NC}"
echo "--------------------------------------"
echo ""

read -p "Do you need to rollback database migrations? (y/N) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo ""
    echo -e "${YELLOW}⚠️  Database rollback must be done manually${NC}"
    echo ""
    echo "To rollback migrations:"
    echo "1. Identify the migration to rollback to"
    echo "2. cd backend"
    echo "3. npx prisma migrate resolve --rolled-back [MIGRATION_NAME]"
    echo "4. Restore database from backup if needed"
    echo ""
    read -p "Press Enter when database rollback is complete..."
fi

echo ""
echo -e "${CYAN}Step 5: Verification${NC}"
echo "--------------------"
echo ""

# Run smoke tests
echo "Running smoke tests..."
if bash scripts/smoke-tests.sh; then
    echo -e "${GREEN}✓ Smoke tests passed${NC}"
else
    echo -e "${RED}✗ Smoke tests failed${NC}"
    echo "Manual investigation required!"
    exit 1
fi

echo ""
echo -e "${CYAN}Step 6: Notification${NC}"
echo "--------------------"
echo ""

echo "Rollback completed. Please notify:"
echo "- Development team"
echo "- Operations team"
echo "- Users (if necessary)"
echo ""

# Create incident report
INCIDENT_FILE="incident-$(date +%Y%m%d-%H%M%S).md"
cat > $INCIDENT_FILE << EOF
# Production Rollback Incident Report

**Date**: $(date)
**Performed by**: $(whoami)

## Rollback Details

- **Backend Deployment ID**: $DEPLOYMENT_ID
- **Frontend Deployment URL**: $VERCEL_URL
- **Database Rollback**: $([ "$REPLY" = "y" ] && echo "Yes" || echo "No")

## Reason for Rollback

[Please fill in the reason]

## Impact

[Please describe the impact]

## Actions Taken

1. Rolled back backend to deployment $DEPLOYMENT_ID
2. Rolled back frontend to $VERCEL_URL
3. Verified health checks
4. Ran smoke tests

## Next Steps

[Please list next steps]

## Lessons Learned

[Please document lessons learned]
EOF

echo "Incident report created: $INCIDENT_FILE"
echo ""

echo "========================================"
echo -e "${GREEN}✓ Rollback Complete${NC}"
echo "========================================"
echo ""
echo "Current Status:"
echo "- Backend: https://api.cardanopay.com"
echo "- Frontend: https://app.cardanopay.com"
echo ""
echo -e "${YELLOW}⚠️  Monitor the application closely${NC}"
echo ""
