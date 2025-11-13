# CardanoPay Shared Package

Shared TypeScript types, constants, and utilities used across backend and frontend.

## Contents

- **types/**: TypeScript type definitions for smart contract data structures
- **constants/**: Network constants, endpoints, and configuration
- **validators/**: Zod validation schemas for API requests/responses

## Usage

```typescript
import { EscrowDatum, PayrollDatum } from '@cardanopay/shared';
```

## Development

```bash
# Build
npm run build

# Watch mode
npm run dev

# Run tests
npm run test
```
