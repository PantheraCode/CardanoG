import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { webhookService, WebhookEvent } from '../services';
import { authMiddleware } from '../middleware';

const router = Router();

// All webhook routes require authentication
router.use(authMiddleware);

// Validation schemas
const registerSchema = z.object({
  url: z.string().url('Invalid URL format'),
  events: z
    .array(z.nativeEnum(WebhookEvent))
    .min(1, 'At least one event type is required'),
});

/**
 * @openapi
 * /api/webhooks/register:
 *   post:
 *     tags:
 *       - Webhooks
 *     summary: Register webhook
 *     description: Registers a new webhook subscription for transaction events
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - url
 *               - events
 *             properties:
 *               url:
 *                 type: string
 *                 format: uri
 *                 example: "https://example.com/webhooks/cardanopay"
 *               events:
 *                 type: array
 *                 items:
 *                   type: string
 *                   enum:
 *                     - TRANSACTION_CONFIRMED
 *                     - TRANSACTION_FAILED
 *                     - ESCROW_RELEASED
 *                     - PAYROLL_COMPLETED
 *                     - PROPOSAL_APPROVED
 *                 minItems: 1
 *           example:
 *             url: "https://example.com/webhooks/cardanopay"
 *             events:
 *               - TRANSACTION_CONFIRMED
 *               - PAYROLL_COMPLETED
 *     responses:
 *       201:
 *         description: Webhook registered successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 webhookId:
 *                   type: string
 *                   format: uuid
 *                 url:
 *                   type: string
 *                 events:
 *                   type: array
 *                   items:
 *                     type: string
 *                 secret:
 *                   type: string
 *                   description: HMAC secret for verifying webhook signatures
 *       400:
 *         description: Invalid URL or events
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post('/register', async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        error: {
          code: 'UNAUTHORIZED',
          message: 'Authentication required',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    const { url, events } = registerSchema.parse(req.body);

    const webhook = await webhookService.register(req.user.userId, url, events);

    res.status(201).json({
      id: webhook.id,
      url: webhook.url,
      events: webhook.events,
      secret: webhook.secret,
      active: webhook.active,
      createdAt: webhook.createdAt.toISOString(),
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid request data',
          details: error.errors,
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    if (error instanceof Error) {
      res.status(400).json({
        error: {
          code: 'REGISTRATION_ERROR',
          message: error.message,
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    console.error('Webhook registration error:', error);
    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to register webhook',
        timestamp: new Date().toISOString(),
      },
    });
  }
});

/**
 * GET /api/webhooks
 * List user's registered webhooks
 */
router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        error: {
          code: 'UNAUTHORIZED',
          message: 'Authentication required',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    const webhooks = await webhookService.getUserWebhooks(req.user.userId);

    // Get delivery statistics for each webhook
    const webhooksWithStats = await Promise.all(
      webhooks.map(async (webhook) => {
        const stats = await webhookService.getDeliveryStats(webhook.id);
        return {
          id: webhook.id,
          url: webhook.url,
          events: webhook.events,
          active: webhook.active,
          createdAt: webhook.createdAt.toISOString(),
          stats: {
            totalDeliveries: stats.total,
            successfulDeliveries: stats.delivered,
            failedDeliveries: stats.failed,
            pendingDeliveries: stats.pending,
            successRate: stats.successRate,
          },
        };
      })
    );

    res.json({
      webhooks: webhooksWithStats,
      total: webhooksWithStats.length,
    });
  } catch (error) {
    console.error('Get webhooks error:', error);
    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to retrieve webhooks',
        timestamp: new Date().toISOString(),
      },
    });
  }
});

/**
 * GET /api/webhooks/:id
 * Get webhook details
 */
