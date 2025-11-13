# Staging Integration Tests - Quick Start

Get started with staging integration testing in 5 minutes.

## 1. Setup (2 minutes)

### Create Environment File

```bash
# Copy template
cp .env.staging .env.staging.local

# Edit with your values
# Windows: notepad .env.staging.local
# Linux/Mac: nano .env.staging.local
```

**Minimum required**:
```bash
STAGING_FRONTEND_URL=https://cardanopay-staging.vercel.app
STAGING_BACKEND_URL=https://cardanopay-staging.up.railway.app
CARDANO_NETWORK=preview
```

### Install Dependencies

```bash
npm install
npx playwright install chromium
```

## 2. Verify Staging (30 seconds)

```bash
# Check backend
curl https://cardanopay-staging.up.railway.app/health

# Check frontend
curl https://cardanopay-staging.vercel.app
```

Both should return 200 OK.

## 3. Run Tests (2 minutes)

### All Tests

```bash
npm run test:staging
```

### Specific Suite

```bash
# Pick one
npm run test:staging:wallet
npm run test:staging:payment
npm run test:staging:payroll
npm run test:staging:treasury
npm run test:staging:webhook
npm run test:staging:performance
```

## 4. View Results (30 seconds)

```bash
npm run test:staging:report
```

Opens HTML report in browser.

## Common Commands

```bash
# Run all tests
npm run test:staging

# Run with visible browser
npx playwright test e2e/staging/ --config=e2e/staging-integration.config.ts --headed

# Debug mode
npx playwright test e2e/staging/ --config=e2e/staging-integration.config.ts --debug

# View report
npm run test:staging:report
```

## Using Scripts

### Linux/Mac

```bash
chmod +x scripts/run-staging-tests.sh

# Run all
./scripts/run-staging-tests.sh

# Run specific suite
./scripts/run-staging-tests.sh wallet
./scripts/run-staging-tests.sh payment
./scripts/run-staging-tests.sh performance
```

### Windows

```powershell
# Run all
.\scripts\run-staging-tests.ps1

# Run specific suite
.\scripts\run-staging-tests.ps1 wallet
.\scripts\run-staging-tests.ps1 payment
.\scripts\run-staging-tests.ps1 performance
```

## What Gets Tested?

✅ **Wallet Integration** - Connection, authentication, network info  
✅ **Payment Flow** - Form validation, fee estimation, history  
✅ **Payroll Management** - Batch creation, CSV import, scheduling  
✅ **Treasury Operations** - Multi-sig setup, proposals, approvals  
✅ **Webhook System** - Registration, delivery, retry logic  
✅ **Performance** - Response times, concurrent users, queries  

## Test Results

After running tests, check:

- **Console output** - Pass/fail summary
- **HTML report** - Detailed results with screenshots
- **test-results/** - All artifacts (videos, traces, screenshots)

## Troubleshooting

### Backend not accessible
```bash
# Check Railway status
railway status

# View logs
railway logs
```

### Frontend not loading
```bash
# Check Vercel status
vercel ls

# View logs
vercel logs
```

### Tests timeout
- Increase timeout in `e2e/staging-integration.config.ts`
- Check staging environment performance
- Verify network connectivity

### Need help?
- Full guide: [STAGING_INTEGRATION_TESTS.md](./STAGING_INTEGRATION_TESTS.md)
- Checklist: [STAGING_TEST_CHECKLIST.md](./STAGING_TEST_CHECKLIST.md)
- Summary: [STAGING_TESTING_SUMMARY.md](./STAGING_TESTING_SUMMARY.md)

## Next Steps

1. ✅ Run tests regularly (daily or on-demand)
2. ✅ Set up CI/CD automation
3. ✅ Monitor test results
4. ✅ Fix any failures promptly
5. ✅ Update tests as features change

## Manual Testing (Optional)

For tests requiring wallet interaction:

1. Install wallet extension (Nami/Eternl/Lace)
2. Create test wallet on Preview testnet
3. Fund with test ADA from faucet
4. Keep wallet unlocked during tests
5. Approve transactions when prompted

**Testnet Faucet**: https://docs.cardano.org/cardano-testnet/tools/faucet/

---

**That's it!** You're ready to test staging. 🚀
