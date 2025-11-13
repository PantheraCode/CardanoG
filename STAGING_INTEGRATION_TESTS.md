# Staging Integration Tests Guide

This guide covers comprehensive integration testing for the CardanoPay staging environment.

## Overview

The staging integration tests verify the complete CardanoPay platform functionality against the deployed staging environment on Cardano Preview testnet. These tests cover:

1. **Wallet Integration** - Real wallet connections (Nami, Eternl, Lace)
2. **Payment Flow** - Transaction creation and submission
3. **Payroll Management** - Batch payment processing
4. **Treasury Operations** - Multi-signature workflows
5. **Webhook Delivery** - Event notification system
6. **Performance Testing** - Response times and concurrent users

## Prerequisites

### 1. Staging Environment

Ensure your staging environment is deployed and accessible:

- **Frontend**: https://cardanopay-staging.vercel.app
- **Backend**: https://cardanopay-staging.up.railway.app
- **Database**: Supabase PostgreSQL
- **Cache**: Upstash Redis
- **Blockchain**: Cardano Preview Testnet

See [STAGING_DEPLOYMENT.md](./STAGING_DEPLOYMENT.md) for deployment instructions.

### 2. Test Wallets

Create and fund test wallets on Cardano Preview testnet:

1. Install a Cardano wallet extension (Nami, Eternl, or Lace)
2. Create test wallets
3. Get test ADA from the faucet: https://docs.cardano.org/cardano-testnet/tools/faucet/
4. Fund each wallet with at least 100 test ADA

You'll need at least 3 test wallets:
- **Wallet 1**: Primary test wallet (for payments and payroll)
- **Wallet 2**: Secondary wallet (for receiving payments)
- **Wallet 3**: Treasury signer wallet

### 3. Environment Configuration

Create `.env.staging` file in the project root:

```bash
# Staging URLs
STAGING_FRONTEND_URL=https://cardanopay-staging.vercel.app
STAGING_BACKEND_URL=https://cardanopay-staging.up.railway.app

# Cardano Network
CARDANO_NETWORK=preview

# Test Wallet Credentials
TEST_WALLET_1_MNEMONIC="your test wallet mnemonic here"
TEST_WALLET_1_ADDRESS="addr_test1..."

TEST_WALLET_2_MNEMONIC="your test wallet mnemonic here"
TEST_WALLET_2_ADDRESS="addr_test1..."

TEST_WALLET_3_MNEMONIC="your test wallet mnemonic here"
TEST_WALLET_3_ADDRESS="addr_test1..."

# Test Configuration
TEST_TIMEOUT=120000
TEST_RETRY_ATTEMPTS=2

# Webhook Test Configuration (optional)
TEST_WEBHOOK_URL=https://webhook.site/unique-id
```

### 4. Install Dependencies

```bash
npm install
```

## Running Tests

### Quick Start

Run all integration tests:

```bash
# Linux/Mac
chmod +x scripts/run-staging-tests.sh
./scripts/run-staging-tests.sh

# Windows
.\scripts\run-staging-tests.ps1
```

### Run Specific Test Suites

```bash
# Wallet integration tests
./scripts/run-staging-tests.sh wallet

# Payment integration tests
./scripts/run-staging-tests.sh payment

# Payroll integration tests
./scripts/run-staging-tests.sh payroll

# Treasury integration tests
./scripts/run-staging-tests.sh treasury

# Webhook integration tests
./scripts/run-staging-tests.sh webhook

# Performance tests
./scripts/run-staging-tests.sh performance
```

### Run with Playwright Directly

```bash
# Run all staging tests
npx playwright test e2e/staging/ --config=e2e/staging-integration.config.ts

# Run specific test file
npx playwright test e2e/staging/wallet-integration.spec.ts --config=e2e/staging-integration.config.ts

# Run in headed mode (see browser)
npx playwright test e2e/staging/ --config=e2e/staging-integration.config.ts --headed

# Run in debug mode
npx playwright test e2e/staging/ --config=e2e/staging-integration.config.ts --debug

# Run with UI mode
npx playwright test e2e/staging/ --config=e2e/staging-integration.config.ts --ui
```

