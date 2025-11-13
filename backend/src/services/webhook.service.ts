import crypto from 'crypto';
import axios, { AxiosError } from 'axios';
import { prisma } from '../db';
import { DeliveryStatus } from '@prisma/client';

/**
 * Webhook event types
 */
export enum WebhookEvent {
  TRANSACTION_CONFIRMED = 'transaction.confirmed',
  TRANSACTION_FAILED = 'transaction.failed',
  PAYROLL_SUBMITTED = 'payroll.submitted',
  PAYROLL_CONFIRMED = 'payroll.confirmed',
  PAYROLL_FAILED = 'payroll.failed',
  PROPOSAL_CREATED = 'proposal.created',
  PROPOSAL_APPROVED = 'proposal.approved',
  PROPOSAL_EXECUTED = 'proposal.executed',
  PROPOSAL_REJECTED = 'proposal.rejected',
}

/**
 * Webhook payload structure
 */
export interface WebhookPayload {
  event: WebhookEvent;
  timestamp: string;
  data: any;
}

/**
 * Webhook registration data
 */
export interface WebhookRegistration {
  id: string;
  userId: string;
  url: string;
  events: string[];
  secret: string;
  active: boolean;
  createdAt: Date;
}

/**
 * Webhook delivery result
 */
export interface WebhookDelivery {
  id: string;
  webhookId: string;
  event: string;
  payload: any;
  status: DeliveryStatus;
  attempts: number;
  lastAttempt: Date | null;
  response: string | null;
  createdAt: Date;
}

/**
 * Webhook Service
 * Manages webhook registrations and delivery with retry logic
 */
export class WebhookService {
  private readonly MAX_RETRIES = 5;
  private readonly RETRY_DELAYS = [0, 30000, 300000, 1800000, 7200000]; // 0s, 30s, 5m, 30m, 2h

  /**
   * Register a new webhook
   */
  async register(
    userId: string,
    url: string,
    events: WebhookEvent[]
  ): Promise<WebhookRegistration> {
    // Validate URL format
    try {
      new URL(url);
    } catch (error) {
      throw new Error('Invalid webhook URL format');
    }

    // Validate events
    if (!events || events.length === 0) {
      throw new Error('At least one event type is required');
    }

    const validEvents = Object.values(WebhookEvent);
    for (const event of events) {
      if (!validEvents.includes(event)) {
        throw new Error(`Invalid event type: ${event}`);
      }
    }

    // Generate webhook secret for HMAC signature
    const secret = this.generateSecret();

    // Store webhook configuration
    const webhook = await prisma.webhook.create({
      data: {
        userId,
        url,
        events: events as string[],
        secret,
        active: true,
      },
    });

    return {
      id: webhook.id,
      userId: webhook.userId,
      url: webhook.url,
      events: webhook.events,
      secret: webhook.secret,
      active: webhook.active,
      createdAt: webhook.createdAt,
    };
  }

  /**
   * Unregister a webhook
   */
  async unregister(webhookId: string, userId: string): Promise<void> {
    // Verify ownership
    const webhook = await prisma.webhook.findUnique({
      where: { id: webhookId },
    });

    if (!webhook) {
      throw new Error('Webhook not found');
    }

    if (webhook.userId !== userId) {
      throw new Error('Unauthorized: webhook belongs to another user');
    }

    // Delete webhook
    await prisma.webhook.delete({
      where: { id: webhookId },
    });
  }

