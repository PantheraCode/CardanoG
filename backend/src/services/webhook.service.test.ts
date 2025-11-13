import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from 'vitest';
import { webhookService, WebhookEvent } from './webhook.service';
import { prisma } from '../db';
import axios from 'axios';

// Mock axios
vi.mock('axios');
const mockedAxios = vi.mocked(axios);

describe('WebhookService', () => {
  let testUserId: string;
  let testWebhookId: string;

  beforeAll(async () => {
    // Create test user
    const user = await prisma.user.create({
      data: {
        walletAddress: 'addr_test1_webhook_service_test',
        role: 'USER',
      },
    });
    testUserId = user.id;
  });

  afterAll(async () => {
    // Clean up test data
    await prisma.webhookDelivery.deleteMany({
      where: {
        webhook: {
          userId: testUserId,
        },
      },
    });
    await prisma.webhook.deleteMany({
      where: { userId: testUserId },
    });
    await prisma.user.delete({
      where: { id: testUserId },
    });
  });

  beforeEach(async () => {
    // Clean up webhooks before each test
    await prisma.webhookDelivery.deleteMany({
      where: {
        webhook: {
          userId: testUserId,
        },
      },
    });
    await prisma.webhook.deleteMany({
      where: { userId: testUserId },
    });

    // Reset mocks
    vi.clearAllMocks();
  });

  describe('register', () => {
    it('should register a new webhook', async () => {
      const webhook = await webhookService.register(
        testUserId,
        'https://example.com/webhook',
        [WebhookEvent.TRANSACTION_CONFIRMED]
      );

      expect(webhook).toBeDefined();
      expect(webhook.userId).toBe(testUserId);
      expect(webhook.url).toBe('https://example.com/webhook');
      expect(webhook.events).toContain(WebhookEvent.TRANSACTION_CONFIRMED);
      expect(webhook.secret).toBeDefined();
      expect(webhook.secret.length).toBe(64); // 32 bytes hex = 64 chars
      expect(webhook.active).toBe(true);

      testWebhookId = webhook.id;
    });

    it('should register webhook with multiple events', async () => {
      const webhook = await webhookService.register(testUserId, 'https://example.com/webhook', [
        WebhookEvent.TRANSACTION_CONFIRMED,
        WebhookEvent.PAYROLL_SUBMITTED,
        WebhookEvent.PROPOSAL_CREATED,
      ]);

      expect(webhook.events).toHaveLength(3);
      expect(webhook.events).toContain(WebhookEvent.TRANSACTION_CONFIRMED);
      expect(webhook.events).toContain(WebhookEvent.PAYROLL_SUBMITTED);
      expect(webhook.events).toContain(WebhookEvent.PROPOSAL_CREATED);
    });

    it('should throw error for invalid URL', async () => {
      await expect(
        webhookService.register(testUserId, 'not-a-valid-url', [
          WebhookEvent.TRANSACTION_CONFIRMED,
        ])
      ).rejects.toThrow('Invalid webhook URL format');
    });

    it('should throw error for empty events array', async () => {
      await expect(
        webhookService.register(testUserId, 'https://example.com/webhook', [])
      ).rejects.toThrow('At least one event type is required');
    });

    it('should throw error for invalid event type', async () => {
      await expect(
        webhookService.register(testUserId, 'https://example.com/webhook', [
          'invalid.event' as WebhookEvent,
        ])
      ).rejects.toThrow('Invalid event type');
    });
  });

  describe('unregister', () => {
    beforeEach(async () => {
      const webhook = await webhookService.register(
        testUserId,
        'https://example.com/webhook',
        [WebhookEvent.TRANSACTION_CONFIRMED]
      );
      testWebhookId = webhook.id;
    });

    it('should unregister a webhook', async () => {
      await webhookService.unregister(testWebhookId, testUserId);

      const webhook = await prisma.webhook.findUnique({
        where: { id: testWebhookId },
      });

      expect(webhook).toBeNull();
    });

    it('should throw error for non-existent webhook', async () => {
      await expect(
        webhookService.unregister('invalid-webhook-id', testUserId)
      ).rejects.toThrow('Webhook not found');
    });

    it('should throw error when trying to unregister another users webhook', async () => {
      const otherUser = await prisma.user.create({
        data: {
          walletAddress: 'addr_test1_other_user',
          role: 'USER',
        },
      });

      await expect(
        webhookService.unregister(testWebhookId, otherUser.id)
      ).rejects.toThrow('Unauthorized');

      // Cleanup
      await prisma.user.delete({ where: { id: otherUser.id } });
    });
  });

  describe('getUserWebhooks', () => {
    it('should return all webhooks for a user', async () => {
      await webhookService.register(testUserId, 'https://example.com/webhook1', [
        WebhookEvent.TRANSACTION_CONFIRMED,
      ]);
      await webhookService.register(testUserId, 'https://example.com/webhook2', [
        WebhookEvent.PAYROLL_SUBMITTED,
      ]);

      const webhooks = await webhookService.getUserWebhooks(testUserId);

      expect(webhooks).toHaveLength(2);
      expect(webhooks[0].userId).toBe(testUserId);
      expect(webhooks[1].userId).toBe(testUserId);
    });

    it('should return empty array when user has no webhooks', async () => {
      const webhooks = await webhookService.getUserWebhooks(testUserId);

      expect(webhooks).toHaveLength(0);
    });
  });

  describe('getWebhook', () => {
    beforeEach(async () => {
      const webhook = await webhookService.register(
        testUserId,
        'https://example.com/webhook',
        [WebhookEvent.TRANSACTION_CONFIRMED]
      );
      testWebhookId = webhook.id;
    });

    it('should return webhook by ID', async () => {
      const webhook = await webhookService.getWebhook(testWebhookId);

      expect(webhook).toBeDefined();
      expect(webhook?.id).toBe(testWebhookId);
      expect(webhook?.url).toBe('https://example.com/webhook');
    });

    it('should return null for non-existent webhook', async () => {
      const webhook = await webhookService.getWebhook('invalid-webhook-id');

      expect(webhook).toBeNull();
    });
  });

  describe('getDeliveryHistory', () => {
    beforeEach(async () => {
      const webhook = await webhookService.register(
        testUserId,
        'https://example.com/webhook',
        [WebhookEvent.TRANSACTION_CONFIRMED]
      );
      testWebhookId = webhook.id;
    });

    it('should return delivery history', async () => {
      // Create some delivery records
      await prisma.webhookDelivery.createMany({
        data: [
          {
            webhookId: testWebhookId,
            event: WebhookEvent.TRANSACTION_CONFIRMED,
            payload: { test: 'data1' },
            status: 'DELIVERED',
            attempts: 1,
          },
          {
            webhookId: testWebhookId,
            event: WebhookEvent.TRANSACTION_CONFIRMED,
            payload: { test: 'data2' },
            status: 'FAILED',
            attempts: 5,
          },
        ],
      });

      const history = await webhookService.getDeliveryHistory(testWebhookId);

      expect(history).toHaveLength(2);
      expect(history[0].webhookId).toBe(testWebhookId);
    });

    it('should limit delivery history results', async () => {
      // Create many delivery records
      const deliveries = Array.from({ length: 60 }, (_, i) => ({
        webhookId: testWebhookId,
        event: WebhookEvent.TRANSACTION_CONFIRMED,
        payload: { test: `data${i}` },
        status: 'DELIVERED' as const,
        attempts: 1,
      }));

      await prisma.webhookDelivery.createMany({ data: deliveries });

      const history = await webhookService.getDeliveryHistory(testWebhookId, 10);

      expect(history.length).toBeLessThanOrEqual(10);
    });
  });

  describe('getDeliveryStats', () => {
    beforeEach(async () => {
      const webhook = await webhookService.register(
        testUserId,
        'https://example.com/webhook',
        [WebhookEvent.TRANSACTION_CONFIRMED]
      );
      testWebhookId = webhook.id;
    });

    it('should return delivery statistics', async () => {
      // Create delivery records with different statuses
      await prisma.webhookDelivery.createMany({
        data: [
          {
            webhookId: testWebhookId,
            event: WebhookEvent.TRANSACTION_CONFIRMED,
            payload: {},
            status: 'DELIVERED',
            attempts: 1,
          },
          {
            webhookId: testWebhookId,
            event: WebhookEvent.TRANSACTION_CONFIRMED,
            payload: {},
            status: 'DELIVERED',
            attempts: 1,
          },
          {
            webhookId: testWebhookId,
            event: WebhookEvent.TRANSACTION_CONFIRMED,
            payload: {},
            status: 'FAILED',
            attempts: 5,
          },
          {
            webhookId: testWebhookId,
            event: WebhookEvent.TRANSACTION_CONFIRMED,
            payload: {},
            status: 'PENDING',
            attempts: 0,
          },
        ],
      });

      const stats = await webhookService.getDeliveryStats(testWebhookId);

      expect(stats.total).toBe(4);
      expect(stats.delivered).toBe(2);
      expect(stats.failed).toBe(1);
      expect(stats.pending).toBe(1);
      expect(stats.successRate).toBe(50);
    });

    it('should return zero stats when no deliveries', async () => {
      const stats = await webhookService.getDeliveryStats(testWebhookId);

      expect(stats.total).toBe(0);
      expect(stats.delivered).toBe(0);
      expect(stats.failed).toBe(0);
      expect(stats.pending).toBe(0);
      expect(stats.successRate).toBe(0);
    });
  });

  describe('deliver', () => {
    beforeEach(async () => {
      const webhook = await webhookService.register(
        testUserId,
        'https://example.com/webhook',
        [WebhookEvent.TRANSACTION_CONFIRMED, WebhookEvent.PAYROLL_SUBMITTED]
      );
      testWebhookId = webhook.id;
    });

    it('should deliver webhook successfully', async () => {
      mockedAxios.post.mockResolvedValueOnce({
        status: 200,
        statusText: 'OK',
        data: {},
        headers: {},
        config: {} as any,
      });

      await webhookService.deliver(testWebhookId, WebhookEvent.TRANSACTION_CONFIRMED, {
        txHash: 'test_hash',
      });

      // Wait a bit for async delivery
      await new Promise((resolve) => setTimeout(resolve, 100));

      const deliveries = await prisma.webhookDelivery.findMany({
        where: { webhookId: testWebhookId },
      });

      expect(deliveries.length).toBeGreaterThan(0);
      expect(mockedAxios.post).toHaveBeenCalledWith(
        'https://example.com/webhook',
        expect.objectContaining({
          event: WebhookEvent.TRANSACTION_CONFIRMED,
          data: { txHash: 'test_hash' },
        }),
        expect.objectContaining({
          headers: expect.objectContaining({
            'Content-Type': 'application/json',
            'X-Webhook-Event': WebhookEvent.TRANSACTION_CONFIRMED,
          }),
        })
      );
    });

    it('should skip delivery for inactive webhook', async () => {
      // Deactivate webhook
      await prisma.webhook.update({
        where: { id: testWebhookId },
        data: { active: false },
      });

      await webhookService.deliver(testWebhookId, WebhookEvent.TRANSACTION_CONFIRMED, {
        txHash: 'test_hash',
      });

      expect(mockedAxios.post).not.toHaveBeenCalled();
    });

    it('should skip delivery for unsubscribed event', async () => {
      await webhookService.deliver(testWebhookId, WebhookEvent.PROPOSAL_CREATED, {
        proposalId: 'test_id',
      });

      expect(mockedAxios.post).not.toHaveBeenCalled();
    });

    it('should throw error for non-existent webhook', async () => {
      await expect(
        webhookService.deliver('invalid-webhook-id', WebhookEvent.TRANSACTION_CONFIRMED, {})
      ).rejects.toThrow('Webhook not found');
    });
  });

  describe('verifySignature', () => {
    it('should verify valid signature', () => {
      const payload = {
        event: WebhookEvent.TRANSACTION_CONFIRMED,
        timestamp: new Date().toISOString(),
        data: { txHash: 'test_hash' },
      };
      const secret = 'test_secret_key';

      // Generate signature using the service
      const signature = (webhookService as any).generateSignature(payload, secret);

      // Verify signature
      const isValid = webhookService.verifySignature(payload, signature, secret);

      expect(isValid).toBe(true);
    });

    it('should reject invalid signature', () => {
      const payload = {
        event: WebhookEvent.TRANSACTION_CONFIRMED,
        timestamp: new Date().toISOString(),
        data: { txHash: 'test_hash' },
      };
      const secret = 'test_secret_key';
      const invalidSignature = 'invalid_signature_value';

      const isValid = webhookService.verifySignature(payload, invalidSignature, secret);

      expect(isValid).toBe(false);
    });

    it('should reject signature with wrong secret', () => {
      const payload = {
        event: WebhookEvent.TRANSACTION_CONFIRMED,
        timestamp: new Date().toISOString(),
        data: { txHash: 'test_hash' },
      };
      const secret = 'test_secret_key';
      const wrongSecret = 'wrong_secret_key';

      const signature = (webhookService as any).generateSignature(payload, secret);
      const isValid = webhookService.verifySignature(payload, signature, wrongSecret);

      expect(isValid).toBe(false);
    });
  });
});
