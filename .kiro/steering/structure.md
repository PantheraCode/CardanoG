# Project Structure

## Monorepo Organization

```
cardanopay/
├── contracts/          # Aiken smart contracts
├── backend/           # Express API server
├── frontend/          # Next.js application
├── shared/            # Shared TypeScript code
├── e2e/              # Playwright E2E tests
├── scripts/          # Deployment and utility scripts
└── docs/             # Documentation
```

## Contracts Package

```
contracts/
├── validators/       # Aiken smart contract validators
├── lib/             # Shared Aiken modules
├── scripts/         # Build and deployment scripts
└── aiken.toml       # Aiken project configuration
```

**Purpose**: Plutus V2 smart contracts for escrow, payroll, and treasury operations.

## Backend Package

```
backend/
├── src/
│   ├── routes/          # API route handlers (*.routes.ts)
│   ├── services/        # Business logic (*.service.ts)
│   ├── middleware/      # Express middleware
│   ├── config/          # Configuration modules
│   ├── db/             # Database connection (Prisma)
│   ├── cache/          # Redis caching layer
│   ├── jobs/           # Background job processors
│   ├── workers/        # Worker processes (webhooks)
│   ├── app.ts          # Express app setup
│   └── index.ts        # Server entry point
├── prisma/
│   └── schema.prisma   # Database schema
└── dist/              # Compiled JavaScript output
```

**Architecture**:
- **Routes**: Define API endpoints, delegate to services
- **Services**: Contain business logic, interact with database and blockchain
- **Middleware**: Authentication, logging, error handling, CORS
- **Tests**: Co-located with source files (*.test.ts)

**Key Patterns**:
- Service layer pattern for business logic separation
- Middleware chain for request processing
- Prisma for type-safe database access
- Redis for caching and session management

## Frontend Package

```
frontend/
├── app/                    # Next.js App Router
│   ├── layout.tsx         # Root layout with providers
│   ├── page.tsx           # Landing page
│   ├── dashboard/         # Dashboard pages
│   ├── payments/          # Payment pages
│   ├── payroll/           # Payroll pages
│   ├── treasury/          # Treasury pages
│   └── api/              # API routes (if any)
├── components/
│   ├── ui/               # Reusable UI components (buttons, dialogs, etc.)
│   ├── layout/           # Layout components (header, footer, sidebar)
│   ├── wallet/           # Wallet connection components
│   ├── dashboard/        # Dashboard-specific components
│   ├── payments/         # Payment-specific components
│   ├── payroll/          # Payroll-specific components
│   ├── treasury/         # Treasury-specific components
│   └── providers/        # React context providers
├── stores/               # Zustand state stores
│   ├── wallet-store.ts   # Wallet connection state
│   ├── auth-store.ts     # Authentication state
│   ├── notification-store.ts  # Toast notifications
│   └── transaction-store.ts   # Transaction tracking
├── hooks/                # Custom React hooks
│   ├── use-wallet-auth.ts     # Wallet authentication
│   ├── use-payment.ts         # Payment operations
│   ├── use-payroll.ts         # Payroll operations
│   ├── use-treasury.ts        # Treasury operations
│   └── use-transactions.ts    # Transaction queries
├── lib/                  # Utility libraries
│   ├── api-client.ts     # Backend API client
│   ├── cardano.ts        # Cardano wallet integration
│   ├── query-client.ts   # TanStack Query setup
│   └── utils.ts          # Helper functions
└── __tests__/           # Test files
```

**Architecture**:
- **App Router**: File-based routing with layouts
- **Component Organization**: By feature and reusability
- **State Management**: Zustand for client state, React Query for server state
- **Styling**: TailwindCSS with component variants (CVA)
- **Path Aliases**: `@/*` resolves to frontend root

**Key Patterns**:
- Server and client components (React Server Components)
- Custom hooks for data fetching and mutations
- Provider pattern for global state (wallet, auth, theme)
- Optimistic updates for better UX
- Co-located tests with stores and hooks

## Shared Package

```
shared/
├── src/
│   ├── types/          # Shared TypeScript types
│   ├── schemas/        # Zod validation schemas
│   └── utils/          # Shared utility functions
└── dist/              # Compiled output
```

**Purpose**: Code shared between backend and frontend (types, validation, utilities).

## E2E Tests

```
e2e/
├── fixtures/          # Test data and helpers
├── utils/            # Test utilities
├── staging/          # Staging environment tests
├── *.spec.ts         # Test specifications
└── staging-integration.config.ts
```

**Organization**: Tests organized by feature (payment, payroll, treasury, wallet).

## Scripts

```
scripts/
├── setup-testnet.js           # Interactive testnet setup
├── test-testnet-connection.js # Verify Blockfrost connection
├── deploy-production.sh       # Production deployment
├── security-audit.sh          # Security scanning
└── *.ps1                     # Windows PowerShell versions
```

## Configuration Files

- `.editorconfig` - Editor settings
- `.prettierrc.json` - Code formatting rules
- `.eslintrc.json` - Linting rules
- `tsconfig.json` - Root TypeScript config (extended by packages)
- `playwright.config.ts` - E2E test configuration
- `docker-compose.yml` - Local development services

## Naming Conventions

- **Files**: kebab-case (e.g., `wallet-store.ts`, `use-payment.ts`)
- **Components**: PascalCase files and exports (e.g., `WalletConnector.tsx`)
- **Tests**: Co-located with source, suffix `.test.ts` or `.spec.ts`
- **Types**: PascalCase (e.g., `PaymentRequest`, `WalletState`)
- **Functions**: camelCase (e.g., `connectWallet`, `processPayment`)
- **Constants**: UPPER_SNAKE_CASE (e.g., `API_BASE_URL`)

## Import Patterns

### Backend
```typescript
// Absolute imports from src root
import { authMiddleware } from './middleware';
import { prisma } from './db';
```

### Frontend
```typescript
// Path aliases
import { Button } from '@/components/ui/button';
import { useWallet } from '@/stores/wallet-store';
import { apiClient } from '@/lib/api-client';
```

## Testing Strategy

- **Unit Tests**: Co-located with source files, test individual functions/components
- **Integration Tests**: Test API routes and service interactions
- **E2E Tests**: Test complete user flows with Playwright
- **Test Files**: Use `.test.ts` for unit/integration, `.spec.ts` for E2E
