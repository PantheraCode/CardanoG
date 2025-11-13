import { test, expect, testWallets, testData } from './fixtures';
import {
  waitForElement,
  fillField,
  clickButton,
  waitForToast,
  mockApiResponse,
  uploadFile,
  getTableRowCount,
} from './utils/helpers';

test.describe('Payroll Creation and Submission Flow', () => {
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

      // Simulate authenticated state as company
      localStorage.setItem('wallet_connected', 'true');
      localStorage.setItem('wallet_address', walletData.address);
      localStorage.setItem('auth_token', 'mock_access_token');
      localStorage.setItem('user_role', 'COMPANY');
    }, testWallets.company);

    // Mock auth endpoints
    await page.route('**/api/auth/**', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ success: true }),
      });
    });
  });

  test('should navigate to payroll creation page', async ({ page }) => {
    await page.reload();
    await page.waitForLoadState('networkidle');

    // Navigate to payroll page
    const payrollLink = page.locator('a[href*="/payroll"], a:has-text("Payroll")');
    await expect(payrollLink.first()).toBeVisible({ timeout: 5000 });
    await payrollLink.first().click();

    await page.waitForLoadState('networkidle');

    // Look for create payroll button
    const createButton = page.locator('button:has-text("Create"), button:has-text("New Payroll"), a:has-text("Create")');
    await expect(createButton.first()).toBeVisible({ timeout: 5000 });
  });

  test('should create payroll batch manually', async ({ page }) => {
    await page.reload();
    await page.waitForLoadState('networkidle');

    // Navigate to payroll creation
    const payrollLink = page.locator('a[href*="/payroll"], a:has-text("Payroll")');
    if (await payrollLink.first().isVisible({ timeout: 2000 }).catch(() => false)) {
      await payrollLink.first().click();
      await page.waitForLoadState('networkidle');
    }

    const createButton = page.locator('button:has-text("Create"), button:has-text("New Payroll"), a:has-text("Create")');
    if (await createButton.first().isVisible({ timeout: 2000 }).catch(() => false)) {
      await createButton.first().click();
      await page.waitForLoadState('networkidle');
    }

    // Mock payroll creation endpoint
    await page.route('**/api/payroll/create', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          id: 'payroll_123',
          payPeriod: testData.payroll.payPeriod,
          totalAmount: '2500',
          status: 'DRAFT',
          employees: testData.payroll.employees,
        }),
      });
    });

    // Fill in pay period
    const payPeriodInput = page.locator('input[name="payPeriod"], input[placeholder*="period"], #payPeriod');
    if (await payPeriodInput.first().isVisible({ timeout: 2000 }).catch(() => false)) {
      await payPeriodInput.first().fill(testData.payroll.payPeriod);
    }

    // Add first employee
    const addEmployeeButton = page.locator('button:has-text("Add Employee"), button:has-text("Add Row")');
    if (await addEmployeeButton.first().isVisible({ timeout: 2000 }).catch(() => false)) {
      await addEmployeeButton.first().click();
      await page.waitForTimeout(500);
    }

    // Fill in employee details
    const nameInputs = page.locator('input[name*="name"], input[placeholder*="name"]');
    const addressInputs = page.locator('input[name*="address"], input[placeholder*="address"]');
    const amountInputs = page.locator('input[name*="amount"], input[type="number"]');

    if (await nameInputs.first().isVisible({ timeout: 2000 }).catch(() => false)) {
      await nameInputs.first().fill(testData.payroll.employees[0].name);
      await addressInputs.first().fill(testData.payroll.employees[0].address);
      await amountInputs.first().fill(testData.payroll.employees[0].amount);
    }

    // Add second employee
    if (await addEmployeeButton.first().isVisible({ timeout: 1000 }).catch(() => false)) {
      await addEmployeeButton.first().click();
      await page.waitForTimeout(500);

      if (await nameInputs.nth(1).isVisible({ timeout: 1000 }).catch(() => false)) {
        await nameInputs.nth(1).fill(testData.payroll.employees[1].name);
        await addressInputs.nth(1).fill(testData.payroll.employees[1].address);
        await amountInputs.nth(1).fill(testData.payroll.employees[1].amount);
      }
    }

    // Submit payroll creation
    const submitButton = page.locator('button[type="submit"], button:has-text("Create Payroll"), button:has-text("Save")');
    await submitButton.first().click();

    // Wait for creation to complete
    await page.waitForTimeout(2000);

    // Should show success message or redirect
    const successIndicator = page.locator(
      'text=/success/i, text=/created/i, text=/payroll.*created/i, [data-testid="success"]'
    );
    const hasSuccess = await successIndicator.first().isVisible({ timeout: 5000 }).catch(() => false);

    if (!hasSuccess) {
      // Should be redirected to payroll list or details
      await page.waitForURL(/\/payroll/, { timeout: 5000 });
    }
  });

  test('should import payroll from CSV', async ({ page }) => {
    await page.reload();
    await page.waitForLoadState('networkidle');

    // Navigate to payroll creation
    const payrollLink = page.locator('a[href*="/payroll"], a:has-text("Payroll")');
    if (await payrollLink.first().isVisible({ timeout: 2000 }).catch(() => false)) {
      await payrollLink.first().click();
      await page.waitForLoadState('networkidle');
    }

    const createButton = page.locator('button:has-text("Create"), button:has-text("New Payroll"), a:has-text("Create")');
    if (await createButton.first().isVisible({ timeout: 2000 }).catch(() => false)) {
      await createButton.first().click();
      await page.waitForLoadState('networkidle');
    }

    // Look for CSV import button
    const importButton = page.locator('button:has-text("Import"), button:has-text("CSV"), input[type="file"]');
    const hasImport = await importButton.first().isVisible({ timeout: 2000 }).catch(() => false);

    if (hasImport) {
      // Create a temporary CSV file
      const csvBlob = new Blob([testData.payroll.csvContent], { type: 'text/csv' });

      // Simulate file upload
      await page.evaluate((csvContent) => {
        const event = new Event('change', { bubbles: true });
        const file = new File([csvContent], 'payroll.csv', { type: 'text/csv' });
        const dataTransfer = new DataTransfer();
        dataTransfer.items.add(file);

        const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
        if (fileInput) {
          fileInput.files = dataTransfer.files;
          fileInput.dispatchEvent(event);
        }
      }, testData.payroll.csvContent);

      await page.waitForTimeout(1000);

      // Verify employees were imported
      const employeeRows = page.locator('tr:has-text("John Doe"), tr:has-text("Jane Smith")');
      const rowCount = await employeeRows.count();
      expect(rowCount).toBeGreaterThan(0);
    }
  });

  test('should calculate total payroll amount', async ({ page }) => {
    await page.reload();
    await page.waitForLoadState('networkidle');

    // Navigate to payroll creation
    const payrollLink = page.locator('a[href*="/payroll"], a:has-text("Payroll")');
    if (await payrollLink.first().isVisible({ timeout: 2000 }).catch(() => false)) {
      await payrollLink.first().click();
      await page.waitForLoadState('networkidle');
    }

    const createButton = page.locator('button:has-text("Create"), button:has-text("New Payroll"), a:has-text("Create")');
    if (await createButton.first().isVisible({ timeout: 2000 }).catch(() => false)) {
      await createButton.first().click();
      await page.waitForLoadState('networkidle');
    }

    // Add employees and amounts
    const addEmployeeButton = page.locator('button:has-text("Add Employee"), button:has-text("Add Row")');
    if (await addEmployeeButton.first().isVisible({ timeout: 2000 }).catch(() => false)) {
      await addEmployeeButton.first().click();
      await page.waitForTimeout(500);

      const amountInputs = page.locator('input[name*="amount"], input[type="number"]');
      if (await amountInputs.first().isVisible({ timeout: 1000 }).catch(() => false)) {
        await amountInputs.first().fill('1000');
        await page.waitForTimeout(500);

        // Look for total display
        const totalDisplay = page.locator('text=/total.*1000/i, [data-testid="total"]');
        await expect(totalDisplay.first()).toBeVisible({ timeout: 5000 });
      }
    }
  });

  test('should submit payroll batch', async ({ page }) => {
    await page.reload();
    await page.waitForLoadState('networkidle');

    const mockPayrollId = 'payroll_123';

    // Mock payroll endpoints
    await page.route('**/api/payroll/history*', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          batches: [
            {
              id: mockPayrollId,
              payPeriod: testData.payroll.payPeriod,
              totalAmount: '2500',
              status: 'DRAFT',
              employees: testData.payroll.employees,
              createdAt: new Date().toISOString(),
            },
          ],
          total: 1,
        }),
      });
    });

    await page.route(`**/api/payroll/${mockPayrollId}/submit`, (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          txHash: 'mock_payroll_tx_hash',
          status: 'SUBMITTED',
        }),
      });
    });

    // Navigate to payroll list
    const payrollLink = page.locator('a[href*="/payroll"], a:has-text("Payroll")');
    if (await payrollLink.first().isVisible({ timeout: 2000 }).catch(() => false)) {
      await payrollLink.first().click();
      await page.waitForLoadState('networkidle');
    }

    await page.waitForTimeout(1000);

    // Find and click submit button for the payroll batch
    const submitButton = page.locator('button:has-text("Submit"), button:has-text("Process")');
    if (await submitButton.first().isVisible({ timeout: 2000 }).catch(() => false)) {
      await submitButton.first().click();

      // Wait for confirmation dialog if present
      await page.waitForTimeout(500);

      const confirmButton = page.locator('button:has-text("Confirm"), button:has-text("Yes")');
      if (await confirmButton.first().isVisible({ timeout: 1000 }).catch(() => false)) {
        await confirmButton.first().click();
      }

      // Wait for submission
      await page.waitForTimeout(2000);

      // Should show success message
      const successIndicator = page.locator(
        'text=/success/i, text=/submitted/i, text=/processing/i, [data-testid="success"]'
      );
      await expect(successIndicator.first()).toBeVisible({ timeout: 5000 });
    }
  });

  test('should view payroll history', async ({ page }) => {
    await page.reload();
    await page.waitForLoadState('networkidle');

    // Mock payroll history endpoint
    await page.route('**/api/payroll/history*', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          batches: [
            {
              id: 'payroll_1',
              payPeriod: '2024-01',
              totalAmount: '2500',
              status: 'CONFIRMED',
              employees: testData.payroll.employees,
              txHash: 'hash_1',
              createdAt: new Date().toISOString(),
            },
            {
              id: 'payroll_2',
              payPeriod: '2024-02',
              totalAmount: '2600',
              status: 'PENDING',
              employees: testData.payroll.employees,
              txHash: 'hash_2',
              createdAt: new Date().toISOString(),
            },
          ],
          total: 2,
        }),
      });
    });

    // Navigate to payroll history
    const payrollLink = page.locator('a[href*="/payroll"], a:has-text("Payroll")');
    if (await payrollLink.first().isVisible({ timeout: 2000 }).catch(() => false)) {
      await payrollLink.first().click();
      await page.waitForLoadState('networkidle');
    }

    await page.waitForTimeout(1000);

    // Verify payroll batches are displayed
    const batchRows = page.locator('tr:has-text("2024-"), [data-testid="payroll-batch"]');
    const rowCount = await batchRows.count();
    expect(rowCount).toBeGreaterThan(0);
  });

  test('should validate employee addresses', async ({ page }) => {
    await page.reload();
    await page.waitForLoadState('networkidle');

    // Navigate to payroll creation
    const payrollLink = page.locator('a[href*="/payroll"], a:has-text("Payroll")');
    if (await payrollLink.first().isVisible({ timeout: 2000 }).catch(() => false)) {
      await payrollLink.first().click();
      await page.waitForLoadState('networkidle');
    }

    const createButton = page.locator('button:has-text("Create"), button:has-text("New Payroll"), a:has-text("Create")');
    if (await createButton.first().isVisible({ timeout: 2000 }).catch(() => false)) {
      await createButton.first().click();
      await page.waitForLoadState('networkidle');
    }

    // Add employee with invalid address
    const addEmployeeButton = page.locator('button:has-text("Add Employee"), button:has-text("Add Row")');
    if (await addEmployeeButton.first().isVisible({ timeout: 2000 }).catch(() => false)) {
      await addEmployeeButton.first().click();
      await page.waitForTimeout(500);

      const addressInputs = page.locator('input[name*="address"], input[placeholder*="address"]');
      if (await addressInputs.first().isVisible({ timeout: 1000 }).catch(() => false)) {
        await addressInputs.first().fill('invalid_address');
        await addressInputs.first().blur();
        await page.waitForTimeout(500);

        // Should show validation error
        const errorMessage = page.locator('text=/invalid.*address/i, [role="alert"]');
        const hasError = await errorMessage.first().isVisible({ timeout: 2000 }).catch(() => false);

        // If no inline error, submit should be disabled
        if (!hasError) {
          const submitButton = page.locator('button[type="submit"], button:has-text("Create")');
          await expect(submitButton.first()).toBeDisabled({ timeout: 2000 });
        }
      }
    }
  });
});
