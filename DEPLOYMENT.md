# Deployment Guide

This guide covers deploying CardanoPay to production using automated CI/CD pipelines.

## Overview

CardanoPay uses GitHub Actions for CI/CD with the following deployment targets:

- **Frontend**: Vercel (Next.js hosting)
- **Backend**: Railway (Node.js hosting with PostgreSQL and Redis)

## Prerequisites

1. GitHub repository with the CardanoPay codebase
2. Vercel account and project
3. Railway account and project
4. Required API keys (Blockfrost)

## GitHub Secrets Configuration

Configure the following secrets in your GitHub repository settings (Settings → Secrets and variables → Actions):

### Vercel Deployment Secrets

- `VERCEL_TOKEN`: Your Vercel authentication token
  - Get from: https://vercel.com/account/tokens
  
- `VERCEL_ORG_ID`: Your Vercel organization ID
  - Get from: Vercel project settings → General
  
- `VERCEL_PROJECT_ID`: Your Vercel project ID
  - Get from: Vercel project settings → General

### Railway Deployment Secrets

- `RAILWAY_TOKEN`: Your Railway authentication token
  - Get from: Railway account settings → Tokens

## Vercel Setup

1. **Create Vercel Project**:
   ```bash
   npm install -g vercel
   cd frontend
   vercel
   ```

2. **Configure Environment Variables** in Vercel dashboard:
   - `NEXT_PUBLIC_API_URL`: Your backend API URL (e.g., https://api.cardanopay.com)
   - `NEXT_PUBLIC_NETWORK`: Cardano network (preview/preprod/mainnet)

3. **Link Project**:
   - Note your Organization ID and Project ID from project settings
   - Add these as GitHub secrets

## Railway Setup

1. **Create Railway Project**:
   - Go to https://railway.app
   - Create new project
   - Add PostgreSQL service
   - Add Redis service

2. **Configure Environment Variables** in Railway dashboard:
   - `DATABASE_URL`: Automatically set by Railway PostgreSQL service
   - `REDIS_URL`: Automatically set by Railway Redis service
   - `JWT_SECRET`: Generate a secure random string
   - `BLOCKFROST_API_KEY`: Your Blockfrost API key
   - `BLOCKFROST_NETWORK`: preview/preprod/mainnet
   - `PORT`: 3001 (or Railway's PORT variable)
   - `CORS_ORIGIN`: Your frontend URL (e.g., https://cardanopay.vercel.app)
   - `NODE_ENV`: production

3. **Get Railway Token**:
   - Go to Account Settings → Tokens
   - Create new token
   - Add as GitHub secret `RAILWAY_TOKEN`

## Deployment Workflow

### Automatic Deployments

Deployments trigger automatically on push to `main` branch:

1. **CI Pipeline** runs first:
   - Linting and type checking
   - All tests (backend, frontend, shared)
   - Build verification

2. **Deploy Pipeline** runs after CI passes:
   - Backend deploys to Railway
   - Database migrations run automatically
   - Frontend deploys to Vercel

### Manual Deployments

Trigger manual deployment from GitHub Actions:

1. Go to Actions tab
2. Select "Deploy" workflow
3. Click "Run workflow"
4. Select branch and run

## Database Migrations

Migrations run automatically during Railway deployment via the deploy workflow.

To run migrations manually:

```bash
# Using Railway CLI
railway login
railway link
cd backend
railway run npx prisma migrate deploy
```

## Monitoring Deployments

### Vercel

- View deployment logs: https://vercel.com/dashboard
- Check deployment status in GitHub Actions
- Monitor via Vercel CLI: `vercel logs`

### Railway

- View deployment logs: https://railway.app/dashboard
- Check service health: Railway dashboard → Service → Metrics
- Monitor via Railway CLI: `railway logs`

## Rollback Procedure

### Frontend (Vercel)

1. Go to Vercel dashboard → Deployments
2. Find previous successful deployment
3. Click "..." → "Promote to Production"

### Backend (Railway)

1. Go to Railway dashboard → Deployments
2. Find previous successful deployment
3. Click "Redeploy"

Or use Railway CLI:
```bash
railway rollback
```

## Health Checks

Both services expose health check endpoints:

- **Backend**: `https://api.cardanopay.com/health`
- **Frontend**: Vercel automatically monitors Next.js health

## Troubleshooting

### Deployment Fails

1. Check GitHub Actions logs for error details
2. Verify all secrets are correctly configured
3. Ensure environment variables are set in Vercel/Railway
4. Check service logs in respective dashboards

### Database Migration Fails

1. Check Railway logs for migration errors
2. Verify DATABASE_URL is correct
3. Manually run migrations using Railway CLI
4. Check Prisma schema for issues

### Build Fails

1. Verify all dependencies are in package.json
2. Check TypeScript compilation errors
3. Ensure shared package builds first
4. Review build logs in GitHub Actions

## Security Considerations

- Never commit secrets to repository
- Rotate API keys regularly
- Use environment-specific configurations
- Enable 2FA on Vercel and Railway accounts
- Review deployment logs for sensitive data leaks
- Use Railway's private networking for database connections

## Cost Optimization

### Vercel

- Free tier: Suitable for development/staging
- Pro tier: Recommended for production
- Monitor bandwidth and build minutes

### Railway

- Pay-as-you-go pricing
- Monitor resource usage in dashboard
- Scale services based on traffic
- Use connection pooling for database

## Production Checklist

Before deploying to production:

- [ ] All tests passing
- [ ] Environment variables configured
- [ ] Database backups enabled
- [ ] Monitoring and alerting setup
- [ ] Domain names configured
- [ ] SSL certificates active
- [ ] CORS origins properly set
- [ ] Rate limiting configured
- [ ] Security headers enabled
- [ ] Error tracking setup (Sentry)
- [ ] Performance monitoring enabled
- [ ] Backup and recovery plan documented

## Support

For deployment issues:

- Vercel: https://vercel.com/support
- Railway: https://railway.app/help
- GitHub Actions: https://docs.github.com/actions
