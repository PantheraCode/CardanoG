# CI/CD Setup Guide

Complete guide to setting up the CI/CD pipeline for CardanoPay.

## Prerequisites

Before setting up CI/CD, ensure you have:

- [ ] GitHub repository with admin access
- [ ] Vercel account (for frontend hosting)
- [ ] Railway account (for backend hosting)
- [ ] Snyk account (for security scanning)
- [ ] Blockfrost API key (for Cardano integration)

## Step 1: GitHub Repository Setup

### 1.1 Enable GitHub Features

1. Go to repository **Settings → General**
2. Enable the following features:
   - Issues
   - Pull Requests
   - Discussions (optional)

3. Go to **Settings → Security**
4. Enable:
   - Dependabot alerts
   - Dependabot security updates
   - Code scanning (CodeQL)
   - Secret scanning

### 1.2 Configure Branch Protection

1. Go to **Settings → Branches**
2. Add branch protection rule for `main`:

```
Branch name pattern: main

Protect matching branches:
☑ Require a pull request before merging
  ☑ Require approvals (1)
  ☑ Dismiss stale pull request approvals when new commits are pushed
☑ Require status checks to pass before merging
  ☑ Require branches to be up to date before merging
  Status checks:
    - Lint and Type Check
    - Test All Packages
    - Build All Packages
☑ Require conversation resolution before merging
☑ Do not allow bypassing the above settings
```

## Step 2: Vercel Setup

### 2.1 Create Vercel Project

