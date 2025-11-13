# Treasury Service and API Implementation

## Overview

Implemented complete multi-signature treasury wallet functionality for CardanoPay platform, enabling DAOs and organizations to manage funds with m-of-n signature requirements and role-based permissions.

## Implementation Summary

### Treasury Service (`src/services/treasury.service.ts`)

Core service methods implemented:

- **createTreasury**: Deploy multi-sig treasury with configurable signers, threshold, and spending limits
- **proposeTransaction**: Create transaction proposals with role verification (Proposer/Admin only)
- **approveProposal**: Record approvals from authorized signers with threshold tracking
- **executeProposal**: Build and submit approved transactions with spending limit validation
- **getTreasury**: Retrieve treasury details with recent proposals
- **getPendingProposals**: Query proposals awaiting approval or execution
- **getTreasuryBalance**: Fetch on-chain balance for treasury address
- **addSigner/removeSigner**: Manage treasury signers (Admin only)

### API Endpoints (`src/routes/treasury.routes.ts`)

All endpoints require authentication and verify signer permissions:

1. **POST /api/treasury/create**
   - Creates new multi-sig treasury wallet
   - Validates signers, threshold, and admin role requirements
   - Returns treasury ID and script address

2. **POST /api/treasury/:id/propose**
   - Creates transaction proposal
   - Verifies proposer has Proposer or Admin role
   - Validates spending limits if configured

3. **POST /api/treasury/proposal/:proposalId/approve**
   - Records approval from authorized signer
   - Tracks approval count against threshold
   - Auto-updates status to APPROVED when threshold met

4. **POST /api/treasury/proposal/:proposalId/execute**
   - Builds transaction for approved proposals
   - Verifies threshold and spending limits
   - Returns unsigned transaction for wallet signing

5. **GET /api/treasury/:id/pending**
   - Lists pending and approved proposals
   - Includes approval status and user's approval state
   - Shows threshold progress for each proposal

6. **GET /api/treasury/:id/balance**
   - Queries on-chain balance via Cardano service
   - Returns lovelace and all native assets
   - Formatted with ADA conversion

## Key Features

- **Role-Based Access Control**: Admin, Approver, and Proposer roles with distinct permissions
- **Threshold Signatures**: Configurable m-of-n approval requirements
- **Spending Limits**: Optional per-transaction spending caps with time windows
- **Comprehensive Validation**: Address format, amount, role, and threshold checks
- **Error Handling**: Detailed error messages with appropriate HTTP status codes
- **Type Safety**: Full TypeScript integration with shared types from @cardanopay/shared

## Integration Points

- **Cardano Service**: Transaction building and balance queries
- **Prisma ORM**: Database operations for treasury, proposal, and approval records
- **Auth Middleware**: JWT-based authentication for all endpoints
- **Shared Validators**: Zod schemas for request validation

## Database Schema

Uses existing Prisma models:
- `Treasury`: Stores treasury configuration and signers
- `Proposal`: Transaction proposals with status tracking
- `Approval`: Individual signer approvals with timestamps

## Testing

Build verification completed successfully. Ready for integration testing with:
- Multi-signer approval workflows
- Threshold validation scenarios
- Spending limit enforcement
- Role-based permission checks

## Next Steps

1. Deploy treasury smart contracts to testnet
2. Update script address generation with actual deployed contracts
3. Implement Plutus Data encoding/decoding for treasury datum
4. Add webhook notifications for proposal events
5. Create frontend components for treasury management UI
