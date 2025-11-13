# Monitoring and Observability Setup

This guide covers setting up monitoring, logging, and error tracking for CardanoPay staging and production environments.

## Overview

CardanoPay uses multiple monitoring tools:

- **Sentry**: Error tracking and performance monitoring
- **Railway Metrics**: Backend infrastructure monitoring
- **Vercel Analytics**: Frontend performance and usage
- **Custom Health Checks**: Service availability monitoring

---

## Sentry Setup (Error Tracking)

### 1. Create Sentry Account

1. Go to https://sentry.io
2. Sign up or log in
3. Create new organization (if needed)

### 2. Create Projects

Create two projects for staging:

**Backend Project**:
1. Click "Create Project"
2. Select platform: **Node.js**
3. Name: `cardanopay-backend-staging`
4. Copy the DSN (Data Source Name)
5. Save as `SENTRY_DSN_BACKEND_STAGING`

**Frontend Project**:
1. Click "Create Project"
2. Select platform: **Next.js**
3. Name: `cardanopay-frontend-staging`
4. Copy the DSN
5. Save as `SENTRY_DSN_FRONTEND_STAGING`

### 3. Install Sentry SDK

Sentry dependencies are already included in package.json:

```bash
# Backend
cd backend
npm install @sentry/node @sentry/profiling-node

# Frontend
cd frontend
npm install @sentry/nextjs
```

### 4. Configure Backend Sentry

Create `backend/src/config/sentry.ts`:

```typescript
import * as Sentry from '@sentry/node';
import { ProfilingIntegration } from '@sentry/profiling-node';
import { config } from './index';

export const initSentry = () => {
  if (!config.sentry.dsn) {
    console.log('⚠️ Sentry DSN not configured, skipping initialization');
    return;
  }

  Sentry.init({
    dsn: config.sentry.dsn,
    environment: config.nodeEnv,
    
    // Performance Monitoring
    tracesSampleRate: config.sentry.tracesSampleRate || 0.1,
    
    // Profiling
    profilesSampleRate: config.sentry.profilesSampleRate || 0.1,
    integrations: [
      new ProfilingIntegration(),
    ],
    
    // Release tracking
    release: process.env.RAILWAY_DEPLOYMENT_ID || 'development',
    
    // Filter sensitive data
    beforeSend(event) {
      // Remove sensitive headers
      if (event.request?.headers) {
        delete event.request.headers['authorization'];
        delete event.request.headers['cookie'];
      }
      
      // Remove sensitive query params
      if (event.request?.query_string) {
        const params = new URLSearchParams(event.request.query_string);
        params.delete('token');
        params.delete('secret');
        event.request.query_string = params.toString();
      }
      
      return event;
    },
  });

  console.log('✅ Sentry initialized');
};
```

Update `backend/src/config/index.ts` to include Sentry config:

```typescript
export const config = {
  // ... existing config
  sentry: {
    dsn: process.env.SENTRY_DSN,
    environment: process.env.SENTRY_ENVIRONMENT || process.env.NODE_ENV,
    tracesSampleRate: parseFloat(process.env.SENTRY_TRACES_SAMPLE_RATE || '0.1'),
    profilesSampleRate: parseFloat(process.env.SENTRY_PROFILES_SAMPLE_RATE || '0.1'),
  },
};
```

Update `backend/src/index.ts`:

```typescript
import { initSentry } from './config/sentry';

// Initialize Sentry first
initSentry();

// ... rest of the code
```

Add Sentry error handler middleware in `backend/src/middleware/error.middleware.ts`:

```typescript
import * as Sentry from '@sentry/node';

export const errorMiddleware = (
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  // Capture error in Sentry
  Sentry.captureException(err, {
    user: {
      id: (req as any).user?.id,
      username: (req as any).user?.walletAddress,
    },
    tags: {
      path: req.path,
      method: req.method,
    },
  });

  // ... existing error handling
};
```

### 5. Configure Frontend Sentry

Run Sentry wizard:

```bash
cd frontend
npx @sentry/wizard@latest -i nextjs
```

Or manually create `frontend/sentry.client.config.ts`:

```typescript
import * as Sentry from '@sentry/nextjs';

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  environment: process.env.NEXT_PUBLIC_SENTRY_ENVIRONMENT || 'development',
  
  // Performance Monitoring
  tracesSampleRate: parseFloat(process.env.NEXT_PUBLIC_SENTRY_TRACES_SAMPLE_RATE || '0.1'),
  
  // Session Replay
  replaysSessionSampleRate: 0.1,
  replaysOnErrorSampleRate: 1.0,
  
  integrations: [
    new Sentry.Replay({
      maskAllText: true,
      blockAllMedia: true,
    }),
  ],
  
  // Filter sensitive data
  beforeSend(event) {
    // Remove wallet addresses from breadcrumbs
    if (event.breadcrumbs) {
      event.breadcrumbs = event.breadcrumbs.map(breadcrumb => {
        if (breadcrumb.message) {
          breadcrumb.message = breadcrumb.message.replace(/addr1[a-z0-9]+/gi, '[WALLET_ADDRESS]');
        }
        return breadcrumb;
      });
    }
    
    return event;
  },
});
```

Create `frontend/sentry.server.config.ts`:

```typescript
import * as Sentry from '@sentry/nextjs';

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  environment: process.env.NEXT_PUBLIC_SENTRY_ENVIRONMENT || 'development',
  tracesSampleRate: parseFloat(process.env.NEXT_PUBLIC_SENTRY_TRACES_SAMPLE_RATE || '0.1'),
});
```

Create `frontend/sentry.edge.config.ts`:

```typescript
import * as Sentry from '@sentry/nextjs';

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  environment: process.env.NEXT_PUBLIC_SENTRY_ENVIRONMENT || 'development',
  tracesSampleRate: parseFloat(process.env.NEXT_PUBLIC_SENTRY_TRACES_SAMPLE_RATE || '0.1'),
});
```

### 6. Add Environment Variables

**Railway (Backend)**:
```bash
SENTRY_DSN=https://[key]@[org].ingest.sentry.io/[project]
SENTRY_ENVIRONMENT=staging
SENTRY_TRACES_SAMPLE_RATE=0.1
SENTRY_PROFILES_SAMPLE_RATE=0.1
```

**Vercel (Frontend)**:
```bash
NEXT_PUBLIC_SENTRY_DSN=https://[key]@[org].ingest.sentry.io/[project]
NEXT_PUBLIC_SENTRY_ENVIRONMENT=staging
NEXT_PUBLIC_SENTRY_TRACES_SAMPLE_RATE=0.1
```

---

## Railway Monitoring

Railway provides built-in monitoring for backend services.

### 1. Access Metrics

1. Go to Railway dashboard
2. Select your service
3. Click **Metrics** tab

### 2. Available Metrics

- **CPU Usage**: Monitor CPU utilization
- **Memory Usage**: Track memory consumption
- **Network**: Inbound/outbound traffic
- **Disk**: Storage usage
- **Requests**: HTTP request count

### 3. Set Up Alerts (Pro Plan)

1. Go to service settings
2. Click **Alerts**
3. Configure alerts for:
   - High CPU usage (> 80%)
   - High memory usage (> 80%)
   - Service crashes
   - Deployment failures

### 4. View Logs

```bash
# Install Railway CLI
npm install -g @railway/cli

# Login
railway login

# View logs
railway logs
```

Or view in dashboard:
1. Go to service
2. Click **Deployments**
3. Select deployment
4. View logs

---

## Vercel Analytics

Vercel provides built-in analytics for frontend performance.

### 1. Enable Analytics

1. Go to Vercel project dashboard
2. Click **Analytics** tab
3. Enable analytics (free for hobby, included in Pro)

### 2. Available Metrics

- **Page Views**: Track page visits
- **Unique Visitors**: Count unique users
- **Top Pages**: Most visited pages
- **Top Referrers**: Traffic sources
- **Devices**: Desktop vs mobile
- **Countries**: Geographic distribution

### 3. Web Vitals

Monitor Core Web Vitals:
- **LCP** (Largest Contentful Paint): < 2.5s
- **FID** (First Input Delay): < 100ms
- **CLS** (Cumulative Layout Shift): < 0.1

### 4. Real User Monitoring

Add to `frontend/app/layout.tsx`:

```typescript
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/next';

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        {children}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
```

---

## Custom Health Checks

Health check endpoints are already implemented in `backend/src/app.ts`.

### 1. Basic Health Check

**Endpoint**: `GET /health`

**Response**:
```json
{
  "status": "ok",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "uptime": 123.456
}
```

**Use Case**: Load balancer health checks

