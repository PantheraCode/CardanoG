# Production Infrastructure Setup

## Overview

This document provides detailed instructions for setting up production infrastructure for CardanoPay on mainnet.

## Infrastructure Components

### 1. Database - PostgreSQL

**Recommended Provider**: AWS RDS, Supabase, or Railway

#### AWS RDS Configuration

```bash
# Instance Type: db.t3.medium or higher
# Storage: 100GB SSD with auto-scaling
# Multi-AZ: Enabled for high availability
# Backup: Automated daily backups with 30-day retention
# Encryption: At rest and in transit
```

**Setup Steps**:

1. Create RDS PostgreSQL instance (version 14+)
2. Enable automated backups
3. Configure security group (allow only backend IP)
4. Enable SSL/TLS connections
5. Create database user with least privilege
6. Note connection string

**Connection String Format**:
```
postgresql://username:password@host:5432/cardanopay?sslmode=require
```

#### Supabase Configuration

1. Create new project at https://supabase.com
2. Navigate to Database settings
3. Copy connection string (use "Connection pooling" for production)
4. Enable SSL mode
5. Configure connection pooler (PgBouncer)

**Environment Variable**:
```bash
DATABASE_URL="postgresql://postgres:[PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres?sslmode=require"
```

### 2. Cache - Redis

**Recommended Provider**: AWS ElastiCache, Upstash, or Redis Cloud

#### AWS ElastiCache Configuration

```bash
# Node Type: cache.t3.medium or higher
# Engine: Redis 7.0+
# Cluster Mode: Enabled for scaling
# Encryption: At rest and in transit
# Automatic Failover: Enabled
```

**Setup Steps**:

1. Create ElastiCache Redis cluster
2. Enable encryption in transit (TLS)
3. Enable encryption at rest
4. Configure security group (allow only backend IP)
5. Enable automatic backups
6. Note connection endpoint

**Connection String Format**:
```
rediss://default:password@host:6379
```

#### Upstash Configuration

1. Create database at https://upstash.com
2. Select region closest to backend
3. Enable TLS
4. Copy connection string

**Environment Variable**:
```bash
REDIS_URL="rediss://default:[PASSWORD]@[ENDPOINT].upstash.io:6379"
```

### 3. Blockchain API - Blockfrost

**Setup Steps**:

1. Sign up at https://blockfrost.io
2. Create new project for **Mainnet**
3. Copy API key
4. Configure rate limits (upgrade plan if needed)
5. Set up monitoring and alerts

**Environment Variable**:
```bash
BLOCKFROST_API_KEY="mainnet[YOUR-API-KEY]"
BLOCKFROST_NETWORK="mainnet"
```

**Rate Limits**:
- Free tier: 50,000 requests/day
- Recommended: Paid tier for production (500,000+ requests/day)

### 4. Backend Deployment - Railway/AWS ECS

#### Railway Configuration

**Setup Steps**:

1. Create new project at https://railway.app
2. Connect GitHub repository
3. Select backend directory
4. Configure environment variables
5. Set up custom domain
6. Enable auto-deploy from main branch

**Environment Variables**:
```bash
NODE_ENV=production
PORT=3001
DATABASE_URL=[PostgreSQL connection string]
REDIS_URL=[Redis connection string]
JWT_SECRET=[Generate strong 64-character secret]
BLOCKFROST_API_KEY=[Mainnet API key]
BLOCKFROST_NETWORK=mainnet
CORS_ORIGIN=https://app.cardanopay.com
SENTRY_DSN=[Sentry DSN]
```

**railway.json** (already configured):
```json
{
  "$schema": "https://railway.app/railway.schema.json",
  "build": {
    "builder": "NIXPACKS",
    "buildCommand": "cd backend && npm install && npm run build"
  },
  "deploy": {
    "startCommand": "cd backend && npm start",
    "restartPolicyType": "ON_FAILURE",
    "restartPolicyMaxRetries": 10
  }
}
```

#### AWS ECS Configuration (Alternative)

