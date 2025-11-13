# E2E Tests for CardanoPay

This directory contains end-to-end tests for the CardanoPay platform using Playwright.

## Setup

### Prerequisites

- Node.js 18+
- npm 9+
- Docker (for running PostgreSQL and Redis)
- Cardano Preview testnet access

### Installation

Playwright and browsers are already installed. If you need to reinstall:

```bash
npm install -D @playwright/test
npx playwright install chromium
```

### Test Wallets

Test wallets are configured in `fixtures/test-wallets.ts`. For actual E2E testing:

1. Create test wallets on Cardano Preview testnet
2. Fund them with test ADA from the testnet faucet
3. Update the wallet addresses and mnemonics in the fixtures

**Testnet Faucet**: https://docs.cardano.org/cardano-testnet/tools/faucet/

### Environment Variables

Create a `.env.e2e` file in the root directory:

```env
# Frontend URL
FRONTEND_URL=http://localhost:3000

# Backend URL
BACKEND_URL=http://localhost:3001

# Cardano network
CARDANO_NETWORK=preview

# Test wallet mnemonics (for actual blockchain interactions)
TEST_WALLET_1_MNEMONIC="your test wallet mnemonic here"
TEST_WALLET_2_MNEMONIC="your test wallet mnemonic here"
TEST_WALLET_3_MNEMONIC="your test wallet mnemonic here"
```

## Running Tests

### Run all E2E tests

```bash
npm run test:e2e
```

### Run specific test file

```bash
npx playwright test e2e/wallet-connection.spec.ts
```

### Run tests in headed mode (see browser)

```bash
npx playwright test --headed
```

### Run tests in debug mode

```bash
npx playwright test --debug
```

### Run tests with UI mode

```bash
npx playwright test --ui
```

## Test Structure

```
e2e/
├── fixtures/           # Test fixtures and mock data
│   ├── index.ts       # Main fixture exports
│   ├── test-wallets.ts # Test wallet configurations
│   └── test-data.ts   # Test data constants
├── utils/             # Helper utilities
│   └── helpers.ts     # Common test helpers
├── wallet-connection.spec.ts  # Wallet connection tests
├── payment-flow.spec.ts       # Payment flow tests
├── payroll-flow.spec.ts       # Payroll flow tests
├── treasury-flow.spec.ts      # Treasury flow tests
└── README.md          # This file
```

## Writing Tests

### Basic Test Structure

```typescript
import { test, expect, testWallets, testData } from './fixtures';

test.describe('Feature Name', () => {
  test('should do something', async ({ page }) => {
    await page.goto('/');
    // Test implementation
  });
});
```

### Using Fixtures

```typescript
test('should connect wallet', async ({ page, testWallet }) => {
  // testWallet is automatically provided
  console.log(testWallet.address);
});

test('should work with authenticated page', async ({ authenticatedPage }) => {
  // authenticatedPage already has wallet connected
  await authenticatedPage.goto('/dashboard');
});
```

### Using Helpers

```typescript
import { waitForElement, fillField, clickButton } from './utils/helpers';

test('should fill form', async ({ page }) => {
  await fillField(page, '#recipient', testData.payment.validRecipient);
  await fillField(page, '#amount', testData.payment.validAmount);
  await clickButton(page, 'button[type="submit"]');
});
```

## Test Coverage

The E2E tests cover the following critical flows:

1. **Wallet Connection & Authentication**
   - Connect wallet
   - Sign challenge
   - Verify authentication
   - Disconnect wallet

2. **Payment Flow**
   - Send payment
   - Estimate fees
   - View transaction history
   - View transaction details

3. **Payroll Flow**
   - Create payroll batch
   - Import from CSV
   - Submit payroll
   - View payroll history

4. **Treasury Flow**
   - Create treasury
   - Create proposal
   - Approve proposal
   - Execute proposal

## Debugging

### View Test Report

After running tests:

```bash
npx playwright show-report
```

### View Traces

Traces are automatically captured on first retry. View them:

```bash
npx playwright show-trace trace.zip
```

### Screenshots and Videos

- Screenshots are taken on failure
- Videos are retained on failure
- Find them in `test-results/` directory

## CI/CD Integration

Tests are configured to run in CI with:
- Retries enabled (2 retries)
- Serial execution (no parallel tests)
- Automatic server startup

## Best Practices

1. **Use data-testid attributes** for reliable selectors
2. **Wait for network idle** before assertions
3. **Use fixtures** for common setup
4. **Mock external APIs** when possible
5. **Keep tests independent** - each test should work in isolation
6. **Clean up after tests** - reset state between tests
7. **Use descriptive test names** - clearly state what is being tested

## Troubleshooting

### Tests timing out

- Increase timeout in `playwright.config.ts`
- Check if backend/frontend servers are running
- Verify database is accessible

### Wallet connection failing

- Ensure mock wallet is properly injected
- Check browser console for errors
- Verify CIP-30 API implementation

### Transaction submission failing

- Verify testnet connectivity
- Check wallet has sufficient test ADA
- Ensure Blockfrost API key is valid

## Resources

- [Playwright Documentation](https://playwright.dev/)
- [Cardano Testnet](https://docs.cardano.org/cardano-testnet/)
- [CIP-30 Specification](https://cips.cardano.org/cips/cip30/)
