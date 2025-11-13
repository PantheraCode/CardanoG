# Webhook Service Implementation

## Overview

The webhook service enables users to register HTTP endpoints that receive real-time notifications when specific events occur in the CardanoPay platform. This implementation includes webhook registration, delivery with retry logic, and event-driven notifications from the transaction indexer.

## Components

### 1. Webhook Service (`src/services/webhook.service.ts`)

Core service managing webhook lifecycle and delivery.

**Key Features:**
- Webhook registration with URL validation
- HMAC signature generation for security
- Delivery with exponential backoff retry logic (5 attempts)
- Delivery history tracking
- Statistics and monitoring

**Methods:**
- `register(userId, url, events)` - Register new webhook
- `unregister(webhookId, userId)` - Delete webhook
- `getUserWebhooks(userId)` - List user's webhooks
- `getWebhook(webhookId)` - Get webhook details
- `deliver(webhookId, event, data)` - Deliver webhook payload
- `retryDelivery(deliveryId)` - Manually retry failed delivery
- `getDeliveryHistory(webhookId)` - Get delivery history
- `getDeliveryStats(webhookId)` - Get delivery statistics

**Retry Strategy:**
- Attempt 1: Immediate (0s delay)
- Attempt 2: 30 seconds delay
- Attempt 3: 5 minutes delay
- Attempt 4: 30 minutes delay
- Attempt 5: 2 hours delay

**Security:**
- HMAC-SHA256 signature in `X-Webhook-Signature` header
- Event type in `X-Webhook-Event` header
- Timestamp in `X-Webhook-Timestamp` header
- 30-second request timeout

### 2. Webhook Routes (`src/routes/webhook.routes.ts`)

RESTful API endpoints for webhook management.

**Endpoints:**

#### POST /api/webhooks/register
Register a new webhook.

**Request:**
```json
{
  "url": "https://example.com/webhook",
  "events": ["transaction.confirmed", "payroll.submitted"]
}
```

**Response:**
```json
{
  "id": "webhook-id",
  "url": "https://example.com/webhook",
  "events": ["transaction.confirmed", "payroll.submitted"],
  "secret": "generated-secret-key",
  "active": true,
  "createdAt": "2024-01-01T00:00:00.000Z"
}
```

#### GET /api/webhooks
List user's registered webhooks with delivery statistics.

**Response:**
```json
{
  "webhooks": [
    {
      "id": "webhook-id",
      "url": "https://example.com/webhook",
      "events": ["transaction.confirmed"],
      "active": true,
      "createdAt": "2024-01-01T00:00:00.000Z",
      "stats": {
        "totalDeliveries": 100,
        "successfulDeliveries": 95,
        "failedDeliveries": 5,
        "pendingDeliveries": 0,
        "successRate": 95.0
      }
    }
  ],
  "total": 1
}
```

#### GET /api/webhooks/:id
Get webhook details including secret and statistics.

#### DELETE /api/webhooks/:id
Delete a webhook.

#### GET /api/webhooks/:id/deliveries
Get delivery history for a webhook.

**Query Parameters:**
- `limit` - Number of deliveries to return (default: 50)

**Response:**
```json
{
  "deliveries": [
    {
      "id": "delivery-id",
      "event": "transaction.confirmed",
      "status": "DELIVERED",
      "attempts": 1,
      "lastAttempt": "2024-01-01T00:00:00.000Z",
      "response": "Success: 200 OK",
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  ],
  "total": 1
}
```

#### POST /api/webhooks/:id/deliveries/:deliveryId/retry
Manually retry a failed delivery.

### 3. Webhook Delivery Worker (`src/workers/webhook-delivery.worker.ts`)

Background worker that listens for transaction events from the indexer and delivers webhooks.

**Event Mapping:**
- `transaction.confirmed` - Any transaction confirmed on blockchain
- `transaction.failed` - Any transaction failed
- `payroll.submitted` - Payroll batch submitted to blockchain
- `payroll.confirmed` - Payroll batch confirmed
- `payroll.failed` - Payroll batch failed
- `proposal.created` - Treasury proposal created
- `proposal.approved` - Treasury proposal approved
- `proposal.executed` - Treasury proposal executed
- `proposal.rejected` - Treasury proposal rejected

