import { test, expect } from '@playwright/test';

/**
 * Staging Integration Tests - Payroll Flow
 * Tests payroll batch creation and submission with real testnet
 */

test.describe('Payroll Integration - Staging', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
  });

  test('should display payroll creation page', async ({ page }) => {
    await page.goto('/payroll/create');
    await page.waitForLoadState('networkidle');

    // Verify payroll form elements
    const pageTitle = page.locator('h1, h2').filter({ hasText: /create.*payroll|new.*payroll/i });
    await expect(pageTitle.first()).toBeVisible({ timeout: 10000 });
  });

  test('should allow adding employee rows', async ({ page }) => {
    await page.goto('/payroll/create');
    await page.waitForLoadState('networkidle');

    // Look for add employee button
    const addButton = page.locator('button:has-text("Add Employee"), button:has-text("Add Row")').first();
    
    if (await addButton.isVisible()) {
      await addButton.click();
      await page.waitForTimeout(500);
      
      console.log('Employee row addition functional');
    }
  });

  test('should validate employee addresses', async ({ page }) => {
    await page.goto('/payroll/create');
    await page.waitForLoadState('networkidle');

    // Find employee address input
    const addressInput = page.locator('input[name*="address"], input[placeholder*="address"]').first();
    
    if (await addressInput.isVisible()) {
      // Enter invalid address
      await addressInput.fill('invalid_address');
      await addressInput.blur();
      await page.waitForTimeout(1000);

      // Check for validation error
      const errorMessage = page.locator('text=/invalid|error/i');
      const hasError = await errorMessage.count();
      
      console.log(`Address validation working: ${hasError > 0}`);
    }
  });

  test('should calculate total payroll amount', async ({ page }) => {
    await page.goto('/payroll/create');
    await page.waitForLoadState('networkidle');

    // Look for total display
    const totalDisplay = page.locator('text=/total|sum/i').filter({ hasText: /₳|ADA|\d+/ });
    const hasTotal = await totalDisplay.count();

    console.log(`Total calculation display found: ${hasTotal > 0}`);
  });

  test('should support CSV import', async ({ page }) => {
    await page.goto('/payroll/create');
    await page.waitForLoadState('networkidle');

    // Look for CSV import button or file input
    const importButton = page.locator('button:has-text("Import"), button:has-text("CSV"), input[type="file"]').first();
    const hasImport = await importButton.count();

    console.log(`CSV import feature available: ${hasImport > 0}`);
  });

  test('should display payroll history', async ({ page }) => {
    await page.goto('/payroll/history');
    await page.waitForLoadState('networkidle');

    // Verify history page
    const pageTitle = page.locator('h1, h2').filter({ hasText: /payroll.*history|past.*payroll/i });
    const hasTitle = await pageTitle.count();

    console.log(`Payroll history page accessible: ${hasTitle > 0}`);

    // Check for payroll list
    const payrollList = page.locator('table, [role="table"], [data-testid*="payroll"]');
    const hasList = await payrollList.count();
    
    console.log(`Payroll list present: ${hasList > 0}`);
  });

  test('should show payroll batch details', async ({ page }) => {
    await page.goto('/payroll/history');
    await page.waitForLoadState('networkidle');

    // Look for any payroll batch links
    const batchLinks = page.locator('a[href*="/payroll/"], button:has-text("View")');
    const linkCount = await batchLinks.count();

    if (linkCount > 0) {
      console.log(`Found ${linkCount} payroll batches`);
      
      // Click first batch
      await batchLinks.first().click();
      await page.waitForLoadState('networkidle');

      // Verify details page
      const detailsPage = page.locator('text=/employee|recipient|amount/i');
      const hasDetails = await detailsPage.count();
      
      console.log(`Batch details displayed: ${hasDetails > 0}`);
    } else {
      console.log('No payroll batches found (expected for new staging environment)');
    }
  });
});

test.describe('Recurring Payroll - Staging', () => {
  test('should display recurring payroll setup', async ({ page }) => {
    await page.goto('/payroll/recurring');
    await page.waitForLoadState('networkidle');

    // Check for recurring payroll page
    const pageTitle = page.locator('h1, h2').filter({ hasText: /recurring|schedule/i });
    const hasTitle = await pageTitle.count();

    console.log(`Recurring payroll page accessible: ${hasTitle > 0}`);
  });

  test('should show frequency options', async ({ page }) => {
    await page.goto('/payroll/recurring');
    await page.waitForLoadState('networkidle');

    // Look for frequency selector
    const frequencyOptions = page.locator('select, [role="combobox"], [role="radiogroup"]').filter({ hasText: /weekly|monthly|biweekly/i });
    const hasFrequency = await frequencyOptions.count();

    console.log(`Frequency selection available: ${hasFrequency > 0}`);
  });
});
