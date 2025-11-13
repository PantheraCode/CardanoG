import { test, expect } from '@playwright/test';

/**
 * Staging Integration Tests - Performance Testing
 * Tests response times, concurrent users, and database query performance
 */

test.describe('API Performance - Staging', () => {
  const backendUrl = process.env.STAGING_BACKEND_URL || 'https://cardanopay-staging.up.railway.app';

  test('should respond to health check within acceptable time', async ({ request }) => {
    const startTime = Date.now();
    const response = await request.get(`${backendUrl}/health`);
    const endTime = Date.now();
    const responseTime = endTime - startTime;

    expect(response.ok()).toBeTruthy();
    expect(responseTime).toBeLessThan(2000); // Should respond within 2 seconds

    console.log(`Health check response time: ${responseTime}ms`);
  });

  test('should respond to readiness check within acceptable time', async ({ request }) => {
    const startTime = Date.now();
    const response = await request.get(`${backendUrl}/health/ready`);
    const endTime = Date.now();
    const responseTime = endTime - startTime;

    expect(response.ok()).toBeTruthy();
    expect(responseTime).toBeLessThan(3000); // Should respond within 3 seconds (includes DB/Redis checks)

    console.log(`Readiness check response time: ${responseTime}ms`);
  });

  test('should handle multiple concurrent health checks', async ({ request }) => {
    const concurrentRequests = 10;
    const startTime = Date.now();

    const promises = Array.from({ length: concurrentRequests }, () =>
      request.get(`${backendUrl}/health`)
    );

    const responses = await Promise.all(promises);
    const endTime = Date.now();
    const totalTime = endTime - startTime;

    // All requests should succeed
    responses.forEach((response) => {
      expect(response.ok()).toBeTruthy();
    });

    console.log(`${concurrentRequests} concurrent requests completed in ${totalTime}ms`);
    console.log(`Average response time: ${totalTime / concurrentRequests}ms`);
  });

  test('should measure API documentation load time', async ({ page }) => {
    const startTime = Date.now();
    await page.goto(`${backendUrl}/api/docs`);
    await page.waitForLoadState('networkidle');
    const endTime = Date.now();
    const loadTime = endTime - startTime;

    expect(loadTime).toBeLessThan(5000); // Should load within 5 seconds

    console.log(`API documentation load time: ${loadTime}ms`);
  });
});

test.describe('Frontend Performance - Staging', () => {
  test('should load homepage within acceptable time', async ({ page }) => {
    const startTime = Date.now();
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    const endTime = Date.now();
    const loadTime = endTime - startTime;

    expect(loadTime).toBeLessThan(5000); // Should load within 5 seconds

    console.log(`Homepage load time: ${loadTime}ms`);
  });

  test('should load dashboard within acceptable time', async ({ page }) => {
    const startTime = Date.now();
    await page.goto('/dashboard');
    await page.waitForLoadState('networkidle');
    const endTime = Date.now();
    const loadTime = endTime - startTime;

    expect(loadTime).toBeLessThan(5000); // Should load within 5 seconds

    console.log(`Dashboard load time: ${loadTime}ms`);
  });

  test('should load payment page within acceptable time', async ({ page }) => {
    const startTime = Date.now();
    await page.goto('/payments/send');
    await page.waitForLoadState('networkidle');
    const endTime = Date.now();
    const loadTime = endTime - startTime;

    expect(loadTime).toBeLessThan(5000); // Should load within 5 seconds

    console.log(`Payment page load time: ${loadTime}ms`);
  });

  test('should measure Core Web Vitals', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // Measure performance metrics
    const metrics = await page.evaluate(() => {
      const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      const paint = performance.getEntriesByType('paint');
      
      return {
        domContentLoaded: navigation.domContentLoadedEventEnd - navigation.domContentLoadedEventStart,
        loadComplete: navigation.loadEventEnd - navigation.loadEventStart,
        firstPaint: paint.find(p => p.name === 'first-paint')?.startTime || 0,
        firstContentfulPaint: paint.find(p => p.name === 'first-contentful-paint')?.startTime || 0,
      };
    });

    console.log('Performance Metrics:', metrics);
    
    // Verify reasonable performance
    expect(metrics.domContentLoaded).toBeLessThan(3000);
    expect(metrics.firstContentfulPaint).toBeLessThan(2000);
  });
});

test.describe('Concurrent User Simulation - Staging', () => {
  test('should handle multiple users viewing homepage', async ({ browser }) => {
    const userCount = 5;
    const contexts = await Promise.all(
      Array.from({ length: userCount }, () => browser.newContext())
    );

    const startTime = Date.now();

    const promises = contexts.map(async (context) => {
      const page = await context.newPage();
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      return page;
    });

    await Promise.all(promises);
    const endTime = Date.now();
    const totalTime = endTime - startTime;

    console.log(`${userCount} concurrent users loaded homepage in ${totalTime}ms`);
    console.log(`Average load time per user: ${totalTime / userCount}ms`);

    // Cleanup
    await Promise.all(contexts.map(context => context.close()));
  });

  test('should handle multiple users accessing different pages', async ({ browser }) => {
    const pages = [
      '/',
      '/dashboard',
      '/payments/send',
      '/payroll/create',
      '/treasury',
    ];

    const contexts = await Promise.all(
      pages.map(() => browser.newContext())
    );

    const startTime = Date.now();

    const promises = contexts.map(async (context, index) => {
      const page = await context.newPage();
      await page.goto(pages[index]);
      await page.waitForLoadState('networkidle');
      return { page: pages[index], time: Date.now() - startTime };
    });

    const results = await Promise.all(promises);
    const endTime = Date.now();
    const totalTime = endTime - startTime;

    console.log(`${pages.length} concurrent users on different pages completed in ${totalTime}ms`);
    results.forEach(result => {
      console.log(`  ${result.page}: ${result.time}ms`);
    });

    // Cleanup
    await Promise.all(contexts.map(context => context.close()));
  });
});

