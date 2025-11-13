# Staging Integration Test Checklist

Use this checklist to ensure proper setup and execution of staging integration tests.

## Pre-Test Setup

### Environment Setup
- [ ] Staging environment deployed and accessible
  - [ ] Frontend: https://cardanopay-staging.vercel.app
  - [ ] Backend: https://cardanopay-staging.up.railway.app
- [ ] `.env.staging` file created and configured
- [ ] Test wallet addresses added to `.env.staging`
- [ ] Test wallets funded with Preview testnet ADA (100+ ADA each)

### Verify Staging Health
```bash
# Check backend health
curl https://cardanopay-staging.up.railway.app/health

# Check backend readiness
curl https://cardanopay-staging.up.railway.app/health/ready

# Check frontend
curl https://cardanopay-staging.vercel.app
```

### Install Dependencies
```bash
npm install
npx playwright install chromium
```

## Running Tests

### Quick Test Run
```bash
# Run all tests
npm run test:staging

# View report
npm run test:staging:report
```

### Individual Test Suites

#### 1. Wallet Integration Tests
```bash
npm run test:staging:wallet
```
**Expected Results**:
- [ ] Wallet detection works
- [ ] Connection UI displays correctly
- [ ] Authentication flow is functional
- [ ] Network information shown

#### 2. Payment Integration Tests
```bash
npm run test:staging:payment
```
**Expected Results**:
- [ ] Payment form displays
- [ ] Address validation works
- [ ] Amount validation works
- [ ] Fee estimation displays
- [ ] Transaction history accessible
- [ ] Backend API responds

#### 3. Payroll Integration Tests
```bash
npm run test:staging:payroll
```
**Expected Results**:
- [ ] Payroll creation page loads
- [ ] Employee rows can be added
- [ ] Address validation works
- [ ] Total calculation correct
- [ ] CSV import available
- [ ] History page accessible

#### 4. Treasury Integration Tests
```bash
npm run test:staging:treasury
```
**Expected Results**:
- [ ] Treasury creation page loads
- [ ] Signer management works
- [ ] Threshold validation works
- [ ] Treasury list displays
- [ ] Proposal workflow functional

#### 5. Webhook Integration Tests
```bash
npm run test:staging:webhook
```
**Expected Results**:
- [ ] Webhook registration API works
- [ ] URL validation functional
- [ ] Event type validation works
- [ ] Management UI accessible
- [ ] Delivery status tracking works

#### 6. Performance Tests
```bash
npm run test:staging:performance
```
**Expected Results**:
- [ ] Health check < 2 seconds
- [ ] Readiness check < 3 seconds
- [ ] Page loads < 5 seconds
- [ ] Database queries < 2 seconds
- [ ] Concurrent users supported

## Manual Testing (Optional)

### Wallet Connection
- [ ] Install wallet extension (Nami/Eternl/Lace)
- [ ] Connect wallet to staging
- [ ] Sign authentication challenge
- [ ] Verify wallet balance displays
- [ ] Disconnect wallet

### Payment Flow
- [ ] Create payment to test address
- [ ] Verify fee estimation
- [ ] Approve transaction in wallet
- [ ] Wait for confirmation
- [ ] Check transaction in history

### Payroll Flow
- [ ] Create payroll batch with 3+ employees
- [ ] Import employees from CSV
- [ ] Submit payroll batch
- [ ] Approve in wallet
- [ ] Verify all payments sent

### Treasury Flow
- [ ] Create treasury with 2-of-3 threshold
- [ ] Create spending proposal
- [ ] Approve with multiple signers
- [ ] Execute proposal
- [ ] Verify funds transferred

### Webhook Flow
- [ ] Register webhook at webhook.site
- [ ] Trigger transaction event
- [ ] Verify webhook delivery
- [ ] Check HMAC signature

## Post-Test Review

### Test Results
- [ ] All automated tests passed
- [ ] Test report generated
- [ ] Screenshots/videos reviewed (if failures)
- [ ] Performance benchmarks met

### Issues Found
- [ ] Document any test failures
- [ ] Create bug reports for issues
- [ ] Update tests if needed
- [ ] Rerun failed tests after fixes

### Documentation
- [ ] Update test documentation if needed
- [ ] Document any new test scenarios
- [ ] Update troubleshooting guide
- [ ] Share results with team

## Troubleshooting

### Tests Failing?

**Backend not accessible**:
```bash
# Check Railway deployment
railway status

# Check logs
railway logs

# Verify environment variables
railway variables
```

**Frontend not loading**:
```bash
# Check Vercel deployment
vercel ls

# Check logs
vercel logs

# Verify environment variables
vercel env ls
```

**Wallet connection issues**:
- Ensure wallet extension installed
- Keep wallet unlocked during tests
- Check browser compatibility
- Verify CIP-30 API implementation

**Performance issues**:
- Check staging resource usage
- Monitor database performance
- Review caching configuration
- Check network latency

## CI/CD Integration

### Setup Automated Tests
- [ ] Add GitHub secrets for staging URLs
- [ ] Configure test schedule (e.g., every 6 hours)
- [ ] Set up test result notifications
- [ ] Configure artifact retention

### Monitor Test Results
- [ ] Review test reports regularly
- [ ] Track performance trends
- [ ] Investigate failures promptly
- [ ] Update tests as needed

## Next Steps

After successful staging tests:
- [ ] Document test results
- [ ] Fix any identified issues
- [ ] Update production deployment plan
- [ ] Prepare production test strategy
- [ ] Set up production monitoring

## Quick Commands Reference

```bash
# Run all tests
npm run test:staging

# Run specific suite
npm run test:staging:wallet
npm run test:staging:payment
npm run test:staging:payroll
npm run test:staging:treasury
npm run test:staging:webhook
npm run test:staging:performance

# View report
npm run test:staging:report

# Debug mode
npx playwright test e2e/staging/ --config=e2e/staging-integration.config.ts --headed

# UI mode
npx playwright test e2e/staging/ --config=e2e/staging-integration.config.ts --ui

# Using scripts
./scripts/run-staging-tests.sh [suite]
.\scripts\run-staging-tests.ps1 [suite]
```

## Support Resources

- **Full Guide**: [STAGING_INTEGRATION_TESTS.md](./STAGING_INTEGRATION_TESTS.md)
- **Summary**: [STAGING_TESTING_SUMMARY.md](./STAGING_TESTING_SUMMARY.md)
- **Deployment**: [STAGING_DEPLOYMENT.md](./STAGING_DEPLOYMENT.md)
- **E2E Tests**: [e2e/README.md](./e2e/README.md)
- **Quick Start**: [e2e/staging/README.md](./e2e/staging/README.md)

---

**Last Updated**: Task 29 - Staging Integration Testing Implementation
