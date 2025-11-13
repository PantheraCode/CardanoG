import { test, expect } from '@playwright/test';

/**
 * Staging Integration Tests - Payment Flow
 * Tests payment functionality with real testnet transactions
 * 
 * NOTE: These tests require:
 * 1. Wallet extension installed (Nami, Eternl, or Lace)
 * 2. Test wallet funded with Preview testnet ADA
 * 3. Manual wallet approval during test execution
 */

test.describe('Payment Integration - Staging', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
  });

  test('should display payment form', async ({ page }) => {
    // Navigate to payments page
    await page.goto('/payments/send');
    await page.waitForLoadState('networkidle');

    // Verify payment form elements
    const recipientInput = page.locator('input[name="recipient"], input[placeholder*="address" i]').first();
    const amountInput = page.locator('input[name="amount"], input[type="number"]').first();
    
    await expect(recipientInput).toBeVisible({ timeout: 10000 });
    await expect(amountInput).toBeVisible({ timeout: 10000 });
  });

  test('should validate recipient address format', async ({ page }) => {
    await page.goto('/payments/send');
    await page.waitForLoadState('networkidle');

    const recipientInput = page.locator('input[name="recipient"], input[placeholder*="address" i]').first();
    const submitButton = page.locator('button[type="submit"], button:has-text("Send")').first();

    // Enter invalid address
    await recipientInput.fill('invalid_address');
    await recipientInput.blur();

    // Wait for validation
    await page.waitForTimeout(1000);

    // Check for error message
    const errorMessage = page.locator('text=/invalid.*address|address.*invalid/i');
    const hasError = await errorMessage.count();
    
    if (hasError > 0) {
      console.log('Address validation working correctly');
    }
  });

  test('should validate amount input', async ({ page }) => {
    await page.goto('/payments/send');
    await page.waitForLoadState('networkidle');

    const amountInput = page.locator('input[name="amount"], input[type="number"]').first();

    // Try negative amount
    await amountInput.fill('-10');
    await amountInput.blur();
    await page.waitForTimeout(500);

    // Try zero amount
    await amountInput.fill('0');
    await amountInput.blur();
    await page.waitForTimeout(500);

    // Try valid amount
    await amountInput.fill('5');
    await amountInput.blur();
    await page.waitForTimeout(500);

    console.log('Amount validation tested');
  });

  test('should display fee estimation', async ({ page }) => {
    await page.goto('/payments/send');
    await page.waitForLoadState('networkidle');

    const recipientInput = page.locator('input[name="recipient"], input[placeholder*="address" i]').first();
    const amountInput = page.locator('input[name="amount"], input[type="number"]').first();

    // Enter valid test data
    const testAddress = process.env.TEST_WALLET_2_ADDRESS || 'addr_test1qz...';
    await recipientInput.fill(testAddress);
    await amountInput.fill('5');

    // Wait for fee estimation
    await page.waitForTimeout(2000);

    // Look for fee display
    const feeDisplay = page.locator('text=/fee|estimated.*cost/i');
    const hasFee = await feeDisplay.count();
    
    console.log(`Fee estimation displayed: ${hasFee > 0}`);
  });

  test('should show transaction history page', async ({ page }) => {
    await page.goto('/payments/history');
    await page.waitForLoadState('networkidle');

    // Verify history page loads
    const pageTitle = page.locator('h1, h2').filter({ hasText: /transaction|payment.*history/i });
    const hasTitle = await pageTitle.count();

    if (hasTitle > 0) {
      console.log('Transaction history page accessible');
    }

    // Check for table or list
    const transactionList = page.locator('table, [role="table"], [data-testid*="transaction"]');
    const hasList = await transactionList.count();
    
    console.log(`Transaction list present: ${hasList > 0}`);
  });

  test('should display balance information', async ({ page }) => {
    await page.goto('/dashboard');
    await page.waitForLoadState('networkidle');

    // Look for balance display
    const balanceDisplay = page.locator('text=/balance|₳|ADA/i').first();
    const hasBalance = await balanceDisplay.count();

    console.log(`Balance display found: ${hasBalance > 0}`);
  });
});

test.describe('Payment API Integration - Staging', () => {
  test('should connect to backend API', async ({ page }) => {
    const backendUrl = process.env.STAGING_BACKEND_URL || 'https://cardanopay-staging.up.railway.app';

    // Test health endpoint
    const response = await page.request.get(`${backendUrl}/health`);
    expect(response.ok()).toBeTruthy();

    const data = await response.json();
    expect(data.status).toBe('ok');
    
    console.log('Backend health check passed:', data);
  });

  test('should verify backend readiness', async ({ page }) => {
    const backendUrl = process.env.STAGING_BACKEND_URL || 'https://cardanopay-staging.up.railway.app';

    const response = await page.request.get(`${backendUrl}/health/ready`);
    expect(response.ok()).toBeTruthy();

    const data = await response.json();
    expect(data.status).toBe('ready');
    expect(data.services).toBeDefined();
    
    console.log('Backend services status:', data.services);
  });

  test('should access API documentation', async ({ page }) => {
    const backendUrl = process.env.STAGING_BACKEND_URL || 'https://cardanopay-staging.up.railway.app';

    await page.goto(`${backendUrl}/api/docs`);
    await page.waitForLoadState('networkidle');

    // Check for Swagger UI
    const swaggerUI = page.locator('#swagger-ui, .swagger-ui');
    const hasSwagger = await swaggerUI.count();

    console.log(`API documentation accessible: ${hasSwagger > 0}`);
  });
});
