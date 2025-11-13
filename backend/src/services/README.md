# CardanoPay Services

This directory contains the core business logic services for the CardanoPay platform.

## Services

### Authentication Service (`auth.service.ts`)

Handles wallet-based authentication using Cardano wallet signatures.

**Key Features:**
- Challenge generation for wallet signature verification
- JWT token issuance and validation
- Session management with Redis
- Token refresh functionality

**Usage:**
```typescript
import { authService } from './services';

// Generate challenge
const challenge = await authService.generateChallenge(walletAddress);

// Verify signature and issue tokens
const tokens = await authService.verifyAndIssueTokens(walletAddress, signature, challenge);
```

### Cardano Service (`cardano.service.ts`)

Handles all blockchain interactions using the Lucid library and Blockfrost provider.

**Key Features:**
- Lucid initialization with Blockfrost (Preview testnet)
- Connection health monitoring with automatic retry
- Transaction building for payments, escrow, payroll, and treasury
- UTXO management with coin selection algorithm
- Fee estimation
- Transaction submission with retry logic
- Blockchain queries (balance, transactions, blocks)

**Architecture:**
```
CardanoService
├── Initialization
│   ├── Blockfrost provider setup
│   ├── Lucid instance creation
│   └── Health check monitoring
├── Transaction Building
│   ├── Simple payments
│   ├── Escrow lock/release
│   ├── Payroll distribution
│   └── Treasury operations
├── UTXO Management
│   ├── Query UTXOs
│   ├── Coin selection
│   └── UTXO consolidation
├── Fee Estimation
│   ├── Transaction size calculation
│   └── Protocol parameter queries
├── Transaction Submission
│   ├── Submit to blockchain
│   ├── Retry logic
│   └── Confirmation polling
└── Blockchain Queries
    ├── Balance queries
    ├── Transaction details
    └── Block information
```

**Usage:**

```typescript
import { cardanoService } from './services';

// Initialize service (done automatically on server start)
await cardanoService.initialize();

// Check health
const isHealthy = await cardanoService.checkHealth();

// Build a payment transaction
const tx = await cardanoService.buildPaymentTx(
  fromAddress,
  toAddress,
  1_000_000n, // 1 ADA in lovelace
  'lovelace'
);

// Estimate fee
const { feeLovelace, feeAda } = await cardanoService.estimatePaymentFee(
  fromAddress,
  toAddress,
  1_000_000n
);

// Get balance
const balance = await cardanoService.getBalance(address);
console.log(`ADA: ${cardanoService.lovelaceToAda(balance.lovelace)}`);

// Get UTXOs
const utxos = await cardanoService.getUTxOs(address);

// Select UTXOs for payment
const selectedUtxos = await cardanoService.selectUTxOs(
  address,
  5_000_000n, // 5 ADA
  'lovelace'
);

// Submit signed transaction
const txHash = await cardanoService.submitTxWithRetry(signedTx);

// Wait for confirmation
const confirmed = await cardanoService.awaitTxConfirmation(txHash);
```

**Configuration:**

The service requires the following environment variables:
- `BLOCKFROST_API_KEY`: Your Blockfrost API key
- `BLOCKFROST_NETWORK`: Network to use (preview, preprod, mainnet)
- `KOIOS_API_URL`: (Optional) Koios API URL for fallback

**Smart Contract Integration:**

The service includes placeholder methods for Plutus Data conversion:
- `escrowDatumToPlutusData()` - Convert escrow datum to Plutus Data
- `escrowRedeemerToPlutusData()` - Convert escrow redeemer to Plutus Data
- `payrollDatumToPlutusData()` - Convert payroll datum to Plutus Data
- `treasuryDatumToPlutusData()` - Convert treasury datum to Plutus Data

These methods will be implemented once the Aiken smart contracts are deployed and their exact data structures are known.

**Health Monitoring:**

The service includes automatic health monitoring:
- Health checks run every 60 seconds
- Failed health checks trigger automatic reinitialization
- Health status is exposed via `/health/ready` endpoint

**Error Handling:**

The service implements robust error handling:
- Automatic retry for transient errors (network issues)
- No retry for validation errors (insufficient funds, invalid tx)
- Exponential backoff for retries (2s, 4s, 8s)
- Detailed error logging

**Testing:**

Run tests with:
```bash
npm test -- cardano.service.test.ts
```

Tests cover:
- Network configuration
- Utility methods (lovelace/ADA conversion)
- Transaction size calculation
- Health check behavior

**Future Enhancements:**

1. **Koios Fallback**: Implement Koios provider as fallback when Blockfrost fails
2. **Plutus Data Encoding**: Complete implementation based on deployed Aiken contracts
3. **Transaction Details**: Implement direct Blockfrost REST API calls for full transaction details
4. **Block Queries**: Implement block height and block details queries
5. **Asset Metadata**: Implement asset metadata queries for native tokens
6. **WebSocket Support**: Add real-time transaction updates via WebSocket
7. **Caching**: Add Redis caching for frequently accessed data (balances, UTXOs)

## Adding New Services

When adding a new service:

1. Create a new file: `service-name.service.ts`
2. Export the service from `index.ts`
3. Create corresponding test file: `service-name.service.test.ts`
4. Document the service in this README
5. Update the health check endpoint if needed

## Service Patterns

All services should follow these patterns:

1. **Singleton Pattern**: Export a single instance
2. **Error Handling**: Use try-catch and throw descriptive errors
3. **Logging**: Use console.log/error for important events
4. **Testing**: Write comprehensive unit tests
5. **TypeScript**: Use strict typing with shared types from `@cardanopay/shared`