**Setup Steps**:

1. Create ECR repository for Docker image
2. Build and push Docker image
3. Create ECS cluster
4. Define task definition
5. Create service with auto-scaling
6. Configure Application Load Balancer
7. Set up CloudWatch logging

**Task Definition**:
```json
{
  "family": "cardanopay-backend",
  "networkMode": "awsvpc",
  "requiresCompatibilities": ["FARGATE"],
  "cpu": "1024",
  "memory": "2048",
  "containerDefinitions": [
    {
      "name": "backend",
      "image": "[ECR-IMAGE-URI]",
      "portMappings": [
        {
          "containerPort": 3001,
          "protocol": "tcp"
        }
      ],
      "environment": [
        {"name": "NODE_ENV", "value": "production"}
      ],
      "secrets": [
        {"name": "DATABASE_URL", "valueFrom": "[SECRETS-MANAGER-ARN]"}
      ],
      "logConfiguration": {
        "logDriver": "awslogs",
        "options": {
          "awslogs-group": "/ecs/cardanopay-backend",
          "awslogs-region": "us-east-1",
          "awslogs-stream-prefix": "ecs"
        }
      }
    }
  ]
}
```

### 5. Frontend Deployment - Vercel

**Setup Steps**:

1. Import project at https://vercel.com
2. Connect GitHub repository
3. Select frontend directory
4. Configure environment variables
5. Set up custom domain
6. Enable auto-deploy from main branch

**Environment Variables**:
```bash
NEXT_PUBLIC_API_URL=https://api.cardanopay.com
NEXT_PUBLIC_NETWORK=mainnet
NEXT_PUBLIC_BLOCKFROST_PROJECT_ID=[Optional for client-side queries]
```

**vercel.json** (already configured):
```json
{
  "buildCommand": "cd frontend && npm run build",
  "outputDirectory": "frontend/.next",
  "framework": "nextjs",
  "regions": ["iad1"]
}
```

**Custom Domain**:
1. Add domain in Vercel dashboard
2. Configure DNS records:
   - A record: `@` → Vercel IP
   - CNAME record: `www` → `cname.vercel-dns.com`
3. Enable SSL (automatic with Vercel)

### 6. CDN & DDoS Protection - Cloudflare

**Setup Steps**:

1. Add domain to Cloudflare
2. Update nameservers at domain registrar
3. Enable proxy (orange cloud) for frontend
4. Configure SSL/TLS (Full Strict mode)
5. Enable DDoS protection
6. Configure WAF rules
7. Set up rate limiting

**Cloudflare Settings**:

```yaml
SSL/TLS Mode: Full (Strict)
Always Use HTTPS: On
Minimum TLS Version: 1.2
Automatic HTTPS Rewrites: On
HTTP Strict Transport Security (HSTS): Enabled
  - Max Age: 12 months
  - Include Subdomains: Yes
  - Preload: Yes

Security:
  - Security Level: Medium
  - Challenge Passage: 30 minutes
  - Browser Integrity Check: On
  - Privacy Pass Support: On

Firewall:
  - WAF: Enabled
  - Rate Limiting: 100 req/min per IP
  - Bot Fight Mode: On
  - DDoS Protection: Enabled

Performance:
  - Auto Minify: JS, CSS, HTML
  - Brotli: On
  - Early Hints: On
  - HTTP/2: On
  - HTTP/3 (QUIC): On
```

**WAF Rules**:
```
# Block common attack patterns
(http.request.uri.path contains "/admin" and not ip.src in {ADMIN_IPS})
(http.request.uri.path contains "wp-admin")
(http.request.uri.path contains "phpmyadmin")
(http.user_agent contains "sqlmap")
(http.user_agent contains "nikto")
```

### 7. Monitoring - Sentry

**Setup Steps**:

1. Create project at https://sentry.io
2. Create separate projects for backend and frontend
3. Copy DSN for each project
4. Configure error sampling (100% for production)
5. Set up alerts for critical errors

