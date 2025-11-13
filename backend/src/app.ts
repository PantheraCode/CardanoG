import express, { Request, Response } from 'express';
import swaggerUi from 'swagger-ui-express';
import {
  corsMiddleware,
  helmetMiddleware,
  loggerMiddleware,
  errorMiddleware,
} from './middleware';
import apiRoutes from './routes';
import { getSwaggerSpec } from './config';

export const createApp = () => {
  const app = express();

  // Security middleware
  app.use(helmetMiddleware);
  app.use(corsMiddleware);

  // Body parsing middleware
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // Logging middleware
  app.use(loggerMiddleware);

  // Health check endpoint
  app.get('/health', async (_req: Request, res: Response) => {
    res.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    });
  });

  // Readiness check endpoint (includes DB, Redis, and Cardano connectivity)
  app.get('/health/ready', async (_req: Request, res: Response) => {
    const services: Record<string, string> = {};
    let allHealthy = true;

    // Check database
    try {
      const { prisma } = await import('./db');
      await prisma.$queryRaw`SELECT 1`;
      services.database = 'connected';
    } catch (error) {
      services.database = 'disconnected';
      allHealthy = false;
    }

    // Check Redis
    try {
      const { redisClient } = await import('./cache');
      await redisClient.ping();
      services.redis = 'connected';
    } catch (error) {
      services.redis = 'disconnected';
      allHealthy = false;
    }

    // Check Cardano service
    try {
      const { cardanoService } = await import('./services');
      const isHealthy = await cardanoService.checkHealth();
      services.cardano = isHealthy ? 'connected' : 'disconnected';
      if (!isHealthy) {
        allHealthy = false;
      }
    } catch (error) {
      services.cardano = 'disconnected';
      allHealthy = false;
    }

    const statusCode = allHealthy ? 200 : 503;
    res.status(statusCode).json({
      status: allHealthy ? 'ready' : 'not_ready',
      timestamp: new Date().toISOString(),
      services,
    });
  });

  // API Documentation
  app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(getSwaggerSpec(), {
    customCss: '.swagger-ui .topbar { display: none }',
    customSiteTitle: 'CardanoPay API Documentation',
  }));

  // OpenAPI spec JSON endpoint
  app.get('/api/docs.json', (_req: Request, res: Response) => {
    res.setHeader('Content-Type', 'application/json');
    res.send(getSwaggerSpec());
  });

  // API routes
  app.use('/api', apiRoutes);

  // 404 handler
  app.use((_req: Request, res: Response) => {
    res.status(404).json({
      error: {
        code: 'NOT_FOUND',
        message: 'Route not found',
        timestamp: new Date().toISOString(),
      },
    });
  });

  // Error handling middleware (must be last)
  app.use(errorMiddleware);

  return app;
};
