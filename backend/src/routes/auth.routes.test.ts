import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { createApp } from '../app';
import { connectRedis, disconnectRedis } from '../cache';
import { prisma } from '../db';

describe('Auth Routes', () => {
  const app = createApp();
  const testWalletAddress = 'addr_test1_auth_routes_test';

  beforeAll(async () => {
    await connectRedis();
  });

  afterAll(async () => {
    // Clean up test data
    await prisma.user.deleteMany({
      where: { walletAddress: testWalletAddress },
    });
    await disconnectRedis();
  });

  describe('POST /api/auth/challenge', () => {
    it('should generate a challenge', async () => {
      const response = await request(app)
        .post('/api/auth/challenge')
        .send({ walletAddress: testWalletAddress });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('challenge');
      expect(response.body).toHaveProperty('expiresAt');
      expect(response.body.challenge).toContain('CardanoPay Authentication');
      expect(response.body.challenge).toContain(testWalletAddress);
    });

    it('should reject empty wallet address', async () => {
      const response = await request(app)
        .post('/api/auth/challenge')
        .send({ walletAddress: '' });

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should reject missing wallet address', async () => {
      const response = await request(app).post('/api/auth/challenge').send({});

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });
  });

  describe('POST /api/auth/verify', () => {
    it('should reject invalid signature', async () => {
      const response = await request(app).post('/api/auth/verify').send({
        walletAddress: testWalletAddress,
        signature: '0'.repeat(128),
        challenge: 'test_challenge',
      });

      expect(response.status).toBe(401);
      expect(response.body.error.code).toBe('INVALID_SIGNATURE');
    });

    it('should reject short signature', async () => {
      const response = await request(app).post('/api/auth/verify').send({
        walletAddress: testWalletAddress,
        signature: 'short',
        challenge: 'test_challenge',
      });

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should reject missing fields', async () => {
      const response = await request(app).post('/api/auth/verify').send({
        walletAddress: testWalletAddress,
      });

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });
  });

  describe('POST /api/auth/refresh', () => {
    it('should reject invalid refresh token', async () => {
      const response = await request(app)
        .post('/api/auth/refresh')
        .send({ refreshToken: 'invalid_token' });

      expect(response.status).toBe(401);
      expect(response.body.error.code).toBe('INVALID_REFRESH_TOKEN');
    });

    it('should reject missing refresh token', async () => {
      const response = await request(app).post('/api/auth/refresh').send({});

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });
  });

  describe('POST /api/auth/logout', () => {
    it('should require authentication', async () => {
      const response = await request(app).post('/api/auth/logout').send({});

      expect(response.status).toBe(401);
    });
  });

  describe('GET /api/auth/me', () => {
    it('should require authentication', async () => {
      const response = await request(app).get('/api/auth/me');

      expect(response.status).toBe(401);
    });
  });
});