## Test Suites

### 1. Wallet Integration Tests

**File**: `e2e/staging/wallet-integration.spec.ts`

Tests wallet connection and authentication:

- Detect available wallets
- Display wallet connection instructions
- Handle wallet connection cancellation
- Display network information
- Show authentication flow
- Handle authentication errors

**Manual Steps Required**:
- Some tests require manual wallet approval
- Keep wallet extension unlocked during tests

### 2. Payment Integration Tests

**File**: `e2e/staging/payment-integration.spec.ts`

Tests payment functionality:

- Display payment form
- Validate recipient address format
- Validate amount input
- Display fee estimation
- Show transaction history
- Display balance information
- Backend API connectivity
- API documentation access

**Manual Steps Required**:
- Wallet must be connected for transaction submission
- Approve transactions in wallet extension

### 3. Payroll Integration Tests

**File**: `e2e/staging/payroll-integration.spec.ts`

Tests payroll batch processing:

- Display payroll creation page
- Add employee rows
- Validate employee addresses
- Calculate total payroll amount
- Support CSV import
- Display payroll history
- Show payroll batch details
- Recurring payroll setup

**Manual Steps Required**:
- Wallet approval for batch submission
- Sufficient balance for payroll total + fees

### 4. Treasury Integration Tests

**File**: `e2e/staging/treasury-integration.spec.ts`

Tests multi-signature treasury:

- Display treasury creation page
- Add signer addresses
- Validate threshold configuration
- Display treasury list
- Show treasury dashboard
- Display proposal creation
- Show pending approvals
- Display proposal details
- Show approval progress
- Display signer list
- Show signer roles

**Manual Steps Required**:
- Multiple wallets for multi-sig testing
- Wallet approval for treasury operations

### 5. Webhook Integration Tests

**File**: `e2e/staging/webhook-integration.spec.ts`

Tests webhook delivery system:

- Register webhooks via API
- Validate webhook URL format
- Validate event types
- List registered webhooks
- Delete webhooks
- Display webhook management UI
- Show webhook registration form
- Display event options
- Show registered webhooks list
- Display delivery status
- Show retry information
- Display delivery history
- Show webhook secret
- Provide HMAC signature information

**Setup Required**:
- Create webhook receiver (e.g., webhook.site)
- Configure TEST_WEBHOOK_URL in .env.staging

### 6. Performance Tests

**File**: `e2e/staging/performance-integration.spec.ts`

Tests system performance:

- API response times (health, readiness)
- Concurrent request handling
- API documentation load time
- Frontend page load times
- Core Web Vitals measurement
- Concurrent user simulation
- Database query performance
- Memory usage monitoring
- Network request analysis
- Caching effectiveness

**Performance Benchmarks**:
- Health check: < 2 seconds
- Readiness check: < 3 seconds
- Page load: < 5 seconds
- First Contentful Paint: < 2 seconds
- Database queries: < 2 seconds

## Test Results

### View Test Report

After running tests, view the HTML report:

```bash
npx playwright show-report test-results/staging-report
```

### Test Artifacts

Test artifacts are saved to `test-results/`:

- **HTML Report**: Interactive test results
- **Screenshots**: Captured on test failures
- **Videos**: Recorded for failed tests
- **Traces**: Detailed execution traces
- **JSON Results**: Machine-readable results

### CI/CD Integration

Tests can be integrated into CI/CD pipelines:

```yaml
# .github/workflows/staging-tests.yml
name: Staging Integration Tests

on:
  schedule:
    - cron: '0 */6 * * *'  # Run every 6 hours
  workflow_dispatch:

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 18
      
      - name: Install dependencies
        run: npm ci
      
      - name: Install Playwright
        run: npx playwright install chromium
      
      - name: Run staging tests
        env:
          STAGING_FRONTEND_URL: ${{ secrets.STAGING_FRONTEND_URL }}
          STAGING_BACKEND_URL: ${{ secrets.STAGING_BACKEND_URL }}
        run: ./scripts/run-staging-tests.sh
      
      - name: Upload test results
        if: always()
        uses: actions/upload-artifact@v3
        with:
          name: staging-test-results
          path: test-results/
```

