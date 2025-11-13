# Design Document

## Overview

CardanoPay is architected as a three-tier system: smart contracts (on-chain), backend API (off-chain coordination), and frontend application (user interface). The design follows a monorepo structure with clear separation of concerns, enabling independent development and testing of each layer while maintaining type safety through shared TypeScript definitions.

The system leverages Cardano's UTXO model and Plutus smart contracts (written in Aiken) for trustless payment execution, while the backend provides indexing, caching, and API services. The frontend delivers a responsive, accessible interface with real-time updates.

## Architecture

### High-Level Architecture

```mermaid
graph TB
    subgraph "Frontend Layer"
        UI[Next.js Application]
        Wallet[CIP-30 Wallet Integration]
    end

    subgraph "Backend Layer"
        API[Express API Server]
        Auth[Authentication Service]
        Cardano[Cardano Service]
        Indexer[Transaction Indexer]
        Webhook[Webhook Service]
    end

    subgraph "Data Layer"
        DB[(PostgreSQL)]
        Cache[(Redis)]
    end

    subgraph "Blockchain Layer"
        Blockfrost[Blockfrost API]
        Contracts[Aiken Smart Contracts]
        Chain[Cardano Blockchain]
    end

    UI --> API
    UI --> Wallet
    Wallet --> Chain
    API --> Auth
    API --> Cardano
    API --> Webhook
    Cardano --> Blockfrost
    Blockfrost --> Chain
    Indexer --> Blockfrost
    Indexer --> DB
    API --> DB
    API --> Cache
    Contracts --> Chain
```

### Monorepo Structure

```
cardano-pay/
├── contracts/              # Aiken smart contracts
│   ├── validators/
│   │   ├── escrow.ak
│   │   ├── payroll.ak
│   │   └── treasury.ak
│   ├── lib/               # Shared contract utilities
│   └── tests/
├── backend/               # Node.js API server
│   ├── src/
│   │   ├── services/      # Business logic
│   │   ├── routes/        # API endpoints
│   │   ├── middleware/    # Auth, validation, error handling
│   │   ├── models/        # Prisma client
│   │   └── utils/         # Helpers
│   ├── prisma/
│   │   └── schema.prisma
│   └── tests/
├── frontend/              # Next.js application
│   ├── app/               # App router pages
│   ├── components/        # React components
│   ├── hooks/             # Custom hooks
│   ├── lib/               # Utilities
│   ├── stores/            # Zustand stores
│   └── tests/
├── shared/                # Shared types and utilities
│   ├── types/             # TypeScript types
│   ├── constants/         # Shared constants
│   └── validators/        # Zod schemas
├── docker/                # Docker configurations
└── docs/                  # Documentation
```

## Components and Interfaces

### Smart Contracts (Aiken)

#### Payment Escrow Contract

**Purpose**: Lock funds with scheduled release and optional multi-signature approval.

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

type EscrowStatus {
  Pending
  Approved
  Released
  Cancelled
}
```

**Redeemer Structure**:

```aiken
type EscrowRedeemer {
  Release
  Cancel
  Approve(Address)
}
```

**Validation Logic**:

- Release: Verify deadline passed OR required approvals met, transfer to payee
- Cancel: Verify payer signature, deadline not passed, refund to payer
- Approve: Verify approver in list, add to current_approvals, update datum

#### Payroll Distribution Contract

**Purpose**: Batch payment distribution to multiple recipients in single transaction.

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

type PayrollStatus {
  Pending
  Distributed
  Cancelled
}
```

**Redeemer Structure**:

```aiken
type PayrollRedeemer {
  Distribute
  Cancel
}
```

**Validation Logic**:

- Distribute: Verify sum of employee amounts equals total_amount, create outputs for each employee, verify company signature
- Cancel: Verify company signature, status is Pending, refund to company

#### Treasury Multi-sig Contract

**Purpose**: M-of-N signature wallet with role-based permissions and spending limits.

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
  role: SignerRole
}

type SignerRole {
  Admin
  Approver
  Proposer
}

type Proposal {
  id: ByteArray,
  proposer: Address,
  recipient: Address,
  amount: Int,
  approvals: List<Address>,
  status: ProposalStatus,
  created_at: POSIXTime
}

