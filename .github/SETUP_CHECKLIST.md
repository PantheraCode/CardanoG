# CI/CD Setup Checklist

Use this checklist to ensure your CI/CD pipeline is properly configured.

## ✅ Pre-Setup

- [ ] GitHub repository created with admin access
- [ ] Code pushed to repository
- [ ] Team members have appropriate access levels
- [ ] `.github/workflows/` directory exists with workflow files

## ✅ GitHub Configuration

### Repository Settings

- [ ] Go to Settings → General
- [ ] Enable Issues
- [ ] Enable Pull Requests
- [ ] Disable Wiki (optional)
- [ ] Disable Projects (optional)

### Security Settings

- [ ] Go to Settings → Security
- [ ] Enable Dependabot alerts
- [ ] Enable Dependabot security updates
- [ ] Enable Code scanning (CodeQL)
- [ ] Enable Secret scanning
- [ ] Enable Push protection for secrets

### Branch Protection

- [ ] Go to Settings → Branches
- [ ] Add rule for `main` branch
- [ ] ✅ Require pull request before merging
- [ ] ✅ Require 1 approval
- [ ] ✅ Dismiss stale reviews
- [ ] ✅ Require status checks to pass
  - [ ] Add: "Lint and Type Check"
  - [ ] Add: "Test All Packages"
  - [ ] Add: "Build All Packages"
- [ ] ✅ Require branches to be up to date
- [ ] ✅ Require conversation resolution
- [ ] ✅ Include administrators

## ✅ Vercel Setup

### Create Project

- [ ] Sign up/login to Vercel
- [ ] Click "Add New → Project"
- [ ] Import GitHub repository
- [ ] Configure project:
  - [ ] Framework: Next.js
  - [ ] Root Directory: `frontend`
  - [ ] Build Command: `npm run build`
  - [ ] Output Directory: `.next`

### Environment Variables

- [ ] Add `NEXT_PUBLIC_API_URL` (staging)
- [ ] Add `NEXT_PUBLIC_NETWORK` (preview)
- [ ] Note: Production variables added separately

### Get Credentials

- [ ] Copy Project ID from Settings → General
- [ ] Copy Organization ID from Settings → General
- [ ] Create token at vercel.com/account/tokens
- [ ] Save token securely

## ✅ Railway Setup

### Create Project

- [ ] Sign up/login to Railway
- [ ] Click "New Project"
- [ ] Select "Deploy from GitHub repo"
- [ ] Choose repository

### Add Services

- [ ] Add PostgreSQL database
  - [ ] Note: `DATABASE_URL` auto-configured
- [ ] Add Redis database
  - [ ] Note: `REDIS_URL` auto-configured
- [ ] Add Backend service
  - [ ] Root Directory: `backend`
  - [ ] Build Command: `npm ci && npm run build:shared && npm run build:backend`
  - [ ] Start Command: `cd backend && node dist/index.js`

### Environment Variables

- [ ] Add `NODE_ENV=production`
- [ ] Add `PORT=3001`
- [ ] Add `JWT_SECRET` (generate secure random string)
- [ ] Add `BLOCKFROST_API_KEY`
- [ ] Add `BLOCKFROST_NETWORK=preview`
- [ ] Add `CORS_ORIGIN` (Vercel URL)

### Get Token

- [ ] Go to Account Settings → Tokens
- [ ] Create token named "GitHub Actions"
- [ ] Save token securely

## ✅ Snyk Setup

### Create Account

- [ ] Sign up at snyk.io with GitHub
- [ ] Authorize Snyk to access repositories

### Import Project

- [ ] Go to Projects
- [ ] Click "Add project → GitHub"
- [ ] Select CardanoPay repository
- [ ] Wait for initial scan

### Get Token

- [ ] Go to Account Settings
- [ ] Copy Auth Token
- [ ] Save token securely

## ✅ GitHub Secrets

### Add Secrets

Go to Settings → Secrets and variables → Actions → New repository secret

- [ ] `VERCEL_TOKEN` = [token from Vercel]
- [ ] `VERCEL_ORG_ID` = [org ID from Vercel]
- [ ] `VERCEL_PROJECT_ID` = [project ID from Vercel]
- [ ] `RAILWAY_TOKEN` = [token from Railway]
- [ ] `SNYK_TOKEN` = [token from Snyk]

### Verify Secrets

- [ ] All 5 secrets added
- [ ] No typos in secret names
- [ ] Values are correct (no extra spaces)

## ✅ Test Workflows

### Test CI Workflow