1. Go to https://vercel.com/dashboard
2. Click **Add New → Project**
3. Import your GitHub repository
4. Configure project:
   - **Framework Preset**: Next.js
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build`
   - **Output Directory**: `.next`

### 2.2 Configure Environment Variables

In Vercel project settings, add:

```
NEXT_PUBLIC_API_URL=https://your-backend-url.railway.app
NEXT_PUBLIC_NETWORK=preview
```

For production:
```
NEXT_PUBLIC_API_URL=https://api.cardanopay.com
NEXT_PUBLIC_NETWORK=mainnet
```

### 2.3 Get Vercel Credentials

1. Go to **Settings → General**
2. Copy **Project ID** and **Organization ID**
3. Go to https://vercel.com/account/tokens
4. Create new token with name "GitHub Actions"
5. Copy the token

### 2.4 Add to GitHub Secrets

Go to GitHub repository **Settings → Secrets and variables → Actions**

Add:
```
VERCEL_TOKEN=<your-token>
VERCEL_ORG_ID=<your-org-id>
VERCEL_PROJECT_ID=<your-project-id>
```

## Step 3: Railway Setup

### 3.1 Create Railway Project

1. Go to https://railway.app/dashboard
2. Click **New Project**
3. Select **Deploy from GitHub repo**
4. Choose your repository

### 3.2 Add Services

Add the following services to your Railway project:

**PostgreSQL**:
1. Click **New → Database → PostgreSQL**
2. Railway will automatically set `DATABASE_URL`

**Redis**:
1. Click **New → Database → Redis**
2. Railway will automatically set `REDIS_URL`

**Backend Service**:
1. Click **New → GitHub Repo**
2. Select your repository
3. Configure:
   - **Root Directory**: `backend`
   - **Build Command**: `npm ci && npm run build:shared && npm run build:backend`
   - **Start Command**: `cd backend && node dist/index.js`

### 3.3 Configure Environment Variables

In Railway backend service settings, add:

```
NODE_ENV=production
PORT=3001
JWT_SECRET=<generate-secure-random-string>
BLOCKFROST_API_KEY=<your-blockfrost-key>
BLOCKFROST_NETWORK=preview
CORS_ORIGIN=https://your-frontend.vercel.app
```

**Generate JWT_SECRET**:
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### 3.4 Get Railway Token

1. Go to **Account Settings → Tokens**
2. Click **Create Token**
3. Name it "GitHub Actions"
4. Copy the token

### 3.5 Add to GitHub Secrets

```
RAILWAY_TOKEN=<your-token>
```

## Step 4: Snyk Setup

### 4.1 Create Snyk Account

1. Go to https://snyk.io/
2. Sign up with GitHub
3. Authorize Snyk to access your repositories

### 4.2 Import Project

1. Go to **Projects**
2. Click **Add project → GitHub**
3. Select CardanoPay repository
4. Snyk will scan all package.json files

### 4.3 Get Snyk Token

1. Go to **Account Settings**
2. Click **General**
3. Copy your **Auth Token**

### 4.4 Add to GitHub Secrets

```
SNYK_TOKEN=<your-token>
```

## Step 5: Verify Workflows

### 5.1 Test CI Workflow

1. Create a new branch
2. Make a small change
3. Push to GitHub
4. Open a pull request
5. Verify CI workflow runs:
   - Lint and Type Check ✓
   - Test All Packages ✓
   - Build All Packages ✓

### 5.2 Test Security Workflow

1. Security workflow runs automatically on PR
2. Check **Actions** tab for results
3. Review any security findings in **Security** tab

### 5.3 Test Deploy Workflow

1. Merge PR to `main` branch
2. Deploy workflow runs automatically
3. Verify deployments:
   - Backend on Railway
   - Frontend on Vercel

## Step 6: Configure Notifications (Optional)

### Slack Integration

1. Create Slack webhook URL
2. Add to GitHub secrets: `SLACK_WEBHOOK_URL`
3. Update workflows to send notifications

### Discord Integration

1. Create Discord webhook URL
2. Add to GitHub secrets: `DISCORD_WEBHOOK_URL`
3. Update workflows to send notifications

## Step 7: Monitoring Setup

### 7.1 Railway Monitoring

1. Go to Railway project
2. Click on backend service
3. Go to **Metrics** tab
4. Monitor:
   - CPU usage
   - Memory usage
   - Request rate
   - Error rate

### 7.2 Vercel Monitoring

1. Go to Vercel project
2. Click **Analytics**
3. Monitor:
   - Page views
   - Response times
   - Error rates

### 7.3 GitHub Actions Monitoring

1. Go to **Actions** tab
2. Monitor workflow runs
3. Set up email notifications for failures

## Troubleshooting

### CI Workflow Fails

**Lint errors**:
```bash
npm run lint
npm run format
```

**Test failures**:
```bash
npm run test
# Check logs for specific failures
```

**Build errors**:
```bash
npm run build
# Fix TypeScript errors
```

### Deploy Workflow Fails

**Railway deployment fails**:
1. Check Railway logs
2. Verify environment variables
3. Check database connection
4. Verify build command

**Vercel deployment fails**:
1. Check Vercel logs
2. Verify environment variables
3. Check build output
4. Verify API URL is correct

### Security Workflow Fails

**Snyk finds vulnerabilities**:
```bash
npm audit
npm audit fix
# Or update specific packages
```

**CodeQL finds issues**:
1. Review findings in Security tab
2. Fix code issues
3. Re-run workflow

**Secret detected**:
1. Rotate the exposed secret immediately
2. Remove from git history
3. Update in all environments

## Maintenance

### Weekly Tasks

- [ ] Review Dependabot PRs
- [ ] Check security scan results
- [ ] Monitor deployment success rate

### Monthly Tasks

- [ ] Review workflow performance
- [ ] Update dependencies
- [ ] Check resource usage (Railway/Vercel)

### Quarterly Tasks

- [ ] Rotate API tokens
- [ ] Review and update secrets
- [ ] Audit access permissions
- [ ] Review workflow configurations

## Security Best Practices

1. **Never commit secrets** - Use GitHub Secrets
2. **Rotate tokens regularly** - Every 90 days
3. **Use least privilege** - Minimal permissions for tokens
4. **Enable 2FA** - On all accounts
5. **Review access logs** - Monthly
6. **Keep dependencies updated** - Weekly
7. **Monitor security alerts** - Daily

## Getting Help

- **GitHub Actions**: https://docs.github.com/en/actions
- **Railway**: https://docs.railway.app/
- **Vercel**: https://vercel.com/docs
- **Snyk**: https://docs.snyk.io/

## Checklist

Before going to production:

- [ ] All GitHub secrets configured
- [ ] Branch protection rules enabled
- [ ] Dependabot enabled
- [ ] Security scanning enabled
- [ ] Vercel project configured
- [ ] Railway project configured
- [ ] Environment variables set
- [ ] Database migrations tested
- [ ] CI workflow passing
- [ ] Deploy workflow tested
- [ ] Security workflow passing
- [ ] Monitoring configured
- [ ] Backup strategy in place
- [ ] Rollback procedure documented
- [ ] Team has access to all services
- [ ] Documentation updated

## Success Criteria

Your CI/CD pipeline is successfully set up when:

✅ Pull requests automatically run tests and checks
✅ Merges to main automatically deploy to production
✅ Security scans run daily and on every PR
✅ Dependabot creates PRs for dependency updates
✅ Failed deployments are detected and alerted
✅ Team can monitor all services
✅ Rollback can be performed in < 5 minutes