**Backend Configuration**:
```bash
SENTRY_DSN="https://[KEY]@[ORG].ingest.sentry.io/[PROJECT]"
SENTRY_ENVIRONMENT="production"
SENTRY_RELEASE="cardanopay-backend@1.0.0"
```

**Frontend Configuration**:
```bash
NEXT_PUBLIC_SENTRY_DSN="https://[KEY]@[ORG].ingest.sentry.io/[PROJECT]"
NEXT_PUBLIC_SENTRY_ENVIRONMENT="production"
```

### 8. Secrets Management

#### AWS Secrets Manager

**Setup Steps**:

1. Create secrets in AWS Secrets Manager
2. Grant ECS task role access to secrets
3. Reference secrets in task definition

**Secrets to Store**:
- `cardanopay/database-url`
- `cardanopay/redis-url`
- `cardanopay/jwt-secret`
- `cardanopay/blockfrost-api-key`
- `cardanopay/sentry-dsn`

#### Railway Secrets (Alternative)

Railway automatically encrypts environment variables. No additional setup needed.

### 9. Backup & Recovery

#### Database Backups

**Automated Backups**:
- Daily automated backups
- 30-day retention period
- Point-in-time recovery enabled
- Cross-region replication (optional)

**Manual Backup Script**:
```bash
#!/bin/bash
# backup-database.sh

DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="cardanopay_backup_$DATE.sql"

pg_dump $DATABASE_URL > $BACKUP_FILE
gzip $BACKUP_FILE

# Upload to S3
aws s3 cp $BACKUP_FILE.gz s3://cardanopay-backups/database/

# Keep only last 30 days
aws s3 ls s3://cardanopay-backups/database/ | \
  awk '{print $4}' | \
  sort -r | \
  tail -n +31 | \
  xargs -I {} aws s3 rm s3://cardanopay-backups/database/{}
```

#### Redis Backups

**Automated Backups**:
- Daily snapshots
- 7-day retention
- RDB persistence enabled

### 10. Monitoring & Alerting

#### CloudWatch Alarms (AWS)

```yaml
Alarms:
  - Name: HighCPUUtilization
    Metric: CPUUtilization
    Threshold: 80%
    Period: 5 minutes
    
  - Name: HighMemoryUtilization
    Metric: MemoryUtilization
    Threshold: 85%
    Period: 5 minutes
    
  - Name: HighErrorRate
    Metric: 5XXError
    Threshold: 10 errors
    Period: 5 minutes
    
  - Name: DatabaseConnections
    Metric: DatabaseConnections
    Threshold: 80% of max
    Period: 5 minutes
```

#### Uptime Monitoring

