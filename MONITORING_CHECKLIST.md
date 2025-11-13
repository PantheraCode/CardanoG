# Monitoring and Observability Checklist

Use this checklist to ensure all monitoring and observability components are properly configured for your CardanoPay deployment.

## Pre-Deployment Checklist

### Sentry Configuration

- [ ] **Backend Sentry Project Created**
  - Project name: `cardanopay-backend-staging` (or production)
  - Platform: Node.js
  - DSN copied and saved

- [ ] **Frontend Sentry Project Created**
  - Project name: `cardanopay-frontend-staging` (or production)
  - Platform: Next.js
  - DSN copied and saved

- [ ] **Backend Sentry Environment Variables Set**
  - `SENTRY_DSN` configured in Railway
  - `SENTRY_ENVIRONMENT` set to correct environment
  - `SENTRY_TRACES_SAMPLE_RATE` configured (default: 0.1)
  - `SENTRY_PROFILES_SAMPLE_RATE` configured (default: 0.1)

- [ ] **Frontend Sentry Environment Variables Set**
  - `NEXT_PUBLIC_SENTRY_DSN` configured in Vercel
  - `NEXT_PUBLIC_SENTRY_ENVIRONMENT` set to correct environment
  - `NEXT_PUBLIC_SENTRY_TRACES_SAMPLE_RATE` configured (default: 0.1)

- [ ] **Sentry Initialization Tested**
  - Backend captures test error successfully
  - Frontend captures test error successfully
  - Errors appear in Sentry dashboard

### Health Check Configuration

- [ ] **Basic Health Endpoint Working**
  - `GET /health` returns 200 OK
  - Response includes status, timestamp, uptime

- [ ] **Readiness Endpoint Working**
  - `GET /health/ready` returns 200 OK when all services connected
  - Response includes database, redis, cardano status
  - Returns 503 when services are down

- [ ] **Health Checks Configured in Deployment**
  - Railway health check path set to `/health`
  - Health check timeout configured (100ms)
  - Restart policy configured

### Railway Monitoring

- [ ] **Railway Metrics Enabled**
  - Can view CPU usage metrics
  - Can view memory usage metrics
  - Can view network metrics
  - Can view request count

- [ ] **Railway Logs Accessible**
  - Can view logs in Railway dashboard
  - Can view logs via Railway CLI
  - Log level set appropriately (`LOG_LEVEL` env var)

- [ ] **Railway Alerts Configured** (Pro plan only)
  - High CPU usage alert (> 80%)
  - High memory usage alert (> 80%)
  - Service crash alert
  - Deployment failure alert

### Vercel Monitoring

- [ ] **Vercel Analytics Enabled**
  - Analytics tab accessible in dashboard
  - Page views being tracked
  - Unique visitors being counted

- [ ] **Vercel Speed Insights Enabled**
  - Speed Insights component added to layout
  - Core Web Vitals being measured
  - Performance metrics visible in dashboard

- [ ] **Vercel Logs Accessible**
  - Can view function logs
  - Can view build logs
  - Can view deployment logs

### External Monitoring

- [ ] **Uptime Monitoring Configured**
  - Service: UptimeRobot / Pingdom / StatusCake
  - Monitoring: `https://[backend-url]/health`
  - Check interval: 5 minutes
  - Alert on: Status code != 200
  - Alert on: Response time > 5 seconds

- [ ] **Alert Notifications Configured**
  - Email notifications enabled
  - Slack/Discord webhook configured (optional)
  - SMS alerts for critical issues (optional)

## Post-Deployment Verification

### Sentry Verification

- [ ] **Backend Error Tracking Working**
  - Test error captured in Sentry
  - Error includes correct environment
  - Error includes user context
  - Error includes request context
  - Sensitive data is redacted

- [ ] **Frontend Error Tracking Working**
  - Test error captured in Sentry
  - Error includes correct environment
  - Error includes user context
  - Wallet addresses are redacted

- [ ] **Performance Monitoring Working**
  - Transactions appear in Sentry Performance
  - Slow transactions are identified
  - Database queries are tracked

### Health Check Verification

- [ ] **Health Endpoint Responding**
  ```bash
  curl https://[backend-url]/health
  # Should return: {"status":"ok","timestamp":"...","uptime":...}
  ```

- [ ] **Readiness Endpoint Responding**
  ```bash
  curl https://[backend-url]/health/ready
  # Should return: {"status":"ready","services":{...}}
  ```

- [ ] **All Services Connected**
  - Database: "connected"
  - Redis: "connected"
  - Cardano: "connected"

### Railway Verification

- [ ] **Metrics Showing Data**
  - CPU usage graph populated
  - Memory usage graph populated
  - Network graph populated
  - Request count graph populated

- [ ] **Logs Streaming**
  - Application logs visible
  - No critical errors in logs
  - Log format is structured and readable

### Vercel Verification

- [ ] **Analytics Showing Data**
  - Page views being recorded
  - Unique visitors being counted
  - Top pages showing data

- [ ] **Speed Insights Working**
  - Core Web Vitals measured
  - LCP < 2.5s (good)
  - FID < 100ms (good)
  - CLS < 0.1 (good)

### External Monitoring Verification

- [ ] **Uptime Monitor Active**
  - Monitor shows "up" status
  - Response time is reasonable (< 1s)
  - No false positives

- [ ] **Alerts Working**
  - Test alert received successfully
  - Alert includes relevant information
  - Alert delivery is timely

## Ongoing Monitoring Tasks

### Daily

- [ ] Check Sentry for new errors
- [ ] Review critical alerts
- [ ] Verify all services are healthy

### Weekly

- [ ] Review Sentry error trends
- [ ] Check Railway resource usage trends
- [ ] Review Vercel analytics
- [ ] Check uptime monitor reports
- [ ] Review slow API endpoints

### Monthly

- [ ] Review and update alert thresholds
- [ ] Analyze performance trends
- [ ] Review and optimize resource usage
- [ ] Update monitoring documentation
- [ ] Test disaster recovery procedures

## Troubleshooting

### Sentry Not Capturing Errors

1. Verify DSN is correct in environment variables
2. Check Sentry initialization in logs
3. Ensure error is not in `ignoreErrors` list
4. Check Sentry quota limits
5. Verify network connectivity to Sentry

### Health Checks Failing

1. Check service logs for errors
2. Verify database connection
3. Verify Redis connection
4. Verify Blockfrost API key
5. Check network connectivity

### High Resource Usage

1. Check for memory leaks
2. Review database query performance
3. Check for infinite loops
4. Review caching strategy
5. Monitor external API calls

### Missing Metrics

1. Verify monitoring is enabled
2. Check environment variables
3. Ensure sufficient time has passed for data collection
4. Check for configuration errors
5. Review service logs

## Emergency Contacts

- **Sentry Support**: https://sentry.io/support
- **Railway Support**: https://railway.app/help
- **Vercel Support**: https://vercel.com/support
- **Team Lead**: [Add contact]
- **DevOps**: [Add contact]

## Documentation Links

- [Monitoring Setup Guide](./MONITORING_SETUP.md)
- [Staging Deployment Guide](./STAGING_DEPLOYMENT.md)
- [Production Deployment Guide](./DEPLOYMENT.md)
- [Troubleshooting Guide](./backend/README.md#troubleshooting)

---

**Last Updated**: [Date]
**Reviewed By**: [Name]
**Next Review**: [Date]

