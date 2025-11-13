# OpenAPI Documentation Implementation

## Overview

Comprehensive OpenAPI 3.0 documentation has been implemented for the CardanoPay API using Swagger/OpenAPI tooling.

## Implementation Details

### 1. Dependencies Installed

- `swagger-jsdoc` - Generates OpenAPI specification from JSDoc comments
- `swagger-ui-express` - Serves interactive Swagger UI
- `@types/swagger-jsdoc` - TypeScript types
- `@types/swagger-ui-express` - TypeScript types

### 2. Configuration

**File: `backend/src/config/swagger.ts`**

- OpenAPI 3.0 specification structure
- API metadata (title, version, description, contact, license)
- Server configuration (development/production)
- Security schemes (JWT Bearer authentication)
- Reusable component schemas:
  - Error response format
  - Cardano address format
  - Transaction hash format
  - Asset types (ADA, USDC, DJED, iUSD)
  - Amount format with decimal precision
  - Transaction and proposal status enums
- API tags for endpoint organization

### 3. Integration

**File: `backend/src/app.ts`**

Added two new endpoints:
- `GET /api/docs` - Interactive Swagger UI interface
- `GET /api/docs.json` - Raw OpenAPI specification JSON

The Swagger UI is configured with:
- Custom CSS to hide the top bar
- Custom site title "CardanoPay API Documentation"
- Full "Try it out" functionality enabled

### 4. Endpoint Documentation

All major API endpoints have been documented with JSDoc comments including:

#### Authentication Endpoints
- `POST /api/auth/challenge` - Generate authentication challenge
- `POST /api/auth/verify` - Verify wallet signature and issue tokens
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/logout` - Logout and revoke tokens
- `GET /api/auth/me` - Get current user information

#### Payment Endpoints
- `POST /api/payments/send` - Send payment transaction
- `POST /api/payments/estimate` - Estimate transaction fee
- `GET /api/payments/history` - Get transaction history with pagination

#### Escrow Endpoints
- `POST /api/escrow/create` - Create escrow payment with deadline and approvers

#### Payroll Endpoints
- `POST /api/payroll/create` - Create payroll batch for multiple employees

#### Treasury Endpoints
- `POST /api/treasury/create` - Create multi-signature treasury wallet

#### Webhook Endpoints
- `POST /api/webhooks/register` - Register webhook for event notifications

#### Audit Endpoints
- `GET /api/audit/logs` - Get audit logs (admin only)

Each endpoint includes:
- Summary and description
- Request body schemas with examples
- Response schemas for success and error cases
- Authentication requirements
- Query parameters (where applicable)
- Validation rules

### 5. Testing

**File: `backend/src/app.test.ts`**

Comprehensive test suite verifying:
- Swagger UI is served correctly
- OpenAPI spec JSON is accessible
- All major endpoint groups are documented
- Security schemes are defined
- Common schemas are available
- API tags are properly configured

All 7 tests pass successfully.

### 6. Documentation

**File: `backend/API_DOCUMENTATION.md`**

User-facing documentation covering:
- How to access the interactive documentation
- API overview with all endpoints
- Authentication flow
- Using the "Try it out" feature
- Response format standards
- Common error codes
- Rate limiting information

## Usage

### Starting the Server

```bash
cd backend
npm run dev
```

### Accessing Documentation

Open your browser and navigate to:
```
http://localhost:3001/api/docs
```

### Testing Authenticated Endpoints

1. Click the "Authorize" button in Swagger UI
2. Enter your JWT token: `Bearer <your_token>`
3. Click "Authorize"
4. Test protected endpoints using "Try it out"

### Exporting the Specification

The OpenAPI spec can be downloaded from:
```
http://localhost:3001/api/docs.json
```

This JSON file can be imported into:
- Postman
- Insomnia
- API testing frameworks
- Code generators (client SDKs)

## Benefits

1. **Developer Experience**: Interactive documentation makes it easy to understand and test the API
2. **Client Generation**: OpenAPI spec can generate client libraries in multiple languages
3. **API Testing**: Built-in "Try it out" functionality for immediate testing
4. **Standardization**: Industry-standard OpenAPI 3.0 format
5. **Maintenance**: Documentation is co-located with code using JSDoc comments
6. **Validation**: Ensures API contracts are well-defined and consistent

## Future Enhancements

Potential improvements:
- Add more detailed examples for complex request bodies
- Include response examples for error scenarios
- Add API versioning support
- Generate client SDKs automatically
- Add request/response validation middleware based on OpenAPI spec
- Include performance metrics in documentation
- Add code samples in multiple languages

## Related Files

- `backend/src/config/swagger.ts` - OpenAPI configuration
- `backend/src/app.ts` - Swagger UI integration
- `backend/src/routes/*.ts` - Endpoint documentation (JSDoc comments)
- `backend/src/app.test.ts` - Documentation tests
- `backend/API_DOCUMENTATION.md` - User guide
- `backend/README.md` - Updated with API docs section

## Compliance

The implementation satisfies requirements:
- **12.1**: OpenAPI specification document available at `/api/docs.json`
- **12.2**: All endpoints include request/response schemas and authentication requirements
- **12.3**: Example requests and responses provided for each endpoint
- **12.4**: Interactive API documentation using Swagger UI
- **12.5**: Schema automatically updates when API changes (via JSDoc comments)
