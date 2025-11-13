import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import { payrollService } from './payroll.service';
import { prisma } from '../db';

describe('PayrollService', () => {
  let testCompanyId: string;
  let testUserId: string;

  beforeAll(async () => {
    // Create test user
    const user = await prisma.user.create({
      data: {
        walletAddress: 'addr_test1_payroll_test_' + Date.now(),
        role: 'COMPANY',
      },
    });
    testUserId = user.id;

    // Create test company
    const company = await prisma.company.create({
      data: {
        name: 'Test Payroll Company',
        walletAddress: 'addr_test1_company_' + Date.now(),
        ownerId: testUserId,
      },
    });
    testCompanyId = company.id;
  });

  afterAll(async () => {
    // Clean up test data
    await prisma.payrollBatch.deleteMany({
      where: { companyId: testCompanyId },
    });
    await prisma.recurringSchedule.deleteMany({
      where: { companyId: testCompanyId },
    });
    await prisma.company.delete({
      where: { id: testCompanyId },
    });
    await prisma.user.delete({
      where: { id: testUserId },
    });
  });

  describe('createBatch', () => {
    it('should create a payroll batch with valid data', async () => {
      const employees = [
        {
          address: 'addr_test1_employee1',
          amount: '100.000000',
          name: 'Employee 1',
        },
        {
          address: 'addr_test1_employee2',
          amount: '150.500000',
          name: 'Employee 2',
        },
      ];

      const batch = await payrollService.createBatch(
        testCompanyId,
        '2024-01-01 to 2024-01-15',
        employees,
        'ADA'
      );

      expect(batch).toBeDefined();
      expect(batch.companyId).toBe(testCompanyId);
      expect(batch.status).toBe('DRAFT');
      expect(batch.totalAmount.toString()).toBe('250.5');
      expect(batch.asset).toBe('ADA');
      expect((batch.employees as any).length).toBe(2);
    });

    it('should throw error for invalid company', async () => {
      const employees = [
        {
          address: 'addr_test1_employee1',
          amount: '100.000000',
        },
      ];

      await expect(
        payrollService.createBatch('invalid-company-id', '2024-01-01 to 2024-01-15', employees)
      ).rejects.toThrow('Company not found');
    });

    it('should throw error for empty employee list', async () => {
      await expect(
        payrollService.createBatch(testCompanyId, '2024-01-01 to 2024-01-15', [])
      ).rejects.toThrow('At least one employee is required');
    });
  });

  describe('importFromCSV', () => {
    it('should import payroll data from CSV', async () => {
      const csvData = `address,amount,name
addr_test1_csv_emp1,100.50,CSV Employee 1
addr_test1_csv_emp2,200.75,CSV Employee 2`;

      const batch = await payrollService.importFromCSV(
        testCompanyId,
        csvData,
        '2024-02-01 to 2024-02-15'
      );

      expect(batch).toBeDefined();
      expect(batch.status).toBe('DRAFT');
      expect((batch.employees as any).length).toBe(2);
      expect(batch.totalAmount.toString()).toBe('301.25');
    });

    it('should handle CSV without header', async () => {
      const csvData = `addr_test1_no_header1,50.00,No Header 1
addr_test1_no_header2,75.00,No Header 2`;

      const batch = await payrollService.importFromCSV(
        testCompanyId,
        csvData,
        '2024-03-01 to 2024-03-15'
      );

      expect(batch).toBeDefined();
      expect((batch.employees as any).length).toBe(2);
    });

    it('should throw error for invalid CSV format', async () => {
      const csvData = `invalid_line_with_one_column`;

      await expect(
        payrollService.importFromCSV(testCompanyId, csvData, '2024-04-01 to 2024-04-15')
      ).rejects.toThrow('Invalid CSV format');
    });
  });

  describe('scheduleRecurring', () => {
    it('should create a weekly recurring schedule', async () => {
      const employees = [
        {
          address: 'addr_test1_recurring1',
          amount: '100.000000',
        },
      ];

      const schedule = await payrollService.scheduleRecurring(testCompanyId, {
        frequency: 'WEEKLY',
        dayOfWeek: 5, // Friday
        employees,
        asset: 'ADA',
      });

      expect(schedule).toBeDefined();
      expect(schedule.frequency).toBe('WEEKLY');
      expect(schedule.dayOfWeek).toBe(5);
      expect(schedule.active).toBe(true);
      expect(schedule.nextRun).toBeInstanceOf(Date);
    });

    it('should create a monthly recurring schedule', async () => {
      const employees = [
        {
          address: 'addr_test1_recurring2',
          amount: '200.000000',
        },
      ];

      const schedule = await payrollService.scheduleRecurring(testCompanyId, {
        frequency: 'MONTHLY',
        dayOfMonth: 15,
        employees,
        asset: 'ADA',
      });

      expect(schedule).toBeDefined();
      expect(schedule.frequency).toBe('MONTHLY');
      expect(schedule.dayOfMonth).toBe(15);
      expect(schedule.active).toBe(true);
    });

    it('should throw error for weekly schedule without dayOfWeek', async () => {
      const employees = [
        {
          address: 'addr_test1_recurring3',
          amount: '100.000000',
        },
      ];

      await expect(
        payrollService.scheduleRecurring(testCompanyId, {
          frequency: 'WEEKLY',
          employees,
          asset: 'ADA',
        })
      ).rejects.toThrow('dayOfWeek is required');
    });
  });

  describe('getBatches', () => {
    beforeEach(async () => {
      // Create some test batches
      await payrollService.createBatch(
        testCompanyId,
        '2024-05-01 to 2024-05-15',
        [{ address: 'addr_test1_batch1', amount: '100.000000' }],
        'ADA'
      );
    });

    it('should retrieve payroll batches with pagination', async () => {
      const result = await payrollService.getBatches(testCompanyId, {
        page: 1,
        limit: 10,
      });

      expect(result).toBeDefined();
      expect(result.batches).toBeInstanceOf(Array);
      expect(result.total).toBeGreaterThan(0);
      expect(result.page).toBe(1);
      expect(result.totalPages).toBeGreaterThanOrEqual(1);
    });

    it('should filter batches by status', async () => {
      const result = await payrollService.getBatches(testCompanyId, {
        status: 'DRAFT',
      });

      expect(result.batches.every((b) => b.status === 'DRAFT')).toBe(true);
    });
  });
});
