# CardanoPay Smart Contracts

Aiken-based Plutus V2 smart contracts for CardanoPay platform.

## Overview

This package contains three core validators that power the CardanoPay platform:

### 1. Payment Escrow Validator (`validators/escrow.ak`)

Enables secure payment escrow with:
- Time-locked releases (deadline-based)
- Multi-signature approval requirements
- Cancellation with refund (before deadline)
- Incremental approval tracking

**Use Cases**: Freelance payments, milestone-based releases, conditional payments

### 2. Payroll Distribution Validator (`validators/payroll.ak`)

Batch payment distribution with:
- Multiple recipients in single transaction
- Amount validation (sum verification)
- Multi-asset support (ADA, USDC, DJED, iUSD)
- Company signature verification

**Use Cases**: Employee payroll, batch payments, dividend distribution

### 3. Treasury Multi-sig Validator (`validators/treasury.ak`)

M-of-N signature wallet with:
- Role-based permissions (Admin, Approver, Proposer)
- Proposal workflow (propose → approve → execute)
- Spending limits with time windows
- Dynamic signer management

**Use Cases**: DAO treasuries, company multi-sig wallets, shared funds

## Project Structure

```
contracts/
├── lib/
│   └── types.ak              # Shared type definitions
├── validators/
│   ├── escrow.ak             # Escrow validator
│   ├── escrow.test.ak        # Escrow tests
│   ├── payroll.ak            # Payroll validator
│   ├── payroll.test.ak       # Payroll tests
│   ├── treasury.ak           # Treasury validator
│   └── treasury.test.ak      # Treasury tests
├── scripts/
│   ├── build.sh              # Build script (Linux/macOS)
│   ├── build.ps1             # Build script (Windows)
│   ├── test.sh               # Test script (Linux/macOS)
│   └── test.ps1              # Test script (Windows)
├── aiken.toml                # Aiken configuration
├── DEPLOYMENT.md             # Deployment guide
├── addresses.example.json    # Contract addresses template
└── package.json              # NPM scripts
```

## Development

### Prerequisites

Install Aiken v1.0.28-alpha or later:
- Linux/macOS: `curl --proto '=https' --tlsv1.2 -LsSf https://install.aiken-lang.org | sh`
- Windows: Download from https://github.com/aiken-lang/aiken/releases

### Build Contracts

```bash
# Simple build
npm run build

# Build with helper script (Linux/macOS)
npm run build:script

# Build with helper script (Windows)
npm run build:win
```

### Run Tests

```bash
# Simple test
npm run test

# Test with helper script (Linux/macOS)
npm run test:script

# Test with helper script (Windows)
npm run test:win
```

### Format Code

```bash
npm run format
```

### Clean Artifacts

```bash
npm run clean
```

## Testing

Each validator has comprehensive tests covering:

- **Valid scenarios**: Successful execution paths
- **Rejection scenarios**: Invalid signatures, expired deadlines, insufficient approvals
- **Edge cases**: Zero amounts, boundary conditions
- **Amount conservation**: Inputs equal outputs

Run tests to verify validator logic before deployment.

## Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed deployment instructions including:
- Compilation steps
- Script address generation
- Preview testnet deployment
- Backend integration
- Mainnet deployment checklist

## Integration

After building, the generated `plutus.json` file contains compiled validators that can be used by:

1. **Backend (Lucid)**: Load scripts to build transactions
2. **Frontend**: Reference script addresses for UI
3. **Testing**: Use in integration tests

Copy `plutus.json` to `backend/src/contracts/` for backend integration.

## Security

⚠️ **Important Security Notes**:

1. These contracts are for educational/development purposes
2. Conduct thorough security audit before mainnet deployment
3. Test extensively on Preview testnet
4. Review all validation logic carefully
5. Monitor for edge cases and vulnerabilities

## Resources

- [Aiken Documentation](https://aiken-lang.org)
- [Cardano Developer Portal](https://developers.cardano.org)
- [Plutus Documentation](https://plutus.readthedocs.io)
- [CardanoPay Design Document](../.kiro/specs/cardanopay-platform/design.md)

## License

Apache-2.0
