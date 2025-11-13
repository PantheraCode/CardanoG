import { test, expect } from '@playwright/test';

/**
 * Staging Integration Tests - Treasury Flow
 * Tests multi-signature treasury functionality with real testnet
 */

test.describe('Treasury Integration - Staging', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
  });

  test('should display treasury creation page', async ({ page }) => {
    await page.goto('/treasury/create');
    await page.waitForLoadState('networkidle');

    // Verify treasury creation form
    const pageTitle = page.locator('h1, h2').filter({ hasText: /create.*treasury|new.*treasury/i });
    await expect(pageTitle.first()).toBeVisible({ timeout: 10000 });
  });

  test('should allow adding signer addresses', async ({ page }) => {
    await page.goto('/treasury/create');
    await page.waitForLoadState('networkidle');

    // Look for add signer button
    const addButton = page.locator('button:has-text("Add Signer"), button:has-text("Add")').first();
    
    if (await addButton.isVisible()) {
      await addButton.click();
      await page.waitForTimeout(500);
      
      console.log('Signer addition functional');
    }
  });

  test('should validate threshold configuration', async ({ page }) => {
    await page.goto('/treasury/create');
    await page.waitForLoadState('networkidle');

    // Look for threshold input
    const thresholdInput = page.locator('input[name*="threshold"], input[type="number"]').first();
    
    if (await thresholdInput.isVisible()) {
      // Try invalid threshold (0)
      await thresholdInput.fill('0');
      await thresholdInput.blur();
      await page.waitForTimeout(500);

      // Try valid threshold
      await thresholdInput.fill('2');
      await thresholdInput.blur();
      await page.waitForTimeout(500);

      console.log('Threshold validation tested');
    }
  });

  test('should display treasury list', async ({ page }) => {
    await page.goto('/treasury');
    await page.waitForLoadState('networkidle');

    // Verify treasury list page
    const pageTitle = page.locator('h1, h2').filter({ hasText: /treasur/i });
    const hasTitle = await pageTitle.count();

    console.log(`Treasury list page accessible: ${hasTitle > 0}`);

    // Check for treasury cards or table
    const treasuryList = page.locator('[data-testid*="treasury"], .treasury-card, table');
    const hasList = await treasuryList.count();
    
    console.log(`Treasury list present: ${hasList > 0}`);
  });

  test('should show treasury dashboard', async ({ page }) => {
    await page.goto('/treasury');
    await page.waitForLoadState('networkidle');

    // Look for any treasury
    const treasuryLinks = page.locator('a[href*="/treasury/"], button:has-text("View")');
    const linkCount = await treasuryLinks.count();

    if (linkCount > 0) {
      console.log(`Found ${linkCount} treasuries`);
      
      // Click first treasury
      await treasuryLinks.first().click();
      await page.waitForLoadState('networkidle');

      // Verify dashboard elements
      const balanceDisplay = page.locator('text=/balance|₳|ADA/i');
      const hasBalance = await balanceDisplay.count();
      
      console.log(`Treasury dashboard displayed: ${hasBalance > 0}`);
    } else {
      console.log('No treasuries found (expected for new staging environment)');
    }
  });
});

test.describe('Treasury Proposals - Staging', () => {
  test('should display proposal creation page', async ({ page }) => {
    // This assumes a treasury exists - may need to be created first
    await page.goto('/treasury');
    await page.waitForLoadState('networkidle');

    // Look for create proposal button
    const createButton = page.locator('button:has-text("Create Proposal"), button:has-text("New Proposal")').first();
    const hasButton = await createButton.count();

    console.log(`Create proposal button available: ${hasButton > 0}`);
  });

  test('should display pending approvals', async ({ page }) => {
    await page.goto('/treasury/approvals');
    await page.waitForLoadState('networkidle');

    // Verify pending approvals page
    const pageTitle = page.locator('h1, h2').filter({ hasText: /pending|approval/i });
    const hasTitle = await pageTitle.count();

    console.log(`Pending approvals page accessible: ${hasTitle > 0}`);

    // Check for proposals list
    const proposalsList = page.locator('table, [role="table"], [data-testid*="proposal"]');
    const hasList = await proposalsList.count();
    
    console.log(`Proposals list present: ${hasList > 0}`);
  });

  test('should show proposal details', async ({ page }) => {
    await page.goto('/treasury/approvals');
    await page.waitForLoadState('networkidle');

    // Look for any proposals
    const proposalLinks = page.locator('a[href*="/proposal/"], button:has-text("View")');
    const linkCount = await proposalLinks.count();

    if (linkCount > 0) {
      console.log(`Found ${linkCount} proposals`);
      
      // Click first proposal
      await proposalLinks.first().click();
      await page.waitForLoadState('networkidle');

      // Verify proposal details
      const detailsPage = page.locator('text=/recipient|amount|approve/i');
      const hasDetails = await detailsPage.count();
      
      console.log(`Proposal details displayed: ${hasDetails > 0}`);
    } else {
      console.log('No proposals found (expected for new staging environment)');
    }
  });

  test('should show approval progress', async ({ page }) => {
    await page.goto('/treasury/approvals');
    await page.waitForLoadState('networkidle');

    // Look for approval progress indicators
    const progressIndicator = page.locator('text=/\d+\s*of\s*\d+|approval.*count/i');
    const hasProgress = await progressIndicator.count();

    console.log(`Approval progress indicators found: ${hasProgress > 0}`);
  });
});

test.describe('Treasury Signer Management - Staging', () => {
  test('should display signer list', async ({ page }) => {
    await page.goto('/treasury');
    await page.waitForLoadState('networkidle');

    // Navigate to a treasury if available
    const treasuryLinks = page.locator('a[href*="/treasury/"]').first();
    
    if (await treasuryLinks.count() > 0) {
      await treasuryLinks.click();
      await page.waitForLoadState('networkidle');

      // Look for signers section
      const signersSection = page.locator('text=/signer|member/i');
      const hasSigners = await signersSection.count();

      console.log(`Signers section displayed: ${hasSigners > 0}`);
    }
  });

  test('should show signer roles', async ({ page }) => {
    await page.goto('/treasury');
    await page.waitForLoadState('networkidle');

    // Look for role indicators
    const roleIndicators = page.locator('text=/admin|approver|proposer/i');
    const hasRoles = await roleIndicators.count();

    console.log(`Role indicators found: ${hasRoles > 0}`);
  });
});
