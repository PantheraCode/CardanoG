# Configuration Guide

## Overview

The application uses environment variables for configuration, validated with Zod schemas to ensure type safety and catch configuration errors early.

## Environment Files

- `.env` - Local development (not committed to git)
- `.env.example` - Template with all available variables
- `.env.staging` - Staging environment (optional)
- `.env.production` - Production environment (optional)

## Configuration Structure

The configuration is organized into logical sections:

### Server
- `NODE_ENV` - Environment mode (development, staging, production)
- `PORT` - Server port (default: 3001)

### Database
- `DATABASE_URL` - PostgreSQL connection string

### Redis
- `REDIS_URL` - Redis connection string

### JWT
- `JWT_SECRET` - Secret key for signing tokens (min 32 characters)
- `JWT_EXPIRES_IN` - Access token expiration (e.g., "24h", "15m")
- `JWT_REFRESH_EXPIRES_IN` - Refresh token expiration (e.g., "7d")

### Cardano
- `BLOCKFROST_API_KEY` - Blockfrost API key
- `BLOCKFROST_NETWORK` - Network (preview, preprod, mainnet)
- `KOIOS_API_URL` - Koios API URL (optional fallback)

### CORS
- `CORS_ORIGIN` - Comma-separated list of allowed origins

## Environment-Specific Configuration

### Development

```env
NODE_ENV="development"
PORT=3001
DATABASE_URL="postgresql://cardanopay:cardanopay_dev_password@localhost:5432/cardanopay"
REDIS_URL="redis://localhost:6379"
JWT_SECRET="dev-secret-key-change-in-production-min-32-chars"
BLOCKFROST_NETWORK="preview"
CORS_ORIGIN="http://localhost:3000"
```

### Staging

```env
NODE_ENV="staging"
PORT=3001
DATABASE_URL="postgresql://user:password@staging-db.example.com:5432/cardanopay"
REDIS_URL="redis://:password@staging-redis.example.com:6379"
JWT_SECRET="<strong-random-secret>"
BLOCKFROST_NETWORK="preprod"
CORS_ORIGIN="https://staging.cardanopay.com"
```

### Production

```env
NODE_ENV="production"
PORT=3001
DATABASE_URL="postgresql://user:password@prod-db.example.com:5432/cardanopay?connection_limit=20"
REDIS_URL="redis://:password@prod-redis.example.com:6379"
JWT_SECRET="<strong-random-secret>"
BLOCKFROST_NETWORK="mainnet"
CORS_ORIGIN="https://cardanopay.com"
```

## Security Best Practices

1. **Never commit `.env` files** - They contain sensitive credentials
2. **Use strong secrets** - Generate with `openssl rand -base64 32`
3. **Rotate secrets regularly** - Especially JWT secrets and API keys
4. **Use managed secrets** - Consider AWS Secrets Manager, HashiCorp Vault, etc.
5. **Restrict CORS origins** - Only allow trusted domains
6. **Use connection pooling** - Configure database connection limits
7. **Enable SSL/TLS** - Use secure connections for database and Redis

## Validation

The configuration is validated on startup using Zod schemas. If any required variables are missing or invalid, the application will:

1. Log detailed error messages
2. Exit with code 1
3. Prevent startup with invalid configuration

## Accessing Configuration

Import the config object in your code:

```typescript
import { config } from './config';

// Access configuration
console.log(config.port);
console.log(config.database.url);
console.log(config.jwt.secret);
console.log(config.cardano.blockfrost.apiKey);
```

## Helper Properties

The config object includes helper properties:

- `config.isDevelopment` - True if NODE_ENV is "development"
- `config.isStaging` - True if NODE_ENV is "staging"
- `config.isProduction` - True if NODE_ENV is "production"

## Troubleshooting

### "Environment variable not found" error

Make sure you have a `.env` file in the backend directory. Copy from `.env.example`:

```bash
cp .env.example .env
```

Then update the values with your actual configuration.

### "Invalid environment variables" error

Check the error message for specific validation failures. Common issues:

- JWT_SECRET too short (must be at least 32 characters)
- Invalid URL format for DATABASE_URL or REDIS_URL
- Invalid BLOCKFROST_NETWORK value (must be preview, preprod, or mainnet)

### Configuration not updating

If you change environment variables:

1. Restart the development server
2. Clear any cached builds
3. Verify the `.env` file is in the correct location
