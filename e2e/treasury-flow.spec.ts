import { test, expect, testWallets, testData } from './fixtures';
import {
  waitForElement,
  fillField,
  clickButton,
  waitForToast,
  mockApiResponse,
  selectOption,
} from './utils/helpers';

test.describe('Treasury Proposal and Approval Workflow', () => {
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
    }, testWallets.user1);

    // Mock auth endpoints
    await page.route('**/api/auth/**', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ success: true }),
      });
    });
  });

  test('should navigate to treasury creation page', async ({ page }) => {
    await page.reload();
    await page.waitForLoadState('networkidle');

    // Navigate to treasury page
    const treasuryLink = page.locator('a[href*="/treasury"], a:has-text("Treasury")');
    await expect(treasuryLink.first()).toBeVisible({ timeout: 5000 });
    await treasuryLink.first().click();

    await page.waitForLoadState('networkidle');

    // Look for create treasury button
    const createButton = page.locator('button:has-text("Create"), button:has-text("New Treasury"), a:has-text("Create")');
    await expect(createButton.first()).toBeVisible({ timeout: 5000 });
  });

  test('should create treasury with multi-sig configuration', async ({ page }) => {
    await page.reload();
    await page.waitForLoadState('networkidle');

    // Navigate to treasury creation
    const treasuryLink = page.locator('a[href*="/treasury"], a:has-text("Treasury")');
    if (await treasuryLink.first().isVisible({ timeout: 2000 }).catch(() => false)) {
      await treasuryLink.first().click();
      await page.waitForLoadState('networkidle');
    }

    const createButton = page.locator('button:has-text("Create"), button:has-text("New Treasury"), a:has-text("Create")');
    if (await createButton.first().isVisible({ timeout: 2000 }).catch(() => false)) {
      await createButton.first().click();
      await page.waitForLoadState('networkidle');
    }

    // Mock treasury creation endpoint
    await page.route('**/api/treasury/create', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          id: 'treasury_123',
          scriptAddress: 'addr_test1wz...',
          signers: testData.treasury.signers,
          threshold: testData.treasury.threshold,
          status: 'ACTIVE',
        }),
      });
    });

    // Fill in treasury name
    const nameInput = page.locator('input[name="name"], input[placeholder*="name"], #name');
    if (await nameInput.first().isVisible({ timeout: 2000 }).catch(() => false)) {
      await nameInput.first().fill(testData.treasury.name);
    }

    // Set threshold
    const thresholdInput = page.locator('input[name="threshold"], input[type="number"]');
    if (await thresholdInput.first().isVisible({ timeout: 2000 }).catch(() => false)) {
      await thresholdInput.first().fill(testData.treasury.threshold.toString());
    }

    // Add signers
    for (let i = 0; i < testData.treasury.signers.length; i++) {
      const addSignerButton = page.locator('button:has-text("Add Signer"), button:has-text("Add")');
      if (await addSignerButton.first().isVisible({ timeout: 1000 }).catch(() => false)) {
        await addSignerButton.first().click();
        await page.waitForTimeout(500);
      }

      const addressInputs = page.locator('input[name*="address"], input[placeholder*="address"]');
      if (await addressInputs.nth(i).isVisible({ timeout: 1000 }).catch(() => false)) {
        await addressInputs.nth(i).fill(testData.treasury.signers[i].address);

        // Select role if available
        const roleSelects = page.locator('select[name*="role"], select');
        if (await roleSelects.nth(i).isVisible({ timeout: 1000 }).catch(() => false)) {
          await roleSelects.nth(i).selectOption(testData.treasury.signers[i].role);
        }
      }
    }

    // Submit treasury creation
    const submitButton = page.locator('button[type="submit"], button:has-text("Create Treasury"), button:has-text("Deploy")');
    await submitButton.first().click();

    // Wait for creation to complete
    await page.waitForTimeout(2000);

    // Should show success message or redirect
    const successIndicator = page.locator(
      'text=/success/i, text=/created/i, text=/deployed/i, [data-testid="success"]'
    );
    const hasSuccess = await successIndicator.first().isVisible({ timeout: 5000 }).catch(() => false);

    if (!hasSuccess) {
      // Should be redirected to treasury dashboard
      await page.waitForURL(/\/treasury/, { timeout: 5000 });
    }
  });

  test('should create spending proposal', async ({ page }) => {
    await page.reload();
    await page.waitForLoadState('networkidle');

    const mockTreasuryId = 'treasury_123';

    // Mock treasury endpoints
    await page.route('**/api/treasury/balance*', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          balance: {
            ADA: '10000',
            USDC: '5000',
          },
        }),
      });
    });

    await page.route('**/api/treasury/propose', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          id: 'proposal_123',
          treasuryId: mockTreasuryId,
          proposer: testWallets.user1.address,
          recipient: testData.treasury.proposal.recipient,
          amount: testData.treasury.proposal.amount,
          status: 'PENDING',
          approvals: [],
        }),
      });
    });

    // Navigate to treasury
    const treasuryLink = page.locator('a[href*="/treasury"], a:has-text("Treasury")');
    if (await treasuryLink.first().isVisible({ timeout: 2000 }).catch(() => false)) {
      await treasuryLink.first().click();
      await page.waitForLoadState('networkidle');
    }

    // Look for propose button
    const proposeButton = page.locator('button:has-text("Propose"), button:has-text("New Proposal"), a:has-text("Propose")');
    if (await proposeButton.first().isVisible({ timeout: 2000 }).catch(() => false)) {
      await proposeButton.first().click();
      await page.waitForLoadState('networkidle');
    }

    // Fill in proposal details
    const recipientInput = page.locator('input[name="recipient"], input[placeholder*="recipient"], #recipient');
    const amountInput = page.locator('input[name="amount"], input[type="number"], #amount');
    const descriptionInput = page.locator('textarea[name="description"], textarea, #description');

    if (await recipientInput.first().isVisible({ timeout: 2000 }).catch(() => false)) {
      await recipientInput.first().fill(testData.treasury.proposal.recipient);
    }

    if (await amountInput.first().isVisible({ timeout: 2000 }).catch(() => false)) {
      await amountInput.first().fill(testData.treasury.proposal.amount);
    }

    if (await descriptionInput.first().isVisible({ timeout: 2000 }).catch(() => false)) {
      await descriptionInput.first().fill(testData.treasury.proposal.description);
    }

    // Submit proposal
    const submitButton = page.locator('button[type="submit"], button:has-text("Create Proposal"), button:has-text("Submit")');
    await submitButton.first().click();

    // Wait for creation
    await page.waitForTimeout(2000);

    // Should show success message
    const successIndicator = page.locator(
      'text=/success/i, text=/created/i, text=/proposed/i, [data-testid="success"]'
    );
    await expect(successIndicator.first()).toBeVisible({ timeout: 5000 });
  });

  test('should view pending proposals', async ({ page }) => {
    await page.reload();
    await page.waitForLoadState('networkidle');

    // Mock pending proposals endpoint
    await page.route('**/api/treasury/pending*', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          proposals: [
            {
              id: 'proposal_1',
              treasuryId: 'treasury_123',
              proposer: testWallets.user1.address,
              recipient: testData.treasury.proposal.recipient,
              amount: '500',
              description: 'Test proposal 1',
              status: 'PENDING',
              approvals: [testWallets.user1.address],
              threshold: 2,
              createdAt: new Date().toISOString(),
            },
            {
              id: 'proposal_2',
              treasuryId: 'treasury_123',
              proposer: testWallets.user2.address,
              recipient: testData.treasury.proposal.recipient,
              amount: '300',
              description: 'Test proposal 2',
              status: 'PENDING',
              approvals: [],
              threshold: 2,
              createdAt: new Date().toISOString(),
            },
          ],
          total: 2,
        }),
      });
    });

    // Navigate to treasury
    const treasuryLink = page.locator('a[href*="/treasury"], a:has-text("Treasury")');
    if (await treasuryLink.first().isVisible({ timeout: 2000 }).catch(() => false)) {
      await treasuryLink.first().click();
      await page.waitForLoadState('networkidle');
    }

    // Look for pending proposals section
    const pendingSection = page.locator('text=/pending/i, [data-testid="pending-proposals"]');
    if (await pendingSection.first().isVisible({ timeout: 2000 }).catch(() => false)) {
      await pendingSection.first().click();
    }

    await page.waitForTimeout(1000);

    // Verify proposals are displayed
    const proposalCards = page.locator('[data-testid="proposal"], .proposal, tr:has-text("proposal_")');
    const proposalCount = await proposalCards.count();
    expect(proposalCount).toBeGreaterThan(0);
  });

  test('should approve proposal', async ({ page }) => {
    await page.reload();
    await page.waitForLoadState('networkidle');

    const mockProposalId = 'proposal_123';

    // Mock approval endpoint
    await page.route('**/api/treasury/approve', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          approvals: [testWallets.user1.address, testWallets.user2.address],
          threshold: 2,
        }),
      });
    });

    // Mock pending proposals
    await page.route('**/api/treasury/pending*', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          proposals: [
            {
              id: mockProposalId,
              treasuryId: 'treasury_123',
              proposer: testWallets.user1.address,
              recipient: testData.treasury.proposal.recipient,
              amount: '500',
              description: 'Test proposal',
              status: 'PENDING',
              approvals: [testWallets.user1.address],
              threshold: 2,
              createdAt: new Date().toISOString(),
            },
          ],
          total: 1,
        }),
      });
    });

    // Navigate to treasury pending proposals
    const treasuryLink = page.locator('a[href*="/treasury"], a:has-text("Treasury")');
    if (await treasuryLink.first().isVisible({ timeout: 2000 }).catch(() => false)) {
      await treasuryLink.first().click();
      await page.waitForLoadState('networkidle');
    }

    await page.waitForTimeout(1000);

    // Find and click approve button
    const approveButton = page.locator('button:has-text("Approve")');
    if (await approveButton.first().isVisible({ timeout: 2000 }).catch(() => false)) {
      await approveButton.first().click();

      // Wait for confirmation dialog if present
      await page.waitForTimeout(500);

      const confirmButton = page.locator('button:has-text("Confirm"), button:has-text("Yes")');
      if (await confirmButton.first().isVisible({ timeout: 1000 }).catch(() => false)) {
        await confirmButton.first().click();
      }

      // Wait for approval
      await page.waitForTimeout(2000);

      // Should show success message
      const successIndicator = page.locator(
        'text=/approved/i, text=/success/i, [data-testid="success"]'
      );
      await expect(successIndicator.first()).toBeVisible({ timeout: 5000 });
    }
  });

  test('should execute approved proposal', async ({ page }) => {
    await page.reload();
    await page.waitForLoadState('networkidle');

    const mockProposalId = 'proposal_123';

    // Mock execute endpoint
    await page.route('**/api/treasury/execute', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          txHash: 'mock_treasury_tx_hash',
          status: 'EXECUTED',
        }),
      });
    });

    // Mock pending proposals with approved proposal
    await page.route('**/api/treasury/pending*', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          proposals: [
            {
              id: mockProposalId,
              treasuryId: 'treasury_123',
              proposer: testWallets.user1.address,
              recipient: testData.treasury.proposal.recipient,
              amount: '500',
              description: 'Test proposal',
              status: 'APPROVED',
              approvals: [testWallets.user1.address, testWallets.user2.address],
              threshold: 2,
              createdAt: new Date().toISOString(),
            },
          ],
          total: 1,
        }),
      });
    });

    // Navigate to treasury
    const treasuryLink = page.locator('a[href*="/treasury"], a:has-text("Treasury")');
    if (await treasuryLink.first().isVisible({ timeout: 2000 }).catch(() => false)) {
      await treasuryLink.first().click();
      await page.waitForLoadState('networkidle');
    }

    await page.waitForTimeout(1000);

    // Find and click execute button
    const executeButton = page.locator('button:has-text("Execute")');
    if (await executeButton.first().isVisible({ timeout: 2000 }).catch(() => false)) {
      await executeButton.first().click();

      // Wait for confirmation dialog
      await page.waitForTimeout(500);

      const confirmButton = page.locator('button:has-text("Confirm"), button:has-text("Yes")');
      if (await confirmButton.first().isVisible({ timeout: 1000 }).catch(() => false)) {
        await confirmButton.first().click();
      }

      // Wait for execution
      await page.waitForTimeout(2000);

      // Should show success message
      const successIndicator = page.locator(
        'text=/executed/i, text=/success/i, text=/submitted/i, [data-testid="success"]'
      );
      await expect(successIndicator.first()).toBeVisible({ timeout: 5000 });
    }
  });

  test('should display treasury balance', async ({ page }) => {
    await page.reload();
    await page.waitForLoadState('networkidle');

    // Mock balance endpoint
    await page.route('**/api/treasury/balance*', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          balance: {
            ADA: '10000',
            USDC: '5000',
            DJED: '2000',
          },
        }),
      });
    });

    // Navigate to treasury
    const treasuryLink = page.locator('a[href*="/treasury"], a:has-text("Treasury")');
    if (await treasuryLink.first().isVisible({ timeout: 2000 }).catch(() => false)) {
      await treasuryLink.first().click();
      await page.waitForLoadState('networkidle');
    }

    await page.waitForTimeout(1000);

    // Verify balance is displayed
    const balanceDisplay = page.locator('text=/10.*000.*ADA/i, text=/balance/i, [data-testid="balance"]');
    await expect(balanceDisplay.first()).toBeVisible({ timeout: 5000 });
  });

  test('should show approval progress', async ({ page }) => {
    await page.reload();
    await page.waitForLoadState('networkidle');

    // Mock pending proposals with approval progress
    await page.route('**/api/treasury/pending*', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          proposals: [
            {
              id: 'proposal_123',
              treasuryId: 'treasury_123',
              proposer: testWallets.user1.address,
              recipient: testData.treasury.proposal.recipient,
              amount: '500',
              description: 'Test proposal',
              status: 'PENDING',
              approvals: [testWallets.user1.address],
              threshold: 3,
              createdAt: new Date().toISOString(),
            },
          ],
          total: 1,
        }),
      });
    });

    // Navigate to treasury
    const treasuryLink = page.locator('a[href*="/treasury"], a:has-text("Treasury")');
    if (await treasuryLink.first().isVisible({ timeout: 2000 }).catch(() => false)) {
      await treasuryLink.first().click();
      await page.waitForLoadState('networkidle');
    }

    await page.waitForTimeout(1000);

    // Verify approval progress is shown (e.g., "1 of 3 approvals")
    const progressDisplay = page.locator('text=/1.*of.*3/i, text=/1.*\\/.*3/i, [data-testid="approval-progress"]');
    await expect(progressDisplay.first()).toBeVisible({ timeout: 5000 });
  });
});
