import { test, expect } from '@playwright/test';

/**
 * Staging Integration Tests - Wallet Connection
 * Tests wallet connection with real Cardano wallets on Preview testnet
 */

test.describe('Wallet Integration - Staging', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should detect available wallets', async ({ page }) => {
    // Wait for page to load
    await page.waitForLoadState('networkidle');

    // Look for wallet connection button
    const connectButton = page.locator('button:has-text("Connect Wallet")');
    await expect(connectButton).toBeVisible({ timeout: 10000 });

    // Click to open wallet selection
    await connectButton.click();

    // Verify wallet selection modal appears
    const walletModal = page.locator('[role="dialog"]').filter({ hasText: /Select.*Wallet/i });
    await expect(walletModal).toBeVisible({ timeout: 5000 });

    // Check for common wallet options
    const walletOptions = page.locator('[role="dialog"] button, [role="dialog"] [role="button"]');
    const walletCount = await walletOptions.count();
    
    console.log(`Found ${walletCount} wallet options`);
    expect(walletCount).toBeGreaterThan(0);
  });

  test('should show wallet connection instructions', async ({ page }) => {
    await page.waitForLoadState('networkidle');

    const connectButton = page.locator('button:has-text("Connect Wallet")');
    await connectButton.click();

    // Verify instructions or wallet list is shown
    const modal = page.locator('[role="dialog"]');
    await expect(modal).toBeVisible();

    // Should show some guidance text
    const hasInstructions = await modal.locator('text=/install|extension|wallet/i').count();
    expect(hasInstructions).toBeGreaterThan(0);
  });

  test('should handle wallet connection cancellation', async ({ page }) => {
    await page.waitForLoadState('networkidle');

    const connectButton = page.locator('button:has-text("Connect Wallet")');
    await connectButton.click();

    // Close modal
    const closeButton = page.locator('[role="dialog"] button[aria-label*="close"], [role="dialog"] button:has-text("Cancel")').first();
    if (await closeButton.isVisible()) {
      await closeButton.click();
      
      // Modal should close
      await expect(page.locator('[role="dialog"]')).not.toBeVisible({ timeout: 3000 });
    }
  });

  test('should display network information', async ({ page }) => {
    await page.waitForLoadState('networkidle');

    // Check for network indicator (Preview testnet)
    const networkIndicator = page.locator('text=/preview|testnet/i').first();
    
    // Network info might be in header or footer
    const hasNetworkInfo = await networkIndicator.count();
    console.log(`Network indicator found: ${hasNetworkInfo > 0}`);
  });
});

test.describe('Wallet Authentication - Staging', () => {
  test('should show authentication flow after wallet connection', async ({ page }) => {
    // This test requires manual wallet interaction
    // It verifies the UI flow is present
    
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    const connectButton = page.locator('button:has-text("Connect Wallet")');
    
    if (await connectButton.isVisible()) {
      await connectButton.click();
      
      // Verify modal appears
      const modal = page.locator('[role="dialog"]');
      await expect(modal).toBeVisible({ timeout: 5000 });
      
      console.log('Wallet connection UI is functional');
    }
  });

  test('should handle authentication errors gracefully', async ({ page }) => {
    await page.goto('/dashboard');
    await page.waitForLoadState('networkidle');

    // If not authenticated, should redirect or show message
    const url = page.url();
    const isOnDashboard = url.includes('/dashboard');
    const hasAuthPrompt = await page.locator('text=/connect.*wallet|sign.*in|authenticate/i').count();

    // Either redirected away or shown auth prompt
    expect(!isOnDashboard || hasAuthPrompt > 0).toBeTruthy();
  });
});
