# GitHub Actions Workflows

This directory contains all CI/CD workflows for CardanoPay.

## Workflows Overview

### CI Workflow (`ci.yml`)

**Trigger**: Push to `main`/`develop` branches, Pull Requests

**Purpose**: Continuous Integration - ensures code quality and tests pass

**Jobs**:

1. **Lint and Type Check**
   - Runs ESLint on all packages
   - Checks code formatting with Prettier
   - Type checks TypeScript in backend, frontend, and shared packages
   - Fast feedback on code quality issues

2. **Test All Packages**
   - Spins up PostgreSQL and Redis services
   - Runs backend tests with test database
   - Runs frontend tests
   - Runs shared package tests
   - Ensures all functionality works correctly

3. **Build All Packages**
   - Builds shared package first (dependency)
   - Builds backend and frontend
   - Uploads build artifacts for inspection
   - Verifies production builds succeed

**Caching**: Uses npm cache to speed up dependency installation

**Duration**: ~5-10 minutes

---

### Deploy Workflow (`deploy.yml`)

**Trigger**: Push to `main` branch, Manual dispatch

**Purpose**: Automated deployment to production environments

**Jobs**:

1. **Deploy Backend to Railway**
   - Builds shared and backend packages
   - Deploys to Railway using Railway CLI
   - Runs database migrations automatically
   - Ensures backend is live and healthy

2. **Deploy Frontend to Vercel**
   - Builds shared and frontend packages
   - Deploys to Vercel using Vercel Action
   - Deploys to production domain
   - Ensures frontend is live

3. **Notify Deployment Status**
   - Reports success or failure
   - Can be extended to send Slack/Discord notifications

**Required Secrets**:
- `RAILWAY_TOKEN`: Railway authentication token
- `VERCEL_TOKEN`: Vercel authentication token
- `VERCEL_ORG_ID`: Vercel organization ID
- `VERCEL_PROJECT_ID`: Vercel project ID

**Duration**: ~5-15 minutes

---

### Security Workflow (`security.yml`)

**Trigger**: Push to `main`/`develop`, Pull Requests, Daily at 2 AM UTC, Manual dispatch

**Purpose**: Automated security scanning and vulnerability detection

**Jobs**:

1. **Snyk Dependency Scanning**
   - Scans all npm dependencies for known vulnerabilities
   - Checks all workspace packages
   - Uploads results to GitHub Security tab
   - Fails on high severity issues

2. **CodeQL SAST Analysis**
   - Static Application Security Testing
   - Analyzes JavaScript and TypeScript code
   - Detects security vulnerabilities and code quality issues
   - Uses security-extended queries

3. **NPM Audit**
   - Runs npm audit on all packages
   - Checks for moderate+ severity vulnerabilities
   - Provides detailed vulnerability reports

4. **Secret Scanning**
   - Uses TruffleHog to detect committed secrets
   - Scans entire git history
   - Prevents API keys, tokens from being committed

5. **Dependency Review** (PR only)
   - Reviews new dependencies in pull requests
   - Checks for license compliance
   - Denies GPL-2.0 and GPL-3.0 licenses

6. **Security Summary**
   - Aggregates all security scan results
   - Provides overall security status
   - Fails if critical issues found

**Required Secrets**:
- `SNYK_TOKEN`: Snyk authentication token

**Duration**: ~10-20 minutes

---

## Setting Up Workflows

### 1. Configure GitHub Secrets

Go to repository Settings → Secrets and variables → Actions

Add the following secrets:

```
RAILWAY_TOKEN=<your-railway-token>
VERCEL_TOKEN=<your-vercel-token>
VERCEL_ORG_ID=<your-vercel-org-id>
VERCEL_PROJECT_ID=<your-vercel-project-id>
SNYK_TOKEN=<your-snyk-token>
```

### 2. Enable GitHub Actions

Ensure GitHub Actions are enabled in repository settings.

### 3. Configure Branch Protection

Recommended branch protection rules for `main`:

- Require pull request reviews
- Require status checks to pass (CI workflow)
- Require branches to be up to date
- Include administrators

### 4. Enable Security Features

Enable in repository Settings → Security:

- Dependabot alerts
- Dependabot security updates
- Code scanning alerts
- Secret scanning

## Workflow Dependencies

```
CI Workflow
├── Lint Job (runs first)
├── Test Job (runs first)
└── Build Job (requires lint and test)

Deploy Workflow
├── Deploy Backend (independent)
├── Deploy Frontend (independent)
└── Notify (requires both deploys)

Security Workflow
├── Snyk (independent)
├── CodeQL (independent)
├── NPM Audit (independent)
├── Secret Scanning (independent)
├── Dependency Review (independent, PR only)
└── Security Summary (requires all)
```

## Monitoring Workflows

### View Workflow Runs

1. Go to repository → Actions tab
2. Select workflow from left sidebar
3. View run history and logs

### Debugging Failed Workflows

1. Click on failed workflow run
2. Expand failed job
3. Review step logs
4. Check for error messages
5. Re-run failed jobs if transient issue

### Workflow Badges

Add to README.md:

```markdown
![CI](https://github.com/your-org/cardanopay/workflows/CI/badge.svg)
![Deploy](https://github.com/your-org/cardanopay/workflows/Deploy/badge.svg)
![Security](https://github.com/your-org/cardanopay/workflows/Security%20Scanning/badge.svg)
```

## Best Practices

### For Contributors

1. **Run tests locally** before pushing
   ```bash
   npm run test
   npm run lint
   npm run format:check
   ```

2. **Keep PRs small** for faster CI runs

3. **Fix CI failures immediately** - don't merge failing PRs

4. **Review security scan results** in PRs

### For Maintainers

1. **Monitor workflow runs** regularly

2. **Keep secrets up to date** - rotate tokens quarterly

3. **Review Dependabot PRs** weekly

4. **Update workflows** when adding new packages

5. **Test workflow changes** in feature branches first

## Troubleshooting

### Common Issues

**Issue**: npm ci fails with dependency errors
- **Solution**: Delete package-lock.json and regenerate, or check for version conflicts

**Issue**: Tests fail in CI but pass locally
- **Solution**: Check environment variables, ensure test database is clean

**Issue**: Build fails with TypeScript errors
- **Solution**: Run `npm run build` locally, fix type errors

**Issue**: Deployment fails
- **Solution**: Check Railway/Vercel logs, verify secrets are set

**Issue**: Security scan finds vulnerabilities
- **Solution**: Run `npm audit fix`, update dependencies, or add exceptions if false positive

### Getting Help

- Check workflow logs for detailed error messages
- Review GitHub Actions documentation
- Check Railway/Vercel status pages
- Contact DevOps team

## Maintenance

### Regular Tasks

- **Weekly**: Review Dependabot PRs
- **Monthly**: Review security scan results
- **Quarterly**: Rotate API tokens and secrets
- **Annually**: Review and update workflow configurations

### Updating Workflows

1. Create feature branch
2. Modify workflow files
3. Test in PR
4. Review changes with team
5. Merge to main

## Additional Resources

- [GitHub Actions Documentation](https://docs.github.com/en/actions)
- [Railway Documentation](https://docs.railway.app/)
- [Vercel Documentation](https://vercel.com/docs)
- [Snyk Documentation](https://docs.snyk.io/)
- [CodeQL Documentation](https://codeql.github.com/docs/)
