import { Request, Response, NextFunction } from 'express';
import { prisma } from '../db';

/**
 * Middleware to log sensitive user actions to audit log
 * Should be applied to routes that perform critical operations
 */
export const auditMiddleware = (action: string, resource: string) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    // Store original res.json to intercept response
    const originalJson = res.json.bind(res);

    // Override res.json to capture response
    res.json = function (body: any): Response {
      // Only log if request was successful (2xx status)
      if (res.statusCode >= 200 && res.statusCode < 300) {
        // Log audit entry asynchronously (don't block response)
        logAuditEntry(req, action, resource, body).catch((error) => {
          console.error('Failed to log audit entry:', error);
        });
      }

      // Call original json method
      return originalJson(body);
    };

    next();
  };
};

/**
 * Log audit entry to database
 */
async function logAuditEntry(
  req: Request,
  action: string,
  resource: string,
  responseBody: any
): Promise<void> {
  try {
    // Extract user info from request
    const userId = req.user?.userId;
    if (!userId) {
      // Skip logging if no authenticated user
      return;
    }

    // Extract IP address
    const ipAddress =
      (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
      req.socket.remoteAddress ||
      null;

    // Extract user agent
    const userAgent = req.headers['user-agent'] || null;

    // Build details object
    const details: Record<string, any> = {
      method: req.method,
      path: req.path,
      params: req.params,
      query: req.query,
      statusCode: responseBody?.statusCode || 200,
    };

    // Add request body for POST/PUT/PATCH (excluding sensitive fields)
    if (['POST', 'PUT', 'PATCH'].includes(req.method)) {
      const sanitizedBody = sanitizeBody(req.body);
      if (Object.keys(sanitizedBody).length > 0) {
        details.body = sanitizedBody;
      }
    }

    // Add response data (limited to avoid large payloads)
    if (responseBody) {
      details.response = sanitizeResponse(responseBody);
    }

    // Create audit log entry
    await prisma.auditLog.create({
      data: {
        userId,
        action,
        resource,
        details,
        ipAddress,
        userAgent,
      },
    });
  } catch (error) {
    // Log error but don't throw to avoid breaking the request
    console.error('Error creating audit log:', error);
  }
}

/**
 * Sanitize request body to remove sensitive fields
 */
function sanitizeBody(body: any): any {
  if (!body || typeof body !== 'object') {
    return {};
  }

  const sanitized = { ...body };
  const sensitiveFields = [
    'password',
    'secret',
    'token',
    'refreshToken',
    'accessToken',
    'signature',
    'privateKey',
    'mnemonic',
  ];

  // Remove sensitive fields
  for (const field of sensitiveFields) {
    if (field in sanitized) {
      sanitized[field] = '[REDACTED]';
    }
  }

  return sanitized;
}

/**
 * Sanitize response to limit size and remove sensitive data
 */
function sanitizeResponse(response: any): any {
  if (!response || typeof response !== 'object') {
    return response;
  }

  const sanitized = { ...response };

  // Remove sensitive fields from response
  const sensitiveFields = ['accessToken', 'refreshToken', 'secret', 'privateKey'];
  for (const field of sensitiveFields) {
    if (field in sanitized) {
      sanitized[field] = '[REDACTED]';
    }
  }

  // Limit array sizes to prevent large payloads
  for (const key in sanitized) {
    if (Array.isArray(sanitized[key]) && sanitized[key].length > 10) {
      sanitized[key] = {
        _truncated: true,
        count: sanitized[key].length,
        sample: sanitized[key].slice(0, 3),
      };
    }
  }

  return sanitized;
}