  /**
   * Get all webhooks for a user
   */
  async getUserWebhooks(userId: string): Promise<WebhookRegistration[]> {
    const webhooks = await prisma.webhook.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });

    return webhooks.map((webhook) => ({
      id: webhook.id,
      userId: webhook.userId,
      url: webhook.url,
      events: webhook.events,
      secret: webhook.secret,
      active: webhook.active,
      createdAt: webhook.createdAt,
    }));
  }

  /**
   * Get webhook by ID
   */
  async getWebhook(webhookId: string): Promise<WebhookRegistration | null> {
    const webhook = await prisma.webhook.findUnique({
      where: { id: webhookId },
    });

    if (!webhook) {
      return null;
    }

    return {
      id: webhook.id,
      userId: webhook.userId,
      url: webhook.url,
      events: webhook.events,
      secret: webhook.secret,
      active: webhook.active,
      createdAt: webhook.createdAt,
    };
  }

  /**
   * Get delivery history for a webhook
   */
  async getDeliveryHistory(
    webhookId: string,
    limit: number = 50
  ): Promise<WebhookDelivery[]> {
    const deliveries = await prisma.webhookDelivery.findMany({
      where: { webhookId },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });

    return deliveries.map((delivery) => ({
      id: delivery.id,
      webhookId: delivery.webhookId,
      event: delivery.event,
      payload: delivery.payload,
      status: delivery.status,
      attempts: delivery.attempts,
      lastAttempt: delivery.lastAttempt,
      response: delivery.response,
      createdAt: delivery.createdAt,
    }));
  }

  /**
   * Get delivery statistics for a webhook
   */
  async getDeliveryStats(webhookId: string): Promise<{
    total: number;
    delivered: number;
    failed: number;
    pending: number;
    successRate: number;
  }> {
    const stats = await prisma.webhookDelivery.groupBy({
      by: ['status'],
      where: { webhookId },
      _count: true,
    });

    const total = stats.reduce((sum, stat) => sum + stat._count, 0);
    const delivered = stats.find((s) => s.status === DeliveryStatus.DELIVERED)?._count || 0;
    const failed = stats.find((s) => s.status === DeliveryStatus.FAILED)?._count || 0;
    const pending = stats.find((s) => s.status === DeliveryStatus.PENDING)?._count || 0;
    const successRate = total > 0 ? (delivered / total) * 100 : 0;

    return {
      total,
      delivered,
      failed,
      pending,
      successRate: Math.round(successRate * 100) / 100,
    };
  }

  /**
   * Deliver webhook payload with retry logic
   */
  async deliver(
    webhookId: string,
    event: WebhookEvent,
    data: any
  ): Promise<void> {
    // Get webhook configuration
    const webhook = await prisma.webhook.findUnique({
      where: { id: webhookId },
    });

    if (!webhook) {
      throw new Error('Webhook not found');
    }

    if (!webhook.active) {
      console.log(`⚠️ Webhook ${webhookId} is inactive, skipping delivery`);
      return;
    }

    // Check if webhook is subscribed to this event
    if (!webhook.events.includes(event)) {
      console.log(`⚠️ Webhook ${webhookId} not subscribed to ${event}, skipping`);
      return;
    }

    // Create payload
    const payload: WebhookPayload = {
      event,
      timestamp: new Date().toISOString(),
      data,
    };

    // Create delivery record
    const delivery = await prisma.webhookDelivery.create({
      data: {
        webhookId,
        event,
        payload: payload as any,
        status: DeliveryStatus.PENDING,
        attempts: 0,
      },
    });

    // Attempt delivery with retries
    await this.attemptDelivery(delivery.id, webhook, payload);
  }

  /**
   * Attempt webhook delivery with exponential backoff
   */
  private async attemptDelivery(
    deliveryId: string,
    webhook: { url: string; secret: string },
    payload: WebhookPayload
  ): Promise<void> {
    const delivery = await prisma.webhookDelivery.findUnique({
      where: { id: deliveryId },
    });

    if (!delivery) {
      throw new Error('Delivery record not found');
    }

    const attemptNumber = delivery.attempts;

    if (attemptNumber >= this.MAX_RETRIES) {
      // Max retries reached, mark as failed
      await prisma.webhookDelivery.update({
        where: { id: deliveryId },
        data: {
          status: DeliveryStatus.FAILED,
          response: 'Max retry attempts reached',
        },
      });
      console.error(`❌ Webhook delivery ${deliveryId} failed after ${this.MAX_RETRIES} attempts`);
      return;
    }

    // Calculate delay for this attempt
    const delay = this.RETRY_DELAYS[attemptNumber] || this.RETRY_DELAYS[this.RETRY_DELAYS.length - 1];

    if (delay > 0) {
      console.log(`⏳ Waiting ${delay}ms before retry attempt ${attemptNumber + 1}...`);
      await new Promise((resolve) => setTimeout(resolve, delay));
    }

    try {
      console.log(`📤 Attempting webhook delivery ${deliveryId} (attempt ${attemptNumber + 1}/${this.MAX_RETRIES})`);

      // Generate HMAC signature
      const signature = this.generateSignature(payload, webhook.secret);

      // Send HTTP POST request
      const response = await axios.post(webhook.url, payload, {
        headers: {
          'Content-Type': 'application/json',
          'X-Webhook-Signature': signature,
          'X-Webhook-Event': payload.event,
          'X-Webhook-Timestamp': payload.timestamp,
        },
        timeout: 30000, // 30 second timeout
        validateStatus: (status: number) => status >= 200 && status < 300,
      });

      // Success - mark as delivered
      await prisma.webhookDelivery.update({
        where: { id: deliveryId },
        data: {
          status: DeliveryStatus.DELIVERED,
          attempts: attemptNumber + 1,
          lastAttempt: new Date(),
          response: `Success: ${response.status} ${response.statusText}`,
        },
      });

      console.log(`✅ Webhook delivery ${deliveryId} succeeded`);
    } catch (error) {
      // Delivery failed
      const errorMessage = this.getErrorMessage(error);
      console.error(`❌ Webhook delivery ${deliveryId} attempt ${attemptNumber + 1} failed:`, errorMessage);

      // Update delivery record
      await prisma.webhookDelivery.update({
        where: { id: deliveryId },
        data: {
          attempts: attemptNumber + 1,
          lastAttempt: new Date(),
          response: errorMessage,
        },
      });

      // Schedule retry if not max attempts
      if (attemptNumber + 1 < this.MAX_RETRIES) {
        // Retry asynchronously
        setImmediate(() => {
          this.attemptDelivery(deliveryId, webhook, payload).catch((retryError) => {
            console.error(`❌ Retry scheduling failed for delivery ${deliveryId}:`, retryError);
          });
        });
      } else {
        // Max retries reached
        await prisma.webhookDelivery.update({
          where: { id: deliveryId },
          data: {
            status: DeliveryStatus.FAILED,
          },
        });
        console.error(`❌ Webhook delivery ${deliveryId} failed after ${this.MAX_RETRIES} attempts`);
      }
    }
  }

  /**
   * Retry a failed delivery
   */
  async retryDelivery(deliveryId: string): Promise<void> {
    const delivery = await prisma.webhookDelivery.findUnique({
      where: { id: deliveryId },
      include: { webhook: true },
    });

    if (!delivery) {
      throw new Error('Delivery not found');
    }

    if (delivery.status === DeliveryStatus.DELIVERED) {
      throw new Error('Delivery already succeeded');
    }

    // Reset delivery status and attempts
    await prisma.webhookDelivery.update({
      where: { id: deliveryId },
      data: {
        status: DeliveryStatus.PENDING,
        attempts: 0,
      },
    });

    // Attempt delivery
    const payload: WebhookPayload = delivery.payload as any;
    await this.attemptDelivery(deliveryId, delivery.webhook, payload);
  }

  /**
   * Generate webhook secret
   */
  private generateSecret(): string {
    return crypto.randomBytes(32).toString('hex');
  }

  /**
   * Generate HMAC signature for webhook payload
   */
  private generateSignature(payload: WebhookPayload, secret: string): string {
    const payloadString = JSON.stringify(payload);
    const hmac = crypto.createHmac('sha256', secret);
    hmac.update(payloadString);
    return hmac.digest('hex');
  }

  /**
   * Verify webhook signature
   */
  verifySignature(payload: WebhookPayload, signature: string, secret: string): boolean {
    const expectedSignature = this.generateSignature(payload, secret);
    return crypto.timingSafeEqual(
      Buffer.from(signature),
      Buffer.from(expectedSignature)
    );
  }

  /**
   * Extract error message from error object
   */
  private getErrorMessage(error: unknown): string {
    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError;
      if (axiosError.response) {
        return `HTTP ${axiosError.response.status}: ${axiosError.response.statusText}`;
      } else if (axiosError.request) {
        return 'No response received from webhook endpoint';
      } else {
        return axiosError.message;
      }
    } else if (error instanceof Error) {
      return error.message;
    } else {
      return String(error);
    }
  }
}

// Export singleton instance
export const webhookService = new WebhookService();
