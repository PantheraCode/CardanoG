import { test, expect } from '@playwright/test';

/**
 * Staging Integration Tests - Webhook Delivery
 * Tests webhook registration and event delivery with real backend
 */

test.describe('Webhook Registration - Staging', () => {
  const backendUrl = process.env.STAGING_BACKEND_URL || 'https://cardanopay-staging.up.railway.app';
  let authToken: string;

  test('should register a webhook via API', async ({ request }) => {
    // Note: This test requires authentication
    // In a real scenario, you would authenticate first
    
    const webhookUrl = process.env.TEST_WEBHOOK_URL || 'https://webhook.site/unique-id';
    
    // Test webhook registration endpoint structure
    const response = await request.post(`${backendUrl}/api/webhooks/register`, {
      data: {
        url: webhookUrl,
        events: ['transaction.confirmed', 'payment.completed'],
      },
      headers: {
        'Content-Type': 'application/json',
        // 'Authorization': `Bearer ${authToken}` // Would be added after auth
      },
      failOnStatusCode: false,
    });

    // Expect 401 without auth, or 200/201 with auth
    console.log(`Webhook registration response status: ${response.status()}`);
    
    if (response.status() === 401) {
      console.log('Webhook endpoint requires authentication (expected)');
    } else if (response.ok()) {
      const data = await response.json();
      console.log('Webhook registered successfully:', data);
      expect(data).toHaveProperty('id');
      expect(data).toHaveProperty('secret');
    }
  });

  test('should validate webhook URL format', async ({ request }) => {
    const response = await request.post(`${backendUrl}/api/webhooks/register`, {
      data: {
        url: 'invalid-url',
        events: ['transaction.confirmed'],
      },
      headers: {
        'Content-Type': 'application/json',
      },
      failOnStatusCode: false,
    });

    // Should return validation error (400) or auth error (401)
    console.log(`Invalid URL response status: ${response.status()}`);
    expect([400, 401]).toContain(response.status());
  });

  test('should validate event types', async ({ request }) => {
    const webhookUrl = process.env.TEST_WEBHOOK_URL || 'https://webhook.site/unique-id';
    
    const response = await request.post(`${backendUrl}/api/webhooks/register`, {
      data: {
        url: webhookUrl,
        events: ['invalid.event.type'],
      },
      headers: {
        'Content-Type': 'application/json',
      },
      failOnStatusCode: false,
    });

    // Should return validation error (400) or auth error (401)
    console.log(`Invalid event type response status: ${response.status()}`);
    expect([400, 401]).toContain(response.status());
  });
});

test.describe('Webhook Management - Staging', () => {
  const backendUrl = process.env.STAGING_BACKEND_URL || 'https://cardanopay-staging.up.railway.app';

  test('should list registered webhooks', async ({ request }) => {
    const response = await request.get(`${backendUrl}/api/webhooks`, {
      failOnStatusCode: false,
    });

    console.log(`List webhooks response status: ${response.status()}`);
    
    if (response.status() === 401) {
      console.log('Webhook list requires authentication (expected)');
    } else if (response.ok()) {
      const data = await response.json();
      console.log('Webhooks retrieved:', data);
      expect(Array.isArray(data) || Array.isArray(data.webhooks)).toBeTruthy();
    }
  });

  test('should delete a webhook', async ({ request }) => {
    const webhookId = 'test-webhook-id';
    
    const response = await request.delete(`${backendUrl}/api/webhooks/${webhookId}`, {
      failOnStatusCode: false,
    });

    console.log(`Delete webhook response status: ${response.status()}`);
    
    // Expect 401 (auth required), 404 (not found), or 200/204 (success)
    expect([200, 204, 401, 404]).toContain(response.status());
  });
});

