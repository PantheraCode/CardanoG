---
inclusion: always
---

# Project Structure

## Monorepo Organization

CardanoPay uses npm workspaces with four main packages:

```
cardanopay/
├── contracts/          # Aiken smart contracts
├── backend/           # Node.js/Express API server
├── frontend/          # Next.js 14 web application
├── shared/            # Shared TypeScript types and utilities
├── node_modules/      # Root dependencies
├── package.json       # Root workspace configuration
├── tsconfig.json      # Base TypeScript config
└── docker-compose.yml # Development services
```

## Contracts Package

```
contracts/
├── validators/        # Aiken smart contract validators
│   ├── escrow.ak
│   ├── payroll.ak
│   └── treasury.ak
├── lib/              # Shared Aiken types
│   └── types.ak
├── scripts/          # Build and test scripts
├── aiken.toml        # Aiken configuration
└── plutus.json       # Compiled output (generated)
```

**Purpose**: Plutus V2 smart contracts for escrow, payroll, and treasury functionality.

## Backend Package

```
backend/
├── src/
│   ├── routes/           # Express route handlers
│   ├── services/         # Business logic layer
│   │   ├── cardano.service.ts    # Blockchain interactions
│   │   ├── indexer.service.ts    # Transaction monitoring
│   │   ├── auth.service.ts       # Authentication
│   │   ├── payment.service.ts    # Payment processing
│   │   ├── payroll.service.ts    # Payroll management
│   │   ├── treasury.service.ts   # Treasury operations
│   │   └── webhook.service.ts    # Webhook delivery
│   ├── middleware/       # Express middleware
│   │   ├── auth.middleware.ts    # JWT validation
│   │   └── audit.middleware.ts   # Audit logging
│   ├── workers/          # Background workers
│   │   └── webhook-delivery.worker.ts
│   ├── jobs/            # Scheduled jobs
│   │   └── payroll-processor.job.ts
│   ├── cache/           # Redis caching
│   │   ├── cache.service.ts
│   │   └── session.service.ts
│   ├── config/          # Configuration
│   ├── app.ts           # Express app setup
│   └── index.ts         # Entry point
├── prisma/
│   └── schema.prisma    # Database schema
├── dist/                # Compiled output (generated)
├── .env.example         # Environment template
└── vitest.config.ts     # Test configuration
```

**Architecture Patterns**:
- **Service Layer**: Business logic isolated in services
- **Route Handlers**: Thin controllers delegating to services
- **Middleware**: Authentication, validation, audit logging
- **Workers**: Background processing for webhooks
- **Jobs**: Scheduled tasks for recurring payroll

**Key Services**:
- `cardano.service.ts`: Lucid integration, transaction building, UTXO management
- `indexer.service.ts`: Transaction monitoring and status updates
- `auth.service.ts`: Wallet authentication and JWT management
- `webhook.service.ts`: Event notifications with retry logic

## Frontend Package

```
frontend/
├── app/                 # Next.js 14 App Router
│   ├── layout.tsx       # Root layout
│   ├── page.tsx         # Home page
│   ├── dashboard/       # Dashboard routes
│   ├── payments/        # Payment routes
│   ├── payroll/         # Payroll routes
│   └── treasury/        # Treasury routes
├── components/          # React components
├── hooks/              # Custom React hooks
├── lib/                # Utilities and helpers
├── styles/             # Global styles
├── public/             # Static assets
├── .next/              # Build output (generated)
└── next.config.js      # Next.js configuration
```

**Architecture Patterns**:
- **App Router**: File-based routing with layouts
- **Server Components**: Default for data fetching
- **Client Components**: Interactive UI with 'use client'
- **State Management**: Zustand for global state
- **Data Fetching**: TanStack Query for server state

## Shared Package

```
shared/
├── src/
│   ├── types/          # TypeScript type definitions
│   │   ├── cardano.ts      # Blockchain types
│   │   ├── datum.ts        # Smart contract datums
│   │   ├── redeemer.ts     # Smart contract redeemers
│   │   └── api.ts          # API contracts
│   └── utils/          # Shared utilities
├── dist/               # Compiled output (generated)
└── tsconfig.json       # TypeScript config
```

**Purpose**: Type safety across backend and frontend with shared definitions.