type ProposalStatus {
  Pending
  Approved
  Executed
  Rejected
}
```

**Redeemer Structure**:

```aiken
type TreasuryRedeemer {
  Propose(recipient: Address, amount: Int)
  Approve(proposal_id: ByteArray)
  Execute(proposal_id: ByteArray)
  AddSigner(address: Address, role: SignerRole)
  RemoveSigner(address: Address)
}
```

**Validation Logic**:

- Propose: Verify proposer has Proposer or Admin role, add to proposals list
- Approve: Verify approver in signers list, add to proposal approvals
- Execute: Verify approvals >= threshold, within spending limit, transfer funds
- AddSigner/RemoveSigner: Verify Admin role, update signers list

### Backend Services

#### Authentication Service

**Responsibilities**:

- Generate challenge messages for wallet signature
- Verify wallet signatures using Cardano cryptography
- Issue and validate JWT tokens
- Manage user sessions in Redis

**Interface**:

```typescript
interface AuthService {
  generateChallenge(walletAddress: string): Promise<{ challenge: string; expiresAt: Date }>;
  verifySignature(walletAddress: string, signature: string, challenge: string): Promise<boolean>;
  issueToken(walletAddress: string): Promise<{ accessToken: string; refreshToken: string }>;
  validateToken(token: string): Promise<{ walletAddress: string; userId: string }>;
  refreshToken(refreshToken: string): Promise<{ accessToken: string }>;
  revokeToken(token: string): Promise<void>;
}
```

#### Cardano Service

**Responsibilities**:

- Build transactions using Lucid library
- Manage UTXO selection and coin selection algorithms
- Calculate transaction fees
- Submit transactions to blockchain
- Query blockchain state via Blockfrost

**Interface**:

```typescript
interface CardanoService {
  buildPaymentTx(from: Address, to: Address, amount: bigint, asset?: AssetId): Promise<Transaction>;
  buildEscrowLockTx(datum: EscrowDatum, amount: bigint): Promise<Transaction>;
  buildEscrowReleaseTx(utxo: UTxO, redeemer: EscrowRedeemer): Promise<Transaction>;
  buildPayrollTx(datum: PayrollDatum, employees: PayrollEntry[]): Promise<Transaction>;
  buildTreasuryTx(datum: TreasuryDatum, redeemer: TreasuryRedeemer): Promise<Transaction>;
  estimateFee(tx: Transaction): Promise<bigint>;
  submitTx(signedTx: string): Promise<string>; // Returns tx hash
  getUTxOs(address: Address): Promise<UTxO[]>;
  getBalance(address: Address): Promise<Balance>;
}
```

#### Transaction Indexer Service

**Responsibilities**:

- Monitor smart contract addresses for new transactions
- Parse transaction metadata and datum
- Update database with transaction status
- Trigger webhook notifications
- Handle blockchain reorganizations

**Interface**:

```typescript
interface IndexerService {
  start(): Promise<void>;
  stop(): Promise<void>;
  indexTransaction(txHash: string): Promise<void>;
  syncFromBlock(blockHeight: number): Promise<void>;
  getLastSyncedBlock(): Promise<number>;
}
```

**Implementation Strategy**:

- Poll Blockfrost every 20 seconds for new blocks
- Query contract addresses for new UTxOs
- Parse transaction data and update database atomically
- Emit events for webhook processing
- Store last synced block in Redis for recovery

#### Payroll Service

**Responsibilities**:

- Create and manage payroll batches
- Validate employee data from CSV imports
- Calculate totals and verify amounts
- Coordinate with Cardano service for transaction building
- Handle recurring payroll schedules

**Interface**:

```typescript
interface PayrollService {
  createBatch(
    companyId: string,
    employees: PayrollEntry[],
    payPeriod: string
  ): Promise<PayrollBatch>;
  importFromCSV(companyId: string, csvData: string): Promise<PayrollBatch>;
  submitBatch(batchId: string): Promise<string>; // Returns tx hash
  approveBatch(batchId: string, approver: string): Promise<void>;
  getBatchStatus(batchId: string): Promise<PayrollBatch>;
  scheduleRecurring(companyId: string, schedule: RecurringSchedule): Promise<void>;
  cancelSchedule(scheduleId: string): Promise<void>;
}
```

#### Treasury Service

**Responsibilities**:

- Create and manage multi-sig treasury wallets
- Handle proposal workflow (create, approve, execute)
- Enforce spending limits and time windows
- Manage signer permissions

**Interface**:

```typescript
interface TreasuryService {
  createTreasury(signers: Signer[], threshold: number, config: TreasuryConfig): Promise<Treasury>;
  proposeTransaction(
    treasuryId: string,
    proposer: string,
    recipient: string,
    amount: bigint
  ): Promise<Proposal>;
  approveProposal(proposalId: string, approver: string): Promise<void>;
  executeProposal(proposalId: string): Promise<string>; // Returns tx hash
  addSigner(treasuryId: string, signer: Signer, admin: string): Promise<void>;
  removeSigner(treasuryId: string, signerAddress: string, admin: string): Promise<void>;
  getBalance(treasuryId: string): Promise<Balance>;
  getPendingProposals(treasuryId: string): Promise<Proposal[]>;
}
```

#### Webhook Service

**Responsibilities**:

- Register and manage webhook subscriptions
- Deliver event notifications with retry logic
- Track delivery status and failures
- Implement exponential backoff for retries

**Interface**:

```typescript
interface WebhookService {
  register(userId: string, url: string, events: WebhookEvent[]): Promise<Webhook>;
  unregister(webhookId: string): Promise<void>;
  deliver(webhookId: string, event: WebhookEvent, payload: any): Promise<void>;
  retryFailed(webhookId: string, deliveryId: string): Promise<void>;
  getDeliveryHistory(webhookId: string): Promise<WebhookDelivery[]>;
}
```

**Retry Strategy**:

- Attempt 1: Immediate
- Attempt 2: 30 seconds delay
- Attempt 3: 5 minutes delay
- Attempt 4: 30 minutes delay
- Attempt 5: 2 hours delay
- After 5 failures: Mark as failed, notify user

### Frontend Components

#### Core Components

**WalletConnector**:

- Detects available CIP-30 wallets
- Handles connection flow
- Manages wallet state in Zustand store
- Displays connection status

**TransactionCard**:

- Displays transaction details (hash, amount, status, timestamp)
- Shows confirmation progress
- Provides link to blockchain explorer
- Handles different transaction types (payment, payroll, treasury)

**PaymentForm**:

- Input fields for recipient address and amount
- Asset selector for stablecoins
- Real-time fee estimation
- Balance validation
- Address validation with visual feedback

**PayrollTable**:

- Displays employee list with addresses and amounts
- CSV import functionality
- Inline editing capabilities
- Total calculation
- Validation errors display

**ApprovalFlow**:

- Shows proposal details
- Displays current approvals with signer info
- Approve/reject buttons
- Progress indicator (e.g., "2 of 3 approvals")
- Execute button when threshold met

**TreasuryDashboard**:

- Balance display with asset breakdown
- Pending proposals list
- Recent transactions
- Signer management interface
- Spending limit visualization

### State Management

**Zustand Stores**:

```typescript
// Wallet Store
interface WalletStore {
  wallet: Wallet | null;
  address: string | null;
  balance: Balance | null;
  isConnected: boolean;
  connect: (walletName: string) => Promise<void>;
  disconnect: () => void;
  refreshBalance: () => Promise<void>;
}

