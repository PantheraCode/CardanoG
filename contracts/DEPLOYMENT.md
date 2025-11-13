# Smart Contract Deployment Guide

This guide covers compiling and deploying CardanoPay smart contracts to Cardano testnet.

## Prerequisites

1. **Install Aiken**: Follow instructions at https://aiken-lang.org/installation-instructions
   ```bash
   # On Linux/macOS
   curl --proto '=https' --tlsv1.2 -LsSf https://install.aiken-lang.org | sh
   
   # On Windows
   # Download from https://github.com/aiken-lang/aiken/releases
   ```

2. **Verify Installation**:
   ```bash
   aiken --version
   # Should show v1.0.28-alpha or later
   ```

3. **Cardano Node Access**: You'll need access to a Cardano Preview testnet node or use Blockfrost API

## Build Contracts

### 1. Compile Validators

```bash
cd contracts
aiken build
```

This will:
- Compile all validators in `validators/` directory
- Generate Plutus scripts in `plutus.json`
- Create artifacts in `artifacts/` directory
- Output validator hashes and addresses

### 2. Run Tests

```bash
aiken check
```

This runs all tests in `*.test.ak` files and validates:
- Escrow validator logic
- Payroll distribution logic
- Treasury multi-sig logic
- Edge cases and rejection scenarios

### 3. Format Code

```bash
aiken fmt
```

## Generated Artifacts

After building, you'll find:

- **plutus.json**: Contains compiled Plutus scripts for all validators
- **artifacts/**: Directory with individual validator artifacts
  - `escrow.plutus`: Payment escrow validator
  - `payroll.plutus`: Payroll distribution validator
  - `treasury.plutus`: Treasury multi-sig validator

## Script Addresses

Each validator has a unique script address on the blockchain. After compilation, Aiken will output:

```
Validator: escrow
  Hash: <validator_hash>
  Address (Preview): addr_test1w...
  
Validator: payroll
  Hash: <validator_hash>
  Address (Preview): addr_test1w...
  
Validator: treasury
  Hash: <validator_hash>
  Address (Preview): addr_test1w...
```

**Important**: Save these addresses! They're needed for:
- Backend integration (Lucid library)
- Frontend transaction building
- Testing and verification

## Deploy to Preview Testnet

### Option 1: Using Lucid (Recommended)

The backend service will automatically use the compiled scripts. No manual deployment needed.

1. Copy `plutus.json` to backend:
   ```bash
   cp plutus.json ../backend/src/contracts/
   ```

2. Update backend configuration with script addresses

3. The Cardano service will load scripts and build transactions

### Option 2: Manual Deployment

If you need to manually deploy (e.g., for testing):

1. **Get Test ADA**:
   - Visit Preview Testnet Faucet: https://docs.cardano.org/cardano-testnet/tools/faucet
   - Request test ADA to your wallet address

2. **Lock Initial Funds** (Optional):
   ```bash
   # Use cardano-cli or Lucid to send ADA to script addresses
   # This creates the initial UTXOs at the script addresses
   ```

3. **Verify Deployment**:
   ```bash
   # Query script address on Preview testnet
   cardano-cli query utxo \
     --address <script_address> \
     --testnet-magic 2
   ```

## Integration with Backend

### 1. Update Contract Configuration

Edit `backend/src/config/contracts.ts`:

```typescript
export const CONTRACTS = {
  escrow: {
    scriptHash: '<escrow_validator_hash>',
    address: '<escrow_script_address>',
    plutusScript: require('../contracts/plutus.json').validators.find(
      v => v.title === 'escrow'
    )
  },
  payroll: {
    scriptHash: '<payroll_validator_hash>',
    address: '<payroll_script_address>',
    plutusScript: require('../contracts/plutus.json').validators.find(
      v => v.title === 'payroll'
    )
  },
  treasury: {
    scriptHash: '<treasury_validator_hash>',
    address: '<treasury_script_address>',
    plutusScript: require('../contracts/plutus.json').validators.find(
      v => v.title === 'treasury'
    )
  }
};
```

### 2. Environment Variables

Add to `.env`:

```env
# Cardano Network
CARDANO_NETWORK=preview
BLOCKFROST_PROJECT_ID=your_preview_project_id

# Contract Addresses
ESCROW_CONTRACT_ADDRESS=addr_test1w...
PAYROLL_CONTRACT_ADDRESS=addr_test1w...
TREASURY_CONTRACT_ADDRESS=addr_test1w...
```

## Verification

### 1. Verify Script Hashes

```bash
# Calculate script hash from compiled Plutus script
cardano-cli transaction policyid \
  --script-file artifacts/escrow.plutus
```

Compare with the hash from `aiken build` output.

### 2. Test Transactions

Use the backend API or Lucid to:

1. Create test escrow payment
2. Submit test payroll batch
3. Create test treasury proposal

Monitor transactions on:
- Preview Explorer: https://preview.cardanoscan.io
- Blockfrost Dashboard: https://blockfrost.io

## Mainnet Deployment

**⚠️ WARNING**: Only deploy to mainnet after thorough testing and security audit!

### Steps:

1. **Security Audit**: Have contracts reviewed by Cardano security experts

2. **Extensive Testing**: Run all tests on Preview testnet for at least 2 weeks

3. **Update Configuration**:
   ```bash
   # In aiken.toml, ensure production settings
   plutus = "v2"
   compiler = "v1.0.28-alpha"
   ```

4. **Build for Mainnet**:
   ```bash
   aiken build --network mainnet
   ```

5. **Update Environment**:
   ```env
   CARDANO_NETWORK=mainnet
   BLOCKFROST_PROJECT_ID=your_mainnet_project_id
   ```

6. **Deploy Gradually**:
   - Start with small test transactions
   - Monitor for issues
   - Gradually increase limits

## Troubleshooting

### Build Errors

**Error**: `Module not found`
- Check `aiken.toml` dependencies
- Run `aiken packages install`

**Error**: `Type mismatch`
- Review validator type signatures
- Check datum/redeemer definitions

### Test Failures

**Error**: `Validation failed`
- Review test transaction construction
- Check validity ranges and signatures
- Verify datum/redeemer values

### Deployment Issues

**Error**: `Script address not found`
- Ensure script has UTXOs
- Check network configuration (testnet vs mainnet)
- Verify Blockfrost API key

## Resources

- Aiken Documentation: https://aiken-lang.org
- Cardano Developer Portal: https://developers.cardano.org
- Plutus Documentation: https://plutus.readthedocs.io
- Preview Testnet Faucet: https://docs.cardano.org/cardano-testnet/tools/faucet
- Blockfrost API: https://blockfrost.io

## Support

For issues or questions:
1. Check Aiken Discord: https://discord.gg/Vc3x8N9nz2
2. Review Cardano Stack Exchange: https://cardano.stackexchange.com
3. Open GitHub issue in project repository
