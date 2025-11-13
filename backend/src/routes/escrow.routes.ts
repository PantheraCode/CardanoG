import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { authMiddleware, auditMiddleware } from '../middleware';
import { cardanoService } from '../services';
import { prisma } from '../db';
import {
  createEscrowRequestSchema,
  approveEscrowRequestSchema,
} from '@cardanopay/shared';
import { EscrowDatum, EscrowStatus } from '@cardanopay/shared';

const router = Router();

/**
 * @openapi
 * /api/escrow/create:
 *   post:
 *     tags:
 *       - Escrow
 *     summary: Create escrow payment
 *     description: Creates an escrow payment with scheduled release date and optional multi-signature approval requirements
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - payee
 *               - amount
 *               - asset
 *               - deadline
 *             properties:
 *               payee:
 *                 $ref: '#/components/schemas/Address'
 *               amount:
 *                 $ref: '#/components/schemas/Amount'
 *               asset:
 *                 $ref: '#/components/schemas/Asset'
 *               deadline:
 *                 type: string
 *                 format: date-time
 *                 description: Release deadline (must be in the future)
 *               approvers:
 *                 type: array
 *                 items:
 *                   $ref: '#/components/schemas/Address'
 *                 description: List of approver addresses for multi-sig
 *               requiredApprovals:
 *                 type: integer
 *                 minimum: 1
 *                 description: Number of approvals required before release
 *           example:
 *             payee: addr_test1qz2fxv2umyhttkxyxp8x0dlpdt3k6cwng5pxj3jhsydzer3jcu5d8ps7zex2k2xt3uqxgjqnnj83ws8lhrn648jjxtwq2ytjqp
 *             amount: "1000.000000"
 *             asset: ADA
 *             deadline: "2024-12-31T23:59:59Z"
 *             approvers: []
 *             requiredApprovals: 0
 *     responses:
 *       200:
 *         description: Escrow created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 escrowId:
 *                   type: string
 *                   format: uuid
 *                 unsignedTx:
 *                   type: string
 *                 scriptAddress:
 *                   type: string
 *                 datum:
 *                   type: object
 *       400:
 *         description: Invalid deadline or validation error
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
  '/create',
  authMiddleware,
  auditMiddleware('ESCROW_CREATE', 'escrow'),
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
    const { payee, amount, asset, deadline, approvers, requiredApprovals } =
      createEscrowRequestSchema.parse(req.body);

    // Convert amount string to bigint (lovelace)
    const amountLovelace = BigInt(Math.floor(parseFloat(amount) * 1_000_000));

    // Get user's wallet address from token
    const userAddress = req.user.walletAddress;

    // Validate deadline is in the future
    if (deadline <= new Date()) {
      res.status(400).json({
        error: {
          code: 'INVALID_DEADLINE',
          message: 'Deadline must be in the future',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    // Validate required approvals doesn't exceed approvers count
    if (requiredApprovals > approvers.length) {
      res.status(400).json({
        error: {
          code: 'INVALID_APPROVALS',
          message: 'Required approvals cannot exceed number of approvers',
          details: {
            requiredApprovals,
            approversCount: approvers.length,
          },
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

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

    // For now, estimate a typical escrow lock fee (will be calculated properly when building tx)
    const estimatedFee = 2_000_000n; // ~2 ADA for script transaction

    // Check if balance is sufficient
    const requiredLovelace = assetId === 'lovelace' ? amountLovelace + estimatedFee : estimatedFee;

    if (balance.lovelace < requiredLovelace) {
      res.status(400).json({
        error: {
          code: 'INSUFFICIENT_BALANCE',
          message: 'Insufficient balance to cover escrow amount and fees',
          details: {
            required: requiredLovelace.toString(),
            available: balance.lovelace.toString(),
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

    // Create escrow datum
    const escrowDatum: EscrowDatum = {
      payer: userAddress,
      payee,
      amount: amountLovelace,
      deadline: deadline.getTime(),
      approvers,
      requiredApprovals,
      currentApprovals: [],
      status: EscrowStatus.Pending,
    };

    // TODO: Get actual script address from deployed contract
    // For now, use a placeholder that will be replaced when contracts are deployed
    const scriptAddress = 'addr_test1wpnlxv2xv9a9ucvnvzqakwepzl9ltx7jzgm53av2e9ncv4sysemm8';

    // Build escrow lock transaction
    const txComplete = await cardanoService.buildEscrowLockTx(
      userAddress,
      scriptAddress,
      escrowDatum,
      amountLovelace,
      assetId
    );

    // Calculate actual fee
    const feeLovelace = await cardanoService.estimateFee(txComplete);

    // Create pending transaction record in database
    const transaction = await prisma.transaction.create({
      data: {
        txHash: '', // Will be updated after signing
        type: 'ESCROW_LOCK',
        status: 'PENDING',
        amount: amount,
        asset: asset,
        from: userAddress,
        to: payee,
        metadata: {
          escrowDatum: {
            payer: escrowDatum.payer,
            payee: escrowDatum.payee,
            amount: escrowDatum.amount.toString(),
            deadline: escrowDatum.deadline,
            approvers: escrowDatum.approvers,
            requiredApprovals: escrowDatum.requiredApprovals,
            currentApprovals: escrowDatum.currentApprovals,
            status: escrowDatum.status,
          },
          scriptAddress,
        },
      },
    });

    // Return unsigned transaction for wallet signing
    res.json({
      escrowId: transaction.id,
      unsignedTx: txComplete.toString(),
      fee: {
        lovelace: feeLovelace.toString(),
        ada: cardanoService.lovelaceToAda(feeLovelace),
      },
      escrow: {
        payer: userAddress,
        payee,
        amount: {
          value: amount,
          asset: asset,
        },
        deadline: deadline.toISOString(),
        approvers,
        requiredApprovals,
      },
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

    console.error('Escrow creation error:', error);
    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: error instanceof Error ? error.message : 'Failed to create escrow',
        timestamp: new Date().toISOString(),
      },
    });
  }
});

/**
 * POST /api/escrow/:id/release
 * Release escrow funds to payee after deadline or with sufficient approvals
 */
