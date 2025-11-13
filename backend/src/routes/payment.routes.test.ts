import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../app';
import { prisma } from '../db';
import { authService } from '../services';

describe('Payment Routes', () => {
  const app = createApp();
  let authToken: string;
  let testUserId: string;
  const testWalletAddress = 'addr_test1qz2fxv2umyhttkxyxp8x0dlpdt3k6cwng5pxj3jhsydzer3jcu5d8ps7zex2k2xt3uqxgjqnnj83ws8lhrn648jjxtwq2ytjqp';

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
    await prisma.transaction.deleteMany({
      where: { from: testWalletAddress },
    });
    await prisma.user.delete({
      where: { id: testUserId },
    });
  });

  beforeEach(async () => {
    // Clean up transactions before each test
    await prisma.transaction.deleteMany({
      where: { from: testWalletAddress },
    });
  });

  describe('POST /api/payments/estimate', () => {
    it('should estimate transaction fee', async () => {
      const response = await request(app)
        .post('/api/payments/estimate')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          recipient: 'addr_test1qz2fxv2umyhttkxyxp8x0dlpdt3k6cwng5pxj3jhsydzer3jcu5d8ps7zex2k2xt3uqxgjqnnj83ws8lhrn648jjxtwq2ytjqp',
          amount: '10.5',
          asset: 'ADA',
        });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('fee');
      expect(response.body.fee).toHaveProperty('lovelace');
      expect(response.body.fee).toHaveProperty('ada');
      expect(response.body).toHaveProperty('estimatedAt');
    });

    it('should reject invalid recipient address', async () => {
      const response = await request(app)
        .post('/api/payments/estimate')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          recipient: 'invalid_address',
          amount: '10.5',
          asset: 'ADA',
        });

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should reject negative amount', async () => {
      const response = await request(app)
        .post('/api/payments/estimate')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          recipient: 'addr_test1qz2fxv2umyhttkxyxp8x0dlpdt3k6cwng5pxj3jhsydzer3jcu5d8ps7zex2k2xt3uqxgjqnnj83ws8lhrn648jjxtwq2ytjqp',
          amount: '-5',
          asset: 'ADA',
        });

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should require authentication', async () => {
      const response = await request(app)
        .post('/api/payments/estimate')
        .send({
          recipient: 'addr_test1qz2fxv2umyhttkxyxp8x0dlpdt3k6cwng5pxj3jhsydzer3jcu5d8ps7zex2k2xt3uqxgjqnnj83ws8lhrn648jjxtwq2ytjqp',
          amount: '10.5',
          asset: 'ADA',
        });

      expect(response.status).toBe(401);
    });
  });

  describe('GET /api/payments/history', () => {
    beforeEach(async () => {
      // Create test transactions
      await prisma.transaction.createMany({
        data: [
          {
            txHash: 'test_hash_1',
            type: 'PAYMENT',
            status: 'CONFIRMED',
            amount: '10.5',
            asset: 'ADA',
            from: testWalletAddress,
            to: 'addr_test1qz2fxv2umyhttkxyxp8x0dlpdt3k6cwng5pxj3jhsydzer3jcu5d8ps7zex2k2xt3uqxgjqnnj83ws8lhrn648jjxtwq2ytjqp',
          },
          {
            txHash: 'test_hash_2',
            type: 'PAYMENT',
            status: 'PENDING',
            amount: '5.0',
            asset: 'ADA',
            from: testWalletAddress,
            to: 'addr_test1qz2fxv2umyhttkxyxp8x0dlpdt3k6cwng5pxj3jhsydzer3jcu5d8ps7zex2k2xt3uqxgjqnnj83ws8lhrn648jjxtwq2ytjqp',
          },
        ],
      });
    });

    it('should return transaction history with pagination', async () => {
      const response = await request(app)
        .get('/api/payments/history')
        .set('Authorization', `Bearer ${authToken}`)
        .query({ page: 1, limit: 10 });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('transactions');
      expect(response.body).toHaveProperty('pagination');
      expect(Array.isArray(response.body.transactions)).toBe(true);
      expect(response.body.transactions.length).toBeGreaterThan(0);
      expect(response.body.pagination.page).toBe(1);
      expect(response.body.pagination.limit).toBe(10);
    });

    it('should filter by status', async () => {
      const response = await request(app)
        .get('/api/payments/history')
        .set('Authorization', `Bearer ${authToken}`)
        .query({ status: 'CONFIRMED' });

      expect(response.status).toBe(200);
      expect(response.body.transactions.every((tx: any) => tx.status === 'CONFIRMED')).toBe(true);
    });

    it('should filter by type', async () => {
      const response = await request(app)
        .get('/api/payments/history')
        .set('Authorization', `Bearer ${authToken}`)
        .query({ type: 'PAYMENT' });

      expect(response.status).toBe(200);
      expect(response.body.transactions.every((tx: any) => tx.type === 'PAYMENT')).toBe(true);
    });

    it('should require authentication', async () => {
      const response = await request(app).get('/api/payments/history');

      expect(response.status).toBe(401);
    });
  });

  describe('GET /api/payments/:id', () => {
    let testTransactionId: string;

    beforeEach(async () => {
      const transaction = await prisma.transaction.create({
        data: {
          txHash: 'test_hash_detail',
          type: 'PAYMENT',
          status: 'CONFIRMED',
          amount: '15.0',
          asset: 'ADA',
          from: testWalletAddress,
          to: 'addr_test1qz2fxv2umyhttkxyxp8x0dlpdt3k6cwng5pxj3jhsydzer3jcu5d8ps7zex2k2xt3uqxgjqnnj83ws8lhrn648jjxtwq2ytjqp',
          blockHeight: 1000,
        },
      });
      testTransactionId = transaction.id;
    });

    it('should return transaction details by ID', async () => {
      const response = await request(app)
        .get(`/api/payments/${testTransactionId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('id', testTransactionId);
      expect(response.body).toHaveProperty('txHash');
      expect(response.body).toHaveProperty('status');
      expect(response.body).toHaveProperty('confirmations');
    });

    it('should return transaction details by hash', async () => {
      const response = await request(app)
        .get('/api/payments/test_hash_detail')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('txHash', 'test_hash_detail');
    });

    it('should return 404 for non-existent transaction', async () => {
      const response = await request(app)
        .get('/api/payments/non_existent_id')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(404);
      expect(response.body.error.code).toBe('NOT_FOUND');
    });

    it('should require authentication', async () => {
      const response = await request(app).get(`/api/payments/${testTransactionId}`);

      expect(response.status).toBe(401);
    });
  });

  describe('POST /api/payments/:id/cancel', () => {
    let testTransactionId: string;

    beforeEach(async () => {
      const transaction = await prisma.transaction.create({
        data: {
          txHash: '',
          type: 'PAYMENT',
          status: 'PENDING',
          amount: '20.0',
          asset: 'ADA',
          from: testWalletAddress,
          to: 'addr_test1qz2fxv2umyhttkxyxp8x0dlpdt3k6cwng5pxj3jhsydzer3jcu5d8ps7zex2k2xt3uqxgjqnnj83ws8lhrn648jjxtwq2ytjqp',
        },
      });
      testTransactionId = transaction.id;
    });

    it('should cancel pending transaction', async () => {
      const response = await request(app)
        .post(`/api/payments/${testTransactionId}/cancel`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.message).toBe('Transaction cancelled successfully');
      expect(response.body.transaction.status).toBe('CANCELLED');
    });

    it('should not cancel confirmed transaction', async () => {
      // Update transaction to confirmed
      await prisma.transaction.update({
        where: { id: testTransactionId },
        data: { status: 'CONFIRMED' },
      });

      const response = await request(app)
        .post(`/api/payments/${testTransactionId}/cancel`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe('INVALID_STATUS');
    });

    it('should return 404 for non-existent transaction', async () => {
      const response = await request(app)
        .post('/api/payments/non_existent_id/cancel')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(404);
    });

    it('should require authentication', async () => {
      const response = await request(app).post(`/api/payments/${testTransactionId}/cancel`);

      expect(response.status).toBe(401);
    });
  });
});
