import { indexerService, webhookService, WebhookEvent } from '../services';
import { prisma } from '../db';
import { TxType, TxStatus } from '@prisma/client';

/**
 * Webhook Delivery Worker
 * Listens for transaction events from indexer and delivers webhooks
 */
export class WebhookDeliveryWorker {
  private isRunning: boolean = false;

  /**
   * Start the webhook delivery worker
   */
  async start(): Promise<void> {
    if (this.isRunning) {
      console.log('⚠️ Webhook delivery worker already running');
      return;
    }

    console.log('🚀 Starting webhook delivery worker...');

    // Listen for transaction events from indexer
    indexerService.on('transactionUpdated', this.handleTransactionUpdated.bind(this));

    this.isRunning = true;
    console.log('✅ Webhook delivery worker started');
  }

  /**
   * Stop the webhook delivery worker
   */
  async stop(): Promise<void> {
    if (!this.isRunning) {
      console.log('⚠️ Webhook delivery worker not running');
      return;
    }

    console.log('🛑 Stopping webhook delivery worker...');

    // Remove event listeners
    indexerService.removeListener('transactionUpdated', this.handleTransactionUpdated.bind(this));

    this.isRunning = false;
    console.log('✅ Webhook delivery worker stopped');
  }

  /**
   * Handle transaction updated event from indexer
   */
  private async handleTransactionUpdated(data: {
    txHash: string;
    type: TxType;
    status: TxStatus;
  }): Promise<void> {
    try {
      console.log(`📨 Processing webhook for transaction ${data.txHash} (${data.type}, ${data.status})`);

      // Determine webhook event based on transaction type and status
      const event = this.mapTransactionToWebhookEvent(data.type, data.status);

      if (!event) {
        // No webhook event for this transaction type/status combination
        return;
      }

      // Get transaction details
      const transaction = await prisma.transaction.findUnique({
        where: { txHash: data.txHash },
      });

      if (!transaction) {
        console.warn(`⚠️ Transaction ${data.txHash} not found in database`);
        return;
      }

      // Find all webhooks subscribed to this event
      const webhooks = await this.findSubscribedWebhooks(event, transaction);

      if (webhooks.length === 0) {
        console.log(`📭 No webhooks subscribed to ${event}`);
        return;
      }

      console.log(`📬 Found ${webhooks.length} webhooks subscribed to ${event}`);

      // Prepare webhook payload
      const payload = this.preparePayload(event, transaction);

      // Deliver to all subscribed webhooks
      await Promise.all(
        webhooks.map(async (webhook) => {
          try {
            await webhookService.deliver(webhook.id, event, payload);
          } catch (error) {
            console.error(`❌ Failed to deliver webhook ${webhook.id}:`, error);
            // Continue with other webhooks
          }
        })
      );

      console.log(`✅ Webhook delivery initiated for ${webhooks.length} webhooks`);
    } catch (error) {
      console.error('❌ Error handling transaction updated event:', error);
      // Don't throw - we don't want to crash the worker
    }
  }

  /**
   * Map transaction type and status to webhook event
   */
  private mapTransactionToWebhookEvent(
    type: TxType,
    status: TxStatus
  ): WebhookEvent | null {
    // Handle payroll transactions
    if (type === TxType.PAYROLL) {
      if (status === TxStatus.SUBMITTED) {
        return WebhookEvent.PAYROLL_SUBMITTED;
      } else if (status === TxStatus.CONFIRMED) {
        return WebhookEvent.PAYROLL_CONFIRMED;
      } else if (status === TxStatus.FAILED) {
        return WebhookEvent.PAYROLL_FAILED;
      }
    }

    // Handle treasury transactions
    if (type === TxType.TREASURY) {
      if (status === TxStatus.CONFIRMED) {
        return WebhookEvent.PROPOSAL_EXECUTED;
      } else if (status === TxStatus.FAILED) {
        return WebhookEvent.PROPOSAL_REJECTED;
      }
    }

    // Handle general transactions
    if (status === TxStatus.CONFIRMED) {
      return WebhookEvent.TRANSACTION_CONFIRMED;
    } else if (status === TxStatus.FAILED) {
      return WebhookEvent.TRANSACTION_FAILED;
    }

    return null;
  }

