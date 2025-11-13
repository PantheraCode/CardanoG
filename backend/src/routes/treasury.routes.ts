import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { authMiddleware, auditMiddleware } from '../middleware';
import { treasuryService } from '../services/treasury.service';
import { prisma } from '../db';
import {
  createTreasuryRequestSchema,
  proposeTransactionRequestSchema,
  approveProposalRequestSchema,
} from '@cardanopay/shared';

const router = Router();

/**
 * @openapi
 * /api/treasury/create:
 *   post:
 *     tags:
 *       - Treasury
 *     summary: Create treasury wallet
 *     description: Creates a new multi-signature treasury wallet with configurable approval threshold
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - signers
 *               - threshold
 *             properties:
 *               signers:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required:
 *                     - address
 *                     - role
 *                   properties:
 *                     address:
 *                       $ref: '#/components/schemas/Address'
 *                     role:
 *                       type: string
 *                       enum: [ADMIN, APPROVER, PROPOSER]
 *               threshold:
 *                 type: integer
 *                 minimum: 1
 *                 description: Number of approvals required for transaction execution
 *               spendingLimit:
 *                 type: string
 *                 description: Optional spending limit per time window
 *               timeWindow:
 *                 type: integer
 *                 description: Time window in seconds for spending limit
 *           example:
 *             signers:
 *               - address: addr_test1qz2fxv2umyhttkxyxp8x0dlpdt3k6cwng5pxj3jhsydzer3jcu5d8ps7zex2k2xt3uqxgjqnnj83ws8lhrn648jjxtwq2ytjqp
 *                 role: ADMIN
 *               - address: addr_test1qr5v8j9t4z6a2s3d4f5g6h7j8k9l0m1n2b3v4c5x6z7a8s9d0f1g2h3j4k5l6m7n8p9q0r1s2t3u4v5w6x7y8z9a0b1c2d3e4f5
 *                 role: APPROVER
 *             threshold: 2
 *             spendingLimit: "10000.000000"
 *             timeWindow: 86400
 *     responses:
 *       200:
 *         description: Treasury created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 treasuryId:
 *                   type: string
 *                   format: uuid
 *                 scriptAddress:
 *                   type: string
 *                 signers:
 *                   type: array
 *                   items:
 *                     type: object
 *                 threshold:
 *                   type: integer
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
  auditMiddleware('TREASURY_CREATE', 'treasury'),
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
    const { signers: rawSigners, threshold, spendingLimit, timeWindow } =
      createTreasuryRequestSchema.parse(req.body);

    // Convert signers to proper type
    const signers = rawSigners.map((s) => ({
      address: s.address,
      role: s.role as any, // Cast to SignerRole enum
    }));

    // Get user's company
    const company = await prisma.company.findFirst({
      where: {
        ownerId: req.user.userId,
      },
    });

    if (!company) {
      res.status(404).json({
        error: {
          code: 'COMPANY_NOT_FOUND',
          message: 'No company found for this user. Please create a company first.',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    // Verify company ownership
    if (company.ownerId !== req.user.userId) {
      res.status(403).json({
        error: {
          code: 'FORBIDDEN',
          message: 'You do not have permission to create treasury for this company',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    // Validate signers and threshold
    if (threshold < 1 || threshold > signers.length) {
      res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: `Threshold must be between 1 and ${signers.length} (number of signers)`,
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    // Validate at least one admin
    const hasAdmin = signers.some((s) => s.role === 'ADMIN');
    if (!hasAdmin) {
      res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'At least one signer must have Admin role',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    // Create treasury
    const treasury = await treasuryService.createTreasury(company.id, signers, threshold, {
      spendingLimit,
      timeWindow,
    });

    res.status(201).json({
      id: treasury.id,
      companyId: treasury.companyId,
      scriptAddress: treasury.scriptAddress,
      signers: treasury.signers,
      threshold: treasury.threshold,
      spendingLimit: treasury.spendingLimit?.toString(),
      timeWindow: treasury.timeWindow,
      createdAt: treasury.createdAt,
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

    console.error('Create treasury error:', error);
    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: error instanceof Error ? error.message : 'Failed to create treasury',
        timestamp: new Date().toISOString(),
      },
    });
  }
});

/**
 * GET /api/treasury/:id
 * Get treasury details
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

    // Get treasury
    const treasury = await treasuryService.getTreasury(id);

    if (!treasury) {
      res.status(404).json({
        error: {
          code: 'NOT_FOUND',
          message: 'Treasury not found',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    // Verify user is a treasury signer
    const signers = treasury.signers as any;
    const userSigner = signers.find((s: any) => s.address === req.user!.walletAddress);

    if (!userSigner) {
      res.status(403).json({
        error: {
          code: 'FORBIDDEN',
          message: 'You are not a signer of this treasury',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    res.json(treasury);
  } catch (error) {
    console.error('Get treasury error:', error);
    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to fetch treasury',
        timestamp: new Date().toISOString(),
      },
    });
  }
});

/**
 * POST /api/treasury/:id/propose
 * Create a new transaction proposal
 */