**Workflow:**
1. Listen for `transactionUpdated` events from indexer
2. Map transaction type/status to webhook event
3. Find all webhooks subscribed to the event
4. Identify users related to the transaction
5. Deliver webhook payload to all subscribed webhooks
6. Track delivery status and retry on failure

**Payload Structure:**
```json
{
  "event": "transaction.confirmed",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "data": {
    "transactionHash": "tx-hash",
    "type": "PAYMENT",
    "status": "CONFIRMED",
    "amount": "1000000",
    "asset": "lovelace",
    "from": "addr_sender",
    "to": "addr_recipient",
    "blockHeight": 12345,
    "blockTime": "2024-01-01T00:00:00.000Z",
    "metadata": {}
  }
}
```

## Database Schema

The webhook implementation uses two Prisma models:

### Webhook Model
```prisma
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
```

### WebhookDelivery Model
```prisma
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
```

## Integration

### Starting the Worker

The webhook delivery worker is automatically started in `src/index.ts`:

```typescript
import { webhookDeliveryWorker } from './workers/webhook-delivery.worker';

// Start webhook delivery worker
await webhookDeliveryWorker.start();

// Graceful shutdown
await webhookDeliveryWorker.stop();
```

### Emitting Events from Indexer

The indexer service emits `transactionUpdated` events that the webhook worker listens to:

```typescript
// In indexer service
this.emit('transactionUpdated', {
  txHash: parsedTx.txHash,
  type: parsedTx.type,
  status: parsedTx.status,
});
```

## Security Considerations

1. **HMAC Signature Verification**: Recipients should verify the `X-Webhook-Signature` header using the webhook secret
2. **HTTPS Only**: Webhook URLs should use HTTPS in production
3. **Timeout Protection**: 30-second timeout prevents hanging requests
4. **Rate Limiting**: Consider implementing rate limiting for webhook endpoints
5. **Secret Rotation**: Webhook secrets should be rotated periodically

## Verifying Webhook Signatures (Client-Side)

Recipients should verify webhook signatures to ensure authenticity:

```typescript
import crypto from 'crypto';

function verifyWebhookSignature(
  payload: any,
  signature: string,
  secret: string
): boolean {
  const payloadString = JSON.stringify(payload);
  const hmac = crypto.createHmac('sha256', secret);
  hmac.update(payloadString);
  const expectedSignature = hmac.digest('hex');
  
  return crypto.timingSafeEqual(
    Buffer.from(signature),
    Buffer.from(expectedSignature)
  );
}
```

## Testing

Tests are located in `src/routes/webhook.routes.test.ts` and cover:
- Webhook registration with validation
- Listing webhooks with statistics
- Getting webhook details
- Deleting webhooks
- Delivery history retrieval
- Authentication requirements

**Running Tests:**
```bash
# Ensure Redis and PostgreSQL are running
npm test -- webhook.routes.test.ts
```

## Monitoring

Monitor webhook health using:
- Delivery success rate per webhook
- Failed delivery count
- Average delivery time
- Retry attempt distribution

Access statistics via:
```
GET /api/webhooks/:id
```

## Future Enhancements

1. **Webhook Verification Endpoint**: Add endpoint for recipients to verify webhook configuration
2. **Batch Delivery**: Group multiple events into single delivery
3. **Custom Retry Configuration**: Allow users to configure retry strategy
4. **Delivery Filtering**: Add filters for delivery history (by status, date range)
5. **Webhook Templates**: Pre-configured webhook templates for common integrations
6. **Delivery Analytics**: Enhanced analytics dashboard for webhook performance

## Requirements Satisfied

This implementation satisfies the following requirements from the design document:

- **Requirement 7.1**: Webhook registration with URL and event type validation
- **Requirement 7.2**: Event delivery with retry logic and exponential backoff
- **Requirement 7.3**: HMAC signature generation for security
- **Requirement 7.4**: Delivery status tracking and history

## API Documentation

Complete API documentation is available via OpenAPI/Swagger at `/api/docs` when the server is running.
