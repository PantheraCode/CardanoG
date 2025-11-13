import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { authMiddleware, auditMiddleware } from '../middleware';
import { payrollService } from '../services/payroll.service';
import { prisma } from '../db';
import {
  createPayrollBatchRequestSchema,
  scheduleRecurringPayrollRequestSchema,
} from '@cardanopay/shared';

const router = Router();

/**
 * @openapi
 * /api/payroll/create:
 *   post:
 *     tags:
 *       - Payroll
 *     summary: Create payroll batch
 *     description: Creates a new payroll batch for multiple employees
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - payPeriod
 *               - employees
 *               - asset
 *             properties:
 *               payPeriod:
 *                 type: string
 *                 example: "2024-01"
 *               employees:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required:
 *                     - address
 *                     - amount
 *                   properties:
 *                     address:
 *                       $ref: '#/components/schemas/Address'
 *                     amount:
 *                       $ref: '#/components/schemas/Amount'
 *                     name:
 *                       type: string
 *               asset:
 *                 $ref: '#/components/schemas/Asset'
 *           example:
 *             payPeriod: "2024-01"
 *             employees:
 *               - address: addr_test1qz2fxv2umyhttkxyxp8x0dlpdt3k6cwng5pxj3jhsydzer3jcu5d8ps7zex2k2xt3uqxgjqnnj83ws8lhrn648jjxtwq2ytjqp
 *                 amount: "1000.000000"
 *                 name: "John Doe"
 *               - address: addr_test1qr5v8j9t4z6a2s3d4f5g6h7j8k9l0m1n2b3v4c5x6z7a8s9d0f1g2h3j4k5l6m7n8p9q0r1s2t3u4v5w6x7y8z9a0b1c2d3e4f5
 *                 amount: "1500.000000"
 *                 name: "Jane Smith"
 *             asset: ADA
 *     responses:
 *       200:
 *         description: Payroll batch created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 batchId:
 *                   type: string
 *                   format: uuid
 *                 payPeriod:
 *                   type: string
 *                 totalAmount:
 *                   type: string
 *                 employeeCount:
 *                   type: integer
 *                 status:
 *                   type: string
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post(
  '/create',
  authMiddleware,
  auditMiddleware('PAYROLL_CREATE', 'payroll'),
  async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        error: {
          code: 'UNAUTHORIZED',
          message: 'Authentication required',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    // Validate request body
    const { payPeriod, employees, asset } = createPayrollBatchRequestSchema.parse(req.body);

    // Get user's company
    // For now, we'll use the user's wallet address to find their company
    // In production, this might be passed as a parameter or derived from the user's role
    const company = await prisma.company.findFirst({
      where: {
        ownerId: req.user.userId,
      },
    });

    if (!company) {
      res.status(404).json({
        error: {
          code: 'COMPANY_NOT_FOUND',
          message: 'No company found for this user. Please create a company first.',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    // Verify company ownership
    if (company.ownerId !== req.user.userId) {
      res.status(403).json({
        error: {
          code: 'FORBIDDEN',
          message: 'You do not have permission to create payroll for this company',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    // Validate employee list
    if (!employees || employees.length === 0) {
      res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'At least one employee is required',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    // Validate each employee's address and amount
    for (let i = 0; i < employees.length; i++) {
      const emp = employees[i];

      if (!emp.address || emp.address.trim() === '') {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: `Employee at index ${i} has invalid address`,
            timestamp: new Date().toISOString(),
          },
        });
        return;
      }

      const amount = parseFloat(emp.amount);
      if (isNaN(amount) || amount <= 0) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: `Employee at index ${i} has invalid amount: ${emp.amount}`,
            timestamp: new Date().toISOString(),
          },
        });
        return;
      }
    }

    // Create payroll batch
    const batch = await payrollService.createBatch(company.id, payPeriod, employees, asset);

    res.status(201).json({
      id: batch.id,
      companyId: batch.companyId,
      payPeriod: batch.payPeriod,
      totalAmount: batch.totalAmount.toString(),
      asset: batch.asset,
      status: batch.status,
      employeeCount: employees.length,
      employees: batch.employees,
      createdAt: batch.createdAt,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid request data',
          details: error.errors,
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    console.error('Create payroll batch error:', error);
    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: error instanceof Error ? error.message : 'Failed to create payroll batch',
        timestamp: new Date().toISOString(),
      },
    });
  }
});

/**
 * GET /api/payroll/:id
 * Get a single payroll batch by ID
 */
