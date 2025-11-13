import { test as base } from '@playwright/test';
import { testWallets, injectMockWallet, type TestWallet } from './test-wallets';
import { testData } from './test-data';

/**
 * Extended test fixtures for CardanoPay E2E tests
 */
type CardanoPayFixtures = {
  testWallet: TestWallet;
  authenticatedPage: any;
  apiBaseUrl: string;
};

/**
 * Custom test with fixtures
 */
export const test = base.extend<CardanoPayFixtures>({
  // Provide a test wallet
  testWallet: async ({}, use) => {
    await use(testWallets.user1);
  },

  // Provide an authenticated page with wallet connected
  authenticatedPage: async ({ page, testWallet }, use) => {
    // Inject mock wallet
    await injectMockWallet(page, testWallet);

    // Navigate to the app
    await page.goto('/');

    // Wait for the page to load
    await page.waitForLoadState('networkidle');

    // Connect wallet (this will depend on your UI implementation)
    // For now, we'll just inject the wallet and assume it's connected
    await page.evaluate((address) => {
      // Store wallet connection in localStorage
      localStorage.setItem('wallet_connected', 'true');
      localStorage.setItem('wallet_address', address);
    }, testWallet.address);

    await use(page);
  },

  // Provide API base URL
  apiBaseUrl: async ({}, use) => {
    await use(testData.api.baseUrl);
  },
});

export { expect } from '@playwright/test';
export { testWallets, testData };
