# Sentry Installation Guide

This guide covers installing Sentry SDK packages for error tracking and performance monitoring.

## Backend Installation

The Sentry configuration is already implemented in `backend/src/config/sentry.ts`, but the packages need to be installed.

### Install Sentry Packages

```bash
cd backend
npm install @sentry/node @sentry/profiling-node
```

### Verify Installation

After installation, the backend should start without errors related to Sentry imports.

## Frontend Installation

For Next.js frontend, Sentry provides an automated setup wizard.

### Option 1: Automated Setup (Recommended)

```bash
cd frontend
npx @sentry/wizard@latest -i nextjs
```

This will:
1. Install required packages
2. Create Sentry configuration files
3. Update `next.config.js`
4. Set up source maps

### Option 2: Manual Installation

```bash
cd frontend
npm install @sentry/nextjs
```

Then create the following files:

**frontend/sentry.client.config.ts**:
```typescript
import * as Sentry from '@sentry/nextjs';

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  environment: process.env.NEXT_PUBLIC_SENTRY_ENVIRONMENT || 'development',
  tracesSampleRate: parseFloat(process.env.NEXT_PUBLIC_SENTRY_TRACES_SAMPLE_RATE || '0.1'),
  replaysSessionSampleRate: 0.1,
  replaysOnErrorSampleRate: 1.0,
  integrations: [
    new Sentry.Replay({
      maskAllText: true,
      blockAllMedia: true,
    }),
  ],
});
```

**frontend/sentry.server.config.ts**:
```typescript
import * as Sentry from '@sentry/nextjs';

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  environment: process.env.NEXT_PUBLIC_SENTRY_ENVIRONMENT || 'development',
  tracesSampleRate: parseFloat(process.env.NEXT_PUBLIC_SENTRY_TRACES_SAMPLE_RATE || '0.1'),
});
```

**frontend/sentry.edge.config.ts**:
```typescript
import * as Sentry from '@sentry/nextjs';

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  environment: process.env.NEXT_PUBLIC_SENTRY_ENVIRONMENT || 'development',
  tracesSampleRate: parseFloat(process.env.NEXT_PUBLIC_SENTRY_TRACES_SAMPLE_RATE || '0.1'),
});
```

Update **frontend/next.config.js**:
```javascript
const { withSentryConfig } = require('@sentry/nextjs');

const nextConfig = {
  // ... existing config
};

module.exports = withSentryConfig(
  nextConfig,
  {
    silent: true,
    org: process.env.SENTRY_ORG,
    project: process.env.SENTRY_PROJECT,
  },
  {
    widenClientFileUpload: true,
    transpileClientSDK: true,
    tunnelRoute: '/monitoring',
    hideSourceMaps: true,
    disableLogger: true,
  }
);
```

## Verification

### Backend Verification

1. Start the backend:
   ```bash
   cd backend
   npm run dev
   ```

2. Check logs for Sentry initialization:
   ```
   ✅ Sentry initialized successfully
      Environment: development
      Traces Sample Rate: 0.1
   ```

3. Test error capture:
   ```bash
   # Create a test endpoint that throws an error
   curl http://localhost:3001/api/test-error
   ```

4. Check Sentry dashboard for the error

### Frontend Verification

1. Start the frontend:
   ```bash
   cd frontend
   npm run dev
   ```

2. Open browser console and trigger an error

3. Check Sentry dashboard for the error

## Environment Variables

### Backend

Add to Railway or local `.env`:
```bash
SENTRY_DSN=https://[key]@[org].ingest.sentry.io/[project]
SENTRY_ENVIRONMENT=staging
SENTRY_TRACES_SAMPLE_RATE=0.1
SENTRY_PROFILES_SAMPLE_RATE=0.1
```

### Frontend

Add to Vercel or local `.env.local`:
```bash
NEXT_PUBLIC_SENTRY_DSN=https://[key]@[org].ingest.sentry.io/[project]
NEXT_PUBLIC_SENTRY_ENVIRONMENT=staging
NEXT_PUBLIC_SENTRY_TRACES_SAMPLE_RATE=0.1
```

## Optional: Source Maps Upload

For better error tracking, upload source maps to Sentry.

### Backend

Add to `package.json`:
```json
{
  "scripts": {
    "sentry:sourcemaps": "sentry-cli sourcemaps upload --org [org] --project [project] ./dist"
  }
}
```

### Frontend

Source maps are automatically uploaded by `@sentry/nextjs` during build if configured in `next.config.js`.

## Troubleshooting

### Backend: Module Not Found

If you see `Cannot find module '@sentry/node'`:
```bash
cd backend
npm install @sentry/node @sentry/profiling-node
```

### Frontend: Module Not Found

If you see `Cannot find module '@sentry/nextjs'`:
```bash
cd frontend
npm install @sentry/nextjs
```

### Sentry Not Capturing Errors

1. Verify DSN is correct
2. Check environment variable is set
3. Ensure Sentry is initialized before app starts
4. Check network connectivity to Sentry
5. Review Sentry quota limits

### TypeScript Errors

If you see TypeScript errors related to Sentry:
```bash
# Backend
cd backend
npm install --save-dev @types/node

# Frontend
cd frontend
npm install --save-dev @types/react @types/react-dom
```

## Cost Considerations

Sentry offers:
- **Free Tier**: 5,000 errors/month, 10,000 performance units/month
- **Team Plan**: $26/month for more quota
- **Business Plan**: Custom pricing

For staging, the free tier is usually sufficient. For production, consider a paid plan.

## Best Practices

1. **Sample Rates**: Use 10% (0.1) for staging, 1-5% for production
2. **Filter Sensitive Data**: Already implemented in configuration
3. **Set Release**: Use deployment ID or git commit
4. **Use Environments**: Separate staging and production projects
5. **Monitor Quota**: Check Sentry dashboard regularly
6. **Review Errors**: Set up weekly error review process

## Next Steps

1. Install Sentry packages (backend and frontend)
2. Configure environment variables
3. Test error capture
4. Set up alerts in Sentry dashboard
5. Configure integrations (Slack, email, etc.)

## Support

- **Sentry Docs**: https://docs.sentry.io
- **Sentry Support**: https://sentry.io/support
- **Community**: https://discord.gg/sentry

