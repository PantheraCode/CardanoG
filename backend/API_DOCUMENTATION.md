# API Documentation

CardanoPay provides comprehensive OpenAPI (Swagger) documentation for all API endpoints.

## Accessing the Documentation

### Interactive Documentation (Swagger UI)

Once the backend server is running, you can access the interactive API documentation at:

```
http://localhost:3001/api/docs
```

The Swagger UI provides:
- Complete API endpoint documentation
- Request/response schemas
- Authentication requirements
- Example requests and responses
- **"Try it out" functionality** to test endpoints directly from the browser

### OpenAPI Specification (JSON)

The raw OpenAPI specification is available at:

```
http://localhost:3001/api/docs.json
```

This JSON file can be imported into tools like:
- Postman
- Insomnia
- API testing frameworks
- Code generators

## API Overview

### Authentication Endpoints

- `POST /api/auth/challenge` - Generate authentication challenge
- `POST /api/auth/verify` - Verify wallet signature and get JWT tokens
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/logout` - Logout and revoke tokens
- `GET /api/auth/me` - Get current user information

### Payment Endpoints

- `POST /api/payments/send` - Send payment transaction
- `POST /api/payments/estimate` - Estimate transaction fee
- `GET /api/payments/history` - Get transaction history
- `GET /api/payments/:id` - Get transaction details
- `POST /api/payments/:id/cancel` - Cancel pending payment

### Escrow Endpoints

- `POST /api/escrow/create` - Create escrow payment
- `POST /api/escrow/:id/release` - Release escrow funds
- `POST /api/escrow/:id/approve` - Approve escrow release
- `POST /api/escrow/:id/cancel` - Cancel escrow and refund

### Payroll Endpoints

- `POST /api/payroll/create` - Create payroll batch
- `POST /api/payroll/:id/submit` - Submit payroll batch
- `GET /api/payroll/history` - Get payroll history
- `POST /api/payroll/schedule` - Schedule recurring payroll

### Treasury Endpoints

- `POST /api/treasury/create` - Create multi-sig treasury
- `POST /api/treasury/propose` - Propose transaction
- `POST /api/treasury/approve` - Approve proposal
- `POST /api/treasury/execute` - Execute approved proposal
- `GET /api/treasury/pending` - Get pending proposals
- `GET /api/treasury/balance` - Get treasury balance

### Webhook Endpoints

- `POST /api/webhooks/register` - Register webhook
- `GET /api/webhooks` - List webhooks
- `DELETE /api/webhooks/:id` - Delete webhook

### Audit Endpoints

- `GET /api/audit/logs` - Get audit logs (admin only)

## Authentication

Most endpoints require authentication using JWT Bearer tokens:

1. Generate a challenge: `POST /api/auth/challenge`
2. Sign the challenge with your Cardano wallet
3. Verify signature and get tokens: `POST /api/auth/verify`
4. Include the access token in subsequent requests:
   ```
   Authorization: Bearer <access_token>
   ```

## Using the Interactive Documentation

1. Start the backend server:
   ```bash
   npm run dev
   ```

2. Open your browser and navigate to:
   ```
   http://localhost:3001/api/docs
   ```

3. To test authenticated endpoints:
   - Click the "Authorize" button at the top
   - Enter your JWT token in the format: `Bearer <your_token>`
   - Click "Authorize"
   - Now you can test protected endpoints

4. To test an endpoint:
   - Click on the endpoint to expand it
   - Click "Try it out"
   - Fill in the required parameters
   - Click "Execute"
   - View the response

## Response Format

All API responses follow a consistent format:

### Success Response
```json
{
  "data": { ... }
}
```

### Error Response
```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable error message",
    "details": { ... },
    "timestamp": "2024-01-15T10:30:00.000Z"
  }
}
```

## Common Error Codes

- `VALIDATION_ERROR` - Invalid request parameters
- `UNAUTHORIZED` - Missing or invalid authentication
- `FORBIDDEN` - Insufficient permissions
- `NOT_FOUND` - Resource not found
- `INSUFFICIENT_BALANCE` - Insufficient funds for transaction
- `INVALID_SIGNATURE` - Wallet signature verification failed
- `INTERNAL_ERROR` - Server error

## Rate Limiting

- 100 requests per minute per IP address
- 1000 requests per hour per authenticated user

## Support

For questions or issues with the API:
- Review the interactive documentation at `/api/docs`
- Check the implementation documentation in the `backend/` directory
- Refer to the design document at `.kiro/specs/cardanopay-platform/design.md`