// Auth Store
interface AuthStore {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (signature: string, challenge: string) => Promise<void>;
  logout: () => void;
  refreshToken: () => Promise<void>;
}

// Transaction Store
interface TransactionStore {
  transactions: Transaction[];
  loading: boolean;
  fetchTransactions: () => Promise<void>;
  addTransaction: (tx: Transaction) => void;
  updateTransaction: (txHash: string, updates: Partial<Transaction>) => void;
}
```

**React Query Hooks**:

- `useTransactions()`: Fetch and cache transaction history
- `usePayrollBatches()`: Fetch payroll batches with pagination
- `useTreasuryProposals()`: Fetch pending proposals
- `useBalance()`: Fetch and auto-refresh wallet balance
- `useEstimateFee()`: Calculate transaction fees

## Data Models

### Database Schema (Prisma)

```prisma
model User {
  id            String        @id @default(uuid())
  walletAddress String        @unique
  email         String?
  role          Role          @default(USER)
  createdAt     DateTime      @default(now())
  updatedAt     DateTime      @updatedAt
  companies     Company[]
  auditLogs     AuditLog[]
  webhooks      Webhook[]
}

enum Role {
  USER
  ADMIN
  COMPANY
}

model Company {
  id              String          @id @default(uuid())
  name            String
  walletAddress   String          @unique
  multiSigConfig  Json?
  ownerId         String
  owner           User            @relation(fields: [ownerId], references: [id])
  employees       Employee[]
  payrollBatches  PayrollBatch[]
  treasuries      Treasury[]
  createdAt       DateTime        @default(now())
  updatedAt       DateTime        @updatedAt
}

