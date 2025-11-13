# Requirements Document

## Introduction

CardanoPay is an enterprise-level decentralized payroll and remittance platform built on Cardano blockchain. The system enables businesses, DAOs, and individuals to perform stablecoin-based payments (USDC, DJED, iUSD), batch payroll distribution, and multi-signature treasury management. The platform provides wallet-based authentication, real-time transaction tracking, and scheduled payment capabilities.

## Glossary

- **CardanoPay System**: The complete decentralized application including smart contracts, backend API, and frontend interface
- **Payment Escrow Contract**: Aiken smart contract validator that locks and releases funds with scheduling and multi-signature approval
- **Payroll Distribution Contract**: Aiken smart contract validator that enables batch payments to multiple recipients in a single transaction
- **Treasury Multi-sig Contract**: Aiken smart contract validator that manages m-of-n signature wallets with role-based permissions
- **Backend API**: Node.js/Express server that interfaces with Cardano blockchain and manages application state
- **Frontend Application**: Next.js web application providing user interface for all platform features
- **Wallet Connection**: CIP-30 standard integration allowing users to connect Cardano wallets (Nami, Eternl, Lace, Flint)
- **Transaction Indexer**: Backend service that monitors blockchain and updates database with transaction status
- **Stablecoin**: Cardano native tokens representing stable value (USDC, DJED, iUSD)
- **Multi-sig Approval**: Requirement for multiple authorized signatures before transaction execution
- **Payroll Batch**: Collection of employee payments processed together in a single blockchain transaction
- **UTXO**: Unspent Transaction Output, the fundamental transaction model in Cardano
- **Lucid Library**: TypeScript library for building Cardano transactions
- **Blockfrost**: Cardano blockchain API service for querying and submitting transactions

## Requirements

### Requirement 1

**User Story:** As a business owner, I want to connect my Cardano wallet to the platform, so that I can authenticate and access payment features securely.

#### Acceptance Criteria

1. WHEN a user navigates to the login page, THE Frontend Application SHALL display wallet connection options for Nami, Eternl, Lace, and Flint wallets
2. WHEN a user selects a wallet provider, THE Frontend Application SHALL request wallet connection using CIP-30 standard
3. WHEN wallet connection is established, THE Backend API SHALL generate a challenge message for signature verification
4. WHEN the user signs the challenge message, THE Backend API SHALL verify the signature and issue a JWT token with 24-hour expiration
5. IF signature verification fails, THEN THE Backend API SHALL return an authentication error with status code 401

### Requirement 2

**User Story:** As a user, I want to send individual payments in stablecoins to other Cardano addresses, so that I can transfer funds quickly and securely.

#### Acceptance Criteria

1. WHEN a user submits a payment form with recipient address and amount, THE Backend API SHALL validate the Cardano address format and amount is greater than zero
2. WHEN payment details are validated, THE Backend API SHALL build a transaction using Lucid Library with proper UTXO selection
3. WHEN transaction is built, THE Frontend Application SHALL request wallet signature from the connected wallet
4. WHEN transaction is signed, THE Backend API SHALL submit the transaction to Cardano blockchain via Blockfrost
5. WHEN transaction is submitted, THE Transaction Indexer SHALL monitor the transaction and update database status to confirmed within 60 seconds of blockchain confirmation

### Requirement 3

**User Story:** As a business owner, I want to create escrow payments with scheduled release dates, so that I can ensure funds are released only when conditions are met.

#### Acceptance Criteria

1. WHEN a user creates an escrow payment with deadline parameter, THE Payment Escrow Contract SHALL lock funds with datum containing payer address, payee address, amount, and deadline timestamp
2. WHILE the deadline has not passed, THE Payment Escrow Contract SHALL reject release attempts with validation error
3. WHEN the deadline passes and payee requests release, THE Payment Escrow Contract SHALL transfer funds to payee address
4. WHERE multi-sig approval is configured, THE Payment Escrow Contract SHALL require threshold number of approver signatures before release
5. WHEN payer requests cancellation before deadline, THE Payment Escrow Contract SHALL refund funds to payer address

### Requirement 4

**User Story:** As a business owner, I want to create payroll batches for multiple employees, so that I can pay all employees in a single transaction and reduce fees.

#### Acceptance Criteria

1. WHEN a user uploads a CSV file with employee addresses and amounts, THE Backend API SHALL parse the file and validate all addresses and amounts
2. WHEN payroll batch is created, THE Backend API SHALL calculate total amount as sum of all individual payments with precision to 6 decimal places
3. WHEN payroll batch is submitted, THE Payroll Distribution Contract SHALL validate that total amount matches sum of individual payments
4. WHEN validation passes, THE Payroll Distribution Contract SHALL distribute funds to all employee addresses in a single transaction
5. WHEN distribution completes, THE Transaction Indexer SHALL update payroll batch status to completed and record transaction hash

### Requirement 5

**User Story:** As a DAO administrator, I want to create multi-signature treasury wallets, so that multiple members must approve transactions before execution.

#### Acceptance Criteria