- [ ] Create new branch: `git checkout -b test-ci`
- [ ] Make small change (e.g., update README)
- [ ] Commit and push
- [ ] Open pull request
- [ ] Verify CI workflow runs
- [ ] Check all jobs pass:
  - [ ] Lint and Type Check ✅
  - [ ] Test All Packages ✅
  - [ ] Build All Packages ✅

### Test Security Workflow

- [ ] Verify Security workflow runs on PR
- [ ] Check Security tab for results
- [ ] Verify no critical issues found

### Test PR Checks

- [ ] Verify PR title validation works
- [ ] Check auto-labels applied
- [ ] See welcome comment on PR

### Test Deploy Workflow

- [ ] Merge test PR to main
- [ ] Verify Deploy workflow triggers
- [ ] Check backend deploys to Railway
- [ ] Check frontend deploys to Vercel
- [ ] Verify both services are live

## ✅ Verify Deployments

### Backend (Railway)

- [ ] Go to Railway dashboard
- [ ] Check service is running
- [ ] View logs for errors
- [ ] Test health endpoint: `https://your-backend.railway.app/health`
- [ ] Verify database migrations ran

### Frontend (Vercel)

- [ ] Go to Vercel dashboard
- [ ] Check deployment succeeded
- [ ] Visit site: `https://your-frontend.vercel.app`
- [ ] Test basic functionality
- [ ] Check browser console for errors

## ✅ Configure Monitoring

### Railway

- [ ] Enable metrics in Railway dashboard
- [ ] Set up alerts for:
  - [ ] High CPU usage
  - [ ] High memory usage
  - [ ] Service crashes

### Vercel

- [ ] Enable Analytics
- [ ] Review deployment logs
- [ ] Check for build warnings

### GitHub

- [ ] Enable email notifications for workflow failures
- [ ] Watch repository for updates
- [ ] Subscribe to security alerts

## ✅ Documentation

### Update README

- [ ] Add workflow status badges
- [ ] Update setup instructions
- [ ] Add deployment information
- [ ] Link to documentation

### Team Documentation

- [ ] Share QUICK_REFERENCE.md with team
- [ ] Review CICD_SETUP.md together
- [ ] Ensure everyone knows rollback procedure
- [ ] Document any custom configurations

## ✅ Security Review

### Secrets Management

- [ ] No secrets in code
- [ ] All secrets in GitHub Secrets
- [ ] Secrets documented (not values!)
- [ ] Team knows how to rotate secrets

### Access Control

- [ ] Review who has admin access
- [ ] Verify service account permissions
- [ ] Enable 2FA on all accounts:
  - [ ] GitHub
  - [ ] Vercel
  - [ ] Railway
  - [ ] Snyk

### Security Scanning

- [ ] Dependabot enabled
- [ ] Security workflow running
- [ ] Team knows how to handle alerts
- [ ] Process for vulnerability response

## ✅ Final Checks

### Functionality

- [ ] Can create PR
- [ ] CI runs on PR
- [ ] Can merge to main
- [ ] Deploy runs on merge
- [ ] Services are live
- [ ] Can rollback if needed

### Performance

- [ ] CI completes in < 10 minutes
- [ ] Deploy completes in < 15 minutes
- [ ] No unnecessary workflow runs
- [ ] Caching working properly

### Team Readiness

- [ ] Team trained on workflows
- [ ] Documentation accessible
- [ ] Support contacts known
- [ ] Incident response plan ready

## ✅ Post-Setup

### Week 1

- [ ] Monitor all workflow runs
- [ ] Fix any issues immediately
- [ ] Review Dependabot PRs
- [ ] Check security scan results

### Week 2

- [ ] Review workflow performance
- [ ] Optimize if needed
- [ ] Update documentation
- [ ] Gather team feedback

### Month 1

- [ ] Review all metrics
- [ ] Rotate secrets
- [ ] Update dependencies
- [ ] Plan improvements

## 🎉 Success Criteria

Your CI/CD pipeline is ready when:

✅ All checklist items completed
✅ Test PR successfully deployed
✅ Team can use workflows independently
✅ Monitoring and alerts configured
✅ Documentation complete and accessible
✅ Security measures in place
✅ Rollback procedure tested

## 📞 Need Help?

- **Setup Issues**: See `.github/CICD_SETUP.md`
- **Deployment Issues**: See `DEPLOYMENT.md`
- **Security Issues**: See `SECURITY.md`
- **Quick Reference**: See `.github/QUICK_REFERENCE.md`

## 📝 Notes

Use this space to document any custom configurations or decisions:

```
Date: ___________
Configured by: ___________
Custom settings:
- 
- 
- 

Issues encountered:
- 
- 
- 

Resolutions:
- 
- 
- 
```
