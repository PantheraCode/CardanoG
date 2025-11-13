# Payroll Service and API Implementation

## Overview

This document describes the implementation of the payroll service and API endpoints for CardanoPay, completed as part of Task 10 in the implementation plan.

## Implemented Components

### 1. Payroll Service (`src/services/payroll.service.ts`)

The PayrollService class provides comprehensive payroll management functionality:

#### Core Methods

- **`createBatch()`**: Creates a new payroll batch with validation
  - Validates company existence
  - Validates employee addresses and amounts
  - Calculates total amount with 6 decimal precision
  - Creates PayrollBatch record in DRAFT status

- **`importFromCSV()`**: Imports payroll data from CSV files
  - Supports CSV with or without headers
  - Expected format: `address,amount,name`
  - Validates all employee data
  - Creates batch automatically after import

- **`submitBatch()`**: Submits payroll batch to blockchain
  - Verifies company authorization
  - Converts employee data to contract format
  - Builds PayrollDatum for smart contract
  - Returns unsigned transaction for wallet signing
  - Updates batch status to PENDING

- **`approveBatch()`**: Handles multi-sig approval workflow
  - Verifies approver authorization
  - Creates approval records
  - Checks if approval threshold is met
  - Updates batch status to APPROVED when threshold reached

- **`getBatch()`**: Retrieves single payroll batch with details
  - Includes company information
  - Includes approval records

- **`getBatches()`**: Retrieves payroll batches with pagination
  - Supports filtering by status
  - Returns paginated results with metadata
  - Includes company and approval information

- **`scheduleRecurring()`**: Creates recurring payroll schedules
  - Supports WEEKLY, BIWEEKLY, and MONTHLY frequencies
  - Validates frequency-specific parameters
  - Calculates next execution time
  - Stores employee list and configuration

- **`cancelSchedule()`**: Cancels recurring payroll schedule
  - Verifies company ownership
  - Sets schedule to inactive

- **`processDueSchedules()`**: Background processor for recurring schedules
  - Finds all active schedules that are due
  - Automatically creates payroll batches
  - Updates next execution time
  - Handles failures gracefully

#### Helper Methods

- **`calculateNextRun()`**: Calculates next execution time based on frequency
- **`generatePayPeriod()`**: Generates pay period string
- **`getDaysInMonth()`**: Utility for date calculations

### 2. Payroll Routes (`src/routes/payroll.routes.ts`)

RESTful API endpoints for payroll management:

#### Endpoints

**POST /api/payroll/create**
- Creates a new payroll batch
- Validates company ownership
- Validates employee list (addresses and amounts)
- Returns created batch with ID and details
- Status: 201 Created

**POST /api/payroll/:id/submit**
- Submits payroll batch to blockchain
- Verifies company authorization
- Checks batch status (must be DRAFT, PENDING, or APPROVED)
- Builds unsigned transaction
- Returns transaction for wallet signing
- Status: 200 OK

**GET /api/payroll/history**
- Retrieves payroll batch history for company
- Supports pagination (page, limit)
- Supports filtering by status
- Returns batches with pagination metadata
- Status: 200 OK

**POST /api/payroll/schedule**
- Creates recurring payroll schedule
- Validates frequency-specific parameters
- Calculates next execution time
- Returns schedule details
- Status: 201 Created

**DELETE /api/payroll/schedule/:id**
- Cancels recurring payroll schedule
- Verifies company ownership
- Sets schedule to inactive
- Status: 200 OK

### 3. Payroll Processor Job (`src/jobs/payroll-processor.job.ts`)

Background job for processing recurring payroll schedules:

#### Features

- **Automatic Execution**: Checks for due schedules every 60 seconds
- **Concurrent Protection**: Prevents overlapping executions
- **Graceful Shutdown**: Stops cleanly on application shutdown
- **Error Handling**: Continues processing other schedules on failure
- **Status Monitoring**: Provides job status information

#### Integration

The job is automatically started when the backend server starts and stopped during graceful shutdown:

```typescript
// In src/index.ts
payrollProcessorJob.start();  // On startup
payrollProcessorJob.stop();   // On shutdown
```

