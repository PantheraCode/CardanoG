import { Page, expect } from '@playwright/test';

/**
 * Helper functions for E2E tests
 */

/**
 * Wait for an element to be visible and return it
 */
export async function waitForElement(page: Page, selector: string, timeout = 5000) {
  await page.waitForSelector(selector, { state: 'visible', timeout });
  return page.locator(selector);
}

/**
 * Fill a form field and wait for it to be updated
 */
export async function fillField(page: Page, selector: string, value: string) {
  const field = await waitForElement(page, selector);
  await field.fill(value);
  await page.waitForTimeout(100); // Small delay for UI updates
}

/**
 * Click a button and wait for navigation or response
 */
export async function clickButton(page: Page, selector: string) {
  const button = await waitForElement(page, selector);
  await button.click();
}

/**
 * Wait for a toast notification to appear
 */
export async function waitForToast(page: Page, message?: string, timeout = 5000) {
  const toastSelector = '[role="status"], [role="alert"], .toast, [data-testid="toast"]';
  await page.waitForSelector(toastSelector, { state: 'visible', timeout });

  if (message) {
    const toast = page.locator(toastSelector);
    await expect(toast).toContainText(message);
  }
}

/**
 * Wait for an API request to complete
 */
export async function waitForApiRequest(
  page: Page,
  urlPattern: string | RegExp,
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' = 'GET'
) {
  return page.waitForResponse(
    (response) => {
      const url = response.url();
      const matchesUrl =
        typeof urlPattern === 'string' ? url.includes(urlPattern) : urlPattern.test(url);
      return matchesUrl && response.request().method() === method;
    },
    { timeout: 10000 }
  );
}

/**
 * Mock an API response
 */
export async function mockApiResponse(
  page: Page,
  urlPattern: string | RegExp,
  response: any,
  status = 200
) {
  await page.route(urlPattern, (route) => {
    route.fulfill({
      status,
      contentType: 'application/json',
      body: JSON.stringify(response),
    });
  });
}

/**
 * Get the value of a form field
 */
export async function getFieldValue(page: Page, selector: string): Promise<string> {
  const field = await waitForElement(page, selector);
  return (await field.inputValue()) || '';
}

/**
 * Check if an element is visible
 */
export async function isVisible(page: Page, selector: string): Promise<boolean> {
  try {
    await page.waitForSelector(selector, { state: 'visible', timeout: 1000 });
    return true;
  } catch {
    return false;
  }
}

/**
 * Wait for a specific text to appear on the page
 */
export async function waitForText(page: Page, text: string, timeout = 5000) {
  await page.waitForSelector(`text=${text}`, { timeout });
}

/**
 * Scroll to an element
 */
export async function scrollToElement(page: Page, selector: string) {
  const element = await waitForElement(page, selector);
  await element.scrollIntoViewIfNeeded();
}

/**
 * Take a screenshot with a descriptive name
 */
export async function takeScreenshot(page: Page, name: string) {
  await page.screenshot({ path: `e2e/screenshots/${name}.png`, fullPage: true });
}

/**
 * Wait for loading spinner to disappear
 */
export async function waitForLoadingComplete(page: Page, timeout = 10000) {
  const loadingSelectors = [
    '[data-testid="loading"]',
    '.loading',
    '[role="progressbar"]',
    '.spinner',
  ];

  for (const selector of loadingSelectors) {
    try {
      await page.waitForSelector(selector, { state: 'hidden', timeout: 1000 });
    } catch {
      // Selector not found, continue
    }
  }
}

/**
 * Get table row count
 */
export async function getTableRowCount(page: Page, tableSelector: string): Promise<number> {
  const rows = page.locator(`${tableSelector} tbody tr`);
  return await rows.count();
}

/**
 * Select an option from a dropdown
 */
export async function selectOption(page: Page, selector: string, value: string) {
  const select = await waitForElement(page, selector);
  await select.selectOption(value);
}

/**
 * Upload a file
 */
export async function uploadFile(page: Page, inputSelector: string, filePath: string) {
  const fileInput = await waitForElement(page, inputSelector);
  await fileInput.setInputFiles(filePath);
}

/**
 * Wait for network to be idle
 */
export async function waitForNetworkIdle(page: Page, timeout = 5000) {
  await page.waitForLoadState('networkidle', { timeout });
}

/**
 * Clear local storage
 */
export async function clearLocalStorage(page: Page) {
  await page.evaluate(() => {
    localStorage.clear();
  });
}

/**
 * Set local storage item
 */
export async function setLocalStorageItem(page: Page, key: string, value: string) {
  await page.evaluate(
    ({ key, value }) => {
      localStorage.setItem(key, value);
    },
    { key, value }
  );
}

/**
 * Get local storage item
 */
export async function getLocalStorageItem(page: Page, key: string): Promise<string | null> {
  return await page.evaluate((key) => {
    return localStorage.getItem(key);
  }, key);
}
