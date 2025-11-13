import { prisma } from '../db';
import { cardanoService } from './cardano.service';
import {
  TreasuryDatum,
  TreasuryRedeemer,
  Signer,
  SignerRole,
} from '@cardanopay/shared';
import { Decimal } from '@prisma/client/runtime/library';

/**
 * Treasury configuration for creation
 */
export interface TreasuryConfig {
  spendingLimit?: string; // Optional spending limit per time window
  timeWindow?: number; // Time window in seconds
}

/**
 * Treasury Service
 * Handles multi-signature treasury wallet operations
 */
export class TreasuryService {
  /**
   * Create a new multi-sig treasury wallet
   */
  async createTreasury(
    companyId: string,
    signers: Signer[],
    threshold: number,
    config: TreasuryConfig = {}
  ): Promise<any> {
    // Validate company exists
    const company = await prisma.company.findUnique({
      where: { id: companyId },
    });

    if (!company) {
      throw new Error('Company not found');
    }

    // Validate signers
    if (!signers || signers.length === 0) {
      throw new Error('At least one signer is required');
    }

    // Validate threshold
    if (threshold < 1 || threshold > signers.length) {
      throw new Error(
        `Threshold must be between 1 and ${signers.length} (number of signers)`
      );
    }

    // Validate at least one admin
    const hasAdmin = signers.some((s) => s.role === SignerRole.Admin);
    if (!hasAdmin) {
      throw new Error('At least one signer must have Admin role');
    }

    // Parse spending limit if provided
    const spendingLimit = config.spendingLimit
      ? BigInt(Math.floor(parseFloat(config.spendingLimit) * 1_000_000))
      : null;

    // Generate script address (placeholder - will use actual deployed script)
    // In production, this would derive the script address from the datum
    const scriptAddress = `addr_test1_treasury_${Date.now()}`;

    // Create treasury record
    const treasury = await prisma.treasury.create({
      data: {
        companyId,
        scriptAddress,
        signers: signers as any,
        threshold,
        spendingLimit: spendingLimit ? new Decimal(spendingLimit.toString()) : null,
        timeWindow: config.timeWindow || null,
      },
      include: {
        company: {
          select: {
            id: true,
            name: true,
            walletAddress: true,
          },
        },
      },
    });

    return treasury;
  }

  /**
   * Propose a transaction from treasury
   */
  async proposeTransaction(
    treasuryId: string,
    proposer: string,
    recipient: string,
    amount: string,
    asset: string = 'lovelace',
    description?: string
  ): Promise<any> {
    // Get treasury with signers
    const treasury = await prisma.treasury.findUnique({
      where: { id: treasuryId },
      include: {
        company: true,
      },
    });

    if (!treasury) {
      throw new Error('Treasury not found');
    }

    // Verify proposer has required role
    const signers = treasury.signers as any as Signer[];
    const proposerSigner = signers.find((s) => s.address === proposer);

    if (!proposerSigner) {
      throw new Error('Proposer is not a treasury signer');
    }

    if (
      proposerSigner.role !== SignerRole.Proposer &&
      proposerSigner.role !== SignerRole.Admin
    ) {
      throw new Error('Proposer does not have permission to create proposals');
    }

    // Validate amount
    const amountValue = parseFloat(amount);
    if (isNaN(amountValue) || amountValue <= 0) {
      throw new Error('Invalid amount');
    }

    // Check spending limit if configured
    if (treasury.spendingLimit) {
      const amountLovelace = BigInt(Math.floor(amountValue * 1_000_000));
      const limit = BigInt(treasury.spendingLimit.toString());

      if (amountLovelace > limit) {
        throw new Error(
          `Amount exceeds spending limit of ${this.lovelaceToAda(limit)} ADA`
        );
      }
    }

    // Create proposal record
    const proposal = await prisma.proposal.create({
      data: {
        treasuryId,
        proposer,
        recipient,
        amount: new Decimal(amountValue.toFixed(6)),
        asset,
        status: 'PENDING',
        description: description || null,
      },
      include: {
        treasury: {
          select: {
            id: true,
            scriptAddress: true,
            threshold: true,
          },
        },
        approvals: true,
      },
    });

    return proposal;
  }