### 4. Route Registration

Payroll routes are registered in the main API router:

```typescript
// In src/routes/index.ts
router.use('/payroll', payrollRoutes);
```

### 5. Service Export

Payroll service is exported from the services index:

```typescript
// In src/services/index.ts
export * from './payroll.service';
```

## Data Flow

### Creating a Payroll Batch

1. Client sends POST request to `/api/payroll/create` with employee list
2. Server validates company ownership and employee data
3. PayrollService creates batch in DRAFT status
4. Server returns batch details to client

### Submitting a Payroll Batch

1. Client sends POST request to `/api/payroll/:id/submit`
2. Server verifies authorization and batch status
3. PayrollService builds PayrollDatum for smart contract
4. CardanoService builds unsigned transaction
5. Server returns unsigned transaction to client
6. Client signs transaction with wallet
7. Client submits signed transaction to blockchain

### Recurring Payroll Processing

1. PayrollProcessorJob runs every 60 seconds
2. Finds all active schedules with nextRun <= now
3. For each due schedule:
   - Creates new payroll batch
   - Calculates next execution time
   - Updates schedule record
4. Logs success/failure for each schedule

## Database Schema

The implementation uses the following Prisma models:

- **PayrollBatch**: Stores payroll batch information
- **RecurringSchedule**: Stores recurring payroll configurations
- **Approval**: Stores approval records for multi-sig workflows
- **Company**: Links payroll to company
- **User**: Links company to user

## Error Handling

All endpoints implement comprehensive error handling:

- **401 Unauthorized**: Missing or invalid authentication
- **403 Forbidden**: Insufficient permissions
- **404 Not Found**: Company or batch not found
- **400 Bad Request**: Validation errors
- **500 Internal Server Error**: Unexpected errors

Error responses follow a consistent format:

```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable message",
    "details": {},
    "timestamp": "ISO 8601 timestamp"
  }
}
```

## Testing

A comprehensive test suite is provided in `src/services/payroll.service.test.ts`:

- Tests for batch creation with valid/invalid data
- Tests for CSV import functionality
- Tests for recurring schedule creation
- Tests for batch retrieval with pagination
- Tests for error conditions

**Note**: Tests require a properly configured test database to run.

## Requirements Fulfilled

This implementation fulfills the following requirements from the design document:

- **Requirement 4.1**: Batch payroll creation with CSV import
- **Requirement 4.2**: Employee validation and total calculation
- **Requirement 4.3**: Blockchain transaction submission
- **Requirement 4.4**: Multi-sig approval workflow
- **Requirement 4.5**: Payroll history with pagination
- **Requirement 9.1**: Recurring payroll scheduling
- **Requirement 9.2**: Automatic batch creation
- **Requirement 9.3**: Schedule management

## Integration Points

### With Cardano Service

- Uses `buildPayrollTx()` to build blockchain transactions
- Converts PayrollDatum to Plutus Data format
- Handles transaction signing and submission

### With Database

- Uses Prisma for all database operations
- Maintains referential integrity
- Supports transactions for atomic operations

### With Authentication

- All endpoints require authentication via `authMiddleware`
- Uses JWT token payload for user identification
- Verifies company ownership for all operations

## Future Enhancements

Potential improvements for future iterations:

1. **Batch Approval Notifications**: Send notifications when approval threshold is met
2. **Schedule Conflict Detection**: Prevent overlapping schedules
3. **Batch Templates**: Save and reuse employee lists
4. **Audit Trail**: Enhanced logging for compliance
5. **Batch Editing**: Allow editing of DRAFT batches
6. **Bulk Operations**: Support for multiple batch operations
7. **Export Functionality**: Export batch history to CSV/PDF
8. **Schedule Preview**: Show upcoming scheduled batches

## API Documentation

Complete API documentation is available via OpenAPI/Swagger at `/api/docs` when the server is running.

## Conclusion

The payroll service and API implementation provides a complete, production-ready solution for managing payroll operations on the Cardano blockchain. It supports both one-time and recurring payroll batches, includes comprehensive validation and error handling, and integrates seamlessly with the existing CardanoPay infrastructure.
