import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../app';
import { prisma } from '../db';
import { authService } from '../services';

describe('Payroll Routes', () => {
  const app = createApp();
  let authToken: string;
  let testUserId: string;
  let testCompanyId: string;
  const testWalletAddress = 'addr_test1_payroll_routes_test';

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
        name: 'Test Payroll Company',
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
    await prisma.recurringSchedule.deleteMany({
      where: { companyId: testCompanyId },
    });
    await prisma.payrollBatch.deleteMany({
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
    // Clean up payroll batches before each test
    await prisma.recurringSchedule.deleteMany({
      where: { companyId: testCompanyId },
    });
    await prisma.payrollBatch.deleteMany({
      where: { companyId: testCompanyId },
    });
  });

  describe('POST /api/payroll/create', () => {
    it('should create a payroll batch', async () => {
      const response = await request(app)
        .post('/api/payroll/create')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          payPeriod: '2024-01',
          employees: [
            {
              address: 'addr_test1_employee1',
              amount: '100.000000',
              name: 'Employee 1',
            },
            {
              address: 'addr_test1_employee2',
              amount: '150.000000',
              name: 'Employee 2',
            },
          ],
          asset: 'ADA',
        });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('id');
      expect(response.body.payPeriod).toBe('2024-01');
      expect(response.body.totalAmount).toBe('250');
      expect(response.body.employeeCount).toBe(2);
      expect(response.body.status).toBe('DRAFT');
    });

    it('should reject empty employee list', async () => {
      const response = await request(app)
        .post('/api/payroll/create')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          payPeriod: '2024-01',
          employees: [],
          asset: 'ADA',
        });

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should reject invalid amount', async () => {
      const response = await request(app)
        .post('/api/payroll/create')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          payPeriod: '2024-01',
          employees: [
            {
              address: 'addr_test1_employee1',
              amount: '-100.000000',
            },
          ],
          asset: 'ADA',
        });

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should require authentication', async () => {
      const response = await request(app).post('/api/payroll/create').send({
        payPeriod: '2024-01',
        employees: [
          {
            address: 'addr_test1_employee1',
            amount: '100.000000',
          },
        ],
        asset: 'ADA',
      });

      expect(response.status).toBe(401);
    });
  });

  describe('GET /api/payroll/:id', () => {
    let batchId: string;

    beforeEach(async () => {
      const batch = await prisma.payrollBatch.create({
        data: {
          companyId: testCompanyId,
          payPeriod: '2024-01',
          totalAmount: '100.0',
          asset: 'ADA',
          status: 'DRAFT',
          employees: [{ address: 'addr_test1_emp', amount: '100.000000' }],
        },
      });
      batchId = batch.id;
    });

    it('should get payroll batch by ID', async () => {
      const response = await request(app)
        .get(`/api/payroll/${batchId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.id).toBe(batchId);
      expect(response.body.payPeriod).toBe('2024-01');
      expect(response.body.status).toBe('DRAFT');
    });

    it('should return 404 for non-existent batch', async () => {
      const response = await request(app)
        .get('/api/payroll/non-existent-id')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(404);
      expect(response.body.error.code).toBe('NOT_FOUND');
    });

    it('should require authentication', async () => {
      const response = await request(app).get(`/api/payroll/${batchId}`);

      expect(response.status).toBe(401);
    });
  });

  describe('GET /api/payroll/history', () => {
    beforeEach(async () => {
      // Create test batches
      await prisma.payrollBatch.createMany({
        data: [
          {
            companyId: testCompanyId,
            payPeriod: '2024-01',
            totalAmount: '100.0',
            asset: 'ADA',
            status: 'DRAFT',
            employees: [{ address: 'addr_test1_emp1', amount: '100.000000' }],
          },
          {
            companyId: testCompanyId,
            payPeriod: '2024-02',
            totalAmount: '200.0',
            asset: 'ADA',
            status: 'CONFIRMED',
            employees: [{ address: 'addr_test1_emp2', amount: '200.000000' }],
          },
        ],
      });
    });

    it('should return payroll history with pagination', async () => {
      const response = await request(app)
        .get('/api/payroll/history')
        .set('Authorization', `Bearer ${authToken}`)
        .query({ page: 1, limit: 10 });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('batches');
      expect(response.body).toHaveProperty('pagination');
      expect(Array.isArray(response.body.batches)).toBe(true);
      expect(response.body.batches.length).toBeGreaterThan(0);
    });

    it('should filter by status', async () => {
      const response = await request(app)
        .get('/api/payroll/history')
        .set('Authorization', `Bearer ${authToken}`)
        .query({ status: 'DRAFT' });

      expect(response.status).toBe(200);
      expect(response.body.batches.every((b: any) => b.status === 'DRAFT')).toBe(true);
    });

    it('should require authentication', async () => {
      const response = await request(app).get('/api/payroll/history');

      expect(response.status).toBe(401);
    });
  });

  describe('POST /api/payroll/:id/submit', () => {
    let batchId: string;

    beforeEach(async () => {
      const batch = await prisma.payrollBatch.create({
        data: {
          companyId: testCompanyId,
          payPeriod: '2024-01',
          totalAmount: '100.0',
          asset: 'ADA',
          status: 'DRAFT',
          employees: [{ address: 'addr_test1_emp', amount: '100.000000' }],
        },
      });
      batchId = batch.id;
    });

    it('should reject submission of confirmed batch', async () => {
      // Update batch to confirmed
      await prisma.payrollBatch.update({
        where: { id: batchId },
        data: { status: 'CONFIRMED' },
      });

      const response = await request(app)
        .post(`/api/payroll/${batchId}/submit`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe('INVALID_STATUS');
    });

    it('should return 404 for non-existent batch', async () => {
      const response = await request(app)
        .post('/api/payroll/non-existent-id/submit')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(404);
      expect(response.body.error.code).toBe('NOT_FOUND');
    });

    it('should require authentication', async () => {
      const response = await request(app).post(`/api/payroll/${batchId}/submit`);

      expect(response.status).toBe(401);
    });
  });

  describe('POST /api/payroll/schedule', () => {
    it('should create weekly recurring schedule', async () => {
      const response = await request(app)
        .post('/api/payroll/schedule')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          frequency: 'WEEKLY',
          dayOfWeek: 5,
          employees: [
            {
              address: 'addr_test1_emp',
              amount: '100.000000',
            },
          ],
          asset: 'ADA',
        });

      expect(response.status).toBe(201);
      expect(response.body.frequency).toBe('WEEKLY');
      expect(response.body.dayOfWeek).toBe(5);
      expect(response.body.active).toBe(true);
    });

    it('should create monthly recurring schedule', async () => {
      const response = await request(app)
        .post('/api/payroll/schedule')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          frequency: 'MONTHLY',
          dayOfMonth: 15,
          employees: [
            {
              address: 'addr_test1_emp',
              amount: '100.000000',
            },
          ],
          asset: 'ADA',
        });

      expect(response.status).toBe(201);
      expect(response.body.frequency).toBe('MONTHLY');
      expect(response.body.dayOfMonth).toBe(15);
    });

    it('should reject weekly schedule without dayOfWeek', async () => {
      const response = await request(app)
        .post('/api/payroll/schedule')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          frequency: 'WEEKLY',
          employees: [
            {
              address: 'addr_test1_emp',
              amount: '100.000000',
            },
          ],
          asset: 'ADA',
        });

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should require authentication', async () => {
      const response = await request(app).post('/api/payroll/schedule').send({
        frequency: 'WEEKLY',
        dayOfWeek: 5,
        employees: [
          {
            address: 'addr_test1_emp',
            amount: '100.000000',
          },
        ],
        asset: 'ADA',
      });

      expect(response.status).toBe(401);
    });
  });

  describe('GET /api/payroll/schedules', () => {
    beforeEach(async () => {
      await prisma.recurringSchedule.create({
        data: {
          companyId: testCompanyId,
          frequency: 'WEEKLY',
          dayOfWeek: 5,
          employees: [{ address: 'addr_test1_emp', amount: '100.000000' }],
          asset: 'ADA',
          active: true,
          nextRun: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        },
      });
    });

    it('should return recurring schedules', async () => {
      const response = await request(app)
        .get('/api/payroll/schedules')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('schedules');
      expect(Array.isArray(response.body.schedules)).toBe(true);
      expect(response.body.schedules.length).toBeGreaterThan(0);
    });

    it('should require authentication', async () => {
      const response = await request(app).get('/api/payroll/schedules');

      expect(response.status).toBe(401);
    });
  });

  describe('DELETE /api/payroll/schedule/:id', () => {
    let scheduleId: string;

    beforeEach(async () => {
      const schedule = await prisma.recurringSchedule.create({
        data: {
          companyId: testCompanyId,
          frequency: 'WEEKLY',
          dayOfWeek: 5,
          employees: [{ address: 'addr_test1_emp', amount: '100.000000' }],
          asset: 'ADA',
          active: true,
          nextRun: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        },
      });
      scheduleId = schedule.id;
    });

    it('should cancel recurring schedule', async () => {
      const response = await request(app)
        .delete(`/api/payroll/schedule/${scheduleId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.message).toContain('cancelled');
    });

    it('should require authentication', async () => {
      const response = await request(app).delete(`/api/payroll/schedule/${scheduleId}`);

      expect(response.status).toBe(401);
    });
  });
});
