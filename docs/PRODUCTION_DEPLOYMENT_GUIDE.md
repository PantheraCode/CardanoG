# CardanoPay Production Deployment Guide

Complete guide for deploying CardanoPay to production environments.

## Table of Contents

1. [Pre-Deployment Checklist](#pre-deployment-checklist)
2. [Infrastructure Setup](#infrastructure-setup)
3. [Database Configuration](#database-configuration)
4. [Backend Deployment](#backend-deployment)
5. [Frontend Deployment](#frontend-deployment)
6. [Smart Contract Deployment](#smart-contract-deployment)
7. [Environment Configuration](#environment-configuration)
8. [Monitoring Setup](#monitoring-setup)
9. [Security Hardening](#security-hardening)
10. [Post-Deployment Verification](#post-deployment-verification)
11. [Rollback Procedures](#rollback-procedures)
12. [Maintenance](#maintenance)

---

## Pre-Deployment Checklist

### Requirements

- [ ] Production Blockfrost API key (Mainnet)
- [ ] Domain name configured with DNS
- [ ] SSL/TLS certificates
- [ ] PostgreSQL database (managed service recommended)
- [ ] Redis instance (managed service recommended)
- [ ] Sentry account for error tracking
- [ ] Cloud provider account (AWS, Railway, Vercel, etc.)
- [ ] Backup strategy defined
- [ ] Monitoring tools configured
- [ ] Security audit completed

### Pre-Deployment Tasks

- [ ] All tests passing
- [ ] Code reviewed and approved
- [ ] Documentation updated
- [ ] Environment variables prepared
- [ ] Database migrations tested
- [ ] Smart contracts audited
- [ ] Load testing completed
- [ ] Disaster recovery plan documented

---

## Infrastructure Setup

### Recommended Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    CDN (Cloudflare)                      │
└─────────────────────────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────┐
│              Frontend (Vercel/Netlify)                   │
│  - Next.js application                                   │
│  - Static assets                                         │
│  - Edge functions                                        │
└─────────────────────────────────────────────────────────┘
                           ↓ HTTPS
┌─────────────────────────────────────────────────────────┐
│          Backend API (Railway/AWS ECS/Heroku)            │
│  - Express server                                        │
│  - Transaction indexer                                   │
│  - Webhook workers                                       │
└─────────────────────────────────────────────────────────┘
         ↓                    ↓                    ↓
┌──────────────┐    ┌──────────────┐    ┌──────────────┐
│  PostgreSQL  │    │    Redis     │    │  Blockfrost  │
│  (Supabase/  │    │  (Upstash/   │    │   Mainnet    │
│   AWS RDS)   │    │   AWS EC)    │    │              │
└──────────────┘    └──────────────┘    └──────────────┘
```

### Infrastructure Providers

**Option 1: Railway + Vercel (Recommended for MVP)**
- Backend: Railway
- Frontend: Vercel
- Database: Supabase
- Redis: Upstash
- Monitoring: Sentry

**Option 2: AWS (Enterprise)**
- Backend: ECS Fargate
- Frontend: CloudFront + S3
- Database: RDS PostgreSQL
- Redis: ElastiCache
- Monitoring: CloudWatch + Sentry

**Option 3: Hybrid**
- Backend: Railway/Heroku
- Frontend: Vercel
- Database: AWS RDS
- Redis: AWS ElastiCache
- Monitoring: Sentry + Datadog

---

## Database Configuration

### PostgreSQL Setup

#### Using Supabase (Managed)

1. **Create Project**:
   - Go to https://supabase.com
   - Create new project
   - Select region closest to your users
   - Choose appropriate plan (Pro or higher for production)

2. **Get Connection String**:
   ```
   postgresql://postgres:[PASSWORD]@db.[PROJECT].supabase.co:5432/postgres
   ```

3. **Configure Connection Pooling**:
   - Enable PgBouncer in Supabase settings
   - Use pooled connection string for application
   - Direct connection for migrations

4. **Security Settings**:
   - Enable SSL/TLS
   - Restrict IP access (if possible)
   - Use strong password
   - Enable automatic backups

#### Using AWS RDS

1. **Create RDS Instance**:
   ```bash
   aws rds create-db-instance \
     --db-instance-identifier cardanopay-prod \
     --db-instance-class db.t3.medium \
     --engine postgres \
     --engine-version 15.3 \
     --master-username postgres \
     --master-user-password [SECURE_PASSWORD] \
     --allocated-storage 100 \
     --storage-type gp3 \
     --vpc-security-group-ids sg-xxxxx \
     --db-subnet-group-name cardanopay-subnet \
     --backup-retention-period 30 \
     --preferred-backup-window "03:00-04:00" \
     --preferred-maintenance-window "mon:04:00-mon:05:00" \
     --multi-az \
     --storage-encrypted \
     --enable-cloudwatch-logs-exports '["postgresql"]'
   ```

2. **Configure Security Group**:
   - Allow inbound PostgreSQL (5432) from backend security group
   - No public access

3. **Enable Automated Backups**:
   - Retention: 30 days minimum
   - Backup window: Low-traffic hours
   - Enable point-in-time recovery

### Database Migration

1. **Backup Current Data** (if migrating):
   ```bash
   pg_dump $OLD_DATABASE_URL > backup.sql
   ```

2. **Run Migrations**:
   ```bash
   cd backend
   DATABASE_URL=$PRODUCTION_DATABASE_URL npm run prisma:migrate deploy
   ```

3. **Verify Schema**:
   ```bash
   npm run prisma:validate
   ```

4. **Generate Prisma Client**:
   ```bash
   npm run prisma:generate
   ```

### Redis Setup

#### Using Upstash (Managed)

1. **Create Database**:
   - Go to https://upstash.com
   - Create Redis database
   - Select region closest to backend
   - Choose appropriate plan

2. **Get Connection URL**:
   ```
   rediss://default:[PASSWORD]@[ENDPOINT].upstash.io:6379
   ```

3. **Configure TLS**:
   - Upstash uses TLS by default (rediss://)
   - No additional configuration needed

#### Using AWS ElastiCache

1. **Create Redis Cluster**:
   ```bash
   aws elasticache create-replication-group \
     --replication-group-id cardanopay-prod \
     --replication-group-description "CardanoPay Production Redis" \
     --engine redis \
     --cache-node-type cache.t3.medium \
     --num-cache-clusters 2 \
     --automatic-failover-enabled \
     --at-rest-encryption-enabled \
     --transit-encryption-enabled \
     --auth-token [SECURE_TOKEN] \
     --cache-subnet-group-name cardanopay-subnet \
     --security-group-ids sg-xxxxx
   ```

2. **Configure Security Group**:
   - Allow inbound Redis (6379) from backend security group
   - No public access

---

## Backend Deployment

### Railway Deployment

1. **Install Railway CLI**:
   ```bash
   npm install -g @railway/cli
   railway login
   ```

2. **Create Project**:
   ```bash
   railway init
   railway link
   ```

3. **Configure Environment Variables**:
   ```bash
   railway variables set DATABASE_URL="postgresql://..."
   railway variables set REDIS_URL="rediss://..."
   railway variables set BLOCKFROST_API_KEY="mainnet..."
   railway variables set BLOCKFROST_NETWORK="mainnet"
   railway variables set JWT_SECRET="[SECURE_RANDOM_STRING]"
   railway variables set CORS_ORIGIN="https://app.cardanopay.io"
   railway variables set SENTRY_DSN="https://..."
   railway variables set NODE_ENV="production"
   ```

4. **Deploy**:
   ```bash
   railway up
   ```

5. **Configure Custom Domain**:
   - Go to Railway dashboard
   - Add custom domain: api.cardanopay.io
   - Update DNS records as instructed

6. **Enable Health Checks**:
   - Configure health check endpoint: `/health`
   - Set check interval: 30 seconds

### AWS ECS Deployment

1. **Build Docker Image**:
   ```bash
   cd backend
   docker build -t cardanopay-backend:latest .
   ```

2. **Push to ECR**:
   ```bash
   aws ecr get-login-password --region us-east-1 | \
     docker login --username AWS --password-stdin [ACCOUNT].dkr.ecr.us-east-1.amazonaws.com
   
   docker tag cardanopay-backend:latest [ACCOUNT].dkr.ecr.us-east-1.amazonaws.com/cardanopay-backend:latest
   docker push [ACCOUNT].dkr.ecr.us-east-1.amazonaws.com/cardanopay-backend:latest
   ```

3. **Create Task Definition**:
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
         "image": "[ACCOUNT].dkr.ecr.us-east-1.amazonaws.com/cardanopay-backend:latest",
         "portMappings": [
           {
             "containerPort": 3001,
             "protocol": "tcp"
           }
         ],
         "environment": [
           {"name": "NODE_ENV", "value": "production"},
           {"name": "PORT", "value": "3001"}
         ],
         "secrets": [
           {"name": "DATABASE_URL", "valueFrom": "arn:aws:secretsmanager:..."},
           {"name": "REDIS_URL", "valueFrom": "arn:aws:secretsmanager:..."},
           {"name": "JWT_SECRET", "valueFrom": "arn:aws:secretsmanager:..."}
         ],
         "logConfiguration": {
           "logDriver": "awslogs",
           "options": {
             "awslogs-group": "/ecs/cardanopay-backend",
             "awslogs-region": "us-east-1",
             "awslogs-stream-prefix": "ecs"
           }
         },
         "healthCheck": {
           "command": ["CMD-SHELL", "curl -f http://localhost:3001/health || exit 1"],
           "interval": 30,
           "timeout": 5,
           "retries": 3
         }
       }
     ]
   }
   ```

4. **Create ECS Service**:
   ```bash
   aws ecs create-service \
     --cluster cardanopay-prod \
     --service-name backend \
     --task-definition cardanopay-backend \
     --desired-count 2 \
     --launch-type FARGATE \
     --network-configuration "awsvpcConfiguration={subnets=[subnet-xxx,subnet-yyy],securityGroups=[sg-xxx],assignPublicIp=DISABLED}" \
     --load-balancers "targetGroupArn=arn:aws:elasticloadbalancing:...,containerName=backend,containerPort=3001"
   ```

5. **Configure Auto-Scaling**:
   ```bash
   aws application-autoscaling register-scalable-target \
     --service-namespace ecs \
     --resource-id service/cardanopay-prod/backend \
     --scalable-dimension ecs:service:DesiredCount \
     --min-capacity 2 \
     --max-capacity 10
   
   aws application-autoscaling put-scaling-policy \
     --service-namespace ecs \
     --resource-id service/cardanopay-prod/backend \
     --scalable-dimension ecs:service:DesiredCount \
     --policy-name cpu-scaling \
     --policy-type TargetTrackingScaling \
     --target-tracking-scaling-policy-configuration file://scaling-policy.json
   ```

### Environment Variables

**Required Variables**:
```env
# Database
DATABASE_URL=postgresql://...

# Redis
REDIS_URL=rediss://...

# JWT
JWT_SECRET=[SECURE_RANDOM_STRING_64_CHARS]
JWT_EXPIRES_IN=24h

# Blockfrost
BLOCKFROST_API_KEY=mainnet[YOUR_KEY]
BLOCKFROST_NETWORK=mainnet

# Server
PORT=3001
NODE_ENV=production

# CORS
CORS_ORIGIN=https://app.cardanopay.io

# Sentry
SENTRY_DSN=https://...
SENTRY_ENVIRONMENT=production

# Rate Limiting
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX_REQUESTS=100
```

---

## Frontend Deployment

### Vercel Deployment

1. **Install Vercel CLI**:
   ```bash
   npm install -g vercel
   vercel login
   ```

2. **Link Project**:
   ```bash
   cd frontend
   vercel link
   ```

3. **Configure Environment Variables**:
   - Go to Vercel dashboard
   - Project Settings → Environment Variables
   - Add variables:
     ```
     NEXT_PUBLIC_API_URL=https://api.cardanopay.io
     NEXT_PUBLIC_NETWORK=mainnet
     ```

4. **Deploy**:
   ```bash
   vercel --prod
   ```

5. **Configure Custom Domain**:
   - Go to Vercel dashboard
   - Add domain: app.cardanopay.io
   - Update DNS records as instructed
   - SSL certificate auto-provisioned

6. **Configure Edge Functions** (if needed):
   - Create `vercel.json`:
     ```json
     {
       "functions": {
         "app/api/**/*.ts": {
           "memory": 1024,
           "maxDuration": 10
         }
       }
     }
     ```

### Netlify Deployment

1. **Install Netlify CLI**:
   ```bash
   npm install -g netlify-cli
   netlify login
   ```

2. **Initialize Site**:
   ```bash
   cd frontend
   netlify init
   ```

3. **Configure Build Settings**:
   ```toml
   # netlify.toml
   [build]
     command = "npm run build"
     publish = ".next"
   
   [[plugins]]
     package = "@netlify/plugin-nextjs"
   
   [build.environment]
     NEXT_PUBLIC_API_URL = "https://api.cardanopay.io"
     NEXT_PUBLIC_NETWORK = "mainnet"
   ```

4. **Deploy**:
   ```bash
   netlify deploy --prod
   ```

### AWS CloudFront + S3

1. **Build Application**:
   ```bash
   cd frontend
   npm run build
   ```

2. **Create S3 Bucket**:
   ```bash
   aws s3 mb s3://cardanopay-frontend
   aws s3 website s3://cardanopay-frontend --index-document index.html
   ```

3. **Upload Build**:
   ```bash
   aws s3 sync .next/static s3://cardanopay-frontend/_next/static
   aws s3 sync public s3://cardanopay-frontend/
   ```

4. **Create CloudFront Distribution**:
   ```bash
   aws cloudfront create-distribution \
     --origin-domain-name cardanopay-frontend.s3.amazonaws.com \
     --default-root-object index.html
   ```

5. **Configure SSL Certificate**:
   - Request certificate in ACM
   - Attach to CloudFront distribution

---

## Smart Contract Deployment

### Mainnet Deployment

1. **Prepare Contracts**:
   ```bash
   cd contracts
   npm run build
   ```

2. **Verify Compilation**:
   - Check `plutus.json` generated
   - Verify validator hashes
   - Review contract sizes

3. **Deploy Contracts**:
   ```bash
   # Set mainnet configuration
   export CARDANO_NODE_SOCKET_PATH=/path/to/mainnet/node.socket
   export CARDANO_NETWORK=mainnet
   
   # Deploy using deployment script
   npm run deploy:mainnet
   ```

4. **Record Contract Addresses**:
   ```json
   {
     "escrow": {
       "scriptHash": "...",
       "address": "addr1..."
     },
     "payroll": {
       "scriptHash": "...",
       "address": "addr1..."
     },
     "treasury": {
       "scriptHash": "...",
       "address": "addr1..."
     }
   }
   ```

5. **Update Backend Configuration**:
   ```env
   ESCROW_CONTRACT_ADDRESS=addr1...
   PAYROLL_CONTRACT_ADDRESS=addr1...
   TREASURY_CONTRACT_ADDRESS=addr1...
   ```

6. **Verify Deployment**:
   - Check contracts on Cardanoscan
   - Test with small transactions
   - Verify datum parsing

### Contract Security

- [ ] Smart contracts audited by third party
- [ ] Test transactions on mainnet with small amounts
- [ ] Emergency pause mechanism tested
- [ ] Admin keys secured in hardware wallet
- [ ] Contract addresses documented

---

## Environment Configuration

### Production Environment Variables

**Backend (.env)**:
```env
# Database
DATABASE_URL=postgresql://postgres:[PASSWORD]@db.xxx.supabase.co:5432/postgres
DATABASE_POOL_MIN=2
DATABASE_POOL_MAX=10

# Redis
REDIS_URL=rediss://default:[PASSWORD]@xxx.upstash.io:6379
REDIS_TLS=true

# JWT
JWT_SECRET=[GENERATE_WITH: openssl rand -base64 64]
JWT_EXPIRES_IN=24h
JWT_REFRESH_EXPIRES_IN=7d

# Blockfrost
BLOCKFROST_API_KEY=mainnet[YOUR_KEY]
BLOCKFROST_NETWORK=mainnet
BLOCKFROST_RATE_LIMIT=10

# Smart Contracts
ESCROW_CONTRACT_ADDRESS=addr1...
PAYROLL_CONTRACT_ADDRESS=addr1...
TREASURY_CONTRACT_ADDRESS=addr1...

# Server
PORT=3001
NODE_ENV=production
LOG_LEVEL=info

# CORS
CORS_ORIGIN=https://app.cardanopay.io
CORS_CREDENTIALS=true

# Rate Limiting
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX_REQUESTS=100
RATE_LIMIT_MAX_REQUESTS_PER_USER=1000

# Sentry
SENTRY_DSN=https://[KEY]@[ORG].ingest.sentry.io/[PROJECT]
SENTRY_ENVIRONMENT=production
SENTRY_TRACES_SAMPLE_RATE=0.1

# Webhook
WEBHOOK_TIMEOUT_MS=5000
WEBHOOK_MAX_RETRIES=5

# Indexer
INDEXER_POLL_INTERVAL_MS=20000
INDEXER_BATCH_SIZE=100
```

**Frontend (.env.production)**:
```env
NEXT_PUBLIC_API_URL=https://api.cardanopay.io
NEXT_PUBLIC_NETWORK=mainnet
NEXT_PUBLIC_SENTRY_DSN=https://...
NEXT_PUBLIC_ENVIRONMENT=production
```

### Secrets Management

**Using AWS Secrets Manager**:
```bash
# Store secret
aws secretsmanager create-secret \
  --name cardanopay/prod/jwt-secret \
  --secret-string "[SECURE_RANDOM_STRING]"

# Retrieve in application
const secret = await secretsManager.getSecretValue({
  SecretId: 'cardanopay/prod/jwt-secret'
}).promise();
```

**Using Railway**:
```bash
railway variables set JWT_SECRET="[SECURE_RANDOM_STRING]"
```

**Using Environment Files** (not recommended):
- Never commit .env files
- Use .env.example as template
- Store actual values in secure location

---

## Monitoring Setup

### Sentry Configuration

1. **Create Sentry Project**:
   - Go to https://sentry.io
   - Create new project (Node.js for backend, Next.js for frontend)
   - Get DSN

2. **Backend Integration**:
   ```typescript
   // backend/src/config/sentry.ts
   import * as Sentry from '@sentry/node';
   
   Sentry.init({
     dsn: process.env.SENTRY_DSN,
     environment: process.env.NODE_ENV,
     tracesSampleRate: 0.1,
   });
   ```

3. **Frontend Integration**:
   ```typescript
   // frontend/sentry.client.config.ts
   import * as Sentry from '@sentry/nextjs';
   
   Sentry.init({
     dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
     environment: process.env.NEXT_PUBLIC_ENVIRONMENT,
     tracesSampleRate: 0.1,
   });
   ```

4. **Configure Alerts**:
   - Error rate > 5%
   - Response time > 2 seconds
   - Failed transactions

### Application Monitoring

**Health Check Endpoint**:
```typescript
// backend/src/routes/health.routes.ts
app.get('/health', async (req, res) => {
  const checks = {
    database: await checkDatabase(),
    redis: await checkRedis(),
    blockfrost: await checkBlockfrost(),
  };
  
  const healthy = Object.values(checks).every(c => c.healthy);
  res.status(healthy ? 200 : 503).json(checks);
});
```

**Metrics to Monitor**:
- API response times (p50, p95, p99)
- Error rates by endpoint
- Transaction submission success rate
- Database query performance
- Cache hit rates
- Webhook delivery success rate
- Active user count
- Transaction volume

### Log Aggregation

**Using CloudWatch** (AWS):
```typescript
import winston from 'winston';
import CloudWatchTransport from 'winston-cloudwatch';

const logger = winston.createLogger({
  transports: [
    new CloudWatchTransport({
      logGroupName: '/cardanopay/backend',
      logStreamName: 'production',
      awsRegion: 'us-east-1',
    }),
  ],
});
```

**Using Railway Logs**:
- Logs automatically collected
- View in Railway dashboard
- Export to external service if needed

### Uptime Monitoring

**Using UptimeRobot**:
1. Create monitors for:
   - Frontend: https://app.cardanopay.io
   - Backend API: https://api.cardanopay.io/health
   - Check interval: 5 minutes

2. Configure alerts:
   - Email notifications
   - Slack integration
   - SMS for critical alerts

---

## Security Hardening

### SSL/TLS Configuration

- Use TLS 1.3 minimum
- Strong cipher suites only
- HSTS enabled
- Certificate auto-renewal

### API Security

**Rate Limiting**:
```typescript
import rateLimit from 'express-rate-limit';

const limiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 100, // 100 requests per minute
  standardHeaders: true,
  legacyHeaders: false,
});

app.use('/api/', limiter);
```

**CORS Configuration**:
```typescript
import cors from 'cors';

app.use(cors({
  origin: process.env.CORS_ORIGIN,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
```

**Security Headers**:
```typescript
import helmet from 'helmet';

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true,
  },
}));
```

### Database Security

- Use SSL/TLS for connections
- Restrict network access
- Strong passwords (32+ characters)
- Regular backups
- Encryption at rest
- Audit logging enabled

### Secrets Management

- Never commit secrets to git
- Use environment variables
- Rotate secrets regularly (90 days)
- Use managed secret services
- Principle of least privilege

### DDoS Protection

**Using Cloudflare**:
1. Add site to Cloudflare
2. Enable DDoS protection
3. Configure rate limiting rules
4. Enable bot protection

---

## Post-Deployment Verification

### Smoke Tests

1. **Frontend**:
   - [ ] Homepage loads
   - [ ] Wallet connection works
   - [ ] Authentication flow completes
   - [ ] Dashboard displays data

2. **Backend API**:
   - [ ] Health check returns 200
   - [ ] Authentication endpoints work
   - [ ] Payment endpoints respond
   - [ ] Database queries execute

3. **Smart Contracts**:
   - [ ] Contract addresses accessible
   - [ ] Test transaction succeeds
   - [ ] Datum parsing works

### Integration Tests

Run production integration tests:
```bash
npm run test:integration:prod
```

### Performance Tests

1. **Load Testing**:
   ```bash
   # Using Artillery
   artillery run load-test.yml
   ```

2. **Verify Metrics**:
   - Response times < 500ms (p95)
   - Error rate < 1%
   - Throughput meets requirements

### Security Scan

1. **Dependency Scan**:
   ```bash
   npm audit --production
   ```

2. **OWASP ZAP Scan**:
   ```bash
   zap-cli quick-scan https://api.cardanopay.io
   ```

3. **SSL Test**:
   - Check: https://www.ssllabs.com/ssltest/
   - Target: A+ rating

---

## Rollback Procedures

### Backend Rollback

**Railway**:
```bash
# List deployments
railway deployments

# Rollback to previous
railway rollback [DEPLOYMENT_ID]
```

**AWS ECS**:
```bash
# Update service to previous task definition
aws ecs update-service \
  --cluster cardanopay-prod \
  --service backend \
  --task-definition cardanopay-backend:[PREVIOUS_REVISION]
```

### Frontend Rollback

**Vercel**:
```bash
# List deployments
vercel ls

# Promote previous deployment
vercel promote [DEPLOYMENT_URL]
```

### Database Rollback

**Restore from Backup**:
```bash
# Supabase: Use dashboard to restore
# AWS RDS:
aws rds restore-db-instance-to-point-in-time \
  --source-db-instance-identifier cardanopay-prod \
  --target-db-instance-identifier cardanopay-prod-restored \
  --restore-time 2025-11-13T10:00:00Z
```

**Rollback Migration**:
```bash
cd backend
npm run prisma:migrate resolve --rolled-back [MIGRATION_NAME]
```

---

## Maintenance

### Regular Tasks

**Daily**:
- Monitor error rates
- Check system health
- Review logs for anomalies

**Weekly**:
- Review performance metrics
- Check backup integrity
- Update dependencies (security patches)

**Monthly**:
- Security audit
- Performance optimization
- Cost analysis
- Capacity planning

**Quarterly**:
- Disaster recovery drill
- Security penetration test
- Dependency updates (major versions)
- Architecture review

### Backup Strategy

**Database Backups**:
- Automated daily backups
- Retention: 30 days
- Point-in-time recovery enabled
- Test restore monthly

**Configuration Backups**:
- Environment variables documented
- Infrastructure as code in git
- Secrets backed up securely

### Scaling Guidelines

**Horizontal Scaling**:
- Backend: Add more instances when CPU > 70%
- Database: Add read replicas for read-heavy workloads
- Redis: Use cluster mode for high throughput

**Vertical Scaling**:
- Increase instance size when consistently at capacity
- Monitor memory usage and disk I/O

### Incident Response

1. **Detect**: Monitoring alerts trigger
2. **Assess**: Determine severity and impact
3. **Respond**: Execute appropriate procedure
4. **Communicate**: Update status page, notify users
5. **Resolve**: Fix issue, verify resolution
6. **Review**: Post-mortem, document lessons learned

---

## Troubleshooting

### Common Issues

**High Response Times**:
- Check database query performance
- Review cache hit rates
- Check Blockfrost rate limits
- Scale backend instances

**Database Connection Errors**:
- Verify connection string
- Check connection pool settings
- Verify network connectivity
- Check database health

**Transaction Submission Failures**:
- Verify Blockfrost API key
- Check network configuration
- Review transaction building logic
- Check UTXO availability

**Memory Leaks**:
- Review application logs
- Check for unclosed connections
- Monitor memory usage over time
- Restart instances if needed

---

## Support and Resources

- **Documentation**: https://docs.cardanopay.io
- **Status Page**: https://status.cardanopay.io
- **Support Email**: support@cardanopay.io
- **Emergency Contact**: [PHONE_NUMBER]

---

*Last Updated: November 2025*
*Version: 1.0.0*
