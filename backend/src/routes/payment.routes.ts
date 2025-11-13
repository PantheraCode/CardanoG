import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { authMiddleware, auditMiddleware } from '../middleware';
import { cardanoService } from '../services';
import { prisma } from '../db';
import {
  sendPaymentRequestSchema,
  estimateFeeRequestSchema,
  transactionHistoryQuerySchema,
} from '@cardanopay/shared';

const router = Router();

/**
 * @openapi
 * /api/payments/send:
 *   post:
 *     tags:
 *       - Payments
 *     summary: Send payment
 *     description: Builds an unsigned payment transaction that must be signed by the user's wallet
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - recipient
 *               - amount
 *               - asset
 *             properties:
 *               recipient:
 *                 $ref: '#/components/schemas/Address'
 *               amount:
 *                 $ref: '#/components/schemas/Amount'
 *               asset:
 *                 $ref: '#/components/schemas/Asset'
 *               metadata:
 *                 type: object
 *                 description: Optional transaction metadata
 *           example:
 *             recipient: addr_test1qz2fxv2umyhttkxyxp8x0dlpdt3k6cwng5pxj3jhsydzer3jcu5d8ps7zex2k2xt3uqxgjqnnj83ws8lhrn648jjxtwq2ytjqp
 *             amount: "100.500000"
 *             asset: ADA
 *             metadata:
 *               note: "Payment for services"
 *     responses:
 *       200:
 *         description: Transaction built successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 transactionId:
 *                   type: string
 *                   format: uuid
 *                 unsignedTx:
 *                   type: string
 *                   description: CBOR-encoded unsigned transaction
 *                 fee:
 *                   type: object
 *                   properties:
 *                     lovelace:
 *                       type: string
 *                     ada:
 *                       type: string
 *                 amount:
 *                   type: object
 *                   properties:
 *                     value:
 *                       type: string
 *                     asset:
 *                       type: string
 *                 recipient:
 *                   type: string
 *       400:
 *         description: Insufficient balance or validation error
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
router.post(
  '/send',
  authMiddleware,
  auditMiddleware('PAYMENT_SEND', 'payment'),
  async (req: Request, res: Response): Promise<void> => {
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

    // Validate request body
    const { recipient, amount, asset, metadata } = sendPaymentRequestSchema.parse(req.body);

    // Convert amount string to bigint (lovelace)
    const amountLovelace = BigInt(Math.floor(parseFloat(amount) * 1_000_000));

    // Get user's wallet address from token
    const userAddress = req.user.walletAddress;

    // Check user balance
    const balance = await cardanoService.getBalance(userAddress);
    const assetId = asset === 'ADA' ? 'lovelace' : asset;

    let availableBalance: bigint;
    if (assetId === 'lovelace') {
      availableBalance = balance.lovelace;
    } else {
      const assetBalance = balance.assets.find((a) => a.asset === assetId);
      availableBalance = assetBalance?.quantity || 0n;
    }

    // Estimate fee first
    const { feeLovelace } = await cardanoService.estimatePaymentFee(
      userAddress,
      recipient,
      amountLovelace,
      assetId
    );

    // Check if balance is sufficient (amount + fee for lovelace, or just fee for other assets)
    const requiredLovelace = assetId === 'lovelace' ? amountLovelace + feeLovelace : feeLovelace;

    if (balance.lovelace < requiredLovelace) {
      res.status(400).json({
        error: {
          code: 'INSUFFICIENT_BALANCE',
          message: 'Insufficient balance to cover transaction amount and fees',
          details: {
            required: requiredLovelace.toString(),
            available: balance.lovelace.toString(),
            fee: feeLovelace.toString(),
          },
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    if (assetId !== 'lovelace' && availableBalance < amountLovelace) {
      res.status(400).json({
        error: {
          code: 'INSUFFICIENT_BALANCE',
          message: `Insufficient ${asset} balance`,
          details: {
            required: amountLovelace.toString(),
            available: availableBalance.toString(),
          },
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    // Build transaction
    const txComplete = await cardanoService.buildPaymentTx(
      userAddress,
      recipient,
      amountLovelace,
      assetId
    );

    // Create pending transaction record in database
    const transaction = await prisma.transaction.create({
      data: {
        txHash: '', // Will be updated after signing
        type: 'PAYMENT',
        status: 'PENDING',
        amount: amount,
        asset: asset,
        from: userAddress,
        to: recipient,
        metadata: metadata ? metadata : undefined,
      },
    });

    // Return unsigned transaction for wallet signing
    res.json({
      transactionId: transaction.id,
      unsignedTx: txComplete.toString(),
      fee: {
        lovelace: feeLovelace.toString(),
        ada: cardanoService.lovelaceToAda(feeLovelace),
      },
      amount: {
        value: amount,
        asset: asset,
      },
      recipient: recipient,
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

    console.error('Payment send error:', error);
    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: error instanceof Error ? error.message : 'Failed to build payment transaction',
        timestamp: new Date().toISOString(),
      },
    });
  }
});

/**
 * @openapi
 * /api/payments/estimate:
 *   post:
 *     tags:
 *       - Payments
 *     summary: Estimate transaction fee
 *     description: Calculates the estimated fee for a payment transaction
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - recipient
 *               - amount
 *               - asset
 *             properties:
 *               recipient:
 *                 $ref: '#/components/schemas/Address'
 *               amount:
 *                 $ref: '#/components/schemas/Amount'
 *               asset:
 *                 $ref: '#/components/schemas/Asset'
 *           example:
 *             recipient: addr_test1qz2fxv2umyhttkxyxp8x0dlpdt3k6cwng5pxj3jhsydzer3jcu5d8ps7zex2k2xt3uqxgjqnnj83ws8lhrn648jjxtwq2ytjqp
 *             amount: "100.500000"
 *             asset: ADA
 *     responses:
 *       200:
 *         description: Fee estimated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 fee:
 *                   type: object
 *                   properties:
 *                     lovelace:
 *                       type: string
 *                       example: "170000"
 *                     ada:
 *                       type: string
 *                       example: "0.17"
 *                     usd:
 *                       type: string
 *                       nullable: true
 *                       example: null
 *                 amount:
 *                   type: object
 *                   properties:
 *                     value:
 *                       type: string
 *                     asset:
 *                       type: string
 *                 estimatedAt:
 *                   type: string
 *                   format: date-time
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post('/estimate', authMiddleware, async (req: Request, res: Response): Promise<void> => {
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

    // Validate request body
    const { recipient, amount, asset } = estimateFeeRequestSchema.parse(req.body);

    // Convert amount string to bigint (lovelace)
    const amountLovelace = BigInt(Math.floor(parseFloat(amount) * 1_000_000));

    // Get user's wallet address
    const userAddress = req.user.walletAddress;
    const assetId = asset === 'ADA' ? 'lovelace' : asset;

    // Estimate fee
    const { feeLovelace, feeAda } = await cardanoService.estimatePaymentFee(
      userAddress,
      recipient,
      amountLovelace,
      assetId
    );

    // TODO: Get USD equivalent (requires price oracle integration)
    // For now, return null for USD equivalent
    const usdEquivalent = null;

    res.json({
      fee: {
        lovelace: feeLovelace.toString(),
        ada: feeAda,
        usd: usdEquivalent,
      },
      amount: {
        value: amount,
        asset: asset,
      },
      estimatedAt: new Date().toISOString(),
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

    console.error('Fee estimation error:', error);
    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: error instanceof Error ? error.message : 'Failed to estimate transaction fee',
        timestamp: new Date().toISOString(),
      },
    });
  }
});

/**
 * @openapi
 * /api/payments/history:
 *   get:
 *     tags:
 *       - Payments
 *     summary: Get transaction history
 *     description: Retrieves paginated transaction history for the authenticated user with optional filters
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 50
 *           maximum: 100
 *         description: Items per page
 *       - in: query
 *         name: status
 *         schema:
 *           $ref: '#/components/schemas/TxStatus'
 *         description: Filter by transaction status
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *           enum: [PAYMENT, ESCROW_LOCK, ESCROW_RELEASE, PAYROLL, TREASURY]
 *         description: Filter by transaction type
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date-time
 *         description: Filter transactions after this date
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date-time
 *         description: Filter transactions before this date
 *     responses:
 *       200:
 *         description: Transaction history retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 transactions:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                         format: uuid
 *                       txHash:
 *                         $ref: '#/components/schemas/TxHash'
 *                       type:
 *                         type: string
 *                       status:
 *                         $ref: '#/components/schemas/TxStatus'
 *                       amount:
 *                         type: string
 *                       asset:
 *                         type: string
 *                       from:
 *                         type: string
 *                       to:
 *                         type: string
 *                       blockHeight:
 *                         type: integer
 *                         nullable: true
 *                       blockTime:
 *                         type: string
 *                         format: date-time
 *                         nullable: true
 *                       createdAt:
 *                         type: string
 *                         format: date-time
 *                 pagination:
 *                   type: object
 *                   properties:
 *                     page:
 *                       type: integer
 *                     limit:
 *                       type: integer
 *                     total:
 *                       type: integer
 *                     totalPages:
 *                       type: integer
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/history', authMiddleware, async (req: Request, res: Response): Promise<void> => {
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

    // Validate query parameters
    const { page, limit, status, type, startDate, endDate } =
      transactionHistoryQuerySchema.parse(req.query);

    const userAddress = req.user.walletAddress;

    // Build where clause
    const where: any = {
      OR: [{ from: userAddress }, { to: userAddress }],
    };

    if (status) {
      where.status = status;
    }

    if (type) {
      where.type = type;
    }

    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) {
        where.createdAt.gte = startDate;
      }
      if (endDate) {
        where.createdAt.lte = endDate;
      }
    }

    // Calculate pagination
    const skip = (page - 1) * limit;

    // Query transactions with pagination
    const [transactions, total] = await Promise.all([
      prisma.transaction.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        select: {
          id: true,
          txHash: true,
          type: true,
          status: true,
          amount: true,
          asset: true,
          from: true,
          to: true,
          metadata: true,
          blockHeight: true,
          blockTime: true,
          createdAt: true,
          updatedAt: true,
        },
      }),
      prisma.transaction.count({ where }),
    ]);

    // Calculate pagination metadata
    const totalPages = Math.ceil(total / limit);
    const hasNextPage = page < totalPages;
    const hasPreviousPage = page > 1;

    res.json({
      transactions: transactions.map((tx) => ({
        ...tx,
        amount: tx.amount.toString(),
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNextPage,
        hasPreviousPage,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid query parameters',
          details: error.errors,
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    console.error('Transaction history error:', error);
    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to fetch transaction history',
        timestamp: new Date().toISOString(),
      },
    });
  }
});

/**
 * GET /api/payments/:id
 * Get transaction details by ID or hash
 */
