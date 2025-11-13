# CI/CD Quick Reference

## 🚀 Quick Start

### First Time Setup
1. Add GitHub secrets (see below)
2. Enable branch protection on `main`
3. Enable Dependabot in repository settings
4. Test with a PR

### GitHub Secrets Required
```
VERCEL_TOKEN          → Get from vercel.com/account/tokens
VERCEL_ORG_ID         → Get from Vercel project settings
VERCEL_PROJECT_ID     → Get from Vercel project settings
RAILWAY_TOKEN         → Get from Railway account settings
SNYK_TOKEN           → Get from snyk.io account settings
```

## 📋 Workflows

| Workflow | When | Duration | Purpose |
|----------|------|----------|---------|
| **CI** | PR, Push | ~5-10 min | Lint, test, build |
| **Deploy** | Push to main | ~5-15 min | Deploy to production |
| **Security** | PR, Push, Daily | ~10-20 min | Security scanning |
| **PR Checks** | PR opened | ~1 min | PR validation |

## 🔄 Common Tasks

### Run CI Locally
```bash
# Lint
npm run lint
npm run format:check

# Test
npm run test

# Build
npm run build
```

### Manual Deploy
1. Go to Actions tab
2. Select "Deploy" workflow
3. Click "Run workflow"
4. Select branch → Run

### Fix Security Issues
```bash
# Check vulnerabilities
npm audit

# Fix automatically
npm audit fix

# Update specific package
npm update package-name
```

### Rollback Deployment

**Frontend (Vercel)**:
1. Vercel dashboard → Deployments
2. Find previous version → Promote to Production

**Backend (Railway)**:
1. Railway dashboard → Deployments
2. Find previous version → Redeploy

## 🏷️ PR Title Format

Use conventional commits:
```
feat(scope): add new feature
fix(scope): fix bug
docs: update documentation
chore(deps): update dependencies
```

Scopes: `backend`, `frontend`, `contracts`, `shared`, `ci`

## 🔒 Security

### Daily Scans
- Runs automatically at 2 AM UTC
- Check Security tab for results

### On PR
- Snyk dependency scan
- CodeQL code analysis
- Secret detection
- License compliance

### Fix Vulnerabilities
1. Review Security tab
2. Update dependencies
3. Run tests
4. Create PR

## 📊 Monitoring

### Check Workflow Status
- Actions tab → Select workflow
- Green ✅ = passed
- Red ❌ = failed (click for logs)

### Check Deployments
- **Vercel**: vercel.com/dashboard
- **Railway**: railway.app/dashboard

### View Logs
```bash
# Railway
railway logs

# Vercel
vercel logs
```

## ⚠️ Troubleshooting

### CI Fails
1. Check error in Actions tab
2. Run locally: `npm run lint && npm run test`
3. Fix issues
4. Push again

### Deploy Fails
1. Check Railway/Vercel logs
2. Verify environment variables
3. Check database connection
4. Verify build succeeds locally

### Security Scan Fails
1. Check Security tab
2. Review vulnerabilities
3. Update dependencies
4. Re-run workflow

## 📞 Get Help

- **Setup**: `.github/CICD_SETUP.md`
- **Deployment**: `DEPLOYMENT.md`
- **Security**: `SECURITY.md`
- **Workflows**: `.github/workflows/README.md`

## ✅ Pre-merge Checklist

- [ ] CI passing
- [ ] Security scans passing
- [ ] Code reviewed
- [ ] Tests added/updated
- [ ] Documentation updated
- [ ] No secrets committed

## 🎯 Success Indicators

✅ All PRs have passing checks
✅ Main branch always deployable
✅ Deployments complete in < 15 min
✅ Security issues detected within 24h
✅ Dependencies updated weekly
✅ Zero downtime deployments

## 🔗 Quick Links

- [GitHub Actions Docs](https://docs.github.com/en/actions)
- [Vercel Docs](https://vercel.com/docs)
- [Railway Docs](https://docs.railway.app/)
- [Snyk Docs](https://docs.snyk.io/)