model Employee {
  id              String   @id @default(uuid())
  companyId       String
  walletAddress   String
  name            String?
  salary          Decimal  @db.Decimal(20, 6)
  paymentSchedule String
  active          Boolean  @default(true)
  company         Company  @relation(fields: [companyId], references: [id])
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt

  @@unique([companyId, walletAddress])
}

model Transaction {
  id          String        @id @default(uuid())
  txHash      String        @unique
  type        TxType
  status      TxStatus
  amount      Decimal       @db.Decimal(20, 6)
  asset       String        @default("ADA")
  from        String
  to          String
  metadata    Json?
  blockHeight Int?
  blockTime   DateTime?
  createdAt   DateTime      @default(now())
  updatedAt   DateTime      @updatedAt
  approvals   Approval[]
}

enum TxType {
  PAYMENT
  ESCROW_LOCK
  ESCROW_RELEASE
  PAYROLL
  TREASURY
}

enum TxStatus {
  PENDING
  SUBMITTED
  CONFIRMED
  FAILED
  CANCELLED
}

model PayrollBatch {
  id          String   @id @default(uuid())
  companyId   String
  payPeriod   String
  totalAmount Decimal  @db.Decimal(20, 6)
  asset       String   @default("ADA")
  status      Status
  employees   Json     // Array of {address, amount, name}
  txHash      String?
  company     Company  @relation(fields: [companyId], references: [id])
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  approvals   Approval[]
}

enum Status {
  DRAFT
  PENDING
  APPROVED
  SUBMITTED
  CONFIRMED
  FAILED
  CANCELLED
}

model Treasury {
  id             String     @id @default(uuid())
  companyId      String
  scriptAddress  String     @unique
  signers        Json       // Array of {address, role}
  threshold      Int
  spendingLimit  Decimal?   @db.Decimal(20, 6)
  timeWindow     Int?       // In seconds
  company        Company    @relation(fields: [companyId], references: [id])
  proposals      Proposal[]
  createdAt      DateTime   @default(now())
  updatedAt      DateTime   @updatedAt
}

model Proposal {
  id          String          @id @default(uuid())
  treasuryId  String
  proposer    String
  recipient   String
  amount      Decimal         @db.Decimal(20, 6)
  asset       String          @default("ADA")
  status      ProposalStatus
  description String?
  txHash      String?
  treasury    Treasury        @relation(fields: [treasuryId], references: [id])
  approvals   Approval[]
  createdAt   DateTime        @default(now())
  updatedAt   DateTime        @updatedAt
}

enum ProposalStatus {
  PENDING
  APPROVED
  EXECUTED
  REJECTED
  EXPIRED
}

model Approval {
  id             String          @id @default(uuid())
  transactionId  String?
  payrollId      String?
  proposalId     String?
  approver       String
  status         ApprovalStatus
  signature      String?
  timestamp      DateTime        @default(now())
  transaction    Transaction?    @relation(fields: [transactionId], references: [id])
  payroll        PayrollBatch?   @relation(fields: [payrollId], references: [id])
  proposal       Proposal?       @relation(fields: [proposalId], references: [id])
}

enum ApprovalStatus {
  APPROVED
  REJECTED
}