router.post(
  '/:id/propose',
  authMiddleware,
  auditMiddleware('TREASURY_PROPOSE', 'treasury'),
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

      // Validate request body
      const { recipient, amount, asset, description } =
        proposeTransactionRequestSchema.parse(req.body);

      // Get treasury
      const treasury = await prisma.treasury.findUnique({
        where: { id },
      });

      if (!treasury) {
        res.status(404).json({
          error: {
            code: 'NOT_FOUND',
            message: 'Treasury not found',
            timestamp: new Date().toISOString(),
          },
        });
        return;
      }

      // Verify proposer has required role
      const signers = treasury.signers as any;
      const proposerSigner = signers.find((s: any) => s.address === req.user!.walletAddress);

      if (!proposerSigner) {
        res.status(403).json({
          error: {
            code: 'FORBIDDEN',
            message: 'You are not a signer of this treasury',
            timestamp: new Date().toISOString(),
          },
        });
        return;
      }

      if (proposerSigner.role !== 'PROPOSER' && proposerSigner.role !== 'ADMIN') {
        res.status(403).json({
          error: {
            code: 'FORBIDDEN',
            message: 'You do not have permission to create proposals',
            timestamp: new Date().toISOString(),
          },
        });
        return;
      }

      // Create proposal
      const proposal = await treasuryService.proposeTransaction(
        id,
        req.user.walletAddress,
        recipient,
        amount,
        asset,
        description
      );

      res.status(201).json({
        id: proposal.id,
        treasuryId: proposal.treasuryId,
        proposer: proposal.proposer,
        recipient: proposal.recipient,
        amount: proposal.amount.toString(),
        asset: proposal.asset,
        status: proposal.status,
        description: proposal.description,
        approvalCount: proposal.approvals.length,
        requiredApprovals: proposal.treasury.threshold,
        createdAt: proposal.createdAt,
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

      console.error('Create proposal error:', error);
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: error instanceof Error ? error.message : 'Failed to create proposal',
          timestamp: new Date().toISOString(),
        },
      });
    }
  }
);

/**
 * POST /api/treasury/proposal/:proposalId/approve
 * Approve a pending proposal
 */
router.post(
  '/proposal/:proposalId/approve',
  authMiddleware,
  auditMiddleware('TREASURY_APPROVE', 'treasury'),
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

      const { proposalId } = req.params;

      // Validate request body
      const { signature } = approveProposalRequestSchema.parse(req.body);

      // Get proposal with treasury
      const proposal = await prisma.proposal.findUnique({
        where: { id: proposalId },
        include: {
          treasury: true,
          approvals: true,
        },
      });

      if (!proposal) {
        res.status(404).json({
          error: {
            code: 'NOT_FOUND',
            message: 'Proposal not found',
            timestamp: new Date().toISOString(),
          },
        });
        return;
      }

      // Verify approver is a treasury signer
      const signers = proposal.treasury.signers as any;
      const approverSigner = signers.find((s: any) => s.address === req.user!.walletAddress);

      if (!approverSigner) {
        res.status(403).json({
          error: {
            code: 'FORBIDDEN',
            message: 'You are not a signer of this treasury',
            timestamp: new Date().toISOString(),
          },
        });
        return;
      }

      // Check if already approved
      const existingApproval = proposal.approvals.find(
        (a) => a.approver === req.user!.walletAddress
      );
      if (existingApproval) {
        res.status(400).json({
          error: {
            code: 'ALREADY_APPROVED',
            message: 'You have already approved this proposal',
            timestamp: new Date().toISOString(),
          },
        });
        return;
      }

      // Approve proposal
      await treasuryService.approveProposal(proposalId, req.user.walletAddress, signature);

      // Get updated proposal
      const updatedProposal = await prisma.proposal.findUnique({
        where: { id: proposalId },
        include: {
          treasury: {
            select: {
              threshold: true,
            },
          },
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

      const thresholdReached =
        updatedProposal!.approvals.length >= updatedProposal!.treasury.threshold;

      res.json({
        message: 'Proposal approved successfully',
        proposalId: updatedProposal!.id,
        status: updatedProposal!.status,
        approvalCount: updatedProposal!.approvals.length,
        requiredApprovals: updatedProposal!.treasury.threshold,
        thresholdReached,
        approvals: updatedProposal!.approvals,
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

      console.error('Approve proposal error:', error);
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: error instanceof Error ? error.message : 'Failed to approve proposal',
          timestamp: new Date().toISOString(),
        },
      });
    }
  }
);