  /**
   * Approve a proposal
   */
  async approveProposal(
    proposalId: string,
    approver: string,
    signature?: string
  ): Promise<void> {
    // Get proposal with treasury and existing approvals
    const proposal = await prisma.proposal.findUnique({
      where: { id: proposalId },
      include: {
        treasury: true,
        approvals: true,
      },
    });

    if (!proposal) {
      throw new Error('Proposal not found');
    }

    // Check proposal status
    if (proposal.status !== 'PENDING') {
      throw new Error(`Cannot approve proposal with status: ${proposal.status}`);
    }

    // Verify approver is a treasury signer
    const signers = proposal.treasury.signers as any as Signer[];
    const approverSigner = signers.find((s) => s.address === approver);

    if (!approverSigner) {
      throw new Error('Approver is not a treasury signer');
    }

    // Check if already approved by this approver
    const existingApproval = proposal.approvals.find((a) => a.approver === approver);
    if (existingApproval) {
      throw new Error('You have already approved this proposal');
    }

    // Create approval record
    await prisma.approval.create({
      data: {
        proposalId,
        approver,
        status: 'APPROVED',
        signature: signature || null,
        timestamp: new Date(),
      },
    });

    // Check if threshold is met
    const currentApprovals = proposal.approvals.length + 1; // +1 for new approval
    if (currentApprovals >= proposal.treasury.threshold) {
      // Update proposal status to APPROVED
      await prisma.proposal.update({
        where: { id: proposalId },
        data: {
          status: 'APPROVED',
          updatedAt: new Date(),
        },
      });
    }
  }

  /**
   * Execute an approved proposal
   */
  async executeProposal(proposalId: string, executor: string): Promise<string> {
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
      throw new Error('Proposal not found');
    }

    // Verify executor is a treasury signer
    const signers = proposal.treasury.signers as any as Signer[];
    const executorSigner = signers.find((s) => s.address === executor);

    if (!executorSigner) {
      throw new Error('Executor is not a treasury signer');
    }

    // Check proposal status
    if (proposal.status !== 'APPROVED') {
      throw new Error(
        `Cannot execute proposal with status: ${proposal.status}. Proposal must be APPROVED.`
      );
    }

    // Verify threshold is met
    if (proposal.approvals.length < proposal.treasury.threshold) {
      throw new Error(
        `Insufficient approvals. Required: ${proposal.treasury.threshold}, Current: ${proposal.approvals.length}`
      );
    }

    // Check spending limit if configured
    if (proposal.treasury.spendingLimit) {
      const amountLovelace = BigInt(
        Math.floor(parseFloat(proposal.amount.toString()) * 1_000_000)
      );
      const limit = BigInt(proposal.treasury.spendingLimit.toString());

      if (amountLovelace > limit) {
        throw new Error(
          `Amount exceeds spending limit of ${this.lovelaceToAda(limit)} ADA`
        );
      }
    }

    // Build treasury transaction
    const amountLovelace = BigInt(
      Math.floor(parseFloat(proposal.amount.toString()) * 1_000_000)
    );

    // Build treasury datum with updated proposals
    const datum: TreasuryDatum = {
      signers,
      threshold: proposal.treasury.threshold,
      spendingLimit: proposal.treasury.spendingLimit
        ? BigInt(proposal.treasury.spendingLimit.toString())
        : null,
      timeWindow: proposal.treasury.timeWindow || null,
      spentInWindow: 0n,
      windowStart: Date.now(),
      proposals: [],
    };

    // Build redeemer for execution
    const redeemer: TreasuryRedeemer = {
      type: 'Execute',
      proposalId: proposal.id,
    };

    // Build transaction
    const txComplete = await cardanoService.buildTreasuryTx(
      executor,
      proposal.treasury.scriptAddress,
      datum,
      redeemer,
      amountLovelace,
      proposal.asset === 'lovelace' ? undefined : proposal.asset
    );

    // Update proposal status to EXECUTED (will be updated after tx confirmation)
    await prisma.proposal.update({
      where: { id: proposalId },
      data: {
        status: 'PENDING' as any, // Temporarily set to PENDING until tx is confirmed
        updatedAt: new Date(),
      },
    });