router.get('/:id', authMiddleware, async (req: Request, res: Response): Promise<void> => {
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

    const { id } = req.params;
    const userAddress = req.user.walletAddress;

    // Try to find by ID first, then by txHash
    let transaction = await prisma.transaction.findFirst({
      where: {
        AND: [
          {
            OR: [{ id }, { txHash: id }],
          },
          {
            OR: [{ from: userAddress }, { to: userAddress }],
          },
        ],
      },
      include: {
        approvals: {
          select: {
            id: true,
            approver: true,
            status: true,
            timestamp: true,
          },
        },
      },
    });

    if (!transaction) {
      res.status(404).json({
        error: {
          code: 'NOT_FOUND',
          message: 'Transaction not found',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    // Calculate confirmation count if transaction is confirmed
    let confirmations = 0;
    if (transaction.blockHeight && transaction.status === 'CONFIRMED') {
      try {
        const currentHeight = await cardanoService.getBlockHeight();
        if (currentHeight > 0) {
          confirmations = currentHeight - transaction.blockHeight;
        }
      } catch (error) {
        console.warn('Failed to calculate confirmations:', error);
      }
    }

    res.json({
      ...transaction,
      amount: transaction.amount.toString(),
      confirmations,
    });
  } catch (error) {
    console.error('Get transaction error:', error);
    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to fetch transaction details',
        timestamp: new Date().toISOString(),
      },
    });
  }
});