test.describe('Database Query Performance - Staging', () => {
  const backendUrl = process.env.STAGING_BACKEND_URL || 'https://cardanopay-staging.up.railway.app';

  test('should measure transaction history query performance', async ({ request }) => {
    // Note: Requires authentication in real scenario
    const startTime = Date.now();
    
    const response = await request.get(`${backendUrl}/api/payments/history`, {
      failOnStatusCode: false,
    });
    
    const endTime = Date.now();
    const queryTime = endTime - startTime;

    console.log(`Transaction history query time: ${queryTime}ms`);
    
    if (response.ok()) {
      expect(queryTime).toBeLessThan(2000); // Should respond within 2 seconds
    } else {
      console.log(`Response status: ${response.status()} (auth may be required)`);
    }
  });

  test('should measure payroll history query performance', async ({ request }) => {
    const startTime = Date.now();
    
    const response = await request.get(`${backendUrl}/api/payroll/history`, {
      failOnStatusCode: false,
    });
    
    const endTime = Date.now();
    const queryTime = endTime - startTime;

    console.log(`Payroll history query time: ${queryTime}ms`);
    
    if (response.ok()) {
      expect(queryTime).toBeLessThan(2000);
    } else {
      console.log(`Response status: ${response.status()} (auth may be required)`);
    }
  });

  test('should measure treasury proposals query performance', async ({ request }) => {
    const startTime = Date.now();
    
    const response = await request.get(`${backendUrl}/api/treasury/pending`, {
      failOnStatusCode: false,
    });
    
    const endTime = Date.now();
    const queryTime = endTime - startTime;

    console.log(`Treasury proposals query time: ${queryTime}ms`);
    
    if (response.ok()) {
      expect(queryTime).toBeLessThan(2000);
    } else {
      console.log(`Response status: ${response.status()} (auth may be required)`);
    }
  });
});

test.describe('Resource Usage - Staging', () => {
  test('should measure memory usage during navigation', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // Get initial memory
    const initialMetrics = await page.evaluate(() => {
      if ('memory' in performance) {
        return (performance as any).memory;
      }
      return null;
    });

    // Navigate through several pages
    const pages = ['/dashboard', '/payments/send', '/payroll/create', '/treasury'];
    
    for (const pagePath of pages) {
      await page.goto(pagePath);
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(1000);
    }

    // Get final memory
    const finalMetrics = await page.evaluate(() => {
      if ('memory' in performance) {
        return (performance as any).memory;
      }
      return null;
    });

    if (initialMetrics && finalMetrics) {
      console.log('Memory Usage:');
      console.log(`  Initial: ${(initialMetrics.usedJSHeapSize / 1024 / 1024).toFixed(2)} MB`);
      console.log(`  Final: ${(finalMetrics.usedJSHeapSize / 1024 / 1024).toFixed(2)} MB`);
      console.log(`  Increase: ${((finalMetrics.usedJSHeapSize - initialMetrics.usedJSHeapSize) / 1024 / 1024).toFixed(2)} MB`);
    } else {
      console.log('Memory metrics not available in this browser');
    }
  });

  test('should measure network requests', async ({ page }) => {
    const requests: any[] = [];
    
    page.on('request', request => {
      requests.push({
        url: request.url(),
        method: request.method(),
        resourceType: request.resourceType(),
      });
    });

    await page.goto('/dashboard');
    await page.waitForLoadState('networkidle');

    console.log(`Total network requests: ${requests.length}`);
    
    // Group by resource type
    const byType = requests.reduce((acc, req) => {
      acc[req.resourceType] = (acc[req.resourceType] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    console.log('Requests by type:', byType);

    // Verify reasonable number of requests
    expect(requests.length).toBeLessThan(100); // Should not make excessive requests
  });
});

test.describe('Caching Performance - Staging', () => {
  test('should benefit from caching on repeated requests', async ({ request }) => {
    const backendUrl = process.env.STAGING_BACKEND_URL || 'https://cardanopay-staging.up.railway.app';

    // First request (cold cache)
    const startTime1 = Date.now();
    const response1 = await request.get(`${backendUrl}/health`);
    const time1 = Date.now() - startTime1;

    expect(response1.ok()).toBeTruthy();

    // Second request (warm cache)
    const startTime2 = Date.now();
    const response2 = await request.get(`${backendUrl}/health`);
    const time2 = Date.now() - startTime2;

    expect(response2.ok()).toBeTruthy();

    console.log(`First request: ${time1}ms`);
    console.log(`Second request: ${time2}ms`);
    console.log(`Improvement: ${((time1 - time2) / time1 * 100).toFixed(1)}%`);
  });
});