router.get('/:id', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        error: {
          code: 'UNAUTHORIZED',
          message: 'Authentication required',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    const { id } = req.params;

    // Get batch with company info
    const batch = await prisma.payrollBatch.findUnique({
      where: { id },
      include: {
        company: true,
        approvals: true,
      },
    });

    if (!batch) {
      res.status(404).json({
        error: {
          code: 'NOT_FOUND',
          message: 'Payroll batch not found',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    // Verify company authorization
    if (batch.company.ownerId !== req.user.userId) {
      res.status(403).json({
        error: {
          code: 'FORBIDDEN',
          message: 'You do not have permission to view this payroll batch',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    res.json({
      id: batch.id,
      payPeriod: batch.payPeriod,
      totalAmount: batch.totalAmount.toString(),
      asset: batch.asset,
      status: batch.status,
      employeeCount: (batch.employees as any).length,
      employees: batch.employees,
      txHash: batch.txHash,
      approvalCount: batch.approvals.length,
      createdAt: batch.createdAt,
      updatedAt: batch.updatedAt,
    });
  } catch (error) {
    console.error('Get payroll batch error:', error);
    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to fetch payroll batch',
        timestamp: new Date().toISOString(),
      },
    });
  }
});

/**
 * GET /api/payroll/history
 * Get payroll batch history for company with pagination and filtering
 */
router.get('/history', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        error: {
          code: 'UNAUTHORIZED',
          message: 'Authentication required',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    // Get user's company
    const company = await prisma.company.findFirst({
      where: {
        ownerId: req.user.userId,
      },
    });

    if (!company) {
      res.status(404).json({
        error: {
          code: 'COMPANY_NOT_FOUND',
          message: 'No company found for this user',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    // Parse query parameters
    const page = parseInt(req.query.page as string) || 1;
    const limit = Math.min(parseInt(req.query.limit as string) || 50, 100);
    const status = req.query.status as string | undefined;

    // Get batches with pagination
    const result = await payrollService.getBatches(company.id, {
      page,
      limit,
      status,
    });

    // Format response
    const batches = result.batches.map((batch) => ({
      id: batch.id,
      payPeriod: batch.payPeriod,
      totalAmount: batch.totalAmount.toString(),
      asset: batch.asset,
      status: batch.status,
      employeeCount: (batch.employees as any).length,
      txHash: batch.txHash,
      approvalCount: batch.approvals.length,
      createdAt: batch.createdAt,
      updatedAt: batch.updatedAt,
    }));

    res.json({
      batches,
      pagination: {
        page: result.page,
        limit,
        total: result.total,
        totalPages: result.totalPages,
        hasNextPage: result.page < result.totalPages,
        hasPreviousPage: result.page > 1,
      },
    });
  } catch (error) {
    console.error('Get payroll history error:', error);
    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to fetch payroll history',
        timestamp: new Date().toISOString(),
      },
    });
  }
});

/**
 * POST /api/payroll/:id/submit
 * Submit payroll batch to blockchain
 */
router.post(
  '/:id/submit',
  authMiddleware,
  auditMiddleware('PAYROLL_SUBMIT', 'payroll'),
  async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        error: {
          code: 'UNAUTHORIZED',
          message: 'Authentication required',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    const { id } = req.params;

    // Get batch with company info
    const batch = await prisma.payrollBatch.findUnique({
      where: { id },
      include: {
        company: true,
      },
    });

    if (!batch) {
      res.status(404).json({
        error: {
          code: 'NOT_FOUND',
          message: 'Payroll batch not found',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    // Verify company authorization
    if (batch.company.ownerId !== req.user.userId) {
      res.status(403).json({
        error: {
          code: 'FORBIDDEN',
          message: 'You do not have permission to submit this payroll batch',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    // Check batch status
    if (batch.status !== 'DRAFT' && batch.status !== 'PENDING' && batch.status !== 'APPROVED') {
      res.status(400).json({
        error: {
          code: 'INVALID_STATUS',
          message: `Cannot submit batch with status: ${batch.status}`,
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    // Build payroll distribution transaction
    const unsignedTx = await payrollService.submitBatch(id, batch.company.walletAddress);

    // Return unsigned transaction for wallet signing
    res.json({
      batchId: batch.id,
      unsignedTx,
      totalAmount: batch.totalAmount.toString(),
      asset: batch.asset,
      employeeCount: (batch.employees as any).length,
      message: 'Transaction built successfully. Please sign with your wallet.',
    });
  } catch (error) {
    console.error('Submit payroll batch error:', error);
    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: error instanceof Error ? error.message : 'Failed to submit payroll batch',
        timestamp: new Date().toISOString(),
      },
    });
  }
});

/**
 * POST /api/payroll/schedule
 * Create a recurring payroll schedule
 */
router.post(
  '/schedule',
  authMiddleware,
  auditMiddleware('PAYROLL_SCHEDULE', 'payroll'),
  async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        error: {
          code: 'UNAUTHORIZED',
          message: 'Authentication required',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    // Validate request body
    const { frequency, dayOfWeek, dayOfMonth, employees, asset } =
      scheduleRecurringPayrollRequestSchema.parse(req.body);

    // Get user's company
    const company = await prisma.company.findFirst({
      where: {
        ownerId: req.user.userId,
      },
    });

    if (!company) {
      res.status(404).json({
        error: {
          code: 'COMPANY_NOT_FOUND',
          message: 'No company found for this user',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    // Validate recurring schedule parameters
    if (frequency === 'WEEKLY' && dayOfWeek === undefined) {
      res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'dayOfWeek is required for weekly frequency',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    if (frequency === 'MONTHLY' && dayOfMonth === undefined) {
      res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'dayOfMonth is required for monthly frequency',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    // Create recurring schedule
    const schedule = await payrollService.scheduleRecurring(company.id, {
      frequency,
      dayOfWeek,
      dayOfMonth,
      employees,
      asset,
    });

    res.status(201).json({
      id: schedule.id,
      companyId: schedule.companyId,
      frequency: schedule.frequency,
      dayOfWeek: schedule.dayOfWeek,
      dayOfMonth: schedule.dayOfMonth,
      employeeCount: employees.length,
      asset: schedule.asset,
      active: schedule.active,
      nextRun: schedule.nextRun,
      createdAt: schedule.createdAt,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid request data',
          details: error.errors,
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    console.error('Create recurring schedule error:', error);
    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: error instanceof Error ? error.message : 'Failed to create recurring schedule',
        timestamp: new Date().toISOString(),
      },
    });
  }
});

/**
 * GET /api/payroll/schedules
 * Get all recurring schedules for company
 */
router.get('/schedules', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        error: {
          code: 'UNAUTHORIZED',
          message: 'Authentication required',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    // Get user's company
    const company = await prisma.company.findFirst({
      where: {
        ownerId: req.user.userId,
      },
    });

    if (!company) {
      res.status(404).json({
        error: {
          code: 'COMPANY_NOT_FOUND',
          message: 'No company found for this user',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    // Get all schedules for company
    const schedules = await prisma.recurringSchedule.findMany({
      where: {
        companyId: company.id,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    const formattedSchedules = schedules.map((schedule) => ({
      id: schedule.id,
      companyId: schedule.companyId,
      frequency: schedule.frequency,
      dayOfWeek: schedule.dayOfWeek,
      dayOfMonth: schedule.dayOfMonth,
      employeeCount: (schedule.employees as any).length,
      asset: schedule.asset,
      active: schedule.active,
      nextRun: schedule.nextRun,
      lastRun: schedule.lastRun,
      createdAt: schedule.createdAt,
    }));

    res.json({
      schedules: formattedSchedules,
    });
  } catch (error) {
    console.error('Get recurring schedules error:', error);
    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to fetch recurring schedules',
        timestamp: new Date().toISOString(),
      },
    });
  }
});

/**
 * DELETE /api/payroll/schedule/:id
 * Cancel a recurring payroll schedule
 */
router.delete(
  '/schedule/:id',
  authMiddleware,
  async (req: Request, res: Response): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({
          error: {
            code: 'UNAUTHORIZED',
            message: 'Authentication required',
            timestamp: new Date().toISOString(),
          },
        });
        return;
      }

      const { id } = req.params;

      // Get user's company
      const company = await prisma.company.findFirst({
        where: {
          ownerId: req.user.userId,
        },
      });

      if (!company) {
        res.status(404).json({
          error: {
            code: 'COMPANY_NOT_FOUND',
            message: 'No company found for this user',
            timestamp: new Date().toISOString(),
          },
        });
        return;
      }

      // Cancel schedule
      await payrollService.cancelSchedule(id, company.id);

      res.json({
        message: 'Recurring schedule cancelled successfully',
        scheduleId: id,
      });
    } catch (error) {
      console.error('Cancel schedule error:', error);
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: error instanceof Error ? error.message : 'Failed to cancel schedule',
          timestamp: new Date().toISOString(),
        },
      });
    }
  }
);

export default router;