router.post(
  '/:id/release',
  authMiddleware,
  auditMiddleware('ESCROW_RELEASE', 'escrow'),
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

    // Find escrow transaction
    const transaction = await prisma.transaction.findFirst({
      where: {
        id,
        type: 'ESCROW_LOCK',
      },
      include: {
        approvals: true,
      },
    });

    if (!transaction) {
      res.status(404).json({
        error: {
          code: 'NOT_FOUND',
          message: 'Escrow not found',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    // Extract escrow datum from metadata
    const escrowData = transaction.metadata as any;
    if (!escrowData?.escrowDatum) {
      res.status(400).json({
        error: {
          code: 'INVALID_ESCROW',
          message: 'Invalid escrow data',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    const escrowDatum = escrowData.escrowDatum;
    const deadline = new Date(escrowDatum.deadline);
    const now = new Date();

    // Verify user is the payee
    if (userAddress !== escrowDatum.payee) {
      res.status(403).json({
        error: {
          code: 'FORBIDDEN',
          message: 'Only the payee can release escrow funds',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    // Check if escrow can be released
    const deadlinePassed = now >= deadline;
    const approvalsMet =
      escrowDatum.requiredApprovals === 0 ||
      transaction.approvals.filter((a) => a.status === 'APPROVED').length >=
        escrowDatum.requiredApprovals;

    if (!deadlinePassed && !approvalsMet) {
      res.status(400).json({
        error: {
          code: 'RELEASE_CONDITIONS_NOT_MET',
          message: 'Escrow cannot be released yet',
          details: {
            deadlinePassed,
            approvalsMet,
            currentApprovals: transaction.approvals.filter((a) => a.status === 'APPROVED').length,
            requiredApprovals: escrowDatum.requiredApprovals,
            deadline: deadline.toISOString(),
          },
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    // Check transaction status
    if (transaction.status !== 'CONFIRMED') {
      res.status(400).json({
        error: {
          code: 'INVALID_STATUS',
          message: `Cannot release escrow with status: ${transaction.status}`,
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    // Get the UTXO at the script address
    const scriptAddress = escrowData.scriptAddress;
    const scriptUtxos = await cardanoService.getScriptUTxOs(scriptAddress);

    // Find the UTXO for this escrow (by matching transaction hash)
    const escrowUtxo = scriptUtxos.find((utxo) => utxo.txHash === transaction.txHash);

    if (!escrowUtxo) {
      res.status(404).json({
        error: {
          code: 'UTXO_NOT_FOUND',
          message: 'Escrow UTXO not found on chain',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    // TODO: Get actual script CBOR from deployed contract
    const scriptCbor = 'placeholder_script_cbor';

    // Build release transaction
    const txComplete = await cardanoService.buildEscrowReleaseTx(
      userAddress,
      escrowUtxo,
      { type: 'Release' },
      scriptCbor
    );

    // Calculate fee
    const feeLovelace = await cardanoService.estimateFee(txComplete);

    // Create release transaction record
    const releaseTransaction = await prisma.transaction.create({
      data: {
        txHash: '', // Will be updated after signing
        type: 'ESCROW_RELEASE',
        status: 'PENDING',
        amount: transaction.amount,
        asset: transaction.asset,
        from: scriptAddress,
        to: escrowDatum.payee,
        metadata: {
          escrowId: transaction.id,
          releaseType: deadlinePassed ? 'deadline' : 'approvals',
        },
      },
    });

    res.json({
      releaseId: releaseTransaction.id,
      unsignedTx: txComplete.toString(),
      fee: {
        lovelace: feeLovelace.toString(),
        ada: cardanoService.lovelaceToAda(feeLovelace),
      },
      escrow: {
        id: transaction.id,
        amount: {
          value: transaction.amount.toString(),
          asset: transaction.asset,
        },
        payee: escrowDatum.payee,
      },
    });
  } catch (error) {
    console.error('Escrow release error:', error);
    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: error instanceof Error ? error.message : 'Failed to release escrow',
        timestamp: new Date().toISOString(),
      },
    });
  }
});

/**
 * POST /api/escrow/:id/approve
 * Approve an escrow for release (for multi-sig escrows)
 */
router.post(
  '/:id/approve',
  authMiddleware,
  auditMiddleware('ESCROW_APPROVE', 'escrow'),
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
    const { signature } = approveEscrowRequestSchema.parse(req.body);

    const { id } = req.params;
    const userAddress = req.user.walletAddress;

    // Find escrow transaction
    const transaction = await prisma.transaction.findFirst({
      where: {
        id,
        type: 'ESCROW_LOCK',
      },
      include: {
        approvals: true,
      },
    });

    if (!transaction) {
      res.status(404).json({
        error: {
          code: 'NOT_FOUND',
          message: 'Escrow not found',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    // Extract escrow datum from metadata
    const escrowData = transaction.metadata as any;
    if (!escrowData?.escrowDatum) {
      res.status(400).json({
        error: {
          code: 'INVALID_ESCROW',
          message: 'Invalid escrow data',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    const escrowDatum = escrowData.escrowDatum;

    // Verify user is in approvers list
    if (!escrowDatum.approvers.includes(userAddress)) {
      res.status(403).json({
        error: {
          code: 'FORBIDDEN',
          message: 'You are not authorized to approve this escrow',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    // Check if user has already approved
    const existingApproval = transaction.approvals.find(
      (a) => a.approver === userAddress && a.status === 'APPROVED'
    );

    if (existingApproval) {
      res.status(400).json({
        error: {
          code: 'ALREADY_APPROVED',
          message: 'You have already approved this escrow',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    // Check transaction status
    if (transaction.status !== 'CONFIRMED') {
      res.status(400).json({
        error: {
          code: 'INVALID_STATUS',
          message: `Cannot approve escrow with status: ${transaction.status}`,
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    // Record approval in database
    const approval = await prisma.approval.create({
      data: {
        transactionId: transaction.id,
        approver: userAddress,
        status: 'APPROVED',
        signature,
      },
    });

    // Get updated approval count
    const approvalCount = await prisma.approval.count({
      where: {
        transactionId: transaction.id,
        status: 'APPROVED',
      },
    });

    // Check if threshold is met
    const thresholdMet = approvalCount >= escrowDatum.requiredApprovals;

    res.json({
      message: 'Escrow approved successfully',
      approval: {
        id: approval.id,
        approver: approval.approver,
        timestamp: approval.timestamp,
      },
      escrow: {
        id: transaction.id,
        currentApprovals: approvalCount,
        requiredApprovals: escrowDatum.requiredApprovals,
        thresholdMet,
        canRelease: thresholdMet || new Date() >= new Date(escrowDatum.deadline),
      },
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

    console.error('Escrow approval error:', error);
    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: error instanceof Error ? error.message : 'Failed to approve escrow',
        timestamp: new Date().toISOString(),
      },
    });
  }
});

/**
 * POST /api/escrow/:id/cancel
 * Cancel an escrow and refund to payer (before deadline)
 */
router.post(
  '/:id/cancel',
  authMiddleware,
  auditMiddleware('ESCROW_CANCEL', 'escrow'),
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

    // Find escrow transaction
    const transaction = await prisma.transaction.findFirst({
      where: {
        id,
        type: 'ESCROW_LOCK',
      },
    });

    if (!transaction) {
      res.status(404).json({
        error: {
          code: 'NOT_FOUND',
          message: 'Escrow not found',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    // Extract escrow datum from metadata
    const escrowData = transaction.metadata as any;
    if (!escrowData?.escrowDatum) {
      res.status(400).json({
        error: {
          code: 'INVALID_ESCROW',
          message: 'Invalid escrow data',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    const escrowDatum = escrowData.escrowDatum;
    const deadline = new Date(escrowDatum.deadline);
    const now = new Date();

    // Verify user is the payer
    if (userAddress !== escrowDatum.payer) {
      res.status(403).json({
        error: {
          code: 'FORBIDDEN',
          message: 'Only the payer can cancel the escrow',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    // Check deadline has not passed
    if (now >= deadline) {
      res.status(400).json({
        error: {
          code: 'DEADLINE_PASSED',
          message: 'Cannot cancel escrow after deadline has passed',
          details: {
            deadline: deadline.toISOString(),
            now: now.toISOString(),
          },
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    // Check transaction status
    if (transaction.status !== 'CONFIRMED') {
      res.status(400).json({
        error: {
          code: 'INVALID_STATUS',
          message: `Cannot cancel escrow with status: ${transaction.status}`,
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    // Get the UTXO at the script address
    const scriptAddress = escrowData.scriptAddress;
    const scriptUtxos = await cardanoService.getScriptUTxOs(scriptAddress);

    // Find the UTXO for this escrow
    const escrowUtxo = scriptUtxos.find((utxo) => utxo.txHash === transaction.txHash);

    if (!escrowUtxo) {
      res.status(404).json({
        error: {
          code: 'UTXO_NOT_FOUND',
          message: 'Escrow UTXO not found on chain',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    // TODO: Get actual script CBOR from deployed contract
    const scriptCbor = 'placeholder_script_cbor';

    // Build cancel transaction (refund to payer)
    const txComplete = await cardanoService.buildEscrowReleaseTx(
      userAddress,
      escrowUtxo,
      { type: 'Cancel' },
      scriptCbor
    );

    // Calculate fee
    const feeLovelace = await cardanoService.estimateFee(txComplete);

    // Update original transaction status
    await prisma.transaction.update({
      where: { id: transaction.id },
      data: {
        status: 'CANCELLED',
        updatedAt: new Date(),
      },
    });

    res.json({
      message: 'Escrow cancelled successfully',
      unsignedTx: txComplete.toString(),
      fee: {
        lovelace: feeLovelace.toString(),
        ada: cardanoService.lovelaceToAda(feeLovelace),
      },
      refund: {
        amount: {
          value: transaction.amount.toString(),
          asset: transaction.asset,
        },
        recipient: escrowDatum.payer,
      },
    });
  } catch (error) {
    console.error('Escrow cancellation error:', error);
    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: error instanceof Error ? error.message : 'Failed to cancel escrow',
        timestamp: new Date().toISOString(),
      },
    });
  }
});

export default router;
