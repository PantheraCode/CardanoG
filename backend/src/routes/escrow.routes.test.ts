import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../app';
import { prisma } from '../db';
import { authService } from '../services';

describe('Escrow Routes', () => {
  const app = createApp();
  let authToken: string;
  let testUserId: string;
  const testWalletAddress =
    'addr_test1qz2fxv2umyhttkxyxp8x0dlpdt3k6cwng5pxj3jhsydzer3jcu5d8ps7zex2k2xt3uqxgjqnnj83ws8lhrn648jjxtwq2ytjqp';
  const payeeAddress =
    'addr_test1qpw0djgj0x59ngrjvqthn7enhvruxnsavsw5th63la3mjel3tkc974sr23jmlzgq5zda4gtv8k9cy38756r9y3qgmkqqjz6aa7';

  beforeAll(async () => {
    // Create test user
    const user = await prisma.user.create({
      data: {
        walletAddress: testWalletAddress,
        role: 'USER',
      },
    });
    testUserId = user.id;

    // Generate auth token
    const tokens = await authService.issueTokens(testWalletAddress);
    authToken = tokens.accessToken;
  });

  afterAll(async () => {
    // Cleanup test data
    await prisma.approval.deleteMany({
      where: {
        transaction: {
          from: testWalletAddress,
        },
      },
    });
    await prisma.transaction.deleteMany({
      where: { from: testWalletAddress },
    });
    await prisma.user.delete({
      where: { id: testUserId },
    });
  });

  beforeEach(async () => {
    // Clean up transactions and approvals before each test
    await prisma.approval.deleteMany({
      where: {
        transaction: {
          from: testWalletAddress,
        },
      },
    });
    await prisma.transaction.deleteMany({
      where: { from: testWalletAddress },
    });
  });

  describe('POST /api/escrow/create', () => {
    it('should create an escrow with valid parameters', async () => {
      const futureDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days from now

      const response = await request(app)
        .post('/api/escrow/create')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          payee: payeeAddress,
          amount: '100.0',
          asset: 'ADA',
          deadline: futureDate.toISOString(),
          approvers: [],
          requiredApprovals: 0,
        });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('escrowId');
      expect(response.body).toHaveProperty('unsignedTx');
      expect(response.body).toHaveProperty('fee');
      expect(response.body.fee).toHaveProperty('lovelace');
      expect(response.body.fee).toHaveProperty('ada');
      expect(response.body).toHaveProperty('escrow');
      expect(response.body.escrow.payer).toBe(testWalletAddress);
      expect(response.body.escrow.payee).toBe(payeeAddress);
    });

    it('should create an escrow with multi-sig approval', async () => {
      const futureDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
      const approver1 =
        'addr_test1qr5c3y7k8z9x0dlpdt3k6cwng5pxj3jhsydzer3jcu5d8ps7zex2k2xt3uqxgjqnnj83ws8lhrn648jjxtwq2ytjqp';
      const approver2 =
        'addr_test1qr8w0djgj0x59ngrjvqthn7enhvruxnsavsw5th63la3mjel3tkc974sr23jmlzgq5zda4gtv8k9cy38756r9y3qgmkqqjz6aa7';

      const response = await request(app)
        .post('/api/escrow/create')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          payee: payeeAddress,
          amount: '50.0',
          asset: 'ADA',
          deadline: futureDate.toISOString(),
          approvers: [approver1, approver2],
          requiredApprovals: 2,
        });

      expect(response.status).toBe(200);
      expect(response.body.escrow.approvers).toHaveLength(2);
      expect(response.body.escrow.requiredApprovals).toBe(2);
    });

    it('should reject deadline in the past', async () => {
      const pastDate = new Date(Date.now() - 24 * 60 * 60 * 1000); // 1 day ago

      const response = await request(app)
        .post('/api/escrow/create')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          payee: payeeAddress,
          amount: '100.0',
          asset: 'ADA',
          deadline: pastDate.toISOString(),
          approvers: [],
          requiredApprovals: 0,
        });

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe('INVALID_DEADLINE');
    });

    it('should reject required approvals exceeding approvers count', async () => {
      const futureDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
      const approver1 =
        'addr_test1qr5c3y7k8z9x0dlpdt3k6cwng5pxj3jhsydzer3jcu5d8ps7zex2k2xt3uqxgjqnnj83ws8lhrn648jjxtwq2ytjqp';

      const response = await request(app)
        .post('/api/escrow/create')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          payee: payeeAddress,
          amount: '100.0',
          asset: 'ADA',
          deadline: futureDate.toISOString(),
          approvers: [approver1],
          requiredApprovals: 2,
        });

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe('INVALID_APPROVALS');
    });

    it('should reject invalid payee address', async () => {
      const futureDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

      const response = await request(app)
        .post('/api/escrow/create')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          payee: 'invalid_address',
          amount: '100.0',
          asset: 'ADA',
          deadline: futureDate.toISOString(),
          approvers: [],
          requiredApprovals: 0,
        });

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should require authentication', async () => {
      const futureDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

      const response = await request(app).post('/api/escrow/create').send({
        payee: payeeAddress,
        amount: '100.0',
        asset: 'ADA',
        deadline: futureDate.toISOString(),
        approvers: [],
        requiredApprovals: 0,
      });

      expect(response.status).toBe(401);
      expect(response.body.error.code).toBe('UNAUTHORIZED');
    });
  });

  describe('POST /api/escrow/:id/approve', () => {
    it('should approve an escrow by authorized approver', async () => {
      // Create a test escrow transaction
      const futureDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
      const escrow = await prisma.transaction.create({
        data: {
          txHash: 'test_tx_hash_approve',
          type: 'ESCROW_LOCK',
          status: 'CONFIRMED',
          amount: '100.0',
          asset: 'ADA',
          from: testWalletAddress,
          to: payeeAddress,
          metadata: {
            escrowDatum: {
              payer: testWalletAddress,
              payee: payeeAddress,
              amount: '100000000',
              deadline: futureDate.getTime(),
              approvers: [testWalletAddress],
              requiredApprovals: 1,
              currentApprovals: [],
              status: 'PENDING',
            },
            scriptAddress: 'addr_test1wpnlxv2xv9a9ucvnvzqakwepzl9ltx7jzgm53av2e9ncv4sysemm8',
          },
        },
      });

      const response = await request(app)
        .post(`/api/escrow/${escrow.id}/approve`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          signature: 'test_signature_data',
        });

      expect(response.status).toBe(200);
      expect(response.body.message).toBe('Escrow approved successfully');
      expect(response.body.approval).toHaveProperty('id');
      expect(response.body.approval.approver).toBe(testWalletAddress);
      expect(response.body.escrow.currentApprovals).toBe(1);
      expect(response.body.escrow.thresholdMet).toBe(true);
    });

    it('should reject approval from unauthorized user', async () => {
      const futureDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
      const otherApprover =
        'addr_test1qr5c3y7k8z9x0dlpdt3k6cwng5pxj3jhsydzer3jcu5d8ps7zex2k2xt3uqxgjqnnj83ws8lhrn648jjxtwq2ytjqp';

      const escrow = await prisma.transaction.create({
        data: {
          txHash: 'test_tx_hash_unauthorized',
          type: 'ESCROW_LOCK',
          status: 'CONFIRMED',
          amount: '100.0',
          asset: 'ADA',
          from: testWalletAddress,
          to: payeeAddress,
          metadata: {
            escrowDatum: {
              payer: testWalletAddress,
              payee: payeeAddress,
              amount: '100000000',
              deadline: futureDate.getTime(),
              approvers: [otherApprover],
              requiredApprovals: 1,
              currentApprovals: [],
              status: 'PENDING',
            },
            scriptAddress: 'addr_test1wpnlxv2xv9a9ucvnvzqakwepzl9ltx7jzgm53av2e9ncv4sysemm8',
          },
        },
      });

      const response = await request(app)
        .post(`/api/escrow/${escrow.id}/approve`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          signature: 'test_signature_data',
        });

      expect(response.status).toBe(403);
      expect(response.body.error.code).toBe('FORBIDDEN');
    });

    it('should reject duplicate approval', async () => {
      const futureDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
      const escrow = await prisma.transaction.create({
        data: {
          txHash: 'test_tx_hash_duplicate',
          type: 'ESCROW_LOCK',
          status: 'CONFIRMED',
          amount: '100.0',
          asset: 'ADA',
          from: testWalletAddress,
          to: payeeAddress,
          metadata: {
            escrowDatum: {
              payer: testWalletAddress,
              payee: payeeAddress,
              amount: '100000000',
              deadline: futureDate.getTime(),
              approvers: [testWalletAddress],
              requiredApprovals: 1,
              currentApprovals: [],
              status: 'PENDING',
            },
            scriptAddress: 'addr_test1wpnlxv2xv9a9ucvnvzqakwepzl9ltx7jzgm53av2e9ncv4sysemm8',
          },
        },
      });

      // First approval
      await prisma.approval.create({
        data: {
          transactionId: escrow.id,
          approver: testWalletAddress,
          status: 'APPROVED',
          signature: 'first_signature',
        },
      });

      // Try to approve again
      const response = await request(app)
        .post(`/api/escrow/${escrow.id}/approve`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          signature: 'second_signature',
        });

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe('ALREADY_APPROVED');
    });

    it('should require authentication', async () => {
      const response = await request(app).post('/api/escrow/test-id/approve').send({
        signature: 'test_signature',
      });

      expect(response.status).toBe(401);
      expect(response.body.error.code).toBe('UNAUTHORIZED');
    });
  });

  describe('POST /api/escrow/:id/cancel', () => {
    it('should reject cancellation after deadline', async () => {
      const pastDate = new Date(Date.now() - 24 * 60 * 60 * 1000); // 1 day ago
      const escrow = await prisma.transaction.create({
        data: {
          txHash: 'test_tx_hash_past_deadline',
          type: 'ESCROW_LOCK',
          status: 'CONFIRMED',
          amount: '100.0',
          asset: 'ADA',
          from: testWalletAddress,
          to: payeeAddress,
          metadata: {
            escrowDatum: {
              payer: testWalletAddress,
              payee: payeeAddress,
              amount: '100000000',
              deadline: pastDate.getTime(),
              approvers: [],
              requiredApprovals: 0,
              currentApprovals: [],
              status: 'PENDING',
            },
            scriptAddress: 'addr_test1wpnlxv2xv9a9ucvnvzqakwepzl9ltx7jzgm53av2e9ncv4sysemm8',
          },
        },
      });

      const response = await request(app)
        .post(`/api/escrow/${escrow.id}/cancel`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe('DEADLINE_PASSED');
    });

    it('should reject cancellation by non-payer', async () => {
      const futureDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
      const otherPayer =
        'addr_test1qr5c3y7k8z9x0dlpdt3k6cwng5pxj3jhsydzer3jcu5d8ps7zex2k2xt3uqxgjqnnj83ws8lhrn648jjxtwq2ytjqp';

      const escrow = await prisma.transaction.create({
        data: {
          txHash: 'test_tx_hash_other_payer',
          type: 'ESCROW_LOCK',
          status: 'CONFIRMED',
          amount: '100.0',
          asset: 'ADA',
          from: otherPayer,
          to: payeeAddress,
          metadata: {
            escrowDatum: {
              payer: otherPayer,
              payee: payeeAddress,
              amount: '100000000',
              deadline: futureDate.getTime(),
              approvers: [],
              requiredApprovals: 0,
              currentApprovals: [],
              status: 'PENDING',
            },
            scriptAddress: 'addr_test1wpnlxv2xv9a9ucvnvzqakwepzl9ltx7jzgm53av2e9ncv4sysemm8',
          },
        },
      });

      const response = await request(app)
        .post(`/api/escrow/${escrow.id}/cancel`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(403);
      expect(response.body.error.code).toBe('FORBIDDEN');
    });

    it('should return 404 for non-existent escrow', async () => {
      const response = await request(app)
        .post('/api/escrow/non-existent-id/cancel')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(404);
      expect(response.body.error.code).toBe('NOT_FOUND');
    });

    it('should require authentication', async () => {
      const response = await request(app).post('/api/escrow/test-id/cancel');

      expect(response.status).toBe(401);
      expect(response.body.error.code).toBe('UNAUTHORIZED');
    });
  });
});
