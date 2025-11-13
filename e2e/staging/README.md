# Staging Integration Tests

Comprehensive integration tests for the CardanoPay staging environment.

## Quick Start

### 1. Setup Environment

Create `.env.staging` in project root:

```bash
STAGING_FRONTEND_URL=https://cardanopay-staging.vercel.app
STAGING_BACKEND_URL=https://cardanopay-staging.up.railway.app
CARDANO_NETWORK=preview
TEST_WALLET_1_ADDRESS=addr_test1...
TEST_WALLET_2_ADDRESS=addr_test1...
TEST_WALLET_3_ADDRESS=addr_test1...
```

### 2. Run Tests

```bash
# All tests
npm run test:staging

# Specific suites
npm run test:staging:wallet
npm run test:staging:payment
npm run test:staging:payroll
npm run test:staging:treasury
npm run test:staging:webhook
npm run test:staging:performance

# View report
npm run test:staging:report
```

### 3. Using Scripts

```bash
# Linux/Mac
./scripts/run-staging-tests.sh [suite]

# Windows
.\scripts\run-staging-tests.ps1 [suite]

# Available suites: wallet, payment, payroll, treasury, webhook, performance, all
```

## Test Suites

### Wallet Integration
- Wallet detection and connection
- Authentication flow
- Network information display
- Error handling

### Payment Integration
- Payment form validation
- Fee estimation
- Transaction history
- API connectivity

### Payroll Integration
- Batch creation
- Employee management
- CSV import
- Recurring schedules

### Treasury Integration
- Multi-sig setup
- Proposal workflow
- Approval tracking
- Signer management

### Webhook Integration
- Registration and management
- Event delivery
- Retry logic
- Security (HMAC)

### Performance Testing
- Response times
- Concurrent users
- Database queries
- Resource usage

## Requirements

- Staging environment deployed
- Test wallets funded with Preview testnet ADA
- Wallet extension installed (for manual tests)
- `.env.staging` configured

## Documentation

See [STAGING_INTEGRATION_TESTS.md](../../STAGING_INTEGRATION_TESTS.md) for complete documentation.

## Test Structure

```
e2e/staging/
├── wallet-integration.spec.ts      # Wallet connection tests
├── payment-integration.spec.ts     # Payment flow tests
├── payroll-integration.spec.ts     # Payroll batch tests
├── treasury-integration.spec.ts    # Treasury multi-sig tests
├── webhook-integration.spec.ts     # Webhook delivery tests
├── performance-integration.spec.ts # Performance benchmarks
└── README.md                       # This file
```

## Configuration

Test configuration in `e2e/staging-integration.config.ts`:

- Timeout: 120 seconds (blockchain operations)
- Workers: 1 (serial execution)
- Retries: 1-2 attempts
- Artifacts: Screenshots, videos, traces on failure

## Troubleshooting

### Tests Timeout
- Check staging environment status
- Verify network connectivity
- Increase timeout if needed

### Wallet Issues
- Ensure extension is installed
- Keep wallet unlocked
- Check browser compatibility

### Backend Errors
- Verify Railway deployment
- Check environment variables
- Review backend logs

### Performance Issues
- Monitor staging resources
- Check database performance
- Review caching configuration

## CI/CD Integration

Tests can run on schedule or manually:

```yaml
on:
  schedule:
    - cron: '0 */6 * * *'  # Every 6 hours
  workflow_dispatch:
```

## Support

- Full guide: [STAGING_INTEGRATION_TESTS.md](../../STAGING_INTEGRATION_TESTS.md)
- Deployment: [STAGING_DEPLOYMENT.md](../../STAGING_DEPLOYMENT.md)
- E2E tests: [e2e/README.md](../README.md)