/**
 * @openapi
 * /api/payments/submit:
 *   post:
 *     tags:
 *       - Payments
 *     summary: Submit signed transaction
 *     description: Submits a signed transaction to the blockchain
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - transactionId
 *               - signedTx
 *             properties:
 *               transactionId:
 *                 type: string
 *                 format: uuid
 *               signedTx:
 *                 type: string
 *                 description: CBOR-encoded signed transaction
 *     responses:
 *       200:
 *         description: Transaction submitted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 txHash:
 *                   type: string
 *                 message:
 *                   type: string
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Transaction not found
 */
router.post(
  '/submit',
  authMiddleware,
  auditMiddleware('PAYMENT_SUBMIT', 'payment'),
  async (req: Request, res: Response): Promise<void> => {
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

    const { transactionId, signedTx } = req.body;

    if (!transactionId || !signedTx) {
      res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'transactionId and signedTx are required',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    // Find the transaction
    const transaction = await prisma.transaction.findUnique({
      where: { id: transactionId },
    });

    if (!transaction) {
      res.status(404).json({
        error: {
          code: 'NOT_FOUND',
          message: 'Transaction not found',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    // Verify user owns this transaction
    if (transaction.from !== req.user.walletAddress) {
      res.status(403).json({
        error: {
          code: 'FORBIDDEN',
          message: 'You do not have permission to submit this transaction',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    // Submit transaction to blockchain
    const txHash = await cardanoService.submitTx(signedTx);

    // Update transaction with hash and status
    await prisma.transaction.update({
      where: { id: transactionId },
      data: {
        txHash,
        status: 'SUBMITTED',
        updatedAt: new Date(),
      },
    });

    res.json({
      txHash,
      message: 'Transaction submitted successfully',
    });
  } catch (error) {
    console.error('Submit transaction error:', error);
    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: error instanceof Error ? error.message : 'Failed to submit transaction',
        timestamp: new Date().toISOString(),
      },
    });
  }
});

/**
 * POST /api/payments/:id/cancel
 * Cancel a pending payment transaction
 */
router.post(
  '/:id/cancel',
  authMiddleware,
  auditMiddleware('PAYMENT_CANCEL', 'payment'),
  async (req: Request, res: Response): Promise<void> => {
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

    const { id } = req.params;
    const userAddress = req.user.walletAddress;

    // Find transaction
    const transaction = await prisma.transaction.findFirst({
      where: {
        id,
        from: userAddress, // Only owner can cancel
      },
    });

    if (!transaction) {
      res.status(404).json({
        error: {
          code: 'NOT_FOUND',
          message: 'Transaction not found or you do not have permission to cancel it',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    // Check if transaction is still pending
    if (transaction.status !== 'PENDING') {
      res.status(400).json({
        error: {
          code: 'INVALID_STATUS',
          message: `Cannot cancel transaction with status: ${transaction.status}`,
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    // Update transaction status to cancelled
    const updatedTransaction = await prisma.transaction.update({
      where: { id },
      data: {
        status: 'CANCELLED',
        updatedAt: new Date(),
      },
    });

    res.json({
      message: 'Transaction cancelled successfully',
      transaction: {
        ...updatedTransaction,
        amount: updatedTransaction.amount.toString(),
      },
    });
  } catch (error) {
    console.error('Cancel transaction error:', error);
    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to cancel transaction',
        timestamp: new Date().toISOString(),
      },
    });
  }
});

export default router;
