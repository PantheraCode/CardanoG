import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../app';
import { prisma } from '../db';
import { authService } from '../services';

describe('Treasury Routes', () => {
  const app = createApp();
  let authToken: string;
  let testUserId: string;
  let testCompanyId: string;
  let testTreasuryId: string;
  const testWalletAddress = 'addr_test1_treasury_routes_test';
  const approverAddress = 'addr_test1_treasury_approver';

  beforeAll(async () => {
    // Create test user
    const user = await prisma.user.create({
      data: {
        walletAddress: testWalletAddress,
        role: 'COMPANY',
      },
    });
    testUserId = user.id;

    // Create test company
    const company = await prisma.company.create({
      data: {
        name: 'Test Treasury Company',
        walletAddress: testWalletAddress,
        ownerId: testUserId,
      },
    });
    testCompanyId = company.id;

    // Generate auth token
    const tokens = await authService.issueTokens(testWalletAddress);
    authToken = tokens.accessToken;
  });

  afterAll(async () => {
    // Cleanup test data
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

  describe('POST /api/treasury/create', () => {
    it('should create a treasury', async () => {
      const response = await request(app)
        .post('/api/treasury/create')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          signers: [
            {
              address: testWalletAddress,
              role: 'ADMIN',
            },
            {
              address: approverAddress,
              role: 'APPROVER',
            },
          ],
          threshold: 2,
        });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('id');
      expect(response.body.threshold).toBe(2);
      expect(response.body.signers).toHaveLength(2);
      expect(response.body).toHaveProperty('scriptAddress');

      testTreasuryId = response.body.id;
    });

    it('should create treasury with spending limit', async () => {
      const response = await request(app)
        .post('/api/treasury/create')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          signers: [
            {
              address: testWalletAddress,
              role: 'ADMIN',
            },
          ],
          threshold: 1,
          spendingLimit: '1000.000000',
          timeWindow: 86400,
        });

      expect(response.status).toBe(201);
      expect(response.body.spendingLimit).toBeDefined();
      expect(response.body.timeWindow).toBe(86400);
    });

    it('should reject invalid threshold', async () => {
      const response = await request(app)
        .post('/api/treasury/create')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          signers: [
            {
              address: testWalletAddress,
              role: 'ADMIN',
            },
          ],
          threshold: 0,
        });

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should reject treasury without admin', async () => {
      const response = await request(app)
        .post('/api/treasury/create')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          signers: [
            {
              address: testWalletAddress,
              role: 'APPROVER',
            },
          ],
          threshold: 1,
        });

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should require authentication', async () => {
      const response = await request(app).post('/api/treasury/create').send({
        signers: [
          {
            address: testWalletAddress,
            role: 'ADMIN',
          },
        ],
        threshold: 1,
      });

      expect(response.status).toBe(401);
    });
  });

  describe('GET /api/treasury/:id', () => {
    beforeEach(async () => {
      const treasury = await prisma.treasury.create({
        data: {
          companyId: testCompanyId,
          scriptAddress: 'addr_test1_treasury_script',
          signers: [
            {
              address: testWalletAddress,
              role: 'ADMIN',
            },
          ],
          threshold: 1,
        },
      });
      testTreasuryId = treasury.id;
    });

    it('should get treasury details', async () => {
      const response = await request(app)
        .get(`/api/treasury/${testTreasuryId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.id).toBe(testTreasuryId);
      expect(response.body.threshold).toBe(1);
    });

    it('should return 404 for non-existent treasury', async () => {
      const response = await request(app)
        .get('/api/treasury/non-existent-id')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(404);
      expect(response.body.error.code).toBe('NOT_FOUND');
    });

    it('should require authentication', async () => {
      const response = await request(app).get(`/api/treasury/${testTreasuryId}`);

      expect(response.status).toBe(401);
    });
  });

  describe('POST /api/treasury/:id/propose', () => {
    beforeEach(async () => {
      const treasury = await prisma.treasury.create({
        data: {
          companyId: testCompanyId,
          scriptAddress: 'addr_test1_treasury_script',
          signers: [
            {
              address: testWalletAddress,
              role: 'ADMIN',
            },
          ],
          threshold: 1,
        },
      });
      testTreasuryId = treasury.id;
    });

    it('should create a proposal', async () => {
      const response = await request(app)
        .post(`/api/treasury/${testTreasuryId}/propose`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          recipient: 'addr_test1_recipient',
          amount: '50.000000',
          asset: 'lovelace',
          description: 'Test proposal',
        });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('id');
      expect(response.body.recipient).toBe('addr_test1_recipient');
      expect(response.body.amount).toBe('50');
      expect(response.body.status).toBe('PENDING');
    });

    it('should reject invalid amount', async () => {
      const response = await request(app)
        .post(`/api/treasury/${testTreasuryId}/propose`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          recipient: 'addr_test1_recipient',
          amount: '-50.000000',
          asset: 'lovelace',
        });

      expect(response.status).toBe(500);
    });

    it('should return 404 for non-existent treasury', async () => {
      const response = await request(app)
        .post('/api/treasury/non-existent-id/propose')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          recipient: 'addr_test1_recipient',
          amount: '50.000000',
          asset: 'lovelace',
        });

      expect(response.status).toBe(404);
      expect(response.body.error.code).toBe('NOT_FOUND');
    });

    it('should require authentication', async () => {
      const response = await request(app)
        .post(`/api/treasury/${testTreasuryId}/propose`)
        .send({
          recipient: 'addr_test1_recipient',
          amount: '50.000000',
          asset: 'lovelace',
        });

      expect(response.status).toBe(401);
    });
  });

  describe('POST /api/treasury/proposal/:proposalId/approve', () => {
    let proposalId: string;

    beforeEach(async () => {
      const treasury = await prisma.treasury.create({
        data: {
          companyId: testCompanyId,
          scriptAddress: 'addr_test1_treasury_script',
          signers: [
            {
              address: testWalletAddress,
              role: 'ADMIN',
            },
          ],
          threshold: 1,
        },
      });
      testTreasuryId = treasury.id;

      const proposal = await prisma.proposal.create({
        data: {
          treasuryId: testTreasuryId,
          proposer: testWalletAddress,
          recipient: 'addr_test1_recipient',
          amount: '50.0',
          asset: 'lovelace',
          status: 'PENDING',
        },
      });
      proposalId = proposal.id;
    });

    it('should approve a proposal', async () => {
      const response = await request(app)
        .post(`/api/treasury/proposal/${proposalId}/approve`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          signature: 'test_signature',
        });

      expect(response.status).toBe(200);
      expect(response.body.message).toContain('approved');
      expect(response.body.approvalCount).toBe(1);
    });

    it('should reject duplicate approval', async () => {
      // First approval
      await request(app)
        .post(`/api/treasury/proposal/${proposalId}/approve`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          signature: 'test_signature',
        });

      // Second approval
      const response = await request(app)
        .post(`/api/treasury/proposal/${proposalId}/approve`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          signature: 'test_signature',
        });

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe('ALREADY_APPROVED');
    });

    it('should return 404 for non-existent proposal', async () => {
      const response = await request(app)
        .post('/api/treasury/proposal/non-existent-id/approve')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          signature: 'test_signature',
        });

      expect(response.status).toBe(404);
      expect(response.body.error.code).toBe('NOT_FOUND');
    });

    it('should require authentication', async () => {
      const response = await request(app)
        .post(`/api/treasury/proposal/${proposalId}/approve`)
        .send({
          signature: 'test_signature',
        });

      expect(response.status).toBe(401);
    });
  });

  describe('GET /api/treasury/:id/pending', () => {
    beforeEach(async () => {
      const treasury = await prisma.treasury.create({
        data: {
          companyId: testCompanyId,
          scriptAddress: 'addr_test1_treasury_script',
          signers: [
            {
              address: testWalletAddress,
              role: 'ADMIN',
            },
          ],
          threshold: 1,
        },
      });
      testTreasuryId = treasury.id;

      // Create test proposals
      await prisma.proposal.createMany({
        data: [
          {
            treasuryId: testTreasuryId,
            proposer: testWalletAddress,
            recipient: 'addr_test1_recipient1',
            amount: '50.0',
            asset: 'lovelace',
            status: 'PENDING',
          },
          {
            treasuryId: testTreasuryId,
            proposer: testWalletAddress,
            recipient: 'addr_test1_recipient2',
            amount: '75.0',
            asset: 'lovelace',
            status: 'PENDING',
          },
        ],
      });
    });

    it('should return pending proposals', async () => {
      const response = await request(app)
        .get(`/api/treasury/${testTreasuryId}/pending`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('proposals');
      expect(Array.isArray(response.body.proposals)).toBe(true);
      expect(response.body.proposals.length).toBe(2);
    });

    it('should return 404 for non-existent treasury', async () => {
      const response = await request(app)
        .get('/api/treasury/non-existent-id/pending')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(404);
      expect(response.body.error.code).toBe('NOT_FOUND');
    });

    it('should require authentication', async () => {
      const response = await request(app).get(`/api/treasury/${testTreasuryId}/pending`);

      expect(response.status).toBe(401);
    });
  });

  describe('POST /api/treasury/proposal/:proposalId/execute', () => {
    let proposalId: string;

    beforeEach(async () => {
      const treasury = await prisma.treasury.create({
        data: {
          companyId: testCompanyId,
          scriptAddress: 'addr_test1_treasury_script',
          signers: [
            {
              address: testWalletAddress,
              role: 'ADMIN',
            },
          ],
          threshold: 1,
        },
      });
      testTreasuryId = treasury.id;

      const proposal = await prisma.proposal.create({
        data: {
          treasuryId: testTreasuryId,
          proposer: testWalletAddress,
          recipient: 'addr_test1_recipient',
          amount: '50.0',
          asset: 'lovelace',
          status: 'APPROVED',
        },
      });
      proposalId = proposal.id;

      // Add approval
      await prisma.approval.create({
        data: {
          proposalId,
          approver: testWalletAddress,
          status: 'APPROVED',
        },
      });
    });

    it('should reject execution of pending proposal', async () => {
      // Update to pending
      await prisma.proposal.update({
        where: { id: proposalId },
        data: { status: 'PENDING' },
      });

      const response = await request(app)
        .post(`/api/treasury/proposal/${proposalId}/execute`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe('INVALID_STATUS');
    });

    it('should return 404 for non-existent proposal', async () => {
      const response = await request(app)
        .post('/api/treasury/proposal/non-existent-id/execute')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(404);
      expect(response.body.error.code).toBe('NOT_FOUND');
    });

    it('should require authentication', async () => {
      const response = await request(app).post(
        `/api/treasury/proposal/${proposalId}/execute`
      );

      expect(response.status).toBe(401);
    });
  });
});
