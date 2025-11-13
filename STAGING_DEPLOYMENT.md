# Staging Environment Deployment Guide

This guide provides step-by-step instructions for setting up and deploying CardanoPay to a staging environment.

## Overview

The staging environment uses:
- **Database**: Supabase (Managed PostgreSQL)
- **Cache**: Upstash (Managed Redis)
- **Backend**: Railway
- **Frontend**: Vercel
- **Blockchain**: Cardano Preview Testnet via Blockfrost

## Prerequisites

- GitHub repository with CardanoPay codebase
- Supabase account (https://supabase.com)
- Upstash account (https://upstash.com)
- Railway account (https://railway.app)
- Vercel account (https://vercel.com)
- Blockfrost API key for Preview testnet (https://blockfrost.io)

---

## Step 1: Setup Supabase (PostgreSQL Database)

### 1.1 Create Supabase Project

1. Go to https://supabase.com/dashboard
2. Click "New Project"
3. Configure project:
   - **Name**: `cardanopay-staging`
   - **Database Password**: Generate a strong password (save it securely)
   - **Region**: Choose closest to your users
   - **Pricing Plan**: Free tier is sufficient for staging

4. Wait for project to be provisioned (2-3 minutes)

### 1.2 Get Database Connection String

1. In Supabase dashboard, go to **Settings** → **Database**
2. Scroll to **Connection string** section
3. Select **URI** tab
4. Copy the connection string (format: `postgresql://postgres:[YOUR-PASSWORD]@[HOST]:5432/postgres`)
5. Replace `[YOUR-PASSWORD]` with your actual database password
6. Save this as `STAGING_DATABASE_URL`

### 1.3 Configure Connection Pooling (Recommended)

For better performance with serverless deployments:

1. In Supabase dashboard, go to **Settings** → **Database**
2. Find **Connection pooling** section
3. Copy the **Transaction** mode connection string
4. This uses port 6543 and includes connection pooling
5. Format: `postgresql://postgres.[PROJECT-REF]:[PASSWORD]@aws-0-[REGION].pooler.supabase.com:6543/postgres`

**Use the pooled connection string for Railway deployment.**

### 1.4 Enable Required Extensions

Supabase comes with most extensions pre-enabled. Verify these are active:

1. Go to **Database** → **Extensions**
2. Ensure these are enabled:
   - `uuid-ossp` (for UUID generation)
   - `pg_stat_statements` (for query performance monitoring)

---

## Step 2: Setup Upstash (Redis Cache)

### 2.1 Create Upstash Database

1. Go to https://console.upstash.com
2. Click "Create Database"
3. Configure database:
   - **Name**: `cardanopay-staging`
   - **Type**: Regional (for better latency)
   - **Region**: Choose same region as Supabase
   - **TLS**: Enabled (recommended)
   - **Eviction**: No eviction (we manage TTL in code)

4. Click "Create"

### 2.2 Get Redis Connection String

1. In database details page, find **REST API** section
2. Copy the **Redis URL** (format: `redis://default:[PASSWORD]@[HOST]:6379`)
3. Save this as `STAGING_REDIS_URL`

**Alternative**: Use the REST API endpoint for serverless environments:
- **UPSTASH_REDIS_REST_URL**: `https://[HOST]`
- **UPSTASH_REDIS_REST_TOKEN**: Your token

---

## Step 3: Get Blockfrost API Key

### 3.1 Create Blockfrost Account

1. Go to https://blockfrost.io
2. Sign up or log in
3. Go to **Dashboard**

### 3.2 Create Preview Testnet Project

1. Click "Add Project"
2. Select **Cardano Preview Testnet**
3. Name: `cardanopay-staging`
4. Click "Create"

### 3.3 Get API Key

1. In project dashboard, copy your **Project ID** (this is your API key)
2. Format: `preview[alphanumeric-string]`
3. Save this as `STAGING_BLOCKFROST_API_KEY`

---

## Step 4: Setup Railway (Backend Deployment)

### 4.1 Create Railway Project

1. Go to https://railway.app/dashboard
2. Click "New Project"
3. Select "Empty Project"
4. Name: `cardanopay-staging`

### 4.2 Create Backend Service

1. In project dashboard, click "New"
2. Select "GitHub Repo"
3. Connect your CardanoPay repository
4. Railway will detect the `railway.json` configuration

### 4.3 Configure Environment Variables

In Railway service settings, add these environment variables:

```bash
# Node Environment
NODE_ENV=staging

# Server
PORT=3001

# Database (from Supabase - use pooled connection)
DATABASE_URL=postgresql://postgres.[PROJECT-REF]:[PASSWORD]@aws-0-[REGION].pooler.supabase.com:6543/postgres

# Redis (from Upstash)
REDIS_URL=redis://default:[PASSWORD]@[HOST]:6379

# JWT Authentication (generate with: openssl rand -base64 32)
JWT_SECRET=[GENERATE-STRONG-SECRET-32-CHARS-MIN]
JWT_EXPIRES_IN=24h
JWT_REFRESH_EXPIRES_IN=7d

# Cardano Blockchain (from Blockfrost)
BLOCKFROST_API_KEY=preview[your-api-key]
BLOCKFROST_NETWORK=preview

# CORS (will be updated after Vercel deployment)
CORS_ORIGIN=https://cardanopay-staging.vercel.app

# Optional: Monitoring
# SENTRY_DSN=[your-sentry-dsn]
LOG_LEVEL=info
```

### 4.4 Configure Build Settings

Railway should auto-detect settings from `railway.json`, but verify:

- **Build Command**: `npm ci && npm run build:shared && npm run build:backend`
- **Start Command**: `cd backend && node dist/index.js`
- **Health Check Path**: `/health`

### 4.5 Get Railway Token (for CI/CD)

1. Go to **Account Settings** → **Tokens**
2. Click "Create Token"
3. Name: `GitHub Actions - Staging`
4. Copy the token
5. Save as GitHub secret: `RAILWAY_TOKEN_STAGING`

### 4.6 Deploy Backend

1. Click "Deploy" in Railway dashboard
2. Wait for build and deployment to complete
3. Once deployed, copy the public URL (e.g., `https://cardanopay-staging.up.railway.app`)
4. Save this as `STAGING_API_URL`

### 4.7 Run Database Migrations

After first deployment, run migrations:

```bash
# Install Railway CLI
npm install -g @railway/cli

# Login
railway login

# Link to your project
railway link

# Run migrations
cd backend
railway run npx prisma migrate deploy
```

Or use Railway dashboard:
1. Go to service settings
2. Click "Variables" → "Raw Editor"
3. Add one-time command: `cd backend && npx prisma migrate deploy`

---

## Step 5: Setup Vercel (Frontend Deployment)

### 5.1 Create Vercel Project

1. Go to https://vercel.com/dashboard
2. Click "Add New..." → "Project"
3. Import your CardanoPay repository
4. Configure:
   - **Framework Preset**: Next.js
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build` (Vercel handles this)
   - **Output Directory**: `.next`

### 5.2 Configure Environment Variables

In Vercel project settings → Environment Variables, add:

```bash
# API URL (from Railway deployment)
NEXT_PUBLIC_API_URL=https://cardanopay-staging.up.railway.app

# Cardano Network
NEXT_PUBLIC_NETWORK=preview
```

### 5.3 Configure Build Settings

Vercel should auto-detect Next.js, but verify:

1. Go to **Settings** → **General**
2. **Framework Preset**: Next.js
3. **Root Directory**: `frontend`
4. **Node.js Version**: 18.x

### 5.4 Get Vercel Credentials (for CI/CD)

1. Go to **Settings** → **General**
2. Copy **Project ID**
3. Go to your account settings → **Tokens**
4. Create new token: `GitHub Actions - Staging`
5. Copy the token

Save as GitHub secrets:
- `VERCEL_TOKEN_STAGING`: Your token
- `VERCEL_ORG_ID_STAGING`: Your organization ID
- `VERCEL_PROJECT_ID_STAGING`: Your project ID

### 5.5 Deploy Frontend

1. Click "Deploy" in Vercel dashboard
2. Wait for build and deployment
3. Once deployed, you'll get a URL like: `https://cardanopay-staging.vercel.app`

### 5.6 Update CORS in Railway

Go back to Railway and update the `CORS_ORIGIN` environment variable:

```bash
CORS_ORIGIN=https://cardanopay-staging.vercel.app
```

Redeploy the backend service for changes to take effect.

---

## Step 6: Configure GitHub Secrets

Add these secrets to your GitHub repository (Settings → Secrets and variables → Actions):

### Staging Environment Secrets

```
RAILWAY_TOKEN_STAGING=[your-railway-token]
VERCEL_TOKEN_STAGING=[your-vercel-token]
VERCEL_ORG_ID_STAGING=[your-org-id]
VERCEL_PROJECT_ID_STAGING=[your-project-id]
```

---

## Step 7: Setup Automated Deployments

### 7.1 Create Staging Deployment Workflow

The staging deployment workflow is configured in `.github/workflows/deploy-staging.yml`.

It triggers on:
- Push to `staging` branch
- Manual workflow dispatch

### 7.2 Create Staging Branch

```bash
# Create staging branch from main
git checkout main
git pull
git checkout -b staging
git push -u origin staging
```

### 7.3 Test Deployment

1. Make a small change and push to staging branch
2. Go to GitHub Actions tab
3. Watch the "Deploy to Staging" workflow run
4. Verify both backend and frontend deploy successfully

---

## Step 8: Verify Deployment

### 8.1 Check Backend Health

```bash
curl https://cardanopay-staging.up.railway.app/health
```

Expected response:
```json
{
  "status": "ok",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "uptime": 123.456
}
```

### 8.2 Check Backend Readiness

```bash
curl https://cardanopay-staging.up.railway.app/health/ready
```

Expected response:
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

### 8.3 Check Frontend

1. Open `https://cardanopay-staging.vercel.app` in browser
2. Verify page loads correctly
3. Check browser console for errors
4. Test wallet connection (if available)

### 8.4 Check API Documentation

Open `https://cardanopay-staging.up.railway.app/api/docs` to view Swagger UI.

---

## Step 9: Monitoring Setup (Optional but Recommended)

### 9.1 Railway Monitoring

Railway provides built-in monitoring:
1. Go to service dashboard
2. View **Metrics** tab for:
   - CPU usage
   - Memory usage
   - Network traffic
   - Request count

### 9.2 Vercel Analytics

Vercel provides built-in analytics:
1. Go to project dashboard
2. View **Analytics** tab for:
   - Page views
   - Performance metrics
   - Error tracking

### 9.3 Supabase Monitoring

1. Go to Supabase dashboard
2. View **Database** → **Reports** for:
   - Query performance
   - Connection count
   - Database size

### 9.4 Upstash Monitoring

1. Go to Upstash console
2. View database dashboard for:
   - Request count
   - Latency
   - Memory usage

---

## Troubleshooting

### Database Connection Issues

**Problem**: Backend can't connect to Supabase

**Solutions**:
1. Verify `DATABASE_URL` is correct and includes password
2. Check if using pooled connection string (port 6543)
3. Verify Supabase project is active
4. Check Railway logs for specific error messages

### Redis Connection Issues

**Problem**: Backend can't connect to Upstash

**Solutions**:
1. Verify `REDIS_URL` is correct
2. Check if TLS is required (use `rediss://` instead of `redis://`)
3. Verify Upstash database is active
4. Test connection with Redis CLI

### Blockfrost API Issues

**Problem**: Cardano service health check fails

**Solutions**:
1. Verify `BLOCKFROST_API_KEY` is correct
2. Ensure using Preview testnet key (starts with `preview`)
3. Check Blockfrost dashboard for API quota
4. Verify network setting is `preview`

### CORS Errors

**Problem**: Frontend can't connect to backend

**Solutions**:
1. Verify `CORS_ORIGIN` in Railway matches Vercel URL exactly
2. Include protocol (`https://`)
3. No trailing slash in URL
4. Redeploy backend after changing CORS settings

### Build Failures

**Problem**: Railway or Vercel build fails

**Solutions**:
1. Check build logs for specific errors
2. Verify all dependencies in `package.json`
3. Ensure shared package builds first
4. Check TypeScript compilation errors
5. Verify Node.js version compatibility

### Migration Failures

**Problem**: Prisma migrations fail

**Solutions**:
1. Check if database is accessible
2. Verify `DATABASE_URL` has correct permissions
3. Run migrations manually using Railway CLI
4. Check for schema conflicts
5. Review migration files for issues

---

## Maintenance

### Updating Environment Variables

**Railway**:
1. Go to service settings → Variables
2. Update variable
3. Service will automatically redeploy

**Vercel**:
1. Go to project settings → Environment Variables
2. Update variable
3. Redeploy from dashboard or push new commit

### Database Backups

**Supabase** provides automatic daily backups on paid plans. For free tier:
1. Use `pg_dump` to create manual backups
2. Store backups securely (S3, Google Cloud Storage)
3. Schedule regular backup jobs

### Monitoring Costs

- **Supabase Free**: 500MB database, 2GB bandwidth
- **Upstash Free**: 10,000 commands/day
- **Railway**: $5/month credit, pay-as-you-go after
- **Vercel Free**: 100GB bandwidth, unlimited deployments

Monitor usage in respective dashboards to avoid unexpected charges.

---

## Security Checklist

- [ ] Strong JWT secret generated (min 32 characters)
- [ ] Database password is strong and unique
- [ ] All secrets stored in environment variables (never in code)
- [ ] CORS properly configured with specific origins
- [ ] TLS/SSL enabled for all connections
- [ ] Blockfrost API key kept secure
- [ ] Railway and Vercel tokens have limited scope
- [ ] Regular security updates applied
- [ ] Monitoring and alerting configured
- [ ] Backup strategy in place

---

## Next Steps

After staging is deployed and verified:

1. **Test thoroughly**: Run E2E tests against staging
2. **Load testing**: Verify performance under load
3. **Security testing**: Run security scans
4. **Documentation**: Update API docs if needed
5. **Production planning**: Prepare production deployment

---

## Support Resources

- **Supabase**: https://supabase.com/docs
- **Upstash**: https://docs.upstash.com
- **Railway**: https://docs.railway.app
- **Vercel**: https://vercel.com/docs
- **Blockfrost**: https://docs.blockfrost.io

