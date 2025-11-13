# CardanoPay

Enterprise-level decentralized payroll and remittance platform built on Cardano blockchain.

## Overview

CardanoPay enables businesses, DAOs, and individuals to perform stablecoin-based payments (USDC, DJED, iUSD), batch payroll distribution, and multi-signature treasury management on Cardano.

## Features

- 🔐 Wallet-based authentication (CIP-30 standard)
- 💸 Individual and batch payments in stablecoins
- 📅 Scheduled and recurring payroll
- 🔒 Payment escrow with multi-sig approval
- 🏦 Multi-signature treasury wallets
- 📊 Real-time transaction tracking
- 🔔 Webhook notifications
- 🌐 Cross-border remittance

## Architecture

This is a monorepo containing:

- **contracts/**: Aiken smart contracts (escrow, payroll, treasury)
- **backend/**: Node.js/Express API server
- **frontend/**: Next.js 14 web application
- **shared/**: Shared TypeScript types and utilities

## Quick Start

### Prerequisites

- Node.js 18+
- Docker and Docker Compose
- Aiken (for smart contract development)

### Installation

```bash
# Install dependencies
npm install

# Start development services (PostgreSQL, Redis)
npm run docker:up

# Start backend and frontend
npm run dev
```

### Development Commands

```bash
# Build all packages
npm run build

# Run tests
npm run test

# Lint code
npm run lint

# Format code
npm run format

# Stop Docker services
npm run docker:down
```

## Package Scripts

- `npm run dev` - Start backend and frontend in development mode
- `npm run dev:backend` - Start backend only
- `npm run dev:frontend` - Start frontend only
- `npm run build` - Build all packages
- `npm run test` - Run all tests
- `npm run docker:up` - Start Docker services
- `npm run docker:down` - Stop Docker services

## Documentation

### Development
- [Smart Contracts](./contracts/README.md)
- [Backend API](./backend/README.md)
- [Frontend](./frontend/README.md)
- [Shared Package](./shared/README.md)

### Deployment
- [Staging Deployment Guide](./STAGING_DEPLOYMENT.md) - Comprehensive staging setup
- [Staging Quick Start](./STAGING_QUICK_START.md) - Fast staging deployment
- [Production Deployment](./DEPLOYMENT.md) - Production deployment guide

## Environment Setup

1. Copy environment files:

   ```bash
   cp backend/.env.example backend/.env
   cp frontend/.env.example frontend/.env
   ```

2. Configure environment variables:
   - Database connection
   - Redis connection
   - Blockfrost API key
   - JWT secret

3. Run database migrations:
   ```bash
   cd backend
   npm run prisma:migrate
   ```

## Tech Stack

- **Smart Contracts**: Aiken, Plutus V2
- **Backend**: Node.js, Express, TypeScript, Prisma, PostgreSQL, Redis
- **Frontend**: Next.js 14, React, TypeScript, TailwindCSS, Zustand
- **Blockchain**: Cardano, Lucid, Blockfrost
- **Testing**: Vitest, React Testing Library, Playwright

## License

Apache-2.0

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md) for development guidelines.