model Webhook {
  id        String            @id @default(uuid())
  userId    String
  url       String
  events    String[]          // Array of event types
  secret    String            // For HMAC signature
  active    Boolean           @default(true)
  user      User              @relation(fields: [userId], references: [id])
  deliveries WebhookDelivery[]
  createdAt DateTime          @default(now())
  updatedAt DateTime          @updatedAt
}

model WebhookDelivery {
  id          String          @id @default(uuid())
  webhookId   String
  event       String
  payload     Json
  status      DeliveryStatus
  attempts    Int             @default(0)
  lastAttempt DateTime?
  response    String?
  webhook     Webhook         @relation(fields: [webhookId], references: [id])
  createdAt   DateTime        @default(now())
}

enum DeliveryStatus {
  PENDING
  DELIVERED
  FAILED
}

model AuditLog {
  id        String   @id @default(uuid())
  userId    String
  action    String
  resource  String
  details   Json
  ipAddress String?
  userAgent String?
  user      User     @relation(fields: [userId], references: [id])
  timestamp DateTime @default(now())

  @@index([userId, timestamp])
  @@index([action, timestamp])
}

model RecurringSchedule {
  id          String   @id @default(uuid())
  companyId   String
  frequency   String   // WEEKLY, BIWEEKLY, MONTHLY
  dayOfWeek   Int?     // For weekly
  dayOfMonth  Int?     // For monthly
  employees   Json     // Array of {address, amount}
  asset       String   @default("ADA")
  active      Boolean  @default(true)
  nextRun     DateTime
  lastRun     DateTime?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}
