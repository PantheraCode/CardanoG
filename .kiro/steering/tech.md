# Technology Stack

## Monorepo Structure

This is a **npm workspaces** monorepo with four packages:
- `contracts/` - Aiken smart contracts
- `backend/` - Node.js/Express API server
- `frontend/` - Next.js 14 web application
- `shared/` - Shared TypeScript types and utilities

## Core Technologies

### Smart Contracts
- **Language**: Aiken (Plutus V2)
- **Validators**: Escrow, payroll, and treasury contracts
- **Build**: `aiken build` and `aiken check`

### Backend
- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **Language**: TypeScript (strict mode)
- **Database**: PostgreSQL with Prisma ORM
- **Cache**: Redis for sessions and caching
- **Blockchain**: Lucid/Mesh SDK for Cardano transactions
- **API Access**: Blockfrost for blockchain data
- **Testing**: Vitest with node environment
- **Validation**: Zod schemas

### Frontend
- **Framework**: Next.js 14 with App Router
- **UI Library**: React 19
- **Language**: TypeScript (strict mode)
- **Styling**: TailwindCSS with custom design system
- **State Management**: Zustand stores
- **Data Fetching**: TanStack Query (React Query)
- **Testing**: Vitest with jsdom + React Testing Library
- **Path Aliases**: `@/*` maps to frontend root

### E2E Testing
- **Framework**: Playwright
- **Environments**: Local, staging, production smoke tests

## Build System

### TypeScript Configuration
- **Target**: ES2022
- **Module**: CommonJS (backend), ESNext (frontend)
- **Strict Mode**: Enabled across all packages
- **Project References**: Used for workspace dependencies
- **Incremental Builds**: Enabled with composite projects

### Code Quality
- **Linter**: ESLint with TypeScript plugin
- **Formatter**: Prettier (2 spaces, single quotes, 100 char width)
- **Pre-commit**: Format checking recommended

## Common Commands

### Development
```bash
npm run dev                 # Start backend + frontend concurrently
npm run dev:backend         # Backend only (port 3001)
npm run dev:frontend        # Frontend only (port 3000)
npm run docker:up           # Start PostgreSQL + Redis
```

### Building
```bash
npm run build               # Build all workspaces
npm run build:contracts     # Compile Aiken contracts
npm run build:backend       # Compile backend TypeScript
npm run build:frontend      # Build Next.js production bundle
```

### Testing
```bash
npm run test                # Run all workspace tests
npm run test:backend        # Backend unit tests (Vitest)
npm run test:frontend       # Frontend unit tests (Vitest)
npm run test:e2e            # Playwright E2E tests
npm run test:staging        # Staging integration tests
```

### Database
```bash
cd backend
npm run prisma:generate     # Generate Prisma client
npm run prisma:migrate      # Run migrations
npm run prisma:studio       # Open Prisma Studio GUI
```

### Code Quality
```bash
npm run lint                # Lint all workspaces
npm run format              # Format with Prettier
npm run format:check        # Check formatting
```

### Testnet Setup
```bash
npm run testnet:setup       # Interactive testnet configuration
npm run testnet:test        # Verify Blockfrost connection
```

## Environment Variables

### Backend (.env)
- `DATABASE_URL` - PostgreSQL connection string
- `REDIS_URL` - Redis connection string
- `BLOCKFROST_API_KEY` - Cardano API key (preview/mainnet)
- `BLOCKFROST_NETWORK` - Network selection (preview/mainnet)
- `JWT_SECRET` - Authentication secret (32+ chars)
- `CORS_ORIGIN` - Frontend URL for CORS

### Frontend (.env.local)
- `NEXT_PUBLIC_API_URL` - Backend API endpoint
- `NEXT_PUBLIC_NETWORK` - Cardano network (preview/mainnet)

## Key Dependencies

### Backend
- `@blockfrost/blockfrost-js` - Blockchain API client
- `@meshsdk/core` - Cardano transaction building
- `@prisma/client` - Database ORM
- `express` - Web framework
- `redis` - Caching layer
- `jsonwebtoken` - JWT authentication
- `zod` - Schema validation

### Frontend
- `next` - React framework
- `@tanstack/react-query` - Server state management
- `zustand` - Client state management
- `lucide-react` - Icon library
- `tailwindcss` - Utility-first CSS
- `next-themes` - Dark mode support

## Docker Services

```bash
docker-compose up -d        # PostgreSQL (5432) + Redis (6379)
```
