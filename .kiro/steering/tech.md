---
inclusion: always
---

# Technology Stack

## Build System

- **Monorepo**: npm workspaces managing 4 packages (contracts, backend, frontend, shared)
- **Node.js**: v18+ required
- **Package Manager**: npm v9+
- **TypeScript**: v5.3.3 across all packages

## Smart Contracts

- **Language**: Aiken (Plutus V2)
- **Compiler**: Aiken v1.0.28-alpha+
- **Output**: plutus.json with compiled validators

## Backend Stack

- **Runtime**: Node.js with Express
- **Language**: TypeScript with strict mode
- **Database**: PostgreSQL with Prisma ORM
- **Cache**: Redis for sessions and caching
- **Blockchain**: Lucid library with Blockfrost provider
- **Testing**: Vitest with supertest
- **Dev Server**: tsx watch mode

### Backend Dependencies

- `lucid-cardano`: Cardano transaction building
- `@blockfrost/blockfrost-js`: Blockchain data provider
- `@prisma/client`: Database ORM
- `redis`: Caching and sessions
- `express`: HTTP server
- `jsonwebtoken`: Authentication
- `zod`: Runtime validation
- `helmet`: Security headers
- `cors`: CORS handling

## Frontend Stack

- **Framework**: Next.js 14 (App Router)
- **UI Library**: React 18
- **Language**: TypeScript
- **Styling**: TailwindCSS with PostCSS
- **State Management**: Zustand
- **Data Fetching**: TanStack Query (React Query)
- **Testing**: Vitest with React Testing Library

## Shared Package

- **Purpose**: Shared TypeScript types and utilities
- **Exports**: Type definitions for datums, redeemers, API contracts
- **Referenced by**: Backend and frontend via workspace references

## Development Infrastructure

- **Docker Compose**: PostgreSQL and Redis services
- **Concurrently**: Parallel dev server execution

## Common Commands

### Root Level

```bash
# Install all dependencies
npm install

# Start all dev servers (backend + frontend)
npm run dev

# Build all packages
npm run build

# Run all tests
npm run test

# Lint all code
npm run lint

# Format all code
npm run format

# Start Docker services (PostgreSQL, Redis)
npm run docker:up

# Stop Docker services
npm run docker:down
```

### Backend Specific

```bash
# Start backend dev server
npm run dev:backend
# or: cd backend && npm run dev

# Build backend
npm run build:backend

# Run backend tests
npm run test:backend

# Database migrations
cd backend && npm run prisma:migrate

# Generate Prisma client
cd backend && npm run prisma:generate

# Open Prisma Studio
cd backend && npm run prisma:studio
```

### Frontend Specific

```bash
# Start frontend dev server
npm run dev:frontend
# or: cd frontend && npm run dev

# Build frontend
npm run build:frontend

# Run frontend tests
npm run test:frontend
```

### Contracts Specific

```bash
# Build contracts
cd contracts && npm run build

# Test contracts
cd contracts && npm run test

# Format Aiken code
cd contracts && npm run format
```

## Code Style

### Prettier Configuration

- **Semi**: true
- **Single Quotes**: true
- **Print Width**: 100
- **Tab Width**: 2 spaces
- **Trailing Comma**: ES5
- **Arrow Parens**: always
- **End of Line**: LF

### ESLint Rules

- TypeScript recommended rules
- `@typescript-eslint/no-explicit-any`: warn
- Unused vars with `_` prefix ignored
- ES2022 environment

## Testing Conventions

- **Framework**: Vitest for all packages
- **Test Files**: `*.test.ts` or `*.test.tsx`
- **Coverage**: v8 provider with text/json/html reporters
- **Environment**: Node for backend, jsdom for frontend
- **Test Env**: `.env.test` for backend test configuration

## Environment Variables

### Backend (.env)

- `DATABASE_URL`: PostgreSQL connection string
- `REDIS_URL`: Redis connection string
- `JWT_SECRET`: JWT signing secret
- `BLOCKFROST_API_KEY`: Blockfrost API key
- `BLOCKFROST_NETWORK`: preview/preprod/mainnet
- `PORT`: Server port (default 3001)
- `CORS_ORIGIN`: Allowed CORS origins

### Frontend (.env.local)

- `NEXT_PUBLIC_API_URL`: Backend API URL
- `NEXT_PUBLIC_NETWORK`: Cardano network

## TypeScript Configuration

- **Strict Mode**: Enabled
- **Target**: ES2022
- **Module**: ESNext (frontend), CommonJS (backend)
- **Composite**: true (for project references)
- **Path Aliases**: `@/*` for frontend src
- **Project References**: Shared package referenced by backend and frontend
