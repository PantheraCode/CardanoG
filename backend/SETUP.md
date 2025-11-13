# Backend Setup Guide

## Prerequisites

- Node.js 20+ and npm
- Docker and Docker Compose (for PostgreSQL and Redis)
- PostgreSQL 16+ (if not using Docker)
- Redis 7+ (if not using Docker)

## Quick Start

### 1. Install Dependencies

From the project root:

```bash
npm install
```

Or from the backend directory:

```bash
cd backend
npm install
```

### 2. Start Infrastructure Services

Start PostgreSQL and Redis using Docker Compose:

```bash
# From project root
docker compose up -d postgres redis

# Verify services are running
docker compose ps
```

### 3. Configure Environment

Copy the example environment file:

```bash
cd backend
cp .env.example .env
```

Update `.env` with your configuration. For local development, the defaults should work if you're using Docker Compose.

**Important**: Update `JWT_SECRET` with a strong secret (min 32 characters):

```bash
# Generate a secure secret
openssl rand -base64 32
```

### 4. Setup Database

Generate Prisma Client:

```bash
npm run prisma:generate
```

Run database migrations:

```bash
npm run prisma:migrate
```

This will create all the necessary tables in your PostgreSQL database.

### 5. Start Development Server

```bash
npm run dev
```

The server will start at `http://localhost:3001`

## Available Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm test` - Run tests
- `npm run test:watch` - Run tests in watch mode
- `npm run lint` - Lint code
- `npm run prisma:generate` - Generate Prisma Client
- `npm run prisma:migrate` - Run database migrations
- `npm run prisma:studio` - Open Prisma Studio (database GUI)

## Project Structure

```
backend/
├── prisma/
│   ├── schema.prisma          # Database schema
│   └── migrations/            # Database migrations
├── src/
│   ├── app.ts                 # Express app setup
│   ├── index.ts               # Server entry point
│   ├── cache/                 # Redis cache and session services
│   │   ├── redis.ts           # Redis client
│   │   ├── cache.service.ts   # Cache wrapper
│   │   └── session.service.ts # Session management
│   ├── config/                # Configuration
│   │   └── index.ts           # Environment config with validation
│   ├── db/                    # Database
│   │   └── prisma.ts          # Prisma client
│   ├── middleware/            # Express middleware
│   │   ├── cors.middleware.ts
│   │   ├── helmet.middleware.ts
│   │   ├── logger.middleware.ts
│   │   └── error.middleware.ts
│   ├── routes/                # API routes (to be added)
│   ├── services/              # Business logic (to be added)
│   └── utils/                 # Utilities (to be added)
├── .env                       # Environment variables (not committed)
├── .env.example               # Environment template
├── package.json
└── tsconfig.json
```

## API Endpoints

### Health Checks

- `GET /health` - Basic health check
- `GET /health/ready` - Readiness check (includes DB and Redis connectivity)

### API Routes

API routes will be added under `/api` prefix as features are implemented.

## Database Management

### View Database

Open Prisma Studio to view and edit data:

```bash
npm run prisma:studio
```

Or use Adminer (if running via Docker Compose):

```
http://localhost:8080
```

Credentials:
- System: PostgreSQL
- Server: postgres
- Username: cardanopay
- Password: cardanopay_dev_password
- Database: cardanopay

### Create Migration

After modifying `prisma/schema.prisma`:

```bash
npx prisma migrate dev --name <migration_name>
```

### Reset Database

**Warning**: This will delete all data!

```bash
npx prisma migrate reset
```

## Redis Management

### Connect to Redis CLI

```bash
docker exec -it cardanopay-redis redis-cli
```

### Common Redis Commands

```bash
# Check connection
PING

# View all keys
KEYS *

# Get value
GET key_name

# Delete key
DEL key_name

# Clear all data (use with caution!)
FLUSHALL
```

## Troubleshooting

### Port Already in Use

If port 3001 is already in use, change it in `.env`:

```env
PORT=3002
```

### Database Connection Failed

1. Verify PostgreSQL is running:
   ```bash
   docker compose ps postgres
   ```

2. Check logs:
   ```bash
   docker compose logs postgres
   ```

3. Verify connection string in `.env`

### Redis Connection Failed

1. Verify Redis is running:
   ```bash
   docker compose ps redis
   ```

2. Check logs:
   ```bash
   docker compose logs redis
   ```

3. Verify connection string in `.env`

### Prisma Client Not Generated

If you see "Cannot find module '@prisma/client'":

```bash
npm run prisma:generate
```

### Environment Variable Errors

If you see validation errors on startup:

1. Check `.env` file exists
2. Verify all required variables are set
3. Check variable formats (URLs, etc.)
4. Ensure JWT_SECRET is at least 32 characters

## Development Tips

### Hot Reload

The development server uses `tsx watch` for hot reload. Changes to TypeScript files will automatically restart the server.

### Debugging

Add breakpoints in VS Code and use the debugger. Create `.vscode/launch.json`:

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "type": "node",
      "request": "launch",
      "name": "Debug Backend",
      "runtimeExecutable": "npm",
      "runtimeArgs": ["run", "dev"],
      "cwd": "${workspaceFolder}/backend",
      "console": "integratedTerminal"
    }
  ]
}
```

### Testing

Write tests in `*.test.ts` files. Tests use Vitest:

```typescript
import { describe, it, expect } from 'vitest';

describe('Example', () => {
  it('should work', () => {
    expect(true).toBe(true);
  });
});
```

## Next Steps

1. Implement authentication service (Task 5)
2. Implement Cardano integration service (Task 6)
3. Add API endpoints for payments, payroll, treasury
4. Write tests for all services

## Additional Resources

- [Express Documentation](https://expressjs.com/)
- [Prisma Documentation](https://www.prisma.io/docs)
- [Redis Documentation](https://redis.io/docs/)
- [TypeScript Documentation](https://www.typescriptlang.org/docs/)