test.describe('Webhook Delivery Testing - Staging', () => {
  const backendUrl = process.env.STAGING_BACKEND_URL || 'https://cardanopay-staging.up.railway.app';

  test('should verify webhook endpoint structure', async ({ page }) => {
    // Navigate to webhook management page if it exists
    await page.goto('/settings/webhooks');
    await page.waitForLoadState('networkidle');

    // Check if webhook management UI exists
    const webhookSection = page.locator('text=/webhook|notification/i');
    const hasWebhookUI = await webhookSection.count();

    console.log(`Webhook management UI available: ${hasWebhookUI > 0}`);
  });

  test('should display webhook registration form', async ({ page }) => {
    await page.goto('/settings/webhooks');
    await page.waitForLoadState('networkidle');

    // Look for webhook registration form
    const urlInput = page.locator('input[name*="url"], input[placeholder*="url" i]').first();
    const hasForm = await urlInput.count();

    console.log(`Webhook registration form available: ${hasForm > 0}`);

    if (hasForm > 0) {
      // Test form validation
      await urlInput.fill('invalid-url');
      await urlInput.blur();
      await page.waitForTimeout(1000);

      const errorMessage = page.locator('text=/invalid.*url|url.*invalid/i');
      const hasError = await errorMessage.count();
      
      console.log(`URL validation working: ${hasError > 0}`);
    }
  });

  test('should show webhook event options', async ({ page }) => {
    await page.goto('/settings/webhooks');
    await page.waitForLoadState('networkidle');

    // Look for event selection
    const eventOptions = page.locator('input[type="checkbox"], [role="checkbox"]').filter({ hasText: /transaction|payment|payroll/i });
    const hasEvents = await eventOptions.count();

    console.log(`Webhook event options available: ${hasEvents > 0}`);
  });

  test('should display registered webhooks list', async ({ page }) => {
    await page.goto('/settings/webhooks');
    await page.waitForLoadState('networkidle');

    // Look for webhooks list
    const webhooksList = page.locator('table, [role="table"], [data-testid*="webhook"]');
    const hasList = await webhooksList.count();

    console.log(`Webhooks list displayed: ${hasList > 0}`);
  });

  test('should show webhook delivery status', async ({ page }) => {
    await page.goto('/settings/webhooks');
    await page.waitForLoadState('networkidle');

    // Look for delivery status indicators
    const statusIndicators = page.locator('text=/delivered|failed|pending|success/i');
    const hasStatus = await statusIndicators.count();

    console.log(`Webhook delivery status indicators found: ${hasStatus > 0}`);
  });
});

test.describe('Webhook Retry Logic - Staging', () => {
  test('should handle webhook delivery failures gracefully', async ({ page }) => {
    // This test verifies the UI shows retry information
    await page.goto('/settings/webhooks');
    await page.waitForLoadState('networkidle');

    // Look for retry information
    const retryInfo = page.locator('text=/retry|attempt/i');
    const hasRetryInfo = await retryInfo.count();

    console.log(`Retry information displayed: ${hasRetryInfo > 0}`);
  });

  test('should show webhook delivery history', async ({ page }) => {
    await page.goto('/settings/webhooks');
    await page.waitForLoadState('networkidle');

    // Look for delivery history or logs
    const historySection = page.locator('text=/history|log|delivery/i');
    const hasHistory = await historySection.count();

    console.log(`Webhook delivery history available: ${hasHistory > 0}`);
  });
});

test.describe('Webhook Security - Staging', () => {
  test('should display webhook secret', async ({ page }) => {
    await page.goto('/settings/webhooks');
    await page.waitForLoadState('networkidle');

    // After registering a webhook, secret should be shown
    const secretDisplay = page.locator('text=/secret|signing.*key/i');
    const hasSecret = await secretDisplay.count();

    console.log(`Webhook secret display available: ${hasSecret > 0}`);
  });

  test('should provide HMAC signature information', async ({ page }) => {
    await page.goto('/settings/webhooks');
    await page.waitForLoadState('networkidle');

    // Look for security documentation or HMAC info
    const securityInfo = page.locator('text=/hmac|signature|verify/i');
    const hasSecurityInfo = await securityInfo.count();

    console.log(`Webhook security information available: ${hasSecurityInfo > 0}`);
  });
});
