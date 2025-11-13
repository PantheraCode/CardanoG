# CardanoPay Developer Guide

Complete guide for developers working on or integrating with CardanoPay.

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Local Development Setup](#local-development-setup)
3. [Smart Contracts](#smart-contracts)
4. [Backend API](#backend-api)
5. [Frontend Application](#frontend-application)
6. [Testing](#testing)
7. [API Integration](#api-integration)
8. [Contributing](#contributing)

---

## Architecture Overview

### System Architecture

CardanoPay is built as a three-tier monorepo application:

```
┌─────────────────────────────────────────────────────────┐
│                    Frontend (Next.js)                    │
│  - React 18 with App Router                             │
│  - TailwindCSS + shadcn/ui                              │
│  - Zustand + React Query                                │
└─────────────────────────────────────────────────────────┘
                           ↓ HTTPS/REST
┌─────────────────────────────────────────────────────────┐
│                  Backend API (Express)                   │
│  - Authentication Service                                │
│  - Cardano Service (Lucid)                              │
│  - Transaction Indexer                                   │
│  - Webhook Service                                       │
└─────────────────────────────────────────────────────────┘
         ↓                    ↓                    ↓
┌──────────────┐    ┌──────────────┐    ┌──────────────┐
│  PostgreSQL  │    │    Redis     │    │  Blockfrost  │
│   (Prisma)   │    │   (Cache)    │    │   (Cardano)  │
└──────────────┘    └──────────────┘    └──────────────┘
                                                  ↓
                                        ┌──────────────┐
                                        │   Cardano    │
                                        │  Blockchain  │
                                        │  + Contracts │
                                        └──────────────┘
```

### Technology Stack

**Smart Contracts**:
- Language: Aiken (Plutus V2)
- Compiler: Aiken v1.0.28-alpha+

**Backend**:
- Runtime: Node.js 18+
- Framework: Express
- Database: PostgreSQL with Prisma ORM
- Cache: Redis
- Blockchain: Lucid library with Blockfrost
- Testing: Vitest

**Frontend**:
- Framework: Next.js 14 (App Router)
- UI: React 18, TailwindCSS, shadcn/ui
- State: Zustand, React Query
- Testing: Vitest, React Testing Library

**Shared**:
- TypeScript types and utilities
- Zod validation schemas

### Monorepo Structure

```
cardanopay/
├── contracts/          # Aiken smart contracts
├── backend/           # Express API server
├── frontend/          # Next.js application
├── shared/            # Shared TypeScript types
├── e2e/              # End-to-end tests
├── docs/             # Documentation
└── scripts/          # Utility scripts
```

---

## Local Development Setup

### Prerequisites

- **Node.js**: v18 or higher
- **npm**: v9 or higher
- **Docker**: For PostgreSQL and Redis
- **Aiken**: v1.0.28-alpha+ (for contract development)
- **Git**: For version control

### Initial Setup

1. **Clone Repository**:
   ```bash
   git clone https://github.com/your-org/cardanopay.git
   cd cardanopay
   ```

2. **Install Dependencies**:
   ```bash
   npm install
   ```

3. **Start Docker Services**:
   ```bash
   npm run docker:up
   ```
   This starts PostgreSQL and Redis containers.

4. **Configure Environment**:
   ```bash
   # Backend
   cd backend
   cp .env.example .env
   # Edit .env with your configuration
   
   # Frontend
   cd ../frontend
   cp .env.example .env.local
   # Edit .env.local with your configuration
   ```

5. **Setup Database**:
   ```bash
   cd backend
   npm run prisma:migrate
   npm run prisma:generate
   ```

6. **Build Contracts** (optional):
   ```bash
   cd contracts
   npm run build
   ```

7. **Start Development Servers**:
   ```bash
   # From root directory
   npm run dev
   ```
   This starts both backend (port 3001) and frontend (port 3000).

### Environment Variables

#### Backend (.env)

```env
# Database
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/cardanopay"

# Redis
REDIS_URL="redis://localhost:6379"

# JWT
JWT_SECRET="your-secret-key-change-in-production"
JWT_EXPIRES_IN="24h"

# Blockfrost
BLOCKFROST_API_KEY="your-blockfrost-api-key"
BLOCKFROST_NETWORK="preview"  # preview, preprod, or mainnet

# Server
PORT=3001
NODE_ENV="development"

# CORS
CORS_ORIGIN="http://localhost:3000"

# Sentry (optional)
SENTRY_DSN=""
```

#### Frontend (.env.local)

```env
NEXT_PUBLIC_API_URL="http://localhost:3001"
NEXT_PUBLIC_NETWORK="preview"
```

### Development Workflow

1. **Start Services**: `npm run docker:up`
2. **Start Dev Servers**: `npm run dev`
3. **Make Changes**: Edit code in your IDE
4. **Hot Reload**: Changes auto-reload in browser
5. **Run Tests**: `npm run test`
6. **Lint Code**: `npm run lint`
7. **Format Code**: `npm run format`

### Useful Commands

```bash
# Root level
npm run dev              # Start all dev servers
npm run build            # Build all packages
npm run test             # Run all tests
npm run lint             # Lint all code
npm run format           # Format all code

# Backend specific
npm run dev:backend      # Start backend only
npm run test:backend     # Test backend only
cd backend && npm run prisma:studio  # Open Prisma Studio

# Frontend specific
npm run dev:frontend     # Start frontend only
npm run test:frontend    # Test frontend only

# Contracts specific
cd contracts && npm run build   # Compile contracts
cd contracts && npm run test    # Test contracts
```

---

## Smart Contracts

### Contract Architecture

Three main validators written in Aiken:

1. **Escrow Validator** (`validators/escrow.ak`)
2. **Payroll Validator** (`validators/payroll.ak`)
3. **Treasury Validator** (`validators/treasury.ak`)

### Escrow Contract

**Purpose**: Time-locked payments with multi-signature approval.

**Datum Structure**:
```aiken
type EscrowDatum {
  payer: Address,
  payee: Address,
  amount: Int,
  deadline: POSIXTime,
  approvers: List<Address>,
  required_approvals: Int,
  current_approvals: List<Address>,
  status: EscrowStatus
}
```

**Redeemers**:
- `Release`: Transfer funds to payee (requires deadline passed OR approvals met)
- `Cancel`: Refund to payer (requires payer signature, deadline not passed)
- `Approve(Address)`: Add approval from authorized approver

**Validation Rules**:
- Release only after deadline OR sufficient approvals
- Cancel only by payer before deadline
- Approve only by addresses in approvers list

### Payroll Contract

**Purpose**: Batch payment distribution.

**Datum Structure**:
```aiken
type PayrollDatum {
  company: Address,
  employees: List<PayrollEntry>,
  pay_period: ByteArray,
  total_amount: Int,
  token_policy: PolicyId,
  status: PayrollStatus
}

type PayrollEntry {
  address: Address,
  amount: Int
}
```

**Redeemers**:
- `Distribute`: Execute batch payment (validates sum equals total)
- `Cancel`: Refund to company (requires company signature)

**Validation Rules**:
- Sum of employee amounts must equal total_amount
- Company signature required for all operations
- Creates one output per employee

### Treasury Contract

**Purpose**: Multi-signature treasury with proposal workflow.

**Datum Structure**:
```aiken
type TreasuryDatum {
  signers: List<Signer>,
  threshold: Int,
  spending_limit: Int,
  time_window: Int,
  spent_in_window: Int,
  window_start: POSIXTime,
  proposals: List<Proposal>
}

type Signer {
  address: Address,
  role: SignerRole  // Admin, Approver, Proposer
}
```

**Redeemers**:
- `Propose`: Create spending proposal
- `Approve`: Add approval to proposal
- `Execute`: Execute approved proposal
- `AddSigner`/`RemoveSigner`: Manage signers (Admin only)

**Validation Rules**:
- Proposals require threshold approvals
- Spending limits enforced per time window
- Role-based permissions for operations

### Building Contracts

```bash
cd contracts
npm run build
```

Output: `plutus.json` with compiled validators

### Testing Contracts

```bash
cd contracts
npm run test
```

Tests cover:
- Valid transaction scenarios
- Invalid input rejection
- Edge cases and boundaries
- Amount conservation

### Deploying Contracts

See `contracts/DEPLOYMENT.md` for detailed deployment instructions.

---

## Backend API

### Service Architecture

**Service Layer Pattern**:
- Routes handle HTTP requests/responses
- Services contain business logic
- Middleware handles cross-cutting concerns

### Key Services

#### Authentication Service

**Location**: `backend/src/services/auth.service.ts`

**Responsibilities**:
- Generate challenge messages
- Verify wallet signatures
- Issue JWT tokens
- Manage sessions

**Key Methods**:
```typescript
generateChallenge(walletAddress: string): Promise<Challenge>
verifySignature(address: string, signature: string, challenge: string): Promise<boolean>
issueToken(walletAddress: string): Promise<Tokens>
validateToken(token: string): Promise<TokenPayload>
```

#### Cardano Service

**Location**: `backend/src/services/cardano.service.ts`

**Responsibilities**:
- Build transactions with Lucid
- Manage UTXO selection
- Calculate fees
- Submit transactions
- Query blockchain

**Key Methods**:
```typescript
buildPaymentTx(from: Address, to: Address, amount: bigint): Promise<Transaction>
buildEscrowLockTx(datum: EscrowDatum, amount: bigint): Promise<Transaction>
buildPayrollTx(datum: PayrollDatum): Promise<Transaction>
estimateFee(tx: Transaction): Promise<bigint>
submitTx(signedTx: string): Promise<string>
getBalance(address: Address): Promise<Balance>
```

#### Transaction Indexer

**Location**: `backend/src/services/indexer.service.ts`

**Responsibilities**:
- Monitor blockchain for new transactions
- Parse transaction data
- Update database
- Trigger webhooks

**Implementation**:
- Polls Blockfrost every 20 seconds
- Queries contract addresses for new UTXOs
- Parses datum and metadata
- Updates transaction status atomically

#### Webhook Service

**Location**: `backend/src/services/webhook.service.ts`

**Responsibilities**:
- Register webhooks
- Deliver event notifications
- Retry failed deliveries
- Track delivery status

**Retry Strategy**:
1. Immediate
2. 30 seconds
3. 5 minutes
4. 30 minutes
5. 2 hours

### API Routes

#### Authentication Routes

```typescript
POST   /api/auth/challenge      // Generate challenge
POST   /api/auth/verify         // Verify signature
POST   /api/auth/refresh        // Refresh token
POST   /api/auth/logout         // Logout
```

#### Payment Routes

```typescript
POST   /api/payments/send       // Send payment
POST   /api/payments/estimate   // Estimate fee
GET    /api/payments/history    // Get history
GET    /api/payments/:id        // Get details
POST   /api/payments/:id/cancel // Cancel payment
```

#### Payroll Routes

```typescript
POST   /api/payroll/create      // Create batch
POST   /api/payroll/:id/submit  // Submit batch
GET    /api/payroll/history     // Get history
POST   /api/payroll/schedule    // Schedule recurring
```

#### Treasury Routes

```typescript
POST   /api/treasury/create     // Create treasury
POST   /api/treasury/propose    // Propose transaction
POST   /api/treasury/approve    // Approve proposal
POST   /api/treasury/execute    // Execute proposal
GET    /api/treasury/pending    // Get pending proposals
GET    /api/treasury/balance    // Get balance
```

#### Webhook Routes

```typescript
POST   /api/webhooks/register   // Register webhook
GET    /api/webhooks            // List webhooks
DELETE /api/webhooks/:id        // Delete webhook
```

### Database Schema

See `backend/prisma/schema.prisma` for complete schema.

**Key Models**:
- `User`: Wallet-based user accounts
- `Company`: Business entities
- `Employee`: Payroll recipients
- `Transaction`: Blockchain transactions
- `PayrollBatch`: Batch payments
- `Treasury`: Multi-sig wallets
- `Proposal`: Treasury proposals
- `Webhook`: Webhook subscriptions
- `AuditLog`: Security audit trail

### Middleware

**Authentication** (`auth.middleware.ts`):
- Validates JWT tokens
- Attaches user to request
- Protects routes

**Audit Logging** (`audit.middleware.ts`):
- Logs sensitive operations
- Records user, action, timestamp
- Stores in AuditLog table

**Error Handling** (`error.middleware.ts`):
- Catches all errors
- Returns consistent error format
- Logs errors to Sentry

### Adding New Endpoints

1. **Create Route Handler**:
   ```typescript
   // backend/src/routes/feature.routes.ts
   import { Router } from 'express';
   import { authMiddleware } from '../middleware/auth.middleware';
   
   const router = Router();
   
   router.post('/feature', authMiddleware, async (req, res) => {
     // Implementation
   });
   
   export default router;
   ```

2. **Create Service**:
   ```typescript
   // backend/src/services/feature.service.ts
   export class FeatureService {
     async doSomething() {
       // Business logic
     }
   }
   ```

3. **Register Route**:
   ```typescript
   // backend/src/app.ts
   import featureRoutes from './routes/feature.routes';
   app.use('/api/feature', featureRoutes);
   ```

4. **Add Tests**:
   ```typescript
   // backend/src/routes/feature.routes.test.ts
   describe('Feature Routes', () => {
     it('should handle request', async () => {
       // Test implementation
     });
   });
   ```

---

## Frontend Application

### Architecture

**Next.js 14 App Router**:
- File-based routing
- Server and client components
- Layouts and nested routes

### Directory Structure

```
frontend/
├── app/                # App Router pages
│   ├── layout.tsx      # Root layout
│   ├── page.tsx        # Home page
│   ├── dashboard/      # Dashboard routes
│   ├── payments/       # Payment routes
│   ├── payroll/        # Payroll routes
│   └── treasury/       # Treasury routes
├── components/         # React components
│   ├── ui/            # shadcn/ui components
│   ├── wallet/        # Wallet components
│   ├── payments/      # Payment components
│   ├── payroll/       # Payroll components
│   └── treasury/      # Treasury components
├── hooks/             # Custom React hooks
├── lib/               # Utilities
├── stores/            # Zustand stores
└── styles/            # Global styles
```

### State Management

**Zustand Stores**:

```typescript
// stores/wallet-store.ts
interface WalletStore {
  wallet: Wallet | null;
  address: string | null;
  balance: Balance | null;
  connect: (walletName: string) => Promise<void>;
  disconnect: () => void;
}

// stores/auth-store.ts
interface AuthStore {
  user: User | null;
  token: string | null;
  login: (signature: string) => Promise<void>;
  logout: () => void;
}
```

**React Query Hooks**:

```typescript
// hooks/use-transactions.ts
export function useTransactions() {
  return useQuery({
    queryKey: ['transactions'],
    queryFn: fetchTransactions,
    refetchInterval: 10000, // Poll every 10s
  });
}
```

### Wallet Integration

**CIP-30 Wallet Connection**:

```typescript
// components/wallet/wallet-connector.tsx
async function connectWallet(walletName: string) {
  // Detect wallet
  const wallet = await window.cardano[walletName].enable();
  
  // Get address
  const addresses = await wallet.getUsedAddresses();
  const address = addresses[0];
  
  // Authenticate
  const challenge = await fetchChallenge(address);
  const signature = await wallet.signData(address, challenge);
  const tokens = await verifySignature(address, signature, challenge);
  
  // Store state
  setWallet(wallet);
  setTokens(tokens);
}
```

### Component Patterns

**Server Components** (default):
```typescript
// app/dashboard/page.tsx
export default async function DashboardPage() {
  const data = await fetchData(); // Server-side
  return <Dashboard data={data} />;
}
```

**Client Components** (interactive):
```typescript
'use client';

export function PaymentForm() {
  const [amount, setAmount] = useState('');
  // Interactive logic
}
```

### Styling

**TailwindCSS**:
```tsx
<button className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded">
  Send Payment
</button>
```

**shadcn/ui Components**:
```tsx
import { Button } from '@/components/ui/button';

<Button variant="default" size="lg">
  Send Payment
</Button>
```

### Adding New Features

1. **Create Route**:
   ```tsx
   // app/feature/page.tsx
   export default function FeaturePage() {
     return <div>Feature</div>;
   }
   ```

2. **Create Components**:
   ```tsx
   // components/feature/feature-form.tsx
   export function FeatureForm() {
     // Component logic
   }
   ```

3. **Add API Hook**:
   ```typescript
   // hooks/use-feature.ts
   export function useFeature() {
     return useQuery({
       queryKey: ['feature'],
       queryFn: fetchFeature,
     });
   }
   ```

4. **Add Tests**:
   ```typescript
   // components/feature/feature-form.test.tsx
   describe('FeatureForm', () => {
     it('renders correctly', () => {
       render(<FeatureForm />);
     });
   });
   ```

---

## Testing

### Backend Testing

**Unit Tests**:
```typescript
// backend/src/services/auth.service.test.ts
describe('AuthService', () => {
  it('should generate challenge', async () => {
    const service = new AuthService();
    const challenge = await service.generateChallenge('addr1...');
    expect(challenge).toBeDefined();
  });
});
```

**Integration Tests**:
```typescript
// backend/src/routes/auth.routes.test.ts
describe('POST /api/auth/challenge', () => {
  it('should return challenge', async () => {
    const response = await request(app)
      .post('/api/auth/challenge')
      .send({ walletAddress: 'addr1...' });
    
    expect(response.status).toBe(200);
    expect(response.body.challenge).toBeDefined();
  });
});
```

**Running Tests**:
```bash
npm run test:backend
npm run test:backend -- --coverage
```

### Frontend Testing

**Component Tests**:
```typescript
// components/wallet/wallet-connector.test.tsx
describe('WalletConnector', () => {
  it('displays wallet options', () => {
    render(<WalletConnector />);
    expect(screen.getByText('Nami')).toBeInTheDocument();
  });
});
```

**Hook Tests**:
```typescript
// hooks/use-wallet-auth.test.ts
describe('useWalletAuth', () => {
  it('authenticates wallet', async () => {
    const { result } = renderHook(() => useWalletAuth());
    await act(() => result.current.authenticate('addr1...'));
    expect(result.current.isAuthenticated).toBe(true);
  });
});
```

**Running Tests**:
```bash
npm run test:frontend
npm run test:frontend -- --coverage
```

### E2E Testing

**Playwright Tests**:
```typescript
// e2e/payment-flow.spec.ts
test('send payment flow', async ({ page }) => {
  await page.goto('/payments/send');
  await page.fill('[name="recipient"]', 'addr1...');
  await page.fill('[name="amount"]', '100');
  await page.click('button:has-text("Send")');
  await expect(page.locator('.success')).toBeVisible();
});
```

**Running E2E Tests**:
```bash
npm run test:e2e
npm run test:e2e -- --headed  # With browser UI
```

### Test Coverage

Target: 80%+ coverage for backend and frontend

Check coverage:
```bash
npm run test -- --coverage
```

---

## API Integration

### Authentication

1. **Get Challenge**:
   ```typescript
   POST /api/auth/challenge
   {
     "walletAddress": "addr1qx..."
   }
   
   Response:
   {
     "challenge": "Sign this message: abc123...",
     "expiresAt": "2025-11-13T10:35:00Z"
   }
   ```

2. **Verify Signature**:
   ```typescript
   POST /api/auth/verify
   {
     "walletAddress": "addr1qx...",
     "signature": "84582aa201...",
     "challenge": "Sign this message: abc123..."
   }
   
   Response:
   {
     "accessToken": "eyJhbGc...",
     "refreshToken": "eyJhbGc...",
     "user": {
       "id": "uuid",
       "walletAddress": "addr1qx..."
     }
   }
   ```

3. **Use Token**:
   ```typescript
   GET /api/payments/history
   Headers:
     Authorization: Bearer eyJhbGc...
   ```

### Making Requests

**JavaScript/TypeScript**:
```typescript
const response = await fetch('http://localhost:3001/api/payments/send', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`,
  },
  body: JSON.stringify({
    recipient: 'addr1qy...',
    amount: '1000.50',
    asset: 'USDC',
  }),
});

const data = await response.json();
```

**cURL**:
```bash
curl -X POST http://localhost:3001/api/payments/send \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer eyJhbGc..." \
  -d '{
    "recipient": "addr1qy...",
    "amount": "1000.50",
    "asset": "USDC"
  }'
```

### Error Handling

**Error Response Format**:
```json
{
  "error": {
    "code": "INSUFFICIENT_BALANCE",
    "message": "Insufficient balance for transaction",
    "details": {
      "required": "1000.50",
      "available": "500.00"
    },
    "timestamp": "2025-11-13T10:30:00Z"
  }
}
```

**HTTP Status Codes**:
- `200`: Success
- `400`: Bad Request (validation error)
- `401`: Unauthorized (invalid/missing token)
- `403`: Forbidden (insufficient permissions)
- `404`: Not Found
- `500`: Internal Server Error

### Rate Limiting

- **Per IP**: 100 requests/minute
- **Per User**: 1000 requests/hour

Exceeded limits return `429 Too Many Requests`.

### API Documentation

Interactive API docs available at:
```
http://localhost:3001/api/docs
```

OpenAPI specification:
```
http://localhost:3001/api/docs/openapi.json
```

---

## Contributing

### Development Process

1. **Fork Repository**: Create your fork on GitHub
2. **Create Branch**: `git checkout -b feature/my-feature`
3. **Make Changes**: Implement your feature
4. **Write Tests**: Add tests for new functionality
5. **Run Tests**: `npm run test`
6. **Lint Code**: `npm run lint`
7. **Format Code**: `npm run format`
8. **Commit Changes**: `git commit -m "Add feature"`
9. **Push Branch**: `git push origin feature/my-feature`
10. **Create PR**: Open pull request on GitHub

### Code Style

- Follow existing patterns
- Use TypeScript strict mode
- Add JSDoc comments for public APIs
- Write meaningful commit messages
- Keep functions small and focused

### Pull Request Guidelines

- Describe changes clearly
- Reference related issues
- Include tests
- Update documentation
- Ensure CI passes

### Code Review Process

1. Automated checks run (lint, test, build)
2. Maintainer reviews code
3. Address feedback
4. Approval and merge

---

## Additional Resources

- **API Documentation**: http://localhost:3001/api/docs
- **Prisma Studio**: `cd backend && npm run prisma:studio`
- **Aiken Documentation**: https://aiken-lang.org
- **Lucid Documentation**: https://lucid.spacebudz.io
- **Cardano Documentation**: https://docs.cardano.org

---

*Last Updated: November 2025*
*Version: 1.0.0*