## Troubleshooting

### Tests Timing Out

**Problem**: Tests exceed timeout limits

**Solutions**:
- Increase timeout in `e2e/staging-integration.config.ts`
- Check staging environment performance
- Verify network connectivity
- Ensure blockchain is accessible

### Wallet Connection Failing

**Problem**: Cannot connect wallet during tests

**Solutions**:
- Ensure wallet extension is installed
- Keep wallet unlocked during tests
- Check browser compatibility
- Verify CIP-30 API implementation

### Transaction Submission Failing

**Problem**: Transactions fail to submit

**Solutions**:
- Verify wallet has sufficient test ADA
- Check Blockfrost API key is valid
- Ensure Preview testnet is operational
- Verify transaction parameters

### Backend Not Accessible

**Problem**: Cannot reach staging backend

**Solutions**:
- Verify Railway deployment is running
- Check environment variables
- Verify database connection
- Check Redis connection
- Review Railway logs

### Frontend Not Loading

**Problem**: Frontend pages fail to load

**Solutions**:
- Verify Vercel deployment is active
- Check NEXT_PUBLIC_API_URL is correct
- Verify CORS configuration
- Check browser console for errors

### Performance Tests Failing

**Problem**: Performance benchmarks not met

**Solutions**:
- Check staging infrastructure resources
- Verify database query optimization
- Review caching configuration
- Check network latency
- Monitor concurrent user load

## Best Practices

### 1. Test Data Management

- Use dedicated test wallets
- Keep test wallets funded
- Clean up test data periodically
- Use unique identifiers for test data

### 2. Test Isolation

- Each test should be independent
- Don't rely on test execution order
- Clean up after tests when possible
- Use separate test wallets for different suites

### 3. Error Handling

- Expect and handle wallet rejections
- Handle network timeouts gracefully
- Retry transient failures
- Log detailed error information

### 4. Security

- Never commit wallet mnemonics
- Use environment variables for secrets
- Rotate test wallet keys regularly
- Monitor test wallet balances

### 5. Monitoring

- Run tests regularly (e.g., every 6 hours)
- Set up alerts for test failures
- Track performance trends over time
- Review test reports regularly

## Manual Testing Checklist

Some scenarios require manual testing:

### Wallet Connection
- [ ] Connect Nami wallet
- [ ] Connect Eternl wallet
- [ ] Connect Lace wallet
- [ ] Sign authentication challenge
- [ ] Verify wallet balance display
- [ ] Disconnect wallet

### Payment Flow
- [ ] Send payment to valid address
- [ ] Verify fee estimation
- [ ] Approve transaction in wallet
- [ ] Wait for confirmation
- [ ] View transaction in history
- [ ] Check transaction details

### Payroll Flow
- [ ] Create payroll batch with 3+ employees
- [ ] Import employees from CSV
- [ ] Verify total calculation
- [ ] Submit payroll batch
- [ ] Approve in wallet
- [ ] Verify all employees received payment

### Treasury Flow
- [ ] Create treasury with 2-of-3 threshold
- [ ] Create spending proposal
- [ ] Approve with first signer
- [ ] Approve with second signer
- [ ] Execute proposal
- [ ] Verify funds transferred

### Webhook Flow
- [ ] Register webhook with webhook.site
- [ ] Trigger transaction event
- [ ] Verify webhook delivery
- [ ] Check HMAC signature
- [ ] Test retry on failure

## Support

For issues or questions:

1. Check [STAGING_DEPLOYMENT.md](./STAGING_DEPLOYMENT.md) for deployment issues
2. Review [e2e/README.md](./e2e/README.md) for E2E test documentation
3. Check Playwright documentation: https://playwright.dev/
4. Review test logs and traces
5. Contact the development team

## Next Steps

After successful staging integration testing:

1. ✅ Document any issues found
2. ✅ Fix identified bugs
3. ✅ Update test coverage as needed
4. ✅ Prepare for production deployment
5. ✅ Set up production monitoring
6. ✅ Plan production testing strategy
