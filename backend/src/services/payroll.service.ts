import { prisma } from '../db';
import { cardanoService } from './cardano.service';
import { PayrollDatum, PayrollStatus, PayrollEntry as ContractPayrollEntry } from '@cardanopay/shared';
import { Decimal } from '@prisma/client/runtime/library';

/**
 * Employee entry for payroll batch
 */
export interface PayrollEmployee {
  address: string;
  amount: string;
  name?: string;
}

/**
 * Recurring schedule configuration
 */
export interface RecurringScheduleConfig {
  frequency: 'WEEKLY' | 'BIWEEKLY' | 'MONTHLY';
  dayOfWeek?: number; // 0-6 for weekly
  dayOfMonth?: number; // 1-31 for monthly
  employees: PayrollEmployee[];
  asset: string;
}

/**
 * Payroll Service
 * Handles payroll batch creation, CSV import, submission, and recurring schedules
 */
export class PayrollService {
  /**
   * Create a new payroll batch
   */
  async createBatch(
    companyId: string,
    payPeriod: string,
    employees: PayrollEmployee[],
    asset: string = 'ADA'
  ): Promise<any> {
    // Validate company exists
    const company = await prisma.company.findUnique({
      where: { id: companyId },
    });

    if (!company) {
      throw new Error('Company not found');
    }

    // Validate employees
    if (!employees || employees.length === 0) {
      throw new Error('At least one employee is required');
    }

    // Validate all addresses and amounts
    for (const employee of employees) {
      if (!employee.address || employee.address.trim() === '') {
        throw new Error('Employee address is required');
      }

      const amount = parseFloat(employee.amount);
      if (isNaN(amount) || amount <= 0) {
        throw new Error(`Invalid amount for employee ${employee.address}`);
      }
    }

    // Calculate total amount with precision
    const totalAmount = employees.reduce((sum, emp) => {
      return sum + parseFloat(emp.amount);
    }, 0);

    // Create payroll batch record
    const batch = await prisma.payrollBatch.create({
      data: {
        companyId,
        payPeriod,
        totalAmount: new Decimal(totalAmount.toFixed(6)),
        asset,
        status: 'DRAFT',
        employees: employees as any, // Store as JSON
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

    return batch;
  }

  /**
   * Import payroll data from CSV
   * Expected CSV format: address,amount,name (header optional)
   */
  async importFromCSV(companyId: string, csvData: string, payPeriod: string): Promise<any> {
    // Validate company exists
    const company = await prisma.company.findUnique({
      where: { id: companyId },
    });

    if (!company) {
      throw new Error('Company not found');
    }

    // Parse CSV data
    const lines = csvData.trim().split('\n');
    if (lines.length === 0) {
      throw new Error('CSV file is empty');
    }

    const employees: PayrollEmployee[] = [];
    let startIndex = 0;

    // Check if first line is header
    const firstLine = lines[0].toLowerCase();
    if (firstLine.includes('address') && firstLine.includes('amount')) {
      startIndex = 1; // Skip header
    }

    // Parse employee data
    for (let i = startIndex; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue; // Skip empty lines

      const parts = line.split(',').map((p) => p.trim());
      if (parts.length < 2) {
        throw new Error(`Invalid CSV format at line ${i + 1}: expected at least 2 columns`);
      }

      const [address, amountStr, name] = parts;

      // Validate address format (basic check)
      if (!address || address.length < 10) {
        throw new Error(`Invalid address at line ${i + 1}`);
      }

      // Validate amount
      const amount = parseFloat(amountStr);
      if (isNaN(amount) || amount <= 0) {
        throw new Error(`Invalid amount at line ${i + 1}: ${amountStr}`);
      }

      employees.push({
        address,
        amount: amount.toFixed(6),
        name: name || undefined,
      });
    }

    if (employees.length === 0) {
      throw new Error('No valid employee data found in CSV');
    }

    // Create batch using the parsed data
    return this.createBatch(companyId, payPeriod, employees);
  }

  /**
   * Submit payroll batch to blockchain
   */
  async submitBatch(batchId: string, companyWalletAddress: string): Promise<string> {
    // Get batch with company info
    const batch = await prisma.payrollBatch.findUnique({
      where: { id: batchId },
      include: {
        company: true,
      },
    });

    if (!batch) {
      throw new Error('Payroll batch not found');
    }

    // Verify company authorization
    if (batch.company.walletAddress !== companyWalletAddress) {
      throw new Error('Unauthorized: You do not own this payroll batch');
    }

    // Check batch status
    if (batch.status !== 'DRAFT' && batch.status !== 'PENDING') {
      throw new Error(`Cannot submit batch with status: ${batch.status}`);
    }

    // Parse employees from JSON
    const employees = batch.employees as any as PayrollEmployee[];

    // Convert to contract format
    const contractEmployees: ContractPayrollEntry[] = employees.map((emp) => ({
      address: emp.address,
      amount: BigInt(Math.floor(parseFloat(emp.amount) * 1_000_000)), // Convert to lovelace
    }));

    // Build payroll datum
    const datum: PayrollDatum = {
      company: batch.company.walletAddress,
      employees: contractEmployees,
      payPeriod: batch.payPeriod,
      totalAmount: BigInt(Math.floor(parseFloat(batch.totalAmount.toString()) * 1_000_000)),
      tokenPolicy: batch.asset === 'ADA' ? 'lovelace' : batch.asset,
      status: PayrollStatus.Pending,
    };

    // Build transaction (this locks funds in the payroll contract)
    // Note: In production, this would use the actual deployed script address
    const scriptAddress = 'addr_test1...'; // Placeholder - will be replaced with actual script address

    const txComplete = await cardanoService.buildPayrollTx(
      batch.company.walletAddress,
      scriptAddress,
      datum,
      datum.tokenPolicy
    );

    // Update batch status to PENDING (waiting for wallet signature)
    await prisma.payrollBatch.update({
      where: { id: batchId },
      data: {
        status: 'PENDING',
        updatedAt: new Date(),
      },
    });

    // Return unsigned transaction for wallet signing
    // The actual submission will happen after the user signs
    return txComplete.toString();
  }

  /**
   * Approve payroll batch (for multi-sig workflows)
   */
  async approveBatch(
    batchId: string,
    approverAddress: string,
    signature?: string
  ): Promise<void> {
    // Get batch
    const batch = await prisma.payrollBatch.findUnique({
      where: { id: batchId },
      include: {
        company: {
          select: {
            multiSigConfig: true,
          },
        },
        approvals: true,
      },
    });

    if (!batch) {
      throw new Error('Payroll batch not found');
    }

    // Check if batch is in a state that can be approved
    if (batch.status !== 'PENDING' && batch.status !== 'DRAFT') {
      throw new Error(`Cannot approve batch with status: ${batch.status}`);
    }

    // Verify approver is authorized (if multi-sig is configured)
    if (batch.company.multiSigConfig) {
      const config = batch.company.multiSigConfig as any;
      const authorizedApprovers = config.approvers || [];

      if (!authorizedApprovers.includes(approverAddress)) {
        throw new Error('Unauthorized: You are not an authorized approver');
      }
    }

    // Check if already approved by this approver
    const existingApproval = batch.approvals.find((a) => a.approver === approverAddress);
    if (existingApproval) {
      throw new Error('You have already approved this batch');
    }

    // Create approval record
    await prisma.approval.create({
      data: {
        payrollId: batchId,
        approver: approverAddress,
        status: 'APPROVED',
        signature: signature || null,
        timestamp: new Date(),
      },
    });

    // Check if threshold is met
    if (batch.company.multiSigConfig) {
      const config = batch.company.multiSigConfig as any;
      const threshold = config.threshold || 1;
      const currentApprovals = batch.approvals.length + 1; // +1 for the new approval

      if (currentApprovals >= threshold) {
        // Update batch status to APPROVED
        await prisma.payrollBatch.update({
          where: { id: batchId },
          data: {
            status: 'APPROVED',
            updatedAt: new Date(),
          },
        });
      }
    }
  }

  /**
   * Get payroll batch by ID
   */
  async getBatch(batchId: string): Promise<any> {
    const batch = await prisma.payrollBatch.findUnique({
      where: { id: batchId },
      include: {
        company: {
          select: {
            id: true,
            name: true,
            walletAddress: true,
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

    if (!batch) {
      throw new Error('Payroll batch not found');
    }

    return batch;
  }

  /**
   * Get payroll batches for a company with pagination and filtering
   */
  async getBatches(
    companyId: string,
    options: {
      page?: number;
      limit?: number;
      status?: string;
    } = {}
  ): Promise<{ batches: any[]; total: number; page: number; totalPages: number }> {
    const page = options.page || 1;
    const limit = options.limit || 50;
    const skip = (page - 1) * limit;

    const where: any = { companyId };
    if (options.status) {
      where.status = options.status;
    }

    const [batches, total] = await Promise.all([
      prisma.payrollBatch.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        include: {
          company: {
            select: {
              id: true,
              name: true,
              walletAddress: true,
            },
          },
          approvals: {
            select: {
              id: true,
              approver: true,
              status: true,
            },
          },
        },
      }),
      prisma.payrollBatch.count({ where }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      batches,
      total,
      page,
      totalPages,
    };
  }

  /**
   * Schedule recurring payroll
   */
  async scheduleRecurring(
    companyId: string,
    config: RecurringScheduleConfig
  ): Promise<any> {
    // Validate company exists
    const company = await prisma.company.findUnique({
      where: { id: companyId },
    });

    if (!company) {
      throw new Error('Company not found');
    }

    // Validate frequency-specific parameters
    if (config.frequency === 'WEEKLY' && config.dayOfWeek === undefined) {
      throw new Error('dayOfWeek is required for weekly frequency');
    }

    if (config.frequency === 'MONTHLY' && config.dayOfMonth === undefined) {
      throw new Error('dayOfMonth is required for monthly frequency');
    }

    // Validate employees
    if (!config.employees || config.employees.length === 0) {
      throw new Error('At least one employee is required');
    }

    // Calculate next execution time
    const nextRun = this.calculateNextRun(config.frequency, config.dayOfWeek, config.dayOfMonth);

    // Create recurring schedule
    const schedule = await prisma.recurringSchedule.create({
      data: {
        companyId,
        frequency: config.frequency,
        dayOfWeek: config.dayOfWeek || null,
        dayOfMonth: config.dayOfMonth || null,
        employees: config.employees as any,
        asset: config.asset,
        active: true,
        nextRun,
      },
    });

    return schedule;
  }

  /**
   * Cancel recurring schedule
   */
  async cancelSchedule(scheduleId: string, companyId: string): Promise<void> {
    const schedule = await prisma.recurringSchedule.findUnique({
      where: { id: scheduleId },
    });

    if (!schedule) {
      throw new Error('Schedule not found');
    }

    if (schedule.companyId !== companyId) {
      throw new Error('Unauthorized: You do not own this schedule');
    }

    await prisma.recurringSchedule.update({
      where: { id: scheduleId },
      data: {
        active: false,
        updatedAt: new Date(),
      },
    });
  }

  /**
   * Process due recurring schedules
   * This should be called by a background job
   */
  async processDueSchedules(): Promise<void> {
    const now = new Date();

    // Find all active schedules that are due
    const dueSchedules = await prisma.recurringSchedule.findMany({
      where: {
        active: true,
        nextRun: {
          lte: now,
        },
      },
    });

    console.log(`Processing ${dueSchedules.length} due payroll schedules`);

    for (const schedule of dueSchedules) {
      try {
        // Generate pay period string
        const payPeriod = this.generatePayPeriod(schedule.frequency, schedule.lastRun || now);

        // Create payroll batch
        const employees = schedule.employees as any as PayrollEmployee[];
        const batch = await this.createBatch(
          schedule.companyId,
          payPeriod,
          employees,
          schedule.asset
        );

        console.log(`✅ Created payroll batch ${batch.id} for schedule ${schedule.id}`);

        // Calculate next run time
        const nextRun = this.calculateNextRun(
          schedule.frequency,
          schedule.dayOfWeek || undefined,
          schedule.dayOfMonth || undefined
        );

        // Update schedule
        await prisma.recurringSchedule.update({
          where: { id: schedule.id },
          data: {
            lastRun: now,
            nextRun,
            updatedAt: new Date(),
          },
        });
      } catch (error) {
        console.error(`❌ Failed to process schedule ${schedule.id}:`, error);
        // Continue processing other schedules
      }
    }
  }

  /**
   * Calculate next run time based on frequency
   */
  private calculateNextRun(
    frequency: string,
    dayOfWeek?: number,
    dayOfMonth?: number
  ): Date {
    const now = new Date();
    const next = new Date(now);

    switch (frequency) {
      case 'WEEKLY':
        // Set to next occurrence of dayOfWeek
        const currentDay = now.getDay();
        const targetDay = dayOfWeek || 0;
        const daysUntilTarget = (targetDay - currentDay + 7) % 7 || 7;
        next.setDate(now.getDate() + daysUntilTarget);
        next.setHours(0, 0, 0, 0);
        break;

      case 'BIWEEKLY':
        // Set to 14 days from now
        next.setDate(now.getDate() + 14);
        next.setHours(0, 0, 0, 0);
        break;

      case 'MONTHLY':
        // Set to next occurrence of dayOfMonth
        const targetDate = dayOfMonth || 1;
        next.setMonth(now.getMonth() + 1);
        next.setDate(Math.min(targetDate, this.getDaysInMonth(next)));
        next.setHours(0, 0, 0, 0);
        break;

      default:
        throw new Error(`Invalid frequency: ${frequency}`);
    }

    return next;
  }

  /**
   * Generate pay period string
   */
  private generatePayPeriod(_frequency: string, lastRun: Date): string {
    const start = new Date(lastRun);
    const end = new Date();

    const formatDate = (date: Date) => {
      return date.toISOString().split('T')[0];
    };

    return `${formatDate(start)} to ${formatDate(end)}`;
  }

  /**
   * Get number of days in a month
   */
  private getDaysInMonth(date: Date): number {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  }
}

// Export singleton instance
export const payrollService = new PayrollService();
