# Staging Environment - Quick Start Guide

This is a condensed guide for quickly deploying CardanoPay to staging. For detailed instructions, see [STAGING_DEPLOYMENT.md](./STAGING_DEPLOYMENT.md).

## Prerequisites Checklist

- [ ] Supabase account (https://supabase.com)
- [ ] Upstash account (https://upstash.com)
- [ ] Railway account (https://railway.app)
- [ ] Vercel account (https://vercel.com)
- [ ] Blockfrost API key (https://blockfrost.io)
- [ ] GitHub repository access

## Quick Setup (5 Steps)

### 1. Create Infrastructure (10 minutes)

**Supabase (Database)**:
1. Create project → Copy pooled connection string
2. Save as `SUPABASE_URL`

**Upstash (Redis)**:
1. Create database → Copy Redis URL
2. Save as `UPSTASH_URL`

**Blockfrost (Cardano)**:
1. Create Preview testnet project → Copy API key
2. Save as `BLOCKFROST_KEY`

### 2. Run Setup Script (2 minutes)

**Linux/Mac**:
```bash
chmod +x scripts/setup-staging.sh
./scripts/setup-staging.sh
```

**Windows**:
```powershell
.\scripts\setup-staging.ps1
```

This creates:
- `backend/.env.staging`
- `frontend/.env.staging`

### 3. Deploy Backend to Railway (5 minutes)

1. Create Railway project
2. Connect GitHub repository
3. Copy environment variables from `backend/.env.staging` to Railway
4. Deploy → Wait for build
5. Run migrations:
   ```bash
   railway run npx prisma migrate deploy
   ```
6. Copy Railway URL (e.g., `https://cardanopay-staging.up.railway.app`)

### 4. Deploy Frontend to Vercel (3 minutes)

1. Create Vercel project
2. Import GitHub repository
3. Set root directory: `frontend`
4. Add environment variables from `frontend/.env.staging`
5. Update `NEXT_PUBLIC_API_URL` with Railway URL
6. Deploy

### 5. Configure GitHub Secrets (2 minutes)

Add to GitHub repository secrets:
```
RAILWAY_TOKEN_STAGING
VERCEL_TOKEN_STAGING
VERCEL_ORG_ID_STAGING
VERCEL_PROJECT_ID_STAGING
```

## Verify Deployment

**Linux/Mac**:
```bash
chmod +x scripts/verify-staging.sh
./scripts/verify-staging.sh
```

**Windows**:
```powershell
.\scripts\verify-staging.ps1
```

**Manual Check**:
```bash
# Backend health
curl https://cardanopay-staging.up.railway.app/health

# Backend readiness
curl https://cardanopay-staging.up.railway.app/health/ready

# Frontend
curl https://cardanopay-staging.vercel.app
```

## Automated Deployments

Push to `staging` branch to trigger automatic deployment:

```bash
git checkout -b staging
git push -u origin staging
```

## Quick Links

After deployment, access:

- **Frontend**: https://cardanopay-staging.vercel.app
- **Backend**: https://cardanopay-staging.up.railway.app
- **API Docs**: https://cardanopay-staging.up.railway.app/api/docs
- **Health**: https://cardanopay-staging.up.railway.app/health

## Common Issues

### Backend won't start
- Check Railway logs
- Verify `DATABASE_URL` and `REDIS_URL`
- Ensure migrations ran successfully

### Frontend can't connect to backend
- Update `CORS_ORIGIN` in Railway to match Vercel URL
- Verify `NEXT_PUBLIC_API_URL` in Vercel

### Cardano service not connected
- Verify `BLOCKFROST_API_KEY` starts with `preview`
- Check `BLOCKFROST_NETWORK` is set to `preview`

## Environment Variables Summary

### Railway (Backend)
```bash
NODE_ENV=staging
DATABASE_URL=<supabase-pooled-url>
REDIS_URL=<upstash-url>
JWT_SECRET=<generated-secret>
BLOCKFROST_API_KEY=preview<key>
BLOCKFROST_NETWORK=preview
CORS_ORIGIN=https://cardanopay-staging.vercel.app
```

### Vercel (Frontend)
```bash
NEXT_PUBLIC_API_URL=https://cardanopay-staging.up.railway.app
NEXT_PUBLIC_NETWORK=preview
```

## Next Steps

1. ✅ Run E2E tests against staging
2. ✅ Test wallet connections
3. ✅ Verify all API endpoints
4. ✅ Check monitoring dashboards
5. ✅ Review logs for errors

## Support

- **Detailed Guide**: [STAGING_DEPLOYMENT.md](./STAGING_DEPLOYMENT.md)
- **Troubleshooting**: See STAGING_DEPLOYMENT.md → Troubleshooting section
- **Railway Docs**: https://docs.railway.app
- **Vercel Docs**: https://vercel.com/docs

