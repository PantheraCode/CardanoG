import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';

// Load staging environment variables
dotenv.config({ path: '.env.staging' });

/**
 * Playwright configuration for staging integration tests
 * These tests run against the actual staging environment with real testnet wallets
 */
export default defineConfig({
  testDir: './e2e/staging',
  fullyParallel: false, // Run tests serially to avoid conflicts
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 1,
  workers: 1, // Single worker for staging tests
  reporter: [
    ['html', { outputFolder: 'test-results/staging-report' }],
    ['json', { outputFile: 'test-results/staging-results.json' }],
    ['list'],
  ],
  use: {
    baseURL: process.env.STAGING_FRONTEND_URL || 'https://cardanopay-staging.vercel.app',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 30000, // 30 seconds for blockchain interactions
    navigationTimeout: 30000,
  },

  timeout: 120000, // 2 minutes per test (blockchain operations can be slow)

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],

  // Don't start dev servers - we're testing against deployed staging
  webServer: undefined,
});