```

## Error Handling

### Error Categories

**Validation Errors (400)**:

- Invalid address format
- Insufficient balance
- Invalid amount (negative, zero, exceeds limit)
- Missing required fields
- Invalid CSV format

**Authentication Errors (401)**:

- Invalid signature
- Expired token
- Missing authentication
- Invalid wallet address

**Authorization Errors (403)**:

- Insufficient permissions
- Not a treasury signer
- Not company owner

**Not Found Errors (404)**:

- Transaction not found
- Payroll batch not found
- Treasury not found
- Proposal not found

**Blockchain Errors (500)**:

- Transaction submission failed
- UTXO not found
- Script execution failed
- Network timeout
- Blockfrost API error

### Error Response Format

```typescript
interface ErrorResponse {
  error: {
    code: string;
    message: string;
    details?: any;
    timestamp: string;
  };
}
```

### Error Handling Strategy

**Backend**:

- Global error middleware catches all errors
- Log errors with context (user, request, stack trace)
- Return appropriate HTTP status codes
- Sanitize error messages for security
- Retry transient blockchain errors (3 attempts with exponential backoff)

**Frontend**:

- Display user-friendly error messages
- Show retry option for transient errors
- Log errors to Sentry
- Provide fallback UI for critical errors
- Clear error state on navigation

**Smart Contracts**:

- Return specific error codes for validation failures
- Include error context in trace logs
- Fail fast to minimize wasted fees

## Testing Strategy

### Smart Contract Testing

**Unit Tests**:

- Test each validator with valid inputs
- Test rejection of invalid inputs
- Test edge cases (zero amounts, expired deadlines)
- Test multi-sig approval thresholds
- Test spending limits and time windows

**Property-Based Tests**:

- Total amount conservation (inputs = outputs)
- Signature verification always required
- Deadlines properly enforced
- Approval counts accurate

**Integration Tests**:

- Full transaction lifecycle on testnet
- Multi-step workflows (lock → approve → release)
- Interaction between contracts

### Backend Testing

**Unit Tests**:

- Service methods with mocked dependencies
- Validation logic
- Utility functions
- Authentication flows

**Integration Tests**:

- API endpoints with test database
- Database operations
- Blockchain service with testnet
- Webhook delivery

**Test Coverage Target**: 80%+

### Frontend Testing

**Component Tests**:

- Render with different props
- User interactions (clicks, form submissions)
- Conditional rendering
- Error states

**Hook Tests**:

- State updates
- Side effects
- Error handling

**Integration Tests**:

- Complete user flows
- Form validation
- API integration

### E2E Testing

**Critical Flows**:

1. Connect wallet → Authenticate → Send payment → Verify confirmation
2. Create company → Add employees → Create payroll → Submit → Verify distribution
3. Create treasury → Add signers → Propose transaction → Approve → Execute
4. Register webhook → Trigger event → Verify delivery

**Test Environment**: Cardano Preview testnet with test wallets

## Security Considerations

### Smart Contract Security

- Comprehensive validation of all inputs
- Protection against double-spending via UTXO model
- Time-lock mechanisms for sensitive operations
- Emergency pause functionality (Admin role)
- Formal verification of critical paths (optional)

### Backend Security

- Input validation with Zod schemas
- SQL injection prevention (Prisma parameterized queries)
- Rate limiting: 100 requests/minute per IP, 1000/hour per user
- CORS: Whitelist frontend domain only
- Helmet.js security headers (CSP, HSTS, X-Frame-Options)
- Environment variables for secrets (never commit)
- API key rotation every 90 days
- Audit logging for all sensitive operations
- Password hashing with bcrypt (if email/password added)

### Frontend Security

- XSS prevention: React auto-escaping, DOMPurify for user HTML
- CSRF protection: SameSite cookies, CSRF tokens
- Secure token storage: httpOnly cookies for refresh tokens, memory for access tokens
- Input sanitization before display
- Content Security Policy headers
- Wallet signature verification before sensitive actions
- No sensitive data in localStorage

### Infrastructure Security

- HTTPS only (TLS 1.3)
- Database encryption at rest
- Secrets management (AWS Secrets Manager, Vault)
- Regular dependency updates
- Security scanning in CI/CD (Snyk, Dependabot)
- DDoS protection (Cloudflare)
- Regular backups with encryption

## Performance Optimization

### Backend

- Redis caching for frequently accessed data (balances, transaction status)
- Database indexing on query fields (walletAddress, txHash, timestamp)
- Connection pooling for PostgreSQL
- Batch database operations where possible
- Lazy loading for large datasets
- Pagination for list endpoints (default 50 items)

### Frontend

- Code splitting with Next.js dynamic imports
- Image optimization with Next.js Image component
- Lazy loading for below-fold content
- Debouncing for search and fee estimation
- Optimistic UI updates
- React Query caching with stale-while-revalidate
- Service worker for offline support (optional)

### Blockchain

- UTXO consolidation to reduce transaction size
- Batch operations (payroll) to minimize fees
- Efficient coin selection algorithm
- Transaction fee optimization
- Blockfrost request caching (20-second TTL)

## Deployment Architecture

### Development Environment

- Docker Compose with all services
- Local PostgreSQL and Redis
- Blockfrost Preview testnet
- Hot reload for backend and frontend
- Seed data for testing

### Staging Environment

- Deployed on Railway (backend) and Vercel (frontend)
- Managed PostgreSQL (Supabase)
- Managed Redis (Upstash)
- Cardano Preview testnet
- CI/CD from main branch
- Automated database migrations

### Production Environment

- Backend: AWS ECS or Railway
- Frontend: Vercel with CDN
- Database: AWS RDS PostgreSQL with read replicas
- Cache: AWS ElastiCache Redis
- Cardano Mainnet via Blockfrost
- Multi-region deployment (optional)
- Auto-scaling based on load
- Monitoring: Sentry, CloudWatch, custom metrics
- Backups: Daily automated with 30-day retention

## Monitoring and Observability

### Metrics

- API response times (p50, p95, p99)
- Error rates by endpoint
- Transaction submission success rate
- Blockchain confirmation times
- Database query performance
- Cache hit rates
- Webhook delivery success rate

### Logging

- Structured JSON logs
- Log levels: ERROR, WARN, INFO, DEBUG
- Correlation IDs for request tracing
- Sensitive data redaction
- Centralized logging (CloudWatch, Datadog)

### Alerting

- API error rate > 5%
- Transaction submission failures
- Database connection failures
- High response times (> 2 seconds)
- Webhook delivery failures
- Low balance alerts for operational wallets

### Health Checks

- `/health` endpoint for basic health
- `/health/ready` for readiness (DB, Redis, Blockfrost connectivity)
- Periodic health checks from load balancer
- Graceful shutdown handling
