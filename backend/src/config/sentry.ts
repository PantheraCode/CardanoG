import { config } from './index';

// Optional Sentry imports - only load if package is installed
let Sentry: any;
let ProfilingIntegration: any;

try {
  Sentry = require('@sentry/node');
  ProfilingIntegration = require('@sentry/profiling-node').ProfilingIntegration;
} catch (error) {
  // Sentry not installed, will skip initialization
}

/**
 * Initialize Sentry for error tracking and performance monitoring
 */
export const initSentry = (): void => {
  // Skip initialization if Sentry is not installed
  if (!Sentry) {
    console.log('⚠️  Sentry not installed, skipping initialization');
    return;
  }

  // Skip initialization if DSN is not configured
  if (!config.sentry?.dsn) {
    console.log('⚠️  Sentry DSN not configured, skipping initialization');
    return;
  }

  try {
    Sentry.init({
      dsn: config.sentry.dsn,
      environment: config.sentry.environment || config.nodeEnv,

      // Performance Monitoring
      // Capture 10% of transactions for performance monitoring
      tracesSampleRate: config.sentry.tracesSampleRate || 0.1,

      // Profiling
      // Capture 10% of transactions for profiling
      profilesSampleRate: config.sentry.profilesSampleRate || 0.1,
      integrations: [new ProfilingIntegration()],

      // Release tracking
      // Use Railway deployment ID if available, otherwise use git commit
      release: process.env.RAILWAY_DEPLOYMENT_ID || process.env.GIT_COMMIT || 'development',

      // Filter sensitive data before sending to Sentry
      beforeSend(event) {
        // Remove sensitive headers
        if (event.request?.headers) {
          delete event.request.headers['authorization'];
          delete event.request.headers['cookie'];
          delete event.request.headers['x-api-key'];
        }

        // Remove sensitive query params
        if (event.request?.query_string) {
          const params = new URLSearchParams(event.request.query_string);
          params.delete('token');
          params.delete('secret');
          params.delete('apiKey');
          event.request.query_string = params.toString();
        }

        // Remove sensitive data from request body
        if (event.request?.data) {
          const data = event.request.data;
          if (typeof data === 'object') {
            delete data.password;
            delete data.secret;
            delete data.privateKey;
            delete data.mnemonic;
          }
        }

        // Redact wallet addresses from error messages
        if (event.message) {
          event.message = event.message.replace(/addr1[a-z0-9]+/gi, '[WALLET_ADDRESS]');
        }

        // Redact wallet addresses from exception values
        if (event.exception?.values) {
          event.exception.values = event.exception.values.map((exception: any) => {
            if (exception.value) {
              exception.value = exception.value.replace(/addr1[a-z0-9]+/gi, '[WALLET_ADDRESS]');
            }
            return exception;
          });
        }

        return event;
      },

      // Ignore certain errors
      ignoreErrors: [
        // Browser errors that shouldn't reach backend
        'ResizeObserver loop limit exceeded',
        'Non-Error promise rejection captured',
        // Network errors
        'Network request failed',
        'NetworkError',
        // Validation errors (these are expected)
        'ValidationError',
      ],
    });

    console.log('✅ Sentry initialized successfully');
    console.log(`   Environment: ${config.sentry.environment || config.nodeEnv}`);
    console.log(`   Traces Sample Rate: ${config.sentry.tracesSampleRate || 0.1}`);
  } catch (error) {
    console.error('❌ Failed to initialize Sentry:', error);
  }
};

/**
 * Capture an exception in Sentry with additional context
 */
export const captureException = (
  error: Error,
  context?: {
    user?: { id?: string; walletAddress?: string };
    tags?: Record<string, string>;
    extra?: Record<string, any>;
  }
): void => {
  if (!Sentry || !config.sentry?.dsn) {
    return;
  }

  Sentry.captureException(error, {
    user: context?.user,
    tags: context?.tags,
    extra: context?.extra,
  });
};

/**
 * Capture a message in Sentry
 */
export const captureMessage = (
  message: string,
  level: 'info' | 'warning' | 'error' | 'debug' | 'fatal' = 'info',
  context?: {
    tags?: Record<string, string>;
    extra?: Record<string, any>;
  }
): void => {
  if (!Sentry || !config.sentry?.dsn) {
    return;
  }

  Sentry.captureMessage(message, {
    level,
    tags: context?.tags,
    extra: context?.extra,
  });
};

/**
 * Set user context for Sentry
 */
export const setUser = (user: { id?: string; walletAddress?: string } | null): void => {
  if (!Sentry || !config.sentry?.dsn) {
    return;
  }

  if (user) {
    Sentry.setUser({
      id: user.id,
      username: user.walletAddress,
    });
  } else {
    Sentry.setUser(null);
  }
};

/**
 * Add breadcrumb for debugging
 */
export const addBreadcrumb = (breadcrumb: {
  message: string;
  category?: string;
  level?: 'info' | 'warning' | 'error' | 'debug' | 'fatal';
  data?: Record<string, any>;
}): void => {
  if (!Sentry || !config.sentry?.dsn) {
    return;
  }

  Sentry.addBreadcrumb(breadcrumb);
};

