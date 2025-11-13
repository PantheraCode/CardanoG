import { test, expect, testWallets, testData } from './fixtures';
import {
  waitForElement,
  fillField,
  clickButton,
  waitForToast,
  waitForApiRequest,
  mockApiResponse,
  getFieldValue,
  waitForText,
} from './utils/helpers';

test.describe('Payment Send and Confirmation Flow', () => {
  test.beforeEach(async ({ page, testWallet }) => {
    // Setup authenticated session
    await page.goto('/');

    // Inject mock wallet
    await page.evaluate((walletData) => {
      // @ts-ignore
      window.cardano = {
        nami: {
          name: 'Nami',
          icon: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCI+PC9zdmc+',
          apiVersion: '0.1.0',
          enable: async () => ({
            getNetworkId: async () => 0,
            getUtxos: async () => [],
            getBalance: async () => '10000000000',
            getUsedAddresses: async () => [walletData.address],
            getUnusedAddresses: async () => [],
            getChangeAddress: async () => walletData.address,
            getRewardAddresses: async () => [],
            signTx: async (tx: string) => `signed_${tx}`,
            signData: async (addr: string, payload: string) => ({
              signature: `mock_signature_${payload}`,
              key: 'mock_key',
            }),
            submitTx: async (tx: string) => `mock_tx_hash_${Date.now()}`,
          }),
          isEnabled: async () => true,
        },
      };

      // Simulate authenticated state
      localStorage.setItem('wallet_connected', 'true');
      localStorage.setItem('wallet_address', walletData.address);
      localStorage.setItem('auth_token', 'mock_access_token');
    }, testWallet);

    // Mock auth endpoints
    await page.route('**/api/auth/**', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ success: true }),
      });
    });
  });

  test('should navigate to payment send page', async ({ page }) => {
    await page.reload();
    await page.waitForLoadState('networkidle');

    // Navigate to payments page
    const paymentsLink = page.locator('a[href*="/payments"], a:has-text("Payments"), a:has-text("Send")');
    await expect(paymentsLink.first()).toBeVisible({ timeout: 5000 });
    await paymentsLink.first().click();

    // Wait for payment form to load
    await page.waitForLoadState('networkidle');

    // Verify payment form elements are present
    const recipientInput = page.locator('input[name="recipient"], input[placeholder*="address"], #recipient');
    const amountInput = page.locator('input[name="amount"], input[type="number"], #amount');

    await expect(recipientInput.first()).toBeVisible({ timeout: 5000 });
    await expect(amountInput.first()).toBeVisible({ timeout: 5000 });
  });

  test('should estimate transaction fee', async ({ page }) => {
    await page.reload();
    await page.waitForLoadState('networkidle');

    // Navigate to payments
    const paymentsLink = page.locator('a[href*="/payments"], a:has-text("Payments"), a:has-text("Send")');
    if (await paymentsLink.first().isVisible({ timeout: 2000 }).catch(() => false)) {
      await paymentsLink.first().click();
      await page.waitForLoadState('networkidle');
    }

    // Mock fee estimation endpoint
    await page.route('**/api/payments/estimate', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          fee: '170000',
          feeAda: '0.17',
          feeUsd: '0.08',
        }),
      });
    });

    // Fill in payment details
    const recipientInput = page.locator('input[name="recipient"], input[placeholder*="address"], #recipient');
    const amountInput = page.locator('input[name="amount"], input[type="number"], #amount');

    await recipientInput.first().fill(testData.payment.validRecipient);
    await amountInput.first().fill(testData.payment.validAmount);

    // Wait for fee estimation
    await page.waitForTimeout(1000);

    // Verify fee is displayed
    const feeDisplay = page.locator('text=/fee.*0\\.17/i, text=/0\\.17.*ada/i, [data-testid="fee"]');
    await expect(feeDisplay.first()).toBeVisible({ timeout: 5000 });
  });

  test('should validate recipient address', async ({ page }) => {
    await page.reload();
    await page.waitForLoadState('networkidle');

    // Navigate to payments
    const paymentsLink = page.locator('a[href*="/payments"], a:has-text("Payments"), a:has-text("Send")');
    if (await paymentsLink.first().isVisible({ timeout: 2000 }).catch(() => false)) {
      await paymentsLink.first().click();
      await page.waitForLoadState('networkidle');
    }

    // Fill in invalid address
    const recipientInput = page.locator('input[name="recipient"], input[placeholder*="address"], #recipient');
    await recipientInput.first().fill(testData.payment.invalidRecipient);

    // Trigger validation (blur or submit)
    await recipientInput.first().blur();
    await page.waitForTimeout(500);

    // Should show validation error
    const errorMessage = page.locator('text=/invalid.*address/i, text=/invalid/i, [role="alert"]');
    const hasError = await errorMessage.first().isVisible({ timeout: 2000 }).catch(() => false);

    // If no inline error, submit button should be disabled
    if (!hasError) {
      const submitButton = page.locator('button[type="submit"], button:has-text("Send")');
      await expect(submitButton.first()).toBeDisabled({ timeout: 2000 });
    }
  });

  test('should validate amount', async ({ page }) => {
    await page.reload();
    await page.waitForLoadState('networkidle');

    // Navigate to payments
    const paymentsLink = page.locator('a[href*="/payments"], a:has-text("Payments"), a:has-text("Send")');
    if (await paymentsLink.first().isVisible({ timeout: 2000 }).catch(() => false)) {
      await paymentsLink.first().click();
      await page.waitForLoadState('networkidle');
    }

    // Fill in zero amount
    const amountInput = page.locator('input[name="amount"], input[type="number"], #amount');
    await amountInput.first().fill(testData.payment.zeroAmount);
    await amountInput.first().blur();
    await page.waitForTimeout(500);

    // Should show validation error or disable submit
    const errorMessage = page.locator('text=/amount.*greater/i, text=/invalid.*amount/i, [role="alert"]');
    const hasError = await errorMessage.first().isVisible({ timeout: 2000 }).catch(() => false);

    if (!hasError) {
      const submitButton = page.locator('button[type="submit"], button:has-text("Send")');
      await expect(submitButton.first()).toBeDisabled({ timeout: 2000 });
    }
  });

  test('should submit payment transaction', async ({ page, testWallet }) => {
    await page.reload();
    await page.waitForLoadState('networkidle');

    // Navigate to payments
    const paymentsLink = page.locator('a[href*="/payments"], a:has-text("Payments"), a:has-text("Send")');
    if (await paymentsLink.first().isVisible({ timeout: 2000 }).catch(() => false)) {
      await paymentsLink.first().click();
      await page.waitForLoadState('networkidle');
    }

    // Mock payment endpoints
    await page.route('**/api/payments/send', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          transaction: 'unsigned_tx_cbor_hex',
          txHash: 'mock_tx_hash_123',
        }),
      });
    });

    await page.route('**/api/payments/estimate', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          fee: '170000',
          feeAda: '0.17',
          feeUsd: '0.08',
        }),
      });
    });

    // Fill in payment form
    const recipientInput = page.locator('input[name="recipient"], input[placeholder*="address"], #recipient');
    const amountInput = page.locator('input[name="amount"], input[type="number"], #amount');

    await recipientInput.first().fill(testData.payment.validRecipient);
    await amountInput.first().fill(testData.payment.validAmount);

    // Wait for fee estimation
    await page.waitForTimeout(1000);

    // Submit payment
    const submitButton = page.locator('button[type="submit"], button:has-text("Send")');
    await submitButton.first().click();

    // Wait for transaction to be processed
    await page.waitForTimeout(2000);

    // Should show success message or redirect to transaction details
    const successIndicator = page.locator(
      'text=/success/i, text=/submitted/i, text=/transaction.*sent/i, [data-testid="success"]'
    );
    const hasSuccess = await successIndicator.first().isVisible({ timeout: 5000 }).catch(() => false);

    // Or should be redirected to transaction page
    if (!hasSuccess) {
      await page.waitForURL(/\/payments\/|\/transactions\//, { timeout: 5000 });
    }
  });

  test('should view transaction history', async ({ page }) => {
    await page.reload();
    await page.waitForLoadState('networkidle');

    // Mock transaction history endpoint
    await page.route('**/api/payments/history*', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          transactions: [
            {
              id: 'tx_1',
              txHash: 'hash_1',
              type: 'PAYMENT',
              status: 'CONFIRMED',
              amount: '100',
              asset: 'ADA',
              from: testWallets.user1.address,
              to: testData.payment.validRecipient,
              createdAt: new Date().toISOString(),
            },
            {
              id: 'tx_2',
              txHash: 'hash_2',
              type: 'PAYMENT',
              status: 'PENDING',
              amount: '50',
              asset: 'ADA',
              from: testWallets.user1.address,
              to: testData.payment.validRecipient,
              createdAt: new Date().toISOString(),
            },
          ],
          total: 2,
          page: 1,
          pageSize: 50,
        }),
      });
    });

    // Navigate to transaction history
    const historyLink = page.locator('a[href*="/history"], a:has-text("History"), a:has-text("Transactions")');
    if (await historyLink.first().isVisible({ timeout: 2000 }).catch(() => false)) {
      await historyLink.first().click();
      await page.waitForLoadState('networkidle');
    }

    // Wait for transactions to load
    await page.waitForTimeout(1000);

    // Verify transactions are displayed
    const transactionRows = page.locator('tr:has-text("hash_"), [data-testid="transaction-row"]');
    const rowCount = await transactionRows.count();
    expect(rowCount).toBeGreaterThan(0);
  });

  test('should view transaction details', async ({ page }) => {
    await page.reload();
    await page.waitForLoadState('networkidle');

    const mockTxHash = 'mock_tx_hash_123';

    // Mock transaction details endpoint
    await page.route(`**/api/payments/${mockTxHash}`, (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          id: 'tx_1',
          txHash: mockTxHash,
          type: 'PAYMENT',
          status: 'CONFIRMED',
          amount: '100',
          asset: 'ADA',
          from: testWallets.user1.address,
          to: testData.payment.validRecipient,
          blockHeight: 12345,
          blockTime: new Date().toISOString(),
          confirmations: 15,
          createdAt: new Date().toISOString(),
        }),
      });
    });

    // Navigate directly to transaction details
    await page.goto(`/payments/${mockTxHash}`);
    await page.waitForLoadState('networkidle');

    // Wait for details to load
    await page.waitForTimeout(1000);

    // Verify transaction details are displayed
    const txHashDisplay = page.locator(`text=${mockTxHash.slice(0, 10)}`);
    await expect(txHashDisplay.first()).toBeVisible({ timeout: 5000 });

    // Verify status is shown
    const statusDisplay = page.locator('text=/confirmed/i, text=/pending/i, [data-testid="status"]');
    await expect(statusDisplay.first()).toBeVisible({ timeout: 5000 });
  });

  test('should handle insufficient balance error', async ({ page }) => {
    await page.reload();
    await page.waitForLoadState('networkidle');

    // Navigate to payments
    const paymentsLink = page.locator('a[href*="/payments"], a:has-text("Payments"), a:has-text("Send")');
    if (await paymentsLink.first().isVisible({ timeout: 2000 }).catch(() => false)) {
      await paymentsLink.first().click();
      await page.waitForLoadState('networkidle');
    }

    // Mock payment endpoint with insufficient balance error
    await page.route('**/api/payments/send', (route) => {
      route.fulfill({
        status: 400,
        contentType: 'application/json',
        body: JSON.stringify({
          error: {
            code: 'INSUFFICIENT_BALANCE',
            message: 'Insufficient balance for transaction',
          },
        }),
      });
    });

    await page.route('**/api/payments/estimate', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          fee: '170000',
          feeAda: '0.17',
          feeUsd: '0.08',
        }),
      });
    });

    // Fill in payment form with large amount
    const recipientInput = page.locator('input[name="recipient"], input[placeholder*="address"], #recipient');
    const amountInput = page.locator('input[name="amount"], input[type="number"], #amount');

    await recipientInput.first().fill(testData.payment.validRecipient);
    await amountInput.first().fill(testData.payment.largeAmount);

    await page.waitForTimeout(1000);

    // Submit payment
    const submitButton = page.locator('button[type="submit"], button:has-text("Send")');
    await submitButton.first().click();

    // Wait for error handling
    await page.waitForTimeout(1000);

    // Should show error message
    const errorMessage = page.locator('text=/insufficient.*balance/i, text=/not.*enough/i, [role="alert"]');
    await expect(errorMessage.first()).toBeVisible({ timeout: 5000 });
  });
});