    // Return unsigned transaction for wallet signing
    return txComplete.toString();
  }

  /**
   * Submit signed transaction for executed proposal
   */
  async submitProposalTransaction(proposalId: string, signedTx: string): Promise<string> {
    // Get proposal
    const proposal = await prisma.proposal.findUnique({
      where: { id: proposalId },
    });

    if (!proposal) {
      throw new Error('Proposal not found');
    }

    // Submit transaction to blockchain
    const txHash = await cardanoService.submitTx(signedTx);

    // Update proposal with transaction hash and status
    await prisma.proposal.update({
      where: { id: proposalId },
      data: {
        txHash,
        status: 'EXECUTED',
        updatedAt: new Date(),
      },
    });

    return txHash;
  }

  /**
   * Get treasury by ID
   */
  async getTreasury(treasuryId: string): Promise<any> {
    const treasury = await prisma.treasury.findUnique({
      where: { id: treasuryId },
      include: {
        company: {
          select: {
            id: true,
            name: true,
            walletAddress: true,
          },
        },
        proposals: {
          orderBy: { createdAt: 'desc' },
          take: 10,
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
        },
      },
    });

    if (!treasury) {
      throw new Error('Treasury not found');
    }

    return treasury;
  }

  /**
   * Get pending proposals for a treasury
   */
  async getPendingProposals(treasuryId: string): Promise<any[]> {
    const treasury = await prisma.treasury.findUnique({
      where: { id: treasuryId },
    });

    if (!treasury) {
      throw new Error('Treasury not found');
    }

    const proposals = await prisma.proposal.findMany({
      where: {
        treasuryId,
        status: {
          in: ['PENDING', 'APPROVED'],
        },
      },
      orderBy: { createdAt: 'desc' },
      include: {
        treasury: {
          select: {
            id: true,
            scriptAddress: true,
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

    return proposals;
  }

  /**
   * Get treasury balance
   */
  async getTreasuryBalance(treasuryId: string): Promise<any> {
    const treasury = await prisma.treasury.findUnique({
      where: { id: treasuryId },
    });

    if (!treasury) {
      throw new Error('Treasury not found');
    }

    // Get balance from blockchain
    const balance = await cardanoService.getBalance(treasury.scriptAddress);

    // Format response
    return {
      treasuryId: treasury.id,
      scriptAddress: treasury.scriptAddress,
      lovelace: balance.lovelace.toString(),
      ada: this.lovelaceToAda(balance.lovelace),
      assets: balance.assets.map((asset) => ({
        asset: asset.asset,
        quantity: asset.quantity.toString(),
        decimals: asset.decimals,
      })),
    };
  }

  /**
   * Add signer to treasury (Admin only)
   */
  async addSigner(
    treasuryId: string,
    newSigner: Signer,
    admin: string
  ): Promise<void> {
    const treasury = await prisma.treasury.findUnique({
      where: { id: treasuryId },
    });

    if (!treasury) {
      throw new Error('Treasury not found');
    }

    // Verify admin has Admin role
    const signers = treasury.signers as any as Signer[];
    const adminSigner = signers.find((s) => s.address === admin);

    if (!adminSigner || adminSigner.role !== SignerRole.Admin) {
      throw new Error('Only admins can add signers');
    }

    // Check if signer already exists
    const existingSigner = signers.find((s) => s.address === newSigner.address);
    if (existingSigner) {
      throw new Error('Signer already exists in treasury');
    }

    // Add new signer
    const updatedSigners = [...signers, newSigner];

    await prisma.treasury.update({
      where: { id: treasuryId },
      data: {
        signers: updatedSigners as any,
        updatedAt: new Date(),
      },
    });
  }

  /**
   * Remove signer from treasury (Admin only)
   */
  async removeSigner(
    treasuryId: string,
    signerAddress: string,
    admin: string
  ): Promise<void> {
    const treasury = await prisma.treasury.findUnique({
      where: { id: treasuryId },
    });

    if (!treasury) {
      throw new Error('Treasury not found');
    }

    // Verify admin has Admin role
    const signers = treasury.signers as any as Signer[];
    const adminSigner = signers.find((s) => s.address === admin);

    if (!adminSigner || adminSigner.role !== SignerRole.Admin) {
      throw new Error('Only admins can remove signers');
    }

    // Check if trying to remove self
    if (signerAddress === admin) {
      throw new Error('Cannot remove yourself as admin');
    }

    // Find signer to remove
    const signerToRemove = signers.find((s) => s.address === signerAddress);
    if (!signerToRemove) {
      throw new Error('Signer not found in treasury');
    }

    // Remove signer
    const updatedSigners = signers.filter((s) => s.address !== signerAddress);

    // Ensure at least one admin remains
    const remainingAdmins = updatedSigners.filter((s) => s.role === SignerRole.Admin);
    if (remainingAdmins.length === 0) {
      throw new Error('Cannot remove last admin from treasury');
    }

    // Ensure threshold is still valid
    if (treasury.threshold > updatedSigners.length) {
      throw new Error(
        `Cannot remove signer: threshold (${treasury.threshold}) would exceed number of signers (${updatedSigners.length})`
      );
    }

    await prisma.treasury.update({
      where: { id: treasuryId },
      data: {
        signers: updatedSigners as any,
        updatedAt: new Date(),
      },
    });
  }

  /**
   * Helper: Convert lovelace to ADA
   */
  private lovelaceToAda(lovelace: bigint): string {
    const ada = Number(lovelace) / 1_000_000;
    return ada.toFixed(6);
  }
}

// Export singleton instance
export const treasuryService = new TreasuryService();
