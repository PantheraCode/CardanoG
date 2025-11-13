import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { captureException } from '../config/sentry';

export class AppError extends Error {
  constructor(
    public statusCode: number,
    public message: string,
    public code?: string,
    public details?: any
  ) {
    super(message);
    this.name = 'AppError';
    Error.captureStackTrace(this, this.constructor);
  }
}

export const errorMiddleware = (
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction
) => {
  // Log error
  console.error(`[${new Date().toISOString()}] [ERROR]`, {
    message: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
  });

  // Capture error in Sentry (skip validation errors and expected errors)
  const shouldCapture = !(err instanceof ZodError) && 
                       !(err instanceof AppError && err.statusCode < 500);
  
  if (shouldCapture) {
    captureException(err, {
      user: {
        id: (req as any).user?.id,
        walletAddress: (req as any).user?.walletAddress,
      },
      tags: {
        path: req.path,
        method: req.method,
        statusCode: (err as any).statusCode?.toString() || '500',
      },
      extra: {
        query: req.query,
        params: req.params,
        body: req.body,
      },
    });
  }

  // Handle Zod validation errors
  if (err instanceof ZodError) {
    return res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Validation failed',
        details: err.errors,
        timestamp: new Date().toISOString(),
      },
    });
  }

  // Handle custom AppError
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      error: {
        code: err.code || 'ERROR',
        message: err.message,
        details: err.details,
        timestamp: new Date().toISOString(),
      },
    });
  }

  // Handle unknown errors
  const statusCode = 500;
  const message = process.env.NODE_ENV === 'production' 
    ? 'Internal server error' 
    : err.message;

  return res.status(statusCode).json({
    error: {
      code: 'INTERNAL_ERROR',
      message,
      timestamp: new Date().toISOString(),
    },
  });
};