/**
 * POST /api/treasury/proposal/:proposalId/execute
 * Execute an approved proposal
 */
router.post(
  '/proposal/:proposalId/execute',
  authMiddleware,
  auditMiddleware('TREASURY_EXECUTE', 'treasury'),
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

      const { proposalId } = req.params;

      // Get proposal with treasury and approvals
      const proposal = await prisma.proposal.findUnique({
        where: { id: proposalId },
        include: {
          treasury: true,
          approvals: {
            where: {
              status: 'APPROVED',
            },
          },
        },
      });

      if (!proposal) {
        res.status(404).json({
          error: {
            code: 'NOT_FOUND',
            message: 'Proposal not found',
            timestamp: new Date().toISOString(),
          },
        });
        return;
      }

      // Verify executor is a treasury signer
      const signers = proposal.treasury.signers as any;
      const executorSigner = signers.find((s: any) => s.address === req.user!.walletAddress);

      if (!executorSigner) {
        res.status(403).json({
          error: {
            code: 'FORBIDDEN',
            message: 'You are not a signer of this treasury',
            timestamp: new Date().toISOString(),
          },
        });
        return;
      }

      // Check proposal status
      if (proposal.status !== 'APPROVED') {
        res.status(400).json({
          error: {
            code: 'INVALID_STATUS',
            message: `Cannot execute proposal with status: ${proposal.status}. Proposal must be APPROVED.`,
            timestamp: new Date().toISOString(),
          },
        });
        return;
      }

      // Verify threshold is met
      if (proposal.approvals.length < proposal.treasury.threshold) {
        res.status(400).json({
          error: {
            code: 'INSUFFICIENT_APPROVALS',
            message: `Insufficient approvals. Required: ${proposal.treasury.threshold}, Current: ${proposal.approvals.length}`,
            timestamp: new Date().toISOString(),
          },
        });
        return;
      }

      // Check spending limit if configured
      if (proposal.treasury.spendingLimit) {
        const amountLovelace = BigInt(
          Math.floor(parseFloat(proposal.amount.toString()) * 1_000_000)
        );
        const limit = BigInt(proposal.treasury.spendingLimit.toString());

        if (amountLovelace > limit) {
          const limitAda = Number(limit) / 1_000_000;
          res.status(400).json({
            error: {
              code: 'SPENDING_LIMIT_EXCEEDED',
              message: `Amount exceeds spending limit of ${limitAda.toFixed(6)} ADA`,
              timestamp: new Date().toISOString(),
            },
          });
          return;
        }
      }

      // Execute proposal
      const unsignedTx = await treasuryService.executeProposal(
        proposalId,
        req.user.walletAddress
      );

      res.json({
        proposalId: proposal.id,
        unsignedTx,
        recipient: proposal.recipient,
        amount: proposal.amount.toString(),
        asset: proposal.asset,
        message: 'Transaction built successfully. Please sign with your wallet.',
      });
    } catch (error) {
      console.error('Execute proposal error:', error);
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: error instanceof Error ? error.message : 'Failed to execute proposal',
          timestamp: new Date().toISOString(),
        },
      });
    }
  }
);

/**
 * GET /api/treasury/:id/pending
 * Get pending proposals for a treasury
 */