**Recommended Tools**:
- UptimeRobot (https://uptimerobot.com)
- Pingdom (https://www.pingdom.com)
- StatusCake (https://www.statuscake.com)

**Endpoints to Monitor**:
- `https://api.cardanopay.com/health` (every 5 minutes)
- `https://app.cardanopay.com` (every 5 minutes)

### 11. SSL Certificates

**Vercel**: Automatic SSL via Let's Encrypt
**Railway**: Automatic SSL via Let's Encrypt
**Cloudflare**: Automatic SSL with Universal SSL

**Certificate Renewal**: Automatic (no action required)

### 12. Domain Configuration

**DNS Records**:
```
# Frontend
A     @           76.76.21.21 (Vercel IP)
CNAME www         cname.vercel-dns.com

# Backend API
CNAME api         [railway-domain].railway.app

# Email (optional)
MX    @           10 mail.cardanopay.com
TXT   @           "v=spf1 include:_spf.google.com ~all"
```

## Environment Variables Summary

### Backend (.env)

```bash
# Node Environment
NODE_ENV=production
PORT=3001

# Database
DATABASE_URL=postgresql://user:pass@host:5432/cardanopay?sslmode=require

# Redis
REDIS_URL=rediss://default:pass@host:6379

# Authentication
JWT_SECRET=[64-character random string]
JWT_EXPIRY=15m
REFRESH_TOKEN_EXPIRY=7d

# Blockchain
BLOCKFROST_API_KEY=mainnet[YOUR-KEY]
BLOCKFROST_NETWORK=mainnet

# CORS
CORS_ORIGIN=https://app.cardanopay.com

# Monitoring
SENTRY_DSN=https://[KEY]@[ORG].ingest.sentry.io/[PROJECT]
SENTRY_ENVIRONMENT=production

# Rate Limiting
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX_REQUESTS=100
```

### Frontend (.env.local)

```bash
# API
NEXT_PUBLIC_API_URL=https://api.cardanopay.com

# Network
NEXT_PUBLIC_NETWORK=mainnet

# Monitoring
NEXT_PUBLIC_SENTRY_DSN=https://[KEY]@[ORG].ingest.sentry.io/[PROJECT]
NEXT_PUBLIC_SENTRY_ENVIRONMENT=production
```

## Security Checklist

- [ ] All secrets stored securely (not in code)
- [ ] Database encryption at rest enabled
- [ ] Database encryption in transit (SSL) enabled
- [ ] Redis encryption enabled
- [ ] HTTPS enforced for all endpoints
- [ ] CORS configured with specific origins
- [ ] Rate limiting enabled
- [ ] DDoS protection enabled (Cloudflare)
- [ ] WAF rules configured
- [ ] Security headers configured (Helmet.js)
- [ ] Automated backups configured
- [ ] Monitoring and alerting configured
- [ ] Secrets rotation policy defined
- [ ] Access control and IAM policies configured

## Cost Estimation

### Monthly Costs (Approximate)

```
Database (RDS db.t3.medium):     $50-100
Redis (ElastiCache):             $30-60
Backend (Railway/ECS):           $20-50
Frontend (Vercel Pro):           $20
Blockfrost (Paid tier):          $50-200
Cloudflare (Pro):                $20
Sentry (Team):                   $26
Domain & SSL:                    $15
Monitoring (UptimeRobot):        $0-10

Total:                           $231-496/month
```

### Cost Optimization Tips

1. Use reserved instances for predictable workloads
2. Enable auto-scaling to handle traffic spikes
3. Use connection pooling to reduce database connections
4. Implement caching to reduce API calls
5. Use CDN to reduce bandwidth costs
6. Monitor and optimize database queries

## Deployment Checklist

- [ ] Production infrastructure provisioned
- [ ] Environment variables configured
- [ ] Database migrations run
- [ ] SSL certificates configured
- [ ] Custom domains configured
- [ ] Monitoring and alerting set up
- [ ] Backups configured and tested
- [ ] Security audit completed
- [ ] Load testing completed
- [ ] Disaster recovery plan documented
- [ ] Team trained on production procedures

## Support & Maintenance

### Regular Maintenance Tasks

**Daily**:
- Monitor error rates and performance
- Check backup completion
- Review security alerts

**Weekly**:
- Review and update dependencies
- Analyze performance metrics
- Check disk space and resource usage

**Monthly**:
- Security patch updates
- Database optimization
- Cost analysis and optimization
- Backup restoration test

### Incident Response

1. **Detection**: Monitoring alerts trigger
2. **Assessment**: Determine severity and impact
3. **Response**: Execute incident response plan
4. **Recovery**: Restore service to normal operation
5. **Post-Mortem**: Document and learn from incident

### Escalation Contacts

- **Technical Lead**: [Contact Info]
- **DevOps Engineer**: [Contact Info]
- **Security Team**: [Contact Info]
- **On-Call Engineer**: [PagerDuty/OpsGenie]

## Additional Resources

- [AWS Well-Architected Framework](https://aws.amazon.com/architecture/well-architected/)
- [Vercel Production Checklist](https://vercel.com/docs/concepts/deployments/production-checklist)
- [Railway Production Best Practices](https://docs.railway.app/deploy/best-practices)
- [Cardano Mainnet Documentation](https://docs.cardano.org/cardano-testnet/getting-started/)
- [Blockfrost Production Guide](https://docs.blockfrost.io/)