router.get('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        error: {
          code: 'UNAUTHORIZED',
          message: 'Authentication required',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    const webhook = await webhookService.getWebhook(req.params.id);

    if (!webhook) {
      res.status(404).json({
        error: {
          code: 'NOT_FOUND',
          message: 'Webhook not found',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    // Verify ownership
    if (webhook.userId !== req.user.userId) {
      res.status(403).json({
        error: {
          code: 'FORBIDDEN',
          message: 'Access denied',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    const stats = await webhookService.getDeliveryStats(webhook.id);

    res.json({
      id: webhook.id,
      url: webhook.url,
      events: webhook.events,
      secret: webhook.secret,
      active: webhook.active,
      createdAt: webhook.createdAt.toISOString(),
      stats: {
        totalDeliveries: stats.total,
        successfulDeliveries: stats.delivered,
        failedDeliveries: stats.failed,
        pendingDeliveries: stats.pending,
        successRate: stats.successRate,
      },
    });
  } catch (error) {
    console.error('Get webhook error:', error);
    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to retrieve webhook',
        timestamp: new Date().toISOString(),
      },
    });
  }
});

/**
 * DELETE /api/webhooks/:id
 * Delete a webhook
 */
router.delete('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        error: {
          code: 'UNAUTHORIZED',
          message: 'Authentication required',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    await webhookService.unregister(req.params.id, req.user.userId);

    res.json({
      message: 'Webhook deleted successfully',
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === 'Webhook not found') {
        res.status(404).json({
          error: {
            code: 'NOT_FOUND',
            message: error.message,
            timestamp: new Date().toISOString(),
          },
        });
        return;
      }

      if (error.message.includes('Unauthorized')) {
        res.status(403).json({
          error: {
            code: 'FORBIDDEN',
            message: error.message,
            timestamp: new Date().toISOString(),
          },
        });
        return;
      }
    }

    console.error('Delete webhook error:', error);
    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to delete webhook',
        timestamp: new Date().toISOString(),
      },
    });
  }
});

/**
 * GET /api/webhooks/:id/deliveries
 * Get delivery history for a webhook
 */
router.get('/:id/deliveries', async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        error: {
          code: 'UNAUTHORIZED',
          message: 'Authentication required',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    // Verify webhook ownership
    const webhook = await webhookService.getWebhook(req.params.id);

    if (!webhook) {
      res.status(404).json({
        error: {
          code: 'NOT_FOUND',
          message: 'Webhook not found',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    if (webhook.userId !== req.user.userId) {
      res.status(403).json({
        error: {
          code: 'FORBIDDEN',
          message: 'Access denied',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    const limit = parseInt(req.query.limit as string) || 50;
    const deliveries = await webhookService.getDeliveryHistory(req.params.id, limit);

    res.json({
      deliveries: deliveries.map((delivery) => ({
        id: delivery.id,
        event: delivery.event,
        status: delivery.status,
        attempts: delivery.attempts,
        lastAttempt: delivery.lastAttempt?.toISOString() || null,
        response: delivery.response,
        createdAt: delivery.createdAt.toISOString(),
      })),
      total: deliveries.length,
    });
  } catch (error) {
    console.error('Get delivery history error:', error);
    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to retrieve delivery history',
        timestamp: new Date().toISOString(),
      },
    });
  }
});

/**
 * POST /api/webhooks/:id/deliveries/:deliveryId/retry
 * Retry a failed delivery
 */
router.post('/:id/deliveries/:deliveryId/retry', async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        error: {
          code: 'UNAUTHORIZED',
          message: 'Authentication required',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    // Verify webhook ownership
    const webhook = await webhookService.getWebhook(req.params.id);

    if (!webhook) {
      res.status(404).json({
        error: {
          code: 'NOT_FOUND',
          message: 'Webhook not found',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    if (webhook.userId !== req.user.userId) {
      res.status(403).json({
        error: {
          code: 'FORBIDDEN',
          message: 'Access denied',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    await webhookService.retryDelivery(req.params.deliveryId);

    res.json({
      message: 'Delivery retry initiated',
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message.includes('not found')) {
        res.status(404).json({
          error: {
            code: 'NOT_FOUND',
            message: error.message,
            timestamp: new Date().toISOString(),
          },
        });
        return;
      }

      if (error.message.includes('already succeeded')) {
        res.status(400).json({
          error: {
            code: 'INVALID_OPERATION',
            message: error.message,
            timestamp: new Date().toISOString(),
          },
        });
        return;
      }
    }

    console.error('Retry delivery error:', error);
    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to retry delivery',
        timestamp: new Date().toISOString(),
      },
    });
  }
});

export default router;
