import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { authMiddleware } from '../middleware';
import { prisma } from '../db';

const router = Router();

// Validation schema for query parameters
const auditLogsQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(50),
  action: z.string().optional(),
  resource: z.string().optional(),
  userId: z.string().uuid().optional(),
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
});

/**
 * Middleware to check if user is admin
 */
const adminMiddleware = async (
  req: Request,
  res: Response,
  next: Function
): Promise<void> => {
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

    // Get user from database to check role
    const user = await prisma.user.findUnique({
      where: { id: req.user.userId },
      select: { role: true },
    });

    if (!user || user.role !== 'ADMIN') {
      res.status(403).json({
        error: {
          code: 'FORBIDDEN',
          message: 'Admin access required',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    next();
  } catch (error) {
    console.error('Admin middleware error:', error);
    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to verify admin access',
        timestamp: new Date().toISOString(),
      },
    });
  }
};

/**
 * @openapi
 * /api/audit/logs:
 *   get:
 *     tags:
 *       - Audit
 *     summary: Get audit logs
 *     description: Retrieves audit logs with filtering and pagination (admin only)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 50
 *           maximum: 100
 *         description: Items per page
 *       - in: query
 *         name: action
 *         schema:
 *           type: string
 *         description: Filter by action type
 *       - in: query
 *         name: resource
 *         schema:
 *           type: string
 *         description: Filter by resource type
 *       - in: query
 *         name: userId
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Filter by user ID
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date-time
 *         description: Filter logs after this date
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date-time
 *         description: Filter logs before this date
 *     responses:
 *       200:
 *         description: Audit logs retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 logs:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                         format: uuid
 *                       userId:
 *                         type: string
 *                         format: uuid
 *                       action:
 *                         type: string
 *                       resource:
 *                         type: string
 *                       details:
 *                         type: object
 *                       ipAddress:
 *                         type: string
 *                       userAgent:
 *                         type: string
 *                       timestamp:
 *                         type: string
 *                         format: date-time
 *                 pagination:
 *                   type: object
 *                   properties:
 *                     page:
 *                       type: integer
 *                     limit:
 *                       type: integer
 *                     total:
 *                       type: integer
 *                     totalPages:
 *                       type: integer
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: Forbidden - Admin access required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get(
  '/logs',
  authMiddleware,
  adminMiddleware,
  async (req: Request, res: Response): Promise<void> => {
    try {
      // Validate query parameters
      const { page, limit, action, resource, userId, startDate, endDate } =
        auditLogsQuerySchema.parse(req.query);

      // Build where clause
      const where: any = {};

      if (action) {
        where.action = action;
      }

      if (resource) {
        where.resource = resource;
      }

      if (userId) {
        where.userId = userId;
      }

      if (startDate || endDate) {
        where.timestamp = {};
        if (startDate) {
          where.timestamp.gte = startDate;
        }
        if (endDate) {
          where.timestamp.lte = endDate;
        }
      }

      // Calculate pagination
      const skip = (page - 1) * limit;

      // Query audit logs with pagination
      const [logs, total] = await Promise.all([
        prisma.auditLog.findMany({
          where,
          orderBy: { timestamp: 'desc' },
          skip,
          take: limit,
          include: {
            user: {
              select: {
                id: true,
                walletAddress: true,
                email: true,
                role: true,
              },
            },
          },
        }),
        prisma.auditLog.count({ where }),
      ]);

      // Calculate pagination metadata
      const totalPages = Math.ceil(total / limit);
      const hasNextPage = page < totalPages;
      const hasPreviousPage = page > 1;

      res.json({
        logs: logs.map((log) => ({
          id: log.id,
          userId: log.userId,
          user: log.user,
          action: log.action,
          resource: log.resource,
          details: log.details,
          ipAddress: log.ipAddress,
          userAgent: log.userAgent,
          timestamp: log.timestamp.toISOString(),
        })),
        pagination: {
          page,
          limit,
          total,
          totalPages,
          hasNextPage,
          hasPreviousPage,
        },
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid query parameters',
            details: error.errors,
            timestamp: new Date().toISOString(),
          },
        });
        return;
      }

      console.error('Audit logs query error:', error);
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to fetch audit logs',
          timestamp: new Date().toISOString(),
        },
      });
    }
  }
);

/**
 * GET /api/audit/actions
 * Get list of distinct actions for filtering (admin only)
 */
router.get(
  '/actions',
  authMiddleware,
  adminMiddleware,
  async (_req: Request, res: Response): Promise<void> => {
    try {
      // Get distinct actions from audit logs
      const actions = await prisma.auditLog.findMany({
        select: {
          action: true,
        },
        distinct: ['action'],
        orderBy: {
          action: 'asc',
        },
      });

      res.json({
        actions: actions.map((a) => a.action),
      });
    } catch (error) {
      console.error('Get actions error:', error);
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to fetch actions',
          timestamp: new Date().toISOString(),
        },
      });
    }
  }
);

/**
 * GET /api/audit/resources
 * Get list of distinct resources for filtering (admin only)
 */
router.get(
  '/resources',
  authMiddleware,
  adminMiddleware,
  async (_req: Request, res: Response): Promise<void> => {
    try {
      // Get distinct resources from audit logs
      const resources = await prisma.auditLog.findMany({
        select: {
          resource: true,
        },
        distinct: ['resource'],
        orderBy: {
          resource: 'asc',
        },
      });

      res.json({
        resources: resources.map((r) => r.resource),
      });
    } catch (error) {
      console.error('Get resources error:', error);
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to fetch resources',
          timestamp: new Date().toISOString(),
        },
      });
    }
  }
);

export default router;