router.get('/:id/pending', authMiddleware, async (req: Request, res: Response): Promise<void> => {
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

    // Get treasury
    const treasury = await prisma.treasury.findUnique({
      where: { id },
    });

    if (!treasury) {
      res.status(404).json({
        error: {
          code: 'NOT_FOUND',
          message: 'Treasury not found',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    // Verify user is a treasury signer
    const signers = treasury.signers as any;
    const userSigner = signers.find((s: any) => s.address === req.user!.walletAddress);

    if (!userSigner) {
      res.status(403).json({
        error: {
          code: 'FORBIDDEN',
          message: 'You are not a signer of this treasury',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    // Get pending proposals
    const proposals = await treasuryService.getPendingProposals(id);

    // Format response
    const formattedProposals = proposals.map((proposal) => ({
      id: proposal.id,
      proposer: proposal.proposer,
      recipient: proposal.recipient,
      amount: proposal.amount.toString(),
      asset: proposal.asset,
      status: proposal.status,
      description: proposal.description,
      approvalCount: proposal.approvals.length,
      requiredApprovals: proposal.treasury.threshold,
      thresholdReached: proposal.approvals.length >= proposal.treasury.threshold,
      approvals: proposal.approvals.map((a: any) => ({
        approver: a.approver,
        timestamp: a.timestamp,
      })),
      userHasApproved: proposal.approvals.some((a: any) => a.approver === req.user!.walletAddress),
      createdAt: proposal.createdAt,
      updatedAt: proposal.updatedAt,
    }));

    res.json({
      treasuryId: id,
      proposals: formattedProposals,
      total: formattedProposals.length,
    });
  } catch (error) {
    console.error('Get pending proposals error:', error);
    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to fetch pending proposals',
        timestamp: new Date().toISOString(),
      },
    });
  }
});

/**
 * POST /api/treasury/proposal/:proposalId/submit
 * Submit signed transaction for executed proposal
 */
router.post(
  '/proposal/:proposalId/submit',
  authMiddleware,
  auditMiddleware('TREASURY_SUBMIT', 'treasury'),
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

      const { proposalId } = req.params;
      const { signedTx } = req.body;

      if (!signedTx) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Signed transaction is required',
            timestamp: new Date().toISOString(),
          },
        });
        return;
      }

      // Get proposal
      const proposal = await prisma.proposal.findUnique({
        where: { id: proposalId },
        include: {
          treasury: true,
        },
      });

      if (!proposal) {
        res.status(404).json({
          error: {
            code: 'NOT_FOUND',
            message: 'Proposal not found',
            timestamp: new Date().toISOString(),
          },
        });
        return;
      }

      // Verify user is a treasury signer
      const signers = proposal.treasury.signers as any;
      const userSigner = signers.find((s: any) => s.address === req.user!.walletAddress);

      if (!userSigner) {
        res.status(403).json({
          error: {
            code: 'FORBIDDEN',
            message: 'You are not a signer of this treasury',
            timestamp: new Date().toISOString(),
          },
        });
        return;
      }

      // Submit transaction
      const txHash = await treasuryService.submitProposalTransaction(proposalId, signedTx);

      res.json({
        proposalId: proposal.id,
        txHash,
        status: 'EXECUTED',
        message: 'Transaction submitted successfully',
      });
    } catch (error) {
      console.error('Submit proposal transaction error:', error);
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: error instanceof Error ? error.message : 'Failed to submit transaction',
          timestamp: new Date().toISOString(),
        },
      });
    }
  }
);

/**
 * GET /api/treasury/:id/balance
 * Get treasury balance by asset
 */
router.get('/:id/balance', authMiddleware, async (req: Request, res: Response): Promise<void> => {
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

    // Get treasury
    const treasury = await prisma.treasury.findUnique({
      where: { id },
    });

    if (!treasury) {
      res.status(404).json({
        error: {
          code: 'NOT_FOUND',
          message: 'Treasury not found',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    // Verify user is a treasury signer
    const signers = treasury.signers as any;
    const userSigner = signers.find((s: any) => s.address === req.user!.walletAddress);

    if (!userSigner) {
      res.status(403).json({
        error: {
          code: 'FORBIDDEN',
          message: 'You are not a signer of this treasury',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    // Get balance
    const balance = await treasuryService.getTreasuryBalance(id);

    res.json(balance);
  } catch (error) {
    console.error('Get treasury balance error:', error);
    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to fetch treasury balance',
        timestamp: new Date().toISOString(),
      },
    });
  }
});

export default router;