### 2. Readiness Check

**Endpoint**: `GET /health/ready`

**Response**:
```json
{
  "status": "ready",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "services": {
    "database": "connected",
    "redis": "connected",
    "cardano": "connected"
  }
}
```

**Use Case**: Deployment readiness verification

### 3. Monitoring Script

Use the verification scripts to monitor health:

```bash
# Linux/Mac
./scripts/verify-staging.sh

# Windows
.\scripts\verify-staging.ps1
```

### 4. External Monitoring

Set up external monitoring with services like:

- **UptimeRobot**: https://uptimerobot.com
- **Pingdom**: https://www.pingdom.com
- **StatusCake**: https://www.statuscake.com

Configure to check:
- `https://cardanopay-staging.up.railway.app/health` every 5 minutes
- Alert on status code != 200
- Alert on response time > 5 seconds

---

## Logging Configuration

### Backend Logging

The backend uses structured logging with different levels.

**Log Levels**:
- `error`: Critical errors requiring immediate attention
- `warn`: Warning conditions
- `info`: Informational messages (default)
- `debug`: Detailed debugging information

**Configuration**:
```bash
# Railway environment variable
LOG_LEVEL=info  # or: error, warn, debug
```

**Log Format**:
```json
{
  "level": "info",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "message": "Transaction submitted",
  "context": {
    "txHash": "abc123...",
    "userId": "user-id"
  }
}
```

### Frontend Logging

Frontend logs are captured by Sentry and browser console.

**Production**: Only errors are logged
**Staging**: Info and errors are logged
**Development**: All logs are shown

---

## Alerting Strategy

### Critical Alerts (Immediate Response)

- Backend service down (health check fails)
- Database connection lost
- Redis connection lost
- Cardano service unavailable
- Error rate > 5%
- Response time > 5 seconds

### Warning Alerts (Monitor)

- High CPU usage (> 80%)
- High memory usage (> 80%)
- Slow queries (> 1 second)
- Failed webhook deliveries
- Low Blockfrost API quota

### Info Alerts (Track)

- Deployment completed
- Database migration completed
- New user registrations
- Large transactions

---

## Monitoring Dashboard

### Sentry Dashboard

1. Go to https://sentry.io
2. View **Issues** for errors
3. View **Performance** for slow transactions
4. View **Releases** for deployment tracking

### Railway Dashboard

1. Go to https://railway.app/dashboard
2. View **Metrics** for resource usage
3. View **Logs** for application logs
4. View **Deployments** for deployment history

### Vercel Dashboard

1. Go to https://vercel.com/dashboard
2. View **Analytics** for usage metrics
3. View **Speed Insights** for performance
4. View **Deployments** for deployment status

---

## Monitoring Checklist

- [ ] Sentry configured for backend
- [ ] Sentry configured for frontend
- [ ] Railway metrics enabled
- [ ] Vercel analytics enabled
- [ ] Health check endpoints tested
- [ ] External uptime monitoring configured
- [ ] Alert notifications configured
- [ ] Log levels set appropriately
- [ ] Error tracking tested
- [ ] Performance monitoring verified

---

## Troubleshooting

### Sentry Not Capturing Errors

1. Verify DSN is correct
2. Check environment variable is set
3. Ensure Sentry is initialized before app starts
4. Check network connectivity
5. Review Sentry quota limits

### High Memory Usage

1. Check for memory leaks
2. Review database connection pooling
3. Monitor Redis memory usage
4. Check for large file uploads
5. Review caching strategy

### Slow Response Times

1. Check database query performance
2. Review API endpoint complexity
3. Monitor external API calls (Blockfrost)
4. Check network latency
5. Review caching effectiveness

---

## Best Practices

1. **Set appropriate sample rates**: Don't capture 100% of transactions in production
2. **Filter sensitive data**: Remove PII from logs and error reports
3. **Use structured logging**: Include context with log messages
4. **Set up alerts**: Don't rely on manual monitoring
5. **Review regularly**: Check dashboards weekly
6. **Track trends**: Monitor metrics over time
7. **Document incidents**: Keep a log of issues and resolutions
8. **Test monitoring**: Trigger test errors to verify alerting

---

## Support Resources

- **Sentry Docs**: https://docs.sentry.io
- **Railway Docs**: https://docs.railway.app
- **Vercel Docs**: https://vercel.com/docs/analytics

