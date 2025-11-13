import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import { treasuryService } from './treasury.service';
import { prisma } from '../db';
import { SignerRole } from '@cardanopay/shared';

describe('TreasuryService', () => {
  let testCompanyId: string;
  let testUserId: string;
  let testTreasuryId: string;
  const adminAddress = 'addr_test1_treasury_admin';
  const proposerAddress = 'addr_test1_treasury_proposer';
  const approverAddress = 'addr_test1_treasury_approver';

  beforeAll(async () => {
    // Create test user
    const user = await prisma.user.create({
      data: {
        walletAddress: adminAddress,
        role: 'COMPANY',
      },
    });
    testUserId = user.id;

    // Create test company
    const company = await prisma.company.create({
      data: {
        name: 'Test Treasury Company',
        walletAddress: adminAddress,
        ownerId: testUserId,
      },
    });
    testCompanyId = company.id;
  });

  afterAll(async () => {
    // Clean up test data
    await prisma.approval.deleteMany({
      where: {
        proposal: {
          treasuryId: testTreasuryId,
        },
      },
    });
    await prisma.proposal.deleteMany({
      where: { treasuryId: testTreasuryId },
    });
    await prisma.treasury.deleteMany({
      where: { companyId: testCompanyId },
    });
    await prisma.company.delete({
      where: { id: testCompanyId },
    });
    await prisma.user.delete({
      where: { id: testUserId },
    });
  });

  beforeEach(async () => {
    // Clean up treasuries before each test
    await prisma.approval.deleteMany({
      where: {
        proposal: {
          treasury: {
            companyId: testCompanyId,
          },
        },
      },
    });
    await prisma.proposal.deleteMany({
      where: {
        treasury: {
          companyId: testCompanyId,
        },
      },
    });
    await prisma.treasury.deleteMany({
      where: { companyId: testCompanyId },
    });
  });

  describe('createTreasury', () => {
    it('should create a treasury with valid signers and threshold', async () => {
      const signers = [
        { address: adminAddress, role: SignerRole.Admin },
        { address: proposerAddress, role: SignerRole.Proposer },
        { address: approverAddress, role: SignerRole.Approver },
      ];

      const treasury = await treasuryService.createTreasury(testCompanyId, signers, 2);

      expect(treasury).toBeDefined();
      expect(treasury.companyId).toBe(testCompanyId);
      expect(treasury.threshold).toBe(2);
      expect(treasury.signers).toHaveLength(3);
      expect(treasury.scriptAddress).toBeDefined();

      testTreasuryId = treasury.id;
    });

    it('should create treasury with spending limit', async () => {
      const signers = [{ address: adminAddress, role: SignerRole.Admin }];

      const treasury = await treasuryService.createTreasury(testCompanyId, signers, 1, {
        spendingLimit: '1000.0',
        timeWindow: 86400,
      });

      expect(treasury.spendingLimit).toBeDefined();
      expect(treasury.timeWindow).toBe(86400);
    });

    it('should throw error for invalid company', async () => {
      const signers = [{ address: adminAddress, role: SignerRole.Admin }];

      await expect(
        treasuryService.createTreasury('invalid-company-id', signers, 1)
      ).rejects.toThrow('Company not found');
    });

    it('should throw error for empty signers list', async () => {
      await expect(treasuryService.createTreasury(testCompanyId, [], 1)).rejects.toThrow(
        'At least one signer is required'
      );
    });

    it('should throw error for invalid threshold', async () => {
      const signers = [
        { address: adminAddress, role: SignerRole.Admin },
        { address: proposerAddress, role: SignerRole.Proposer },
      ];

      await expect(treasuryService.createTreasury(testCompanyId, signers, 0)).rejects.toThrow(
        'Threshold must be between'
      );

      await expect(treasuryService.createTreasury(testCompanyId, signers, 3)).rejects.toThrow(
        'Threshold must be between'
      );
    });

    it('should throw error when no admin signer', async () => {
      const signers = [
        { address: proposerAddress, role: SignerRole.Proposer },
        { address: approverAddress, role: SignerRole.Approver },
      ];

      await expect(treasuryService.createTreasury(testCompanyId, signers, 1)).rejects.toThrow(
        'At least one signer must have Admin role'
      );
    });
  });

  describe('proposeTransaction', () => {
    beforeEach(async () => {
      // Create treasury for proposal tests
      const signers = [
        { address: adminAddress, role: SignerRole.Admin },
        { address: proposerAddress, role: SignerRole.Proposer },
      ];
      const treasury = await treasuryService.createTreasury(testCompanyId, signers, 2);
      testTreasuryId = treasury.id;
    });

    it('should create a proposal with valid parameters', async () => {
      const proposal = await treasuryService.proposeTransaction(
        testTreasuryId,
        proposerAddress,
        'addr_test1_recipient',
        '50.0',
        'lovelace',
        'Test proposal'
      );

      expect(proposal).toBeDefined();
      expect(proposal.treasuryId).toBe(testTreasuryId);
      expect(proposal.proposer).toBe(proposerAddress);
      expect(proposal.recipient).toBe('addr_test1_recipient');
      expect(proposal.status).toBe('PENDING');
      expect(proposal.description).toBe('Test proposal');
    });

    it('should allow admin to propose', async () => {
      const proposal = await treasuryService.proposeTransaction(
        testTreasuryId,
        adminAddress,
        'addr_test1_recipient',
        '50.0'
      );

      expect(proposal.proposer).toBe(adminAddress);
    });

    it('should throw error for non-existent treasury', async () => {
      await expect(
        treasuryService.proposeTransaction(
          'invalid-treasury-id',
          proposerAddress,
          'addr_test1_recipient',
          '50.0'
        )
      ).rejects.toThrow('Treasury not found');
    });

    it('should throw error for non-signer proposer', async () => {
      await expect(
        treasuryService.proposeTransaction(
          testTreasuryId,
          'addr_test1_not_a_signer',
          'addr_test1_recipient',
          '50.0'
        )
      ).rejects.toThrow('Proposer is not a treasury signer');
    });

    it('should throw error for approver trying to propose', async () => {
      await expect(
        treasuryService.proposeTransaction(
          testTreasuryId,
          approverAddress,
          'addr_test1_recipient',
          '50.0'
        )
      ).rejects.toThrow('Proposer does not have permission');
    });

    it('should throw error for invalid amount', async () => {
      await expect(
        treasuryService.proposeTransaction(
          testTreasuryId,
          proposerAddress,
          'addr_test1_recipient',
          '-10.0'
        )
      ).rejects.toThrow('Invalid amount');

      await expect(
        treasuryService.proposeTransaction(
          testTreasuryId,
          proposerAddress,
          'addr_test1_recipient',
          '0'
        )
      ).rejects.toThrow('Invalid amount');
    });
  });

  describe('approveProposal', () => {
    let proposalId: string;

    beforeEach(async () => {
      // Create treasury and proposal
      const signers = [
        { address: adminAddress, role: SignerRole.Admin },
        { address: approverAddress, role: SignerRole.Approver },
      ];
      const treasury = await treasuryService.createTreasury(testCompanyId, signers, 2);
      testTreasuryId = treasury.id;

      const proposal = await treasuryService.proposeTransaction(
        testTreasuryId,
        adminAddress,
        'addr_test1_recipient',
        '50.0'
      );
      proposalId = proposal.id;
    });

    it('should approve a proposal', async () => {
      await treasuryService.approveProposal(proposalId, approverAddress);

      const proposal = await prisma.proposal.findUnique({
        where: { id: proposalId },
        include: { approvals: true },
      });

      expect(proposal?.approvals).toHaveLength(1);
      expect(proposal?.approvals[0].approver).toBe(approverAddress);
      expect(proposal?.approvals[0].status).toBe('APPROVED');
    });

    it('should update proposal status when threshold met', async () => {
      await treasuryService.approveProposal(proposalId, approverAddress);
      await treasuryService.approveProposal(proposalId, adminAddress);

      const proposal = await prisma.proposal.findUnique({
        where: { id: proposalId },
      });

      expect(proposal?.status).toBe('APPROVED');
    });

    it('should throw error for non-existent proposal', async () => {
      await expect(
        treasuryService.approveProposal('invalid-proposal-id', approverAddress)
      ).rejects.toThrow('Proposal not found');
    });

    it('should throw error for non-signer approver', async () => {
      await expect(
        treasuryService.approveProposal(proposalId, 'addr_test1_not_a_signer')
      ).rejects.toThrow('Approver is not a treasury signer');
    });

    it('should throw error for duplicate approval', async () => {
      await treasuryService.approveProposal(proposalId, approverAddress);

      await expect(
        treasuryService.approveProposal(proposalId, approverAddress)
      ).rejects.toThrow('You have already approved this proposal');
    });

    it('should throw error for approving non-pending proposal', async () => {
      // Update proposal to executed
      await prisma.proposal.update({
        where: { id: proposalId },
        data: { status: 'EXECUTED' },
      });

      await expect(
        treasuryService.approveProposal(proposalId, approverAddress)
      ).rejects.toThrow('Cannot approve proposal with status');
    });
  });

  describe('getPendingProposals', () => {
    beforeEach(async () => {
      // Create treasury
      const signers = [{ address: adminAddress, role: SignerRole.Admin }];
      const treasury = await treasuryService.createTreasury(testCompanyId, signers, 1);
      testTreasuryId = treasury.id;
    });

    it('should return pending proposals', async () => {
      // Create proposals
      await treasuryService.proposeTransaction(
        testTreasuryId,
        adminAddress,
        'addr_test1_recipient1',
        '50.0'
      );
      await treasuryService.proposeTransaction(
        testTreasuryId,
        adminAddress,
        'addr_test1_recipient2',
        '75.0'
      );

      const proposals = await treasuryService.getPendingProposals(testTreasuryId);

      expect(proposals).toHaveLength(2);
      expect(proposals.every((p) => p.status === 'PENDING')).toBe(true);
    });

    it('should return empty array when no pending proposals', async () => {
      const proposals = await treasuryService.getPendingProposals(testTreasuryId);

      expect(proposals).toHaveLength(0);
    });

    it('should throw error for non-existent treasury', async () => {
      await expect(
        treasuryService.getPendingProposals('invalid-treasury-id')
      ).rejects.toThrow('Treasury not found');
    });
  });

  describe('addSigner', () => {
    beforeEach(async () => {
      const signers = [{ address: adminAddress, role: SignerRole.Admin }];
      const treasury = await treasuryService.createTreasury(testCompanyId, signers, 1);
      testTreasuryId = treasury.id;
    });

    it('should add a new signer', async () => {
      const newSigner = { address: proposerAddress, role: SignerRole.Proposer };

      await treasuryService.addSigner(testTreasuryId, newSigner, adminAddress);

      const treasury = await prisma.treasury.findUnique({
        where: { id: testTreasuryId },
      });

      const signers = treasury?.signers as any;
      expect(signers).toHaveLength(2);
      expect(signers.find((s: any) => s.address === proposerAddress)).toBeDefined();
    });

    it('should throw error when non-admin tries to add signer', async () => {
      const newSigner = { address: proposerAddress, role: SignerRole.Proposer };

      await expect(
        treasuryService.addSigner(testTreasuryId, newSigner, proposerAddress)
      ).rejects.toThrow('Only admins can add signers');
    });

    it('should throw error for duplicate signer', async () => {
      const newSigner = { address: adminAddress, role: SignerRole.Admin };

      await expect(
        treasuryService.addSigner(testTreasuryId, newSigner, adminAddress)
      ).rejects.toThrow('Signer already exists');
    });
  });

  describe('removeSigner', () => {
    beforeEach(async () => {
      const signers = [
        { address: adminAddress, role: SignerRole.Admin },
        { address: proposerAddress, role: SignerRole.Proposer },
      ];
      const treasury = await treasuryService.createTreasury(testCompanyId, signers, 1);
      testTreasuryId = treasury.id;
    });

    it('should remove a signer', async () => {
      await treasuryService.removeSigner(testTreasuryId, proposerAddress, adminAddress);

      const treasury = await prisma.treasury.findUnique({
        where: { id: testTreasuryId },
      });

      const signers = treasury?.signers as any;
      expect(signers).toHaveLength(1);
      expect(signers.find((s: any) => s.address === proposerAddress)).toBeUndefined();
    });

    it('should throw error when non-admin tries to remove signer', async () => {
      await expect(
        treasuryService.removeSigner(testTreasuryId, proposerAddress, proposerAddress)
      ).rejects.toThrow('Only admins can remove signers');
    });

    it('should throw error when trying to remove self', async () => {
      await expect(
        treasuryService.removeSigner(testTreasuryId, adminAddress, adminAddress)
      ).rejects.toThrow('Cannot remove yourself as admin');
    });

    it('should throw error when removing last admin', async () => {
      // Add another non-admin signer
      await treasuryService.addSigner(
        testTreasuryId,
        { address: approverAddress, role: SignerRole.Approver },
        adminAddress
      );

      await expect(
        treasuryService.removeSigner(testTreasuryId, adminAddress, adminAddress)
      ).rejects.toThrow('Cannot remove yourself as admin');
    });

    it('should throw error when threshold would be invalid', async () => {
      // Update threshold to 2
      await prisma.treasury.update({
        where: { id: testTreasuryId },
        data: { threshold: 2 },
      });

      await expect(
        treasuryService.removeSigner(testTreasuryId, proposerAddress, adminAddress)
      ).rejects.toThrow('threshold');
    });
  });
});
