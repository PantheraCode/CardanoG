import { test, expect, testWallets, testData } from './fixtures';
import {
  waitForElement,
  clickButton,
  waitForToast,
  isVisible,
  waitForText,
  clearLocalStorage,
} from './utils/helpers';

test.describe('Wallet Connection and Authentication', () => {
  test.beforeEach(async ({ page }) => {
    // Clear any previous state
    await clearLocalStorage(page);
  });

  test('should display wallet connection options', async ({ page }) => {
    await page.goto('/');

    // Wait for page to load
    await page.waitForLoadState('networkidle');

    // Look for wallet connection button or modal trigger
    const connectButton = page.locator('button:has-text("Connect Wallet"), button:has-text("Connect")');
    await expect(connectButton.first()).toBeVisible({ timeout: testData.timeouts.walletConnection });
  });

  test('should connect wallet successfully', async ({ page, testWallet }) => {
    await page.goto('/');

    // Inject mock wallet into window.cardano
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
    }, testWallet);

    // Click connect wallet button
    const connectButton = page.locator('button:has-text("Connect Wallet"), button:has-text("Connect")');
    await connectButton.first().click();

    // Wait for wallet selection modal or direct connection
    await page.waitForTimeout(500);

    // If there's a wallet selection modal, select Nami
    const namiOption = page.locator('button:has-text("Nami"), [data-wallet="nami"]');
    if (await namiOption.isVisible({ timeout: 1000 }).catch(() => false)) {
      await namiOption.click();
    }

    // Wait for connection to complete
    await page.waitForTimeout(1000);

    // Verify wallet is connected - look for wallet address or disconnect button
    const walletIndicator = page.locator(
      `text=${testWallet.address.slice(0, 10)}, button:has-text("Disconnect"), [data-testid="wallet-connected"]`
    );
    await expect(walletIndicator.first()).toBeVisible({ timeout: testData.timeouts.walletConnection });
  });

  test('should authenticate with wallet signature', async ({ page, testWallet }) => {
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
    }, testWallet);

    // Mock authentication API endpoints
    await page.route('**/api/auth/challenge', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          challenge: 'test_challenge_123',
          expiresAt: new Date(Date.now() + 5 * 60 * 1000).toISOString(),
        }),
      });
    });

    await page.route('**/api/auth/verify', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          accessToken: 'mock_access_token',
          refreshToken: 'mock_refresh_token',
          user: {
            id: 'user_123',
            walletAddress: testWallet.address,
          },
        }),
      });
    });

    // Connect wallet
    const connectButton = page.locator('button:has-text("Connect Wallet"), button:has-text("Connect")');
    await connectButton.first().click();
    await page.waitForTimeout(500);

    const namiOption = page.locator('button:has-text("Nami"), [data-wallet="nami"]');
    if (await namiOption.isVisible({ timeout: 1000 }).catch(() => false)) {
      await namiOption.click();
    }

    // Wait for authentication to complete
    await page.waitForTimeout(2000);

    // Verify user is authenticated - should be redirected to dashboard or see authenticated UI
    const authenticatedIndicator = page.locator(
      'text=Dashboard, text=My Account, [data-testid="authenticated"]'
    );
    await expect(authenticatedIndicator.first()).toBeVisible({
      timeout: testData.timeouts.authentication,
    });
  });

  test('should disconnect wallet', async ({ page, testWallet }) => {
    await page.goto('/');

    // Inject mock wallet and simulate connected state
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

      // Simulate connected state
      localStorage.setItem('wallet_connected', 'true');
      localStorage.setItem('wallet_address', walletData.address);
      localStorage.setItem('wallet_name', 'nami');
    }, testWallet);

    // Reload to apply the connected state
    await page.reload();
    await page.waitForLoadState('networkidle');

    // Find and click disconnect button
    const disconnectButton = page.locator('button:has-text("Disconnect"), [data-testid="disconnect-wallet"]');
    await expect(disconnectButton.first()).toBeVisible({ timeout: 5000 });
    await disconnectButton.first().click();

    // Wait for disconnection
    await page.waitForTimeout(500);

    // Verify wallet is disconnected - should see connect button again
    const connectButton = page.locator('button:has-text("Connect Wallet"), button:has-text("Connect")');
    await expect(connectButton.first()).toBeVisible({ timeout: 5000 });

    // Verify local storage is cleared
    const walletConnected = await page.evaluate(() => localStorage.getItem('wallet_connected'));
    expect(walletConnected).toBeNull();
  });

  test('should handle wallet connection error', async ({ page }) => {
    await page.goto('/');

    // Inject mock wallet that throws error
    await page.evaluate(() => {
      // @ts-ignore
      window.cardano = {
        nami: {
          name: 'Nami',
          icon: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCI+PC9zdmc+',
          apiVersion: '0.1.0',
          enable: async () => {
            throw new Error('User rejected connection');
          },
          isEnabled: async () => true,
        },
      };
    });

    // Try to connect wallet
    const connectButton = page.locator('button:has-text("Connect Wallet"), button:has-text("Connect")');
    await connectButton.first().click();
    await page.waitForTimeout(500);

    const namiOption = page.locator('button:has-text("Nami"), [data-wallet="nami"]');
    if (await namiOption.isVisible({ timeout: 1000 }).catch(() => false)) {
      await namiOption.click();
    }

    // Wait for error handling
    await page.waitForTimeout(1000);

    // Should show error message or toast
    const errorIndicator = page.locator(
      'text=rejected, text=failed, text=error, [role="alert"]'
    );
    const hasError = await errorIndicator.first().isVisible({ timeout: 3000 }).catch(() => false);

    // Either error is shown or we're back to disconnected state
    if (!hasError) {
      await expect(connectButton.first()).toBeVisible();
    }
  });

  test('should persist wallet connection across page reloads', async ({ page, testWallet }) => {
    await page.goto('/');

    // Inject mock wallet and connect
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

      // Simulate connected state
      localStorage.setItem('wallet_connected', 'true');
      localStorage.setItem('wallet_address', walletData.address);
      localStorage.setItem('wallet_name', 'nami');
    }, testWallet);

    // Reload page
    await page.reload();
    await page.waitForLoadState('networkidle');

    // Re-inject wallet after reload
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
    }, testWallet);

    await page.waitForTimeout(1000);

    // Verify wallet is still connected
    const walletIndicator = page.locator(
      `text=${testWallet.address.slice(0, 10)}, button:has-text("Disconnect"), [data-testid="wallet-connected"]`
    );
    await expect(walletIndicator.first()).toBeVisible({ timeout: 5000 });
  });
});
