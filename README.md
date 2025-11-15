# CardanoPay

Enterprise-level decentralized payroll and remittance platform built on Cardano blockchain.

## Overview

CardanoPay enables businesses, DAOs, and individuals to perform stablecoin-based payments, batch payroll distribution, and multi-signature treasury management on Cardano. The platform supports USDC, DJED, and iUSD stablecoins for seamless cross-border transactions.

## Core Features

- Wallet-based authentication using CIP-30 standard
- Individual and batch payments in multiple stablecoins
- Scheduled and recurring payroll processing
- Payment escrow with multi-signature approval
- Multi-signature treasury wallet management
- Real-time transaction tracking and monitoring
- Webhook notifications for transaction events
- Cross-border remittance capabilities

## Project Structure

This monorepo contains four main packages:

- **contracts/** - Aiken smart contracts for escrow, payroll, and treasury operations
- **backend/** - Node.js/Express API server with PostgreSQL and Redis
- **frontend/** - Next.js 14 web application with React and TailwindCSS
- **shared/** - Shared TypeScript types and utility functions

## Prerequisites

Before starting, ensure you have:

- Node.js version 18 or higher
- npm version 9 or higher
- Docker and Docker Compose
- A Cardano wallet extension (Nami, Eternl, Flint, Yoroi, or Lace)
- Blockfrost API account for blockchain access

## Installation

Install all dependencies across the monorepo:

```bash
npm install
```

## Testnet Setup

The platform is configured to work with Cardano's Preview testnet for development and testing.

### Step 1: Get Blockfrost API Key

1. Create an account at https://blockfrost.io
2. Create a new project and select Preview network
3. Copy your API key (it will start with "preview")

### Step 2: Configure Environment

Create environment files for backend and frontend:

**Backend Configuration** (backend/.env):

```env
# Server
NODE_ENV="development"
PORT=3001

# Database
DATABASE_URL="postgresql://cardanopay:cardanopay_dev_password@localhost:5432/cardanopay"

# Redis
REDIS_URL="redis://localhost:6379"

# JWT Authentication
JWT_SECRET="your-secure-secret-key-minimum-32-characters"
JWT_EXPIRES_IN="24h"
JWT_REFRESH_EXPIRES_IN="7d"

# Cardano Testnet
BLOCKFROST_API_KEY="your-preview-api-key-here"
BLOCKFROST_NETWORK="preview"

# CORS
CORS_ORIGIN="http://localhost:3000"

# Logging
LOG_LEVEL="debug"
```

**Frontend Configuration** (frontend/.env.local):

```env
# Backend API
NEXT_PUBLIC_API_URL="http://localhost:3001"

# Cardano Network
NEXT_PUBLIC_NETWORK="preview"
```

### Step 3: Verify Testnet Connection

Test your Blockfrost API connection:

```bash
npm run testnet:test
```

This command verifies that your API key is valid and can connect to the Preview testnet.

### Step 4: Get Test ADA

You need test ADA to send transactions on the testnet:

1. Open your Cardano wallet extension
2. Switch to Preview Testnet in wallet settings
3. Copy your testnet address (starts with addr_test1)
4. Visit the Cardano testnet faucet: https://docs.cardano.org/cardano-testnets/tools/faucet/
5. Select Preview Testnet from the environment dropdown
6. Select "Receive test ADA" from the action dropdown
7. Enter your testnet address
8. Complete the reCAPTCHA verification
9. Click "Request funds"
10. Wait 2-5 minutes for test ADA to arrive in your wallet

The faucet typically provides 1000 test ADA per request. You can request funds once every 24 hours.

**Faucet Return Address** (for returning unused test ADA):
```
addr_test1qqr585tvlc7ylnqvz8pyqwauzrdu0mxag3m7q56grgmgu7sxu2hyfhlkwuxupa9d5085eunq2qywy7hvmvej456flknswgndm3
```

## Development

### Start Services

Start PostgreSQL and Redis using Docker:

```bash
npm run docker:up
```

### Initialize Database

Run database migrations and generate Prisma client (first time only):

```bash
cd backend
npm run prisma:migrate
npm run prisma:generate
cd ..
```

### Start Development Servers

Start both backend and frontend:

```bash
npm run dev
```

Or start them individually:

```bash
# Backend only (runs on port 3001)
npm run dev:backend

# Frontend only (runs on port 3000)
npm run dev:frontend
```

### Access the Application

- Frontend: http://localhost:3000
- Backend API: http://localhost:3001

## Testing Payment Functionality

### Connect Your Wallet

1. Open http://localhost:3000 in your browser
2. Ensure your wallet extension is set to Preview Testnet
3. Click the "Connect Wallet" button
4. Select your wallet from the available options
5. Approve the connection request in your wallet

### Send a Test Payment

1. Navigate to the Payments page
2. Enter a recipient testnet address
3. Enter the amount to send (e.g., 10 ADA)
4. Click "Send Payment"
5. Review the transaction details
6. Approve the transaction in your wallet
7. Wait for confirmation (typically 20-60 seconds)

### Monitor Transactions

- View transaction status in the CardanoPay dashboard
- Check transaction details on Preview Explorer: https://preview.cardanoscan.io/
- Review backend logs for transaction indexing information

### Test Batch Payments

1. Navigate to the Payroll page
2. Add multiple recipients with their addresses and amounts
3. Click "Process Payroll"
4. Review the batch transaction
5. Approve in your wallet
6. Monitor all payments in the dashboard

## Available Commands

### Root Level Commands

```bash
npm run dev              # Start backend and frontend
npm run build            # Build all packages
npm run test             # Run all tests
npm run lint             # Lint all code
npm run format           # Format code with Prettier
npm run docker:up        # Start Docker services
npm run docker:down      # Stop Docker services
npm run docker:logs      # View Docker logs
npm run testnet:setup    # Run testnet setup wizard
npm run testnet:test     # Test Blockfrost connection
```

### Backend Commands

```bash
cd backend
npm run dev              # Start backend server
npm run build            # Build backend
npm run test             # Run backend tests
npm run prisma:migrate   # Run database migrations
npm run prisma:generate  # Generate Prisma client
npm run prisma:studio    # Open Prisma Studio
```

### Frontend Commands

```bash
cd frontend
npm run dev              # Start frontend server
npm run build            # Build frontend
npm run test             # Run frontend tests
```

### Contracts Commands

```bash
cd contracts
npm run build            # Compile Aiken contracts
npm run test             # Test contracts
npm run format           # Format Aiken code
```

## Technology Stack

### Smart Contracts
- Aiken for Plutus V2 smart contract development
- Compiled validators for escrow, payroll, and treasury

### Backend
- Node.js with Express framework
- TypeScript for type safety
- PostgreSQL database with Prisma ORM
- Redis for caching and session management
- Lucid library for Cardano transaction building
- Blockfrost for blockchain data access
- Vitest for testing

### Frontend
- Next.js 14 with App Router
- React 18 for UI components
- TypeScript for type safety
- TailwindCSS for styling
- Zustand for state management
- TanStack Query for data fetching
- Vitest with React Testing Library

### Blockchain Integration
- Cardano blockchain
- Lucid library for transaction building
- Blockfrost API for blockchain data
- CIP-30 wallet standard support

## Troubleshooting

### Wallet Connection Issues

If your wallet fails to connect:
- Verify the wallet is set to Preview Testnet
- Refresh the browser page and try again
- Check browser console for error messages
- Ensure the wallet extension is up to date

### Insufficient Balance Error

If you see an insufficient balance error:
- Check your wallet balance on Preview Testnet
- Request test ADA from the faucet
- Wait a few minutes for funds to arrive
- Ensure you have enough ADA for transaction fees (minimum 2-3 ADA recommended)

### Transaction Failures

If transactions fail to submit:
- Verify you have sufficient ADA for fees
- Check that the recipient address is a valid testnet address
- Ensure backend is running and connected to the database
- Review backend logs for detailed error messages

### Backend Connection Issues

If the backend fails to start:
- Verify Docker services are running: `docker ps`
- Check database connection in backend/.env
- Ensure PostgreSQL is accessible on port 5432
- Review logs: `npm run docker:logs`

### Blockfrost Rate Limits

The free Blockfrost tier allows 50,000 requests per day. If you exceed this:
- Wait for the limit to reset
- Consider upgrading your Blockfrost plan
- Check backend logs for rate limit errors

## Network Information

### Preview Testnet Details

- Network Magic: 2
- Faucet: https://docs.cardano.org/cardano-testnets/tools/faucet/
- Explorer: https://preview.cardanoscan.io/
- Address Prefix: addr_test1

### Important Notes

- Testnet addresses start with "addr_test1"
- Mainnet addresses start with "addr1"
- Never send mainnet ADA to testnet addresses
- Never use testnet private keys on mainnet
- Test ADA has no monetary value
- Testnet networks can be reset periodically

## Security Considerations

- Keep your Blockfrost API key secure and never commit it to version control
- Use strong JWT secrets in production (minimum 32 characters)
- Always test thoroughly on testnet before mainnet deployment
- Review audit logs regularly for suspicious activity
- Implement proper access controls for multi-signature operations

## Additional Resources

- Cardano Documentation: https://docs.cardano.org/
- Blockfrost API Docs: https://docs.blockfrost.io/
- Lucid Documentation: https://lucid.spacebudz.io/
- Aiken Language Guide: https://aiken-lang.org/
- CIP-30 Wallet Standard: https://cips.cardano.org/cips/cip30/

## License

Apache-2.0

## Support

For issues and questions, please check the documentation in each package directory or review the backend implementation guides.