## Configuration Files

### Root Level

- `.editorconfig`: Editor configuration
- `.eslintrc.json`: ESLint rules for all packages
- `.prettierrc.json`: Prettier formatting rules
- `.prettierignore`: Files to exclude from formatting
- `.gitignore`: Git ignore patterns
- `.nvmrc`: Node version specification
- `tsconfig.json`: Base TypeScript configuration
- `docker-compose.yml`: PostgreSQL and Redis services

### Backend Specific

- `backend/.env`: Environment variables (not committed)
- `backend/.env.example`: Environment template
- `backend/.env.test`: Test environment variables
- `backend/tsconfig.json`: Extends root config
- `backend/vitest.config.ts`: Test configuration
- `backend/prisma/schema.prisma`: Database schema

### Frontend Specific

- `frontend/.env.local`: Environment variables (not committed)
- `frontend/.env.example`: Environment template
- `frontend/tsconfig.json`: Extends root config with Next.js settings
- `frontend/next.config.js`: Next.js configuration
- `frontend/tailwind.config.ts`: TailwindCSS configuration
- `frontend/postcss.config.js`: PostCSS configuration

### Contracts Specific

- `contracts/aiken.toml`: Aiken project configuration
- `contracts/addresses.example.json`: Contract address template

## Naming Conventions

### Files

- **Routes**: `*.routes.ts` (e.g., `payment.routes.ts`)
- **Services**: `*.service.ts` (e.g., `cardano.service.ts`)
- **Middleware**: `*.middleware.ts` (e.g., `auth.middleware.ts`)
- **Workers**: `*.worker.ts` (e.g., `webhook-delivery.worker.ts`)
- **Jobs**: `*.job.ts` (e.g., `payroll-processor.job.ts`)
- **Tests**: `*.test.ts` or `*.test.tsx` (co-located with source)
- **Types**: `*.types.ts` or in `types/` directory
- **Aiken**: `*.ak` for validators and libraries

### Code

- **Variables/Functions**: camelCase
- **Classes/Types**: PascalCase
- **Constants**: UPPER_SNAKE_CASE
- **Private Methods**: Prefix with `private` keyword
- **Unused Variables**: Prefix with `_` to avoid lint errors

## Database Schema (Prisma)

Key models:
- `User`: Wallet-based user accounts
- `Company`: Business entities with multi-sig config
- `Employee`: Payroll recipients
- `Transaction`: Blockchain transaction records
- `PayrollBatch`: Batch payment records
- `Treasury`: Multi-sig wallet configurations
- `Proposal`: Treasury spending proposals
- `Approval`: Multi-sig approvals
- `Webhook`: Webhook subscriptions
- `WebhookDelivery`: Webhook delivery attempts
- `AuditLog`: Security audit trail
- `RecurringSchedule`: Scheduled payroll

## Documentation

Implementation documentation in backend:
- `SETUP.md`: Initial setup guide
- `QUICK_START.md`: Quick start guide
- `IMPLEMENTATION_SUMMARY.md`: Overall implementation summary
- `CARDANO_SERVICE_IMPLEMENTATION.md`: Blockchain service details
- `INDEXER_IMPLEMENTATION.md`: Transaction indexer details
- `ESCROW_API_IMPLEMENTATION.md`: Escrow API details
- `PAYROLL_IMPLEMENTATION.md`: Payroll system details
- `TREASURY_IMPLEMENTATION.md`: Treasury management details
- `WEBHOOK_IMPLEMENTATION.md`: Webhook system details
- `AUDIT_LOGGING_IMPLEMENTATION.md`: Audit logging details

Contracts documentation:
- `DEPLOYMENT.md`: Contract deployment guide
- `CONTRACTS_SUMMARY.md`: Contract overview

## Development Workflow

1. **Start Services**: `npm run docker:up` (PostgreSQL, Redis)
2. **Install Dependencies**: `npm install`
3. **Database Setup**: `cd backend && npm run prisma:migrate`
4. **Start Dev Servers**: `npm run dev` (backend + frontend)
5. **Run Tests**: `npm run test` (all packages)
6. **Build Contracts**: `cd contracts && npm run build`
7. **Format Code**: `npm run format`
8. **Lint Code**: `npm run lint`