1. WHEN a user creates a treasury wallet with signer list and threshold, THE Treasury Multi-sig Contract SHALL initialize with datum containing signer addresses and required approval count
2. WHEN a signer proposes a transaction, THE Backend API SHALL create a proposal record with pending status
3. WHEN signers approve the proposal, THE Backend API SHALL track approval count and update proposal status
4. WHEN approval count reaches threshold, THE Treasury Multi-sig Contract SHALL allow transaction execution
5. WHERE spending limit is configured, THE Treasury Multi-sig Contract SHALL reject transactions exceeding the limit per time period

### Requirement 6

**User Story:** As a user, I want to view real-time transaction history with status updates, so that I can track all my payments and their confirmation status.

#### Acceptance Criteria

1. WHEN a user navigates to transaction history page, THE Frontend Application SHALL display all transactions with status, amount, recipient, and timestamp
2. WHEN a transaction is pending, THE Frontend Application SHALL display pending status with loading indicator
3. WHEN Transaction Indexer detects blockchain confirmation, THE Backend API SHALL update transaction status to confirmed
4. WHEN transaction status changes, THE Frontend Application SHALL update the display within 10 seconds using polling or WebSocket
5. WHEN a user clicks on a transaction, THE Frontend Application SHALL display detailed information including transaction hash, block number, and metadata

### Requirement 7

**User Story:** As a business owner, I want to register webhooks for payment notifications, so that my systems can receive automated updates when transactions complete.

#### Acceptance Criteria

1. WHEN a user registers a webhook with URL and event types, THE Backend API SHALL validate the URL format and store webhook configuration
2. WHEN a monitored event occurs, THE Backend API SHALL send HTTP POST request to webhook URL with event payload
3. IF webhook delivery fails, THEN THE Backend API SHALL retry delivery with exponential backoff up to 5 attempts
4. WHEN webhook delivery succeeds with status code 200-299, THE Backend API SHALL mark delivery as successful
5. WHEN all retry attempts fail, THE Backend API SHALL mark webhook delivery as failed and log error details

### Requirement 8

**User Story:** As a user, I want to estimate transaction fees before submitting, so that I can understand the cost and ensure sufficient balance.

#### Acceptance Criteria

1. WHEN a user enters payment details, THE Backend API SHALL calculate estimated transaction fee using Lucid Library
2. WHEN fee is calculated, THE Frontend Application SHALL display fee amount in ADA with USD equivalent
3. WHEN user balance is insufficient for amount plus fee, THE Frontend Application SHALL display error message and disable submit button
4. WHEN transaction includes smart contract execution, THE Backend API SHALL include script execution cost in fee estimate
5. WHEN network congestion changes, THE Backend API SHALL recalculate fee estimate if more than 60 seconds have passed

### Requirement 9

**User Story:** As a business owner, I want to schedule recurring payroll payments, so that employees are paid automatically each pay period.

#### Acceptance Criteria

1. WHEN a user creates a recurring payroll schedule with frequency and employee list, THE Backend API SHALL store schedule configuration with next execution timestamp
2. WHEN scheduled execution time arrives, THE Backend API SHALL automatically create and submit payroll batch
3. WHEN payroll batch completes, THE Backend API SHALL calculate next execution timestamp based on frequency
4. WHEN recurring schedule is active, THE Frontend Application SHALL display next scheduled payment date
5. WHEN user cancels recurring schedule, THE Backend API SHALL mark schedule as inactive and prevent future executions

### Requirement 10

**User Story:** As a treasury signer, I want to view pending approval requests, so that I can review and approve transactions requiring my signature.

#### Acceptance Criteria

1. WHEN a signer logs in, THE Frontend Application SHALL display count of pending approvals requiring their signature
2. WHEN signer navigates to pending approvals page, THE Frontend Application SHALL list all proposals with details including amount, recipient, and existing approvals
3. WHEN signer approves a proposal, THE Backend API SHALL verify signer authority and record approval with timestamp
4. WHEN signer rejects a proposal, THE Backend API SHALL update proposal status to rejected
5. WHEN proposal reaches approval threshold, THE Frontend Application SHALL enable execute button for any authorized signer

### Requirement 11

**User Story:** As a system administrator, I want comprehensive audit logging of all sensitive operations, so that I can track security events and investigate issues.

#### Acceptance Criteria

1. WHEN a user performs authentication, THE Backend API SHALL log wallet address, timestamp, and authentication result
2. WHEN a transaction is created or modified, THE Backend API SHALL log user identifier, action type, transaction details, and timestamp
3. WHEN multi-sig approval is granted or revoked, THE Backend API SHALL log approver address, proposal identifier, and decision
4. WHEN audit logs are queried, THE Backend API SHALL return logs with filtering by user, action type, and date range
5. THE Backend API SHALL retain audit logs for minimum 365 days with immutable storage

### Requirement 12

**User Story:** As a developer, I want comprehensive API documentation, so that I can integrate CardanoPay with external systems.

#### Acceptance Criteria

1. THE Backend API SHALL provide OpenAPI specification document at /api/docs endpoint
2. THE OpenAPI specification SHALL include all endpoints with request/response schemas and authentication requirements
3. THE OpenAPI specification SHALL include example requests and responses for each endpoint
4. WHEN API schema changes, THE Backend API SHALL automatically update OpenAPI specification
5. THE Frontend Application SHALL provide interactive API documentation using Swagger UI
