#!/bin/bash

# ==============================================
# CardanoPay Staging Deployment Verification
# ==============================================
#
# This script verifies that the staging deployment
# is working correctly by checking all endpoints
# and services.
#
# Usage: ./scripts/verify-staging.sh
#

set -e

# Configuration
BACKEND_URL="${BACKEND_URL:-https://cardanopay-staging.up.railway.app}"
FRONTEND_URL="${FRONTEND_URL:-https://cardanopay-staging.vercel.app}"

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

# Check if curl is available
if ! command -v curl &> /dev/null; then
    print_error "curl is required but not installed"
    exit 1
fi

# Check if jq is available (optional, for pretty JSON)
HAS_JQ=false
if command -v jq &> /dev/null; then
    HAS_JQ=true
fi

# Main verification function
main() {
    clear
    echo -e "${GREEN}"
    echo "╔═══════════════════════════════════════════════════╗"
    echo "║                                                   ║"
    echo "║   CardanoPay Staging Deployment Verification     ║"
    echo "║                                                   ║"
    echo "╚═══════════════════════════════════════════════════╝"
    echo -e "${NC}\n"
    
    print_info "Backend URL: $BACKEND_URL"
    print_info "Frontend URL: $FRONTEND_URL"
    echo ""
    
    local all_passed=true
    
    # Test 1: Backend Health Check
    print_header "Test 1: Backend Health Check"
    if curl -f -s "$BACKEND_URL/health" > /dev/null; then
        response=$(curl -s "$BACKEND_URL/health")
        if [ "$HAS_JQ" = true ]; then
            echo "$response" | jq .
        else
            echo "$response"
        fi
        print_success "Backend health check passed"
    else
        print_error "Backend health check failed"
        all_passed=false
    fi
    
    # Test 2: Backend Readiness Check
    print_header "Test 2: Backend Readiness Check"
    if curl -f -s "$BACKEND_URL/health/ready" > /dev/null; then
        response=$(curl -s "$BACKEND_URL/health/ready")
        if [ "$HAS_JQ" = true ]; then
            echo "$response" | jq .
        else
            echo "$response"
        fi
        
        # Check if all services are connected
        if echo "$response" | grep -q '"status":"ready"'; then
            print_success "All services are ready"
        else
            print_warning "Some services may not be connected"
            all_passed=false
        fi
    else
        print_error "Backend readiness check failed"
        all_passed=false
    fi
    
    # Test 3: API Documentation
    print_header "Test 3: API Documentation"
    if curl -f -s "$BACKEND_URL/api/docs" > /dev/null; then
        print_success "API documentation is accessible"
        print_info "View at: $BACKEND_URL/api/docs"
    else
        print_warning "API documentation may not be accessible"
    fi
    
    # Test 4: OpenAPI Spec
    print_header "Test 4: OpenAPI Specification"
    if curl -f -s "$BACKEND_URL/api/docs.json" > /dev/null; then
        print_success "OpenAPI spec is accessible"
        print_info "View at: $BACKEND_URL/api/docs.json"
    else
        print_warning "OpenAPI spec may not be accessible"
    fi
    
    # Test 5: Frontend Accessibility
    print_header "Test 5: Frontend Accessibility"
    if curl -f -s "$FRONTEND_URL" > /dev/null; then
        print_success "Frontend is accessible"
        print_info "View at: $FRONTEND_URL"
    else
        print_error "Frontend is not accessible"
        all_passed=false
    fi
    
    # Test 6: CORS Configuration
    print_header "Test 6: CORS Configuration"
    cors_response=$(curl -s -H "Origin: $FRONTEND_URL" -H "Access-Control-Request-Method: POST" -X OPTIONS "$BACKEND_URL/api/auth/challenge" -I)
    if echo "$cors_response" | grep -q "access-control-allow-origin"; then
        print_success "CORS is properly configured"
    else
        print_warning "CORS may not be properly configured"
        print_info "Check CORS_ORIGIN environment variable in Railway"
    fi
    
    # Test 7: Database Connection
    print_header "Test 7: Database Connection"
    response=$(curl -s "$BACKEND_URL/health/ready")
    if echo "$response" | grep -q '"database":"connected"'; then
        print_success "Database is connected"
    else
        print_error "Database connection failed"
        print_info "Check DATABASE_URL in Railway"
        all_passed=false
    fi
    
    # Test 8: Redis Connection
    print_header "Test 8: Redis Connection"
    if echo "$response" | grep -q '"redis":"connected"'; then
        print_success "Redis is connected"
    else
        print_error "Redis connection failed"
        print_info "Check REDIS_URL in Railway"
        all_passed=false
    fi
    
    # Test 9: Cardano Service
    print_header "Test 9: Cardano Service"
    if echo "$response" | grep -q '"cardano":"connected"'; then
        print_success "Cardano service is connected"
    else
        print_error "Cardano service connection failed"
        print_info "Check BLOCKFROST_API_KEY and BLOCKFROST_NETWORK in Railway"
        all_passed=false
    fi
    
    # Test 10: SSL/TLS
    print_header "Test 10: SSL/TLS Configuration"
    if curl -s "$BACKEND_URL/health" | grep -q "ok"; then
        print_success "Backend SSL/TLS is working"
    else
        print_warning "Backend SSL/TLS may have issues"
    fi
    
    if curl -s "$FRONTEND_URL" > /dev/null; then
        print_success "Frontend SSL/TLS is working"
    else
        print_warning "Frontend SSL/TLS may have issues"
    fi
    
    # Summary
    print_header "Verification Summary"
    if [ "$all_passed" = true ]; then
        echo -e "${GREEN}"
        echo "╔═══════════════════════════════════════════════════╗"
        echo "║                                                   ║"
        echo "║          ✓ All Critical Tests Passed!            ║"
        echo "║                                                   ║"
        echo "╚═══════════════════════════════════════════════════╝"
        echo -e "${NC}\n"
        print_success "Staging deployment is healthy and ready to use"
        echo ""
        print_info "Quick Links:"
        echo "  • Frontend:  $FRONTEND_URL"
        echo "  • Backend:   $BACKEND_URL"
        echo "  • API Docs:  $BACKEND_URL/api/docs"
        echo "  • Health:    $BACKEND_URL/health"
        echo "  • Readiness: $BACKEND_URL/health/ready"
        exit 0
    else
        echo -e "${RED}"
        echo "╔═══════════════════════════════════════════════════╗"
        echo "║                                                   ║"
        echo "║          ✗ Some Tests Failed                     ║"
        echo "║                                                   ║"
        echo "╚═══════════════════════════════════════════════════╝"
        echo -e "${NC}\n"
        print_error "Staging deployment has issues that need attention"
        echo ""
        print_info "Troubleshooting:"
        echo "  1. Check Railway logs for backend errors"
        echo "  2. Check Vercel logs for frontend errors"
        echo "  3. Verify all environment variables are set correctly"
        echo "  4. Review STAGING_DEPLOYMENT.md for setup instructions"
        exit 1
    fi
}

# Run main function
main

