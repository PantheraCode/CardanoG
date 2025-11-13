# Audit Logging Implementation

## Overview

The audit logging system captures sensitive user actions across the CardanoPay platform for security monitoring, compliance, and troubleshooting purposes.

## Components

### 1. Audit Middleware (`src/middleware/audit.middleware.ts`)

The `auditMiddleware` is a factory function that creates middleware to log specific actions:

```typescript
auditMiddleware(action: string, resource: string)
```

**Features:**
- Captures user actions on sensitive endpoints
- Records IP address, user agent, and request details
- Sanitizes sensitive data (passwords, tokens, signatures)
- Logs asynchronously to avoid blocking responses
- Only logs successful requests (2xx status codes)

**Usage Example:**
```typescript
router.post(
  '/send',
  authMiddleware,
  auditMiddleware('PAYMENT_SEND', 'payment'),
  async (req, res) => { /* handler */ }
);
```

### 2. Audit Routes (`src/routes/audit.routes.ts`)

Provides admin-only endpoints for querying audit logs:

#### GET /api/audit/logs

Query audit logs with filtering and pagination.

**Query Parameters:**
- `page` (number, default: 1) - Page number
- `limit` (number, default: 50, max: 100) - Items per page
- `action` (string, optional) - Filter by action type
- `resource` (string, optional) - Filter by resource type
- `userId` (string, optional) - Filter by user ID
- `startDate` (date, optional) - Filter by start date
- `endDate` (date, optional) - Filter by end date

**Response:**
```json
{
  "logs": [
    {
      "id": "uuid",
      "userId": "uuid",
      "user": {
        "id": "uuid",
        "walletAddress": "addr_test1...",
        "email": "user@example.com",
        "role": "USER"
      },
      "action": "PAYMENT_SEND",
      "resource": "payment",
      "details": {
        "method": "POST",
        "path": "/api/payments/send",
        "body": { "amount": "100", "recipient": "addr_test1..." }
      },
      "ipAddress": "192.168.1.1",
      "userAgent": "Mozilla/5.0...",
      "timestamp": "2024-01-01T00:00:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 50,
    "total": 150,
    "totalPages": 3,
    "hasNextPage": true,
    "hasPreviousPage": false
  }
}
```

#### GET /api/audit/actions

Get list of distinct action types for filtering.

**Response:**
```json
{
  "actions": [
    "AUTH_VERIFY",
    "AUTH_LOGOUT",
    "PAYMENT_SEND",
    "PAYMENT_CANCEL",
    "ESCROW_CREATE",
    "ESCROW_RELEASE",
    "ESCROW_APPROVE",
    "ESCROW_CANCEL",
    "PAYROLL_CREATE",
    "PAYROLL_SUBMIT",
    "PAYROLL_SCHEDULE",
    "TREASURY_CREATE",
    "TREASURY_PROPOSE",
    "TREASURY_APPROVE",
    "TREASURY_EXECUTE"
  ]
}
```

#### GET /api/audit/resources

Get list of distinct resource types for filtering.

**Response:**
```json
{
  "resources": [
    "authentication",
    "payment",
    "escrow",
    "payroll",
    "treasury"
  ]
}
```

### 3. Admin Middleware

The audit routes include an `adminMiddleware` that restricts access to users with the `ADMIN` role.

**Access Control:**
- Returns 401 if not authenticated
- Returns 403 if user is not an admin
- Allows access only to users with `role: 'ADMIN'`

## Audited Actions

The following actions are currently logged:

### Authentication
- `AUTH_VERIFY` - User authentication via wallet signature
- `AUTH_LOGOUT` - User logout

### Payments
- `PAYMENT_SEND` - Payment transaction created
- `PAYMENT_CANCEL` - Payment transaction cancelled

### Escrow
- `ESCROW_CREATE` - Escrow payment created
- `ESCROW_RELEASE` - Escrow funds released
- `ESCROW_APPROVE` - Escrow approved by approver
- `ESCROW_CANCEL` - Escrow cancelled by payer

### Payroll
- `PAYROLL_CREATE` - Payroll batch created
- `PAYROLL_SUBMIT` - Payroll batch submitted to blockchain
- `PAYROLL_SCHEDULE` - Recurring payroll schedule created

### Treasury
- `TREASURY_CREATE` - Multi-sig treasury created
- `TREASURY_PROPOSE` - Transaction proposal created
- `TREASURY_APPROVE` - Proposal approved by signer
- `TREASURY_EXECUTE` - Approved proposal executed

## Data Sanitization

The audit middleware automatically sanitizes sensitive data:

**Request Body Fields:**
- `password` → `[REDACTED]`
- `secret` → `[REDACTED]`
- `token` → `[REDACTED]`
- `refreshToken` → `[REDACTED]`
- `accessToken` → `[REDACTED]`
- `signature` → `[REDACTED]`
- `privateKey` → `[REDACTED]`
- `mnemonic` → `[REDACTED]`

**Response Fields:**
- `accessToken` → `[REDACTED]`
- `refreshToken` → `[REDACTED]`
- `secret` → `[REDACTED]`
- `privateKey` → `[REDACTED]`

**Array Truncation:**
Arrays with more than 10 items are truncated to prevent large payloads:
```json
{
  "_truncated": true,
  "count": 150,
  "sample": [/* first 3 items */]
}
```

## Database Schema

Audit logs are stored in the `AuditLog` table:

```prisma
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
```

**Indexes:**
- `[userId, timestamp]` - Efficient queries by user and time range
- `[action, timestamp]` - Efficient queries by action type and time range

## Security Considerations

1. **Admin-Only Access**: Audit logs can only be accessed by users with `ADMIN` role
2. **Data Sanitization**: Sensitive fields are automatically redacted
3. **Async Logging**: Logging failures don't block user requests
4. **IP Tracking**: Captures IP address for security analysis
5. **Retention**: Logs are retained for 365 days (as per requirements)

## Usage Examples

### Adding Audit Logging to a New Route

```typescript
import { authMiddleware, auditMiddleware } from '../middleware';

router.post(
  '/new-action',
  authMiddleware,
  auditMiddleware('NEW_ACTION', 'resource_type'),
  async (req, res) => {
    // Your handler code
  }
);
```

### Querying Audit Logs (Admin)

```bash
# Get all audit logs
curl -H "Authorization: Bearer <admin_token>" \
  http://localhost:3001/api/audit/logs

# Filter by action
curl -H "Authorization: Bearer <admin_token>" \
  "http://localhost:3001/api/audit/logs?action=PAYMENT_SEND"

# Filter by user and date range
curl -H "Authorization: Bearer <admin_token>" \
  "http://localhost:3001/api/audit/logs?userId=<uuid>&startDate=2024-01-01&endDate=2024-01-31"

# Paginate results
curl -H "Authorization: Bearer <admin_token>" \
  "http://localhost:3001/api/audit/logs?page=2&limit=25"
```

## Testing

Run the audit logging tests:

```bash
cd backend
npm test -- audit.routes.test.ts
```

**Note**: Tests require a running PostgreSQL database and Redis instance.

## Future Enhancements

1. **Log Retention Policy**: Implement automatic cleanup of logs older than 365 days
2. **Export Functionality**: Add CSV/JSON export for audit logs
3. **Real-time Alerts**: Trigger alerts for suspicious activities
4. **Advanced Analytics**: Dashboard for audit log visualization
5. **Compliance Reports**: Generate compliance reports (SOC 2, GDPR, etc.)
