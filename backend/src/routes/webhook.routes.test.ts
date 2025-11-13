import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../app';
import { connectRedis, disconnectRedis } from '../cache';
import { prisma } from '../db';
import { authService } from '../services';
import { WebhookEvent } from '../services/webhook.service';

describe('Webhook Routes', () => {
  let app: any;
  let authToken: string;
  let userId: string;
  const testWalletAddress = 'addr_test1webhook123';

  beforeAll(async () => {
    await connectRedis();
    app = createApp();

    // Create test user and get auth token
    const tokens = await authService.issueTokens(testWalletAddress);
    authToken = tokens.accessToken;

    const user = await prisma.user.findUnique({
      where: { walletAddress: testWalletAddress },
    });
    userId = user!.id;
  });

  afterAll(async () => {
    // Clean up test data
    await prisma.webhookDelivery.deleteMany({
      where: {
        webhook: {
          userId,
        },
      },
    });
    await prisma.webhook.deleteMany({
      where: { userId },
    });
    await prisma.user.deleteMany({
      where: { walletAddress: testWalletAddress },
    });
    await disconnectRedis();
  });

  beforeEach(async () => {
    // Clean up webhooks before each test
    await prisma.webhookDelivery.deleteMany({
      where: {
        webhook: {
          userId,
        },
      },
    });
    await prisma.webhook.deleteMany({
      where: { userId },
    });
  });

  describe('POST /api/webhooks/register', () => {
    it('should register a new webhook', async () => {
      const response = await request(app)
        .post('/api/webhooks/register')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          url: 'https://example.com/webhook',
          events: [WebhookEvent.TRANSACTION_CONFIRMED],
        });

      expect(response.status).toBe(201);
      expect(response.body.id).toBeDefined();
      expect(response.body.url).toBe('https://example.com/webhook');
      expect(response.body.events).toContain(WebhookEvent.TRANSACTION_CONFIRMED);
      expect(response.body.secret).toBeDefined();
      expect(response.body.active).toBe(true);
    });

    it('should reject invalid URL', async () => {
      const response = await request(app)
        .post('/api/webhooks/register')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          url: 'not-a-valid-url',
          events: [WebhookEvent.TRANSACTION_CONFIRMED],
        });

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should reject empty events array', async () => {
      const response = await request(app)
        .post('/api/webhooks/register')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          url: 'https://example.com/webhook',
          events: [],
        });

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should require authentication', async () => {
      const response = await request(app)
        .post('/api/webhooks/register')
        .send({
          url: 'https://example.com/webhook',
          events: [WebhookEvent.TRANSACTION_CONFIRMED],
        });

      expect(response.status).toBe(401);
    });
  });

  describe('GET /api/webhooks', () => {
    it('should list user webhooks with stats', async () => {
      // Create test webhook
      await request(app)
        .post('/api/webhooks/register')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          url: 'https://example.com/webhook',
          events: [WebhookEvent.TRANSACTION_CONFIRMED],
        });

      const response = await request(app)
        .get('/api/webhooks')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.webhooks).toBeDefined();
      expect(response.body.webhooks.length).toBe(1);
      expect(response.body.webhooks[0].url).toBe('https://example.com/webhook');
      expect(response.body.webhooks[0].stats).toBeDefined();
      expect(response.body.webhooks[0].stats.totalDeliveries).toBe(0);
    });

    it('should return empty array when no webhooks', async () => {
      const response = await request(app)
        .get('/api/webhooks')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.webhooks).toEqual([]);
      expect(response.body.total).toBe(0);
    });
  });

  describe('GET /api/webhooks/:id', () => {
    it('should get webhook details', async () => {
      // Create test webhook
      const createResponse = await request(app)
        .post('/api/webhooks/register')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          url: 'https://example.com/webhook',
          events: [WebhookEvent.TRANSACTION_CONFIRMED],
        });

      const webhookId = createResponse.body.id;

      const response = await request(app)
        .get(`/api/webhooks/${webhookId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.id).toBe(webhookId);
      expect(response.body.url).toBe('https://example.com/webhook');
      expect(response.body.secret).toBeDefined();
      expect(response.body.stats).toBeDefined();
    });

    it('should return 404 for non-existent webhook', async () => {
      const response = await request(app)
        .get('/api/webhooks/non-existent-id')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(404);
    });
  });

  describe('DELETE /api/webhooks/:id', () => {
    it('should delete a webhook', async () => {
      // Create test webhook
      const createResponse = await request(app)
        .post('/api/webhooks/register')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          url: 'https://example.com/webhook',
          events: [WebhookEvent.TRANSACTION_CONFIRMED],
        });

      const webhookId = createResponse.body.id;

      const response = await request(app)
        .delete(`/api/webhooks/${webhookId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.message).toBe('Webhook deleted successfully');

      // Verify webhook is deleted
      const getResponse = await request(app)
        .get(`/api/webhooks/${webhookId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(getResponse.status).toBe(404);
    });

    it('should return 404 for non-existent webhook', async () => {
      const response = await request(app)
        .delete('/api/webhooks/non-existent-id')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(404);
    });
  });

  describe('GET /api/webhooks/:id/deliveries', () => {
    it('should get delivery history', async () => {
      // Create test webhook
      const createResponse = await request(app)
        .post('/api/webhooks/register')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          url: 'https://example.com/webhook',
          events: [WebhookEvent.TRANSACTION_CONFIRMED],
        });

      const webhookId = createResponse.body.id;

      const response = await request(app)
        .get(`/api/webhooks/${webhookId}/deliveries`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.deliveries).toBeDefined();
      expect(Array.isArray(response.body.deliveries)).toBe(true);
    });
  });
});
