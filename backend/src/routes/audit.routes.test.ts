import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { createApp } from '../app';
import { prisma } from '../db';
import { authService } from '../services';

const app = createApp();

describe('Audit Routes', () => {
  let adminToken: string;
  let adminUserId: string;
  let userToken: string;
  let userId: string;

  beforeAll(async () => {
    // Create admin user
    const adminWallet = 'addr_test1_admin_audit_test';
    const adminUser = await prisma.user.create({
      data: {
        walletAddress: adminWallet,
        role: 'ADMIN',
      },
    });
    adminUserId = adminUser.id;

    // Generate admin token
    const adminTokens = await authService.issueTokens(adminWallet);
    adminToken = adminTokens.accessToken;

    // Create regular user
    const userWallet = 'addr_test1_user_audit_test';
    const regularUser = await prisma.user.create({
      data: {
        walletAddress: userWallet,
        role: 'USER',
      },
    });
    userId = regularUser.id;

    // Generate user token
    const userTokens = await authService.issueTokens(userWallet);
    userToken = userTokens.accessToken;

    // Create some audit log entries
    await prisma.auditLog.createMany({
      data: [
        {
          userId: adminUserId,
          action: 'AUTH_VERIFY',
          resource: 'authentication',
          details: { method: 'POST', path: '/api/auth/verify' },
          ipAddress: '127.0.0.1',
          userAgent: 'test-agent',
        },
        {
          userId: userId,
          action: 'PAYMENT_SEND',
          resource: 'payment',
          details: { method: 'POST', path: '/api/payments/send', amount: '100' },
          ipAddress: '127.0.0.1',
          userAgent: 'test-agent',
        },
        {
          userId: userId,
          action: 'ESCROW_CREATE',
          resource: 'escrow',
          details: { method: 'POST', path: '/api/escrow/create' },
          ipAddress: '127.0.0.1',
          userAgent: 'test-agent',
        },
      ],
    });
  });

  afterAll(async () => {
    // Clean up test data
    await prisma.auditLog.deleteMany({
      where: {
        userId: {
          in: [adminUserId, userId],
        },
      },
    });
    await prisma.user.deleteMany({
      where: {
        id: {
          in: [adminUserId, userId],
        },
      },
    });
  });

  describe('GET /api/audit/logs', () => {
    it('should return audit logs for admin user', async () => {
      const response = await request(app)
        .get('/api/audit/logs')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('logs');
      expect(response.body).toHaveProperty('pagination');
      expect(Array.isArray(response.body.logs)).toBe(true);
      expect(response.body.logs.length).toBeGreaterThan(0);
      expect(response.body.pagination).toHaveProperty('page');
      expect(response.body.pagination).toHaveProperty('total');
    });

    it('should filter audit logs by action', async () => {
      const response = await request(app)
        .get('/api/audit/logs?action=PAYMENT_SEND')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body.logs).toBeDefined();
      expect(response.body.logs.every((log: any) => log.action === 'PAYMENT_SEND')).toBe(true);
    });

    it('should filter audit logs by resource', async () => {
      const response = await request(app)
        .get('/api/audit/logs?resource=escrow')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body.logs).toBeDefined();
      expect(response.body.logs.every((log: any) => log.resource === 'escrow')).toBe(true);
    });

    it('should filter audit logs by userId', async () => {
      const response = await request(app)
        .get(`/api/audit/logs?userId=${userId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body.logs).toBeDefined();
      expect(response.body.logs.every((log: any) => log.userId === userId)).toBe(true);
    });

    it('should paginate audit logs', async () => {
      const response = await request(app)
        .get('/api/audit/logs?page=1&limit=2')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body.logs.length).toBeLessThanOrEqual(2);
      expect(response.body.pagination.page).toBe(1);
      expect(response.body.pagination.limit).toBe(2);
    });

    it('should return 403 for non-admin user', async () => {
      const response = await request(app)
        .get('/api/audit/logs')
        .set('Authorization', `Bearer ${userToken}`)
        .expect(403);

      expect(response.body.error.code).toBe('FORBIDDEN');
    });

    it('should return 401 without authentication', async () => {
      await request(app).get('/api/audit/logs').expect(401);
    });

    it('should validate query parameters', async () => {
      const response = await request(app)
        .get('/api/audit/logs?page=invalid')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(400);

      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });
  });

  describe('GET /api/audit/actions', () => {
    it('should return list of distinct actions for admin', async () => {
      const response = await request(app)
        .get('/api/audit/actions')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('actions');
      expect(Array.isArray(response.body.actions)).toBe(true);
      expect(response.body.actions.length).toBeGreaterThan(0);
    });

    it('should return 403 for non-admin user', async () => {
      await request(app)
        .get('/api/audit/actions')
        .set('Authorization', `Bearer ${userToken}`)
        .expect(403);
    });
  });

  describe('GET /api/audit/resources', () => {
    it('should return list of distinct resources for admin', async () => {
      const response = await request(app)
        .get('/api/audit/resources')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('resources');
      expect(Array.isArray(response.body.resources)).toBe(true);
      expect(response.body.resources.length).toBeGreaterThan(0);
    });

    it('should return 403 for non-admin user', async () => {
      await request(app)
        .get('/api/audit/resources')
        .set('Authorization', `Bearer ${userToken}`)
        .expect(403);
    });
  });
});