  /**
   * Find webhooks subscribed to the event and related to the transaction
   */
  private async findSubscribedWebhooks(
    event: WebhookEvent,
    transaction: any
  ): Promise<Array<{ id: string; userId: string }>> {
    try {
      // Find user associated with the transaction
      // This could be the sender (from address) or related company/treasury owner
      const users = await this.findRelatedUsers(transaction);

      if (users.length === 0) {
        return [];
      }

      // Find all active webhooks for these users that are subscribed to this event
      const webhooks = await prisma.webhook.findMany({
        where: {
          userId: { in: users },
          active: true,
          events: { has: event },
        },
        select: {
          id: true,
          userId: true,
        },
      });

      return webhooks;
    } catch (error) {
      console.error('❌ Error finding subscribed webhooks:', error);
      return [];
    }
  }

  /**
   * Find users related to a transaction
   */
  private async findRelatedUsers(transaction: any): Promise<string[]> {
    const users: Set<string> = new Set();

    try {
      // Find user by wallet address (from field)
      const fromUser = await prisma.user.findUnique({
        where: { walletAddress: transaction.from },
        select: { id: true },
      });

      if (fromUser) {
        users.add(fromUser.id);
      }

      // Find user by wallet address (to field)
      const toUser = await prisma.user.findUnique({
        where: { walletAddress: transaction.to },
        select: { id: true },
      });

      if (toUser) {
        users.add(toUser.id);
      }

      // For payroll transactions, find company owner
      if (transaction.type === TxType.PAYROLL) {
        const payrollBatch = await prisma.payrollBatch.findFirst({
          where: { txHash: transaction.txHash },
          include: {
            company: {
              select: { ownerId: true },
            },
          },
        });

        if (payrollBatch?.company) {
          users.add(payrollBatch.company.ownerId);
        }
      }

      // For treasury transactions, find treasury signers
      if (transaction.type === TxType.TREASURY) {
        const proposal = await prisma.proposal.findFirst({
          where: { txHash: transaction.txHash },
          include: {
            treasury: {
              include: {
                company: {
                  select: { ownerId: true },
                },
              },
            },
          },
        });

        if (proposal?.treasury?.company) {
          users.add(proposal.treasury.company.ownerId);
        }

        // Also notify the proposer
        if (proposal?.proposer) {
          const proposerUser = await prisma.user.findUnique({
            where: { walletAddress: proposal.proposer },
            select: { id: true },
          });

          if (proposerUser) {
            users.add(proposerUser.id);
          }
        }
      }

      return Array.from(users);
    } catch (error) {
      console.error('❌ Error finding related users:', error);
      return [];
    }
  }

  /**
   * Prepare webhook payload
   */
  private preparePayload(event: WebhookEvent, transaction: any): any {
    const basePayload = {
      transactionHash: transaction.txHash,
      type: transaction.type,
      status: transaction.status,
      amount: transaction.amount,
      asset: transaction.asset,
      from: transaction.from,
      to: transaction.to,
      blockHeight: transaction.blockHeight,
      blockTime: transaction.blockTime?.toISOString(),
      metadata: transaction.metadata,
    };

    // Add event-specific data
    switch (event) {
      case WebhookEvent.PAYROLL_SUBMITTED:
      case WebhookEvent.PAYROLL_CONFIRMED:
      case WebhookEvent.PAYROLL_FAILED:
        return {
          ...basePayload,
          payrollBatchId: transaction.metadata?.payrollBatchId,
        };

      case WebhookEvent.PROPOSAL_EXECUTED:
      case WebhookEvent.PROPOSAL_REJECTED:
        return {
          ...basePayload,
          proposalId: transaction.metadata?.proposalId,
          treasuryId: transaction.metadata?.treasuryId,
        };

      default:
        return basePayload;
    }
  }

  /**
   * Get worker status
   */
  getStatus(): { isRunning: boolean } {
    return {
      isRunning: this.isRunning,
    };
  }
}

// Export singleton instance
export const webhookDeliveryWorker = new WebhookDeliveryWorker();
