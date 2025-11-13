# CardanoPay User Guide

Welcome to CardanoPay, your enterprise-level decentralized payroll and remittance platform built on Cardano blockchain.

## Table of Contents

1. [Getting Started](#getting-started)
2. [Wallet Connection](#wallet-connection)
3. [Sending Payments](#sending-payments)
4. [Payroll Management](#payroll-management)
5. [Treasury Management](#treasury-management)
6. [Transaction History](#transaction-history)
7. [Webhooks](#webhooks)
8. [Troubleshooting](#troubleshooting)

---

## Getting Started

### What You'll Need

- A Cardano wallet (Nami, Eternl, Lace, or Flint)
- ADA or stablecoins (USDC, DJED, iUSD) for transactions
- A modern web browser (Chrome, Firefox, Edge, or Brave)

### Supported Networks

- **Testnet**: Preview and Preprod networks for testing
- **Mainnet**: Production Cardano network

---

## Wallet Connection

### Connecting Your Wallet

1. **Navigate to CardanoPay**: Open the CardanoPay application in your browser
2. **Click "Connect Wallet"**: Located in the top-right corner of the page
3. **Select Your Wallet**: Choose from available CIP-30 compatible wallets:
   - Nami
   - Eternl
   - Lace
   - Flint
4. **Approve Connection**: Your wallet will prompt you to approve the connection
5. **Sign Authentication Message**: Sign the challenge message to authenticate

### Authentication Process

CardanoPay uses wallet-based authentication for security:

1. After connecting, you'll receive a challenge message
2. Sign this message with your wallet (no transaction fee)
3. The signature proves you own the wallet address
4. You'll receive a session token valid for 24 hours

### Disconnecting Your Wallet

- Click your wallet address in the top-right corner
- Select "Disconnect" from the dropdown menu
- Your session will be cleared

### Troubleshooting Connection Issues

**Wallet Not Detected**:
- Ensure your wallet extension is installed and enabled
- Refresh the page and try again
- Check that your wallet is unlocked

**Authentication Failed**:
- Make sure you signed the correct message
- Try disconnecting and reconnecting
- Clear your browser cache if issues persist

---

## Sending Payments

### Individual Payments

Send stablecoins or ADA to any Cardano address.

#### Step-by-Step Process

1. **Navigate to Payments**: Click "Payments" in the sidebar, then "Send Payment"

2. **Enter Recipient Details**:
   - **Recipient Address**: Enter a valid Cardano address (starts with `addr1`)
   - **Amount**: Enter the amount to send
   - **Asset**: Select ADA or a stablecoin (USDC, DJED, iUSD)

3. **Review Fee Estimate**:
   - Transaction fee is displayed in ADA
   - USD equivalent is shown for reference
   - Ensure you have sufficient balance for amount + fee

4. **Submit Payment**:
   - Click "Send Payment"
   - Review transaction details in your wallet
   - Sign the transaction
   - Wait for confirmation (typically 20-60 seconds)

5. **Track Status**:
   - Transaction appears in your history as "Pending"
   - Status updates to "Confirmed" after blockchain confirmation
   - Click transaction for full details

### Address Validation

CardanoPay validates addresses in real-time:
- ✅ Green checkmark: Valid address
- ❌ Red X: Invalid address format
- ⚠️ Warning: Address on different network

### Fee Estimation

Transaction fees depend on:
- Transaction size (inputs and outputs)
- Network congestion
- Smart contract execution (if applicable)

Typical fees:
- Simple payment: 0.17-0.20 ADA
- Escrow creation: 0.25-0.35 ADA
- Payroll batch: 0.30-0.50 ADA

---

## Payroll Management

Efficiently pay multiple employees in a single transaction.

### Creating a Payroll Batch

#### Manual Entry

1. **Navigate to Payroll**: Click "Payroll" in the sidebar, then "Create Batch"

2. **Add Employees**:
   - Click "Add Employee"
   - Enter wallet address
   - Enter payment amount
   - Optionally add employee name for reference
   - Repeat for each employee

3. **Review Totals**:
   - Total amount is calculated automatically
   - Fee estimate is displayed
   - Verify all entries are correct

4. **Submit Batch**:
   - Click "Create Payroll Batch"
   - Review transaction in your wallet
   - Sign the transaction
   - Wait for confirmation

#### CSV Import

For large payrolls, import from CSV:

1. **Prepare CSV File**:
   ```csv
   address,amount,name
   addr1qx...,1000.50,John Doe
   addr1qy...,1250.75,Jane Smith
   addr1qz...,980.00,Bob Johnson
   ```

2. **Import File**:
   - Click "Import CSV"
   - Select your CSV file
   - Review imported data
   - Make any necessary corrections

3. **Submit**: Follow the same submission process as manual entry

### Viewing Payroll History

1. **Navigate to Payroll History**: Click "Payroll" → "History"

2. **Filter Results**:
   - By status (Pending, Confirmed, Failed)
   - By date range
   - By pay period

3. **View Details**:
   - Click any batch to see full details
   - View individual employee payments
   - See transaction hash and block information

### Recurring Payroll

Automate regular payroll payments.

#### Setting Up Recurring Payroll

1. **Navigate to Recurring Payroll**: Click "Payroll" → "Recurring"

2. **Configure Schedule**:
   - **Frequency**: Weekly, Biweekly, or Monthly
   - **Day**: Select day of week (weekly) or day of month (monthly)
   - **Start Date**: When to begin recurring payments

3. **Add Employees**:
   - Enter employee addresses and amounts
   - Or import from CSV

4. **Review and Activate**:
   - Review schedule details
   - Click "Activate Schedule"
   - Payments will process automatically

#### Managing Recurring Schedules

- **View Next Payment**: See when the next payment will process
- **Edit Schedule**: Update employee list or amounts
- **Pause Schedule**: Temporarily stop automatic payments
- **Cancel Schedule**: Permanently stop recurring payments

---

## Treasury Management

Multi-signature treasury wallets for DAOs and organizations.

### Creating a Treasury

1. **Navigate to Treasury**: Click "Treasury" in the sidebar, then "Create Treasury"

2. **Configure Signers**:
   - **Add Signers**: Enter wallet addresses for authorized signers
   - **Assign Roles**:
     - **Admin**: Can add/remove signers and manage treasury
     - **Approver**: Can approve proposals
     - **Proposer**: Can create spending proposals
   - **Set Threshold**: Number of approvals required (e.g., 2 of 3)

3. **Set Spending Limits** (Optional):
   - **Amount**: Maximum amount per transaction
   - **Time Window**: Time period for limit (e.g., 24 hours)

4. **Deploy Treasury**:
   - Click "Create Treasury"
   - Sign the deployment transaction
   - Treasury address will be generated

### Proposing Transactions

1. **Navigate to Your Treasury**: Click "Treasury" → Select your treasury

2. **Create Proposal**:
   - Click "New Proposal"
   - **Recipient**: Enter destination address
   - **Amount**: Enter amount to send
   - **Asset**: Select ADA or stablecoin
   - **Description**: Add context for approvers

3. **Submit Proposal**:
   - Click "Submit Proposal"
   - Proposal enters "Pending" status
   - Approvers are notified

### Approving Proposals

1. **View Pending Approvals**:
   - Navigate to "Treasury" → "Pending Approvals"
   - See all proposals requiring your approval

2. **Review Proposal**:
   - Click proposal to view details
   - Check recipient, amount, and description
   - See who has already approved

3. **Approve or Reject**:
   - Click "Approve" to add your approval
   - Click "Reject" to reject the proposal
   - Sign the approval transaction

### Executing Proposals

Once a proposal reaches the approval threshold:

1. **Navigate to Approved Proposals**: Filter by "Approved" status

2. **Execute Transaction**:
   - Click "Execute"
   - Review final transaction details
   - Sign the execution transaction
   - Funds are transferred to recipient

### Treasury Dashboard

View your treasury at a glance:
- **Balance**: Total assets by type
- **Pending Proposals**: Count of proposals awaiting approval
- **Recent Transactions**: Latest treasury activity
- **Signers**: List of authorized signers and roles

---

## Transaction History

Track all your blockchain transactions.

### Viewing Transaction History

1. **Navigate to Transactions**: Click "Transactions" in the sidebar

2. **View All Transactions**:
   - Payments sent and received
   - Payroll batches
   - Treasury operations
   - Escrow transactions

### Filtering Transactions

- **By Status**: Pending, Confirmed, Failed
- **By Type**: Payment, Payroll, Treasury, Escrow
- **By Date**: Select date range
- **By Address**: Search by recipient or sender

### Transaction Details

Click any transaction to view:
- **Transaction Hash**: Unique identifier
- **Status**: Current confirmation status
- **Amount**: Value transferred
- **Fee**: Transaction cost
- **Block**: Block number and timestamp
- **Confirmations**: Number of confirmations
- **Metadata**: Additional transaction data

### Exporting History

1. **Select Date Range**: Choose period to export
2. **Click "Export CSV"**: Download transaction data
3. **Use for Accounting**: Import into accounting software

---

## Webhooks

Receive automated notifications for transaction events.

### Registering a Webhook

1. **Navigate to Webhooks**: Click "Settings" → "Webhooks"

2. **Add Webhook**:
   - **URL**: Your endpoint URL (must be HTTPS)
   - **Events**: Select events to monitor:
     - Transaction confirmed
     - Payment received
     - Payroll completed
     - Proposal approved
     - Treasury executed

3. **Save Webhook**:
   - Click "Register Webhook"
   - Receive webhook secret for signature verification

### Webhook Payload

Example payload:
```json
{
  "event": "transaction.confirmed",
  "timestamp": "2025-11-13T10:30:00Z",
  "data": {
    "txHash": "abc123...",
    "type": "payment",
    "amount": "1000.50",
    "asset": "USDC",
    "from": "addr1qx...",
    "to": "addr1qy...",
    "status": "confirmed"
  }
}
```

### Verifying Webhook Signatures

Webhooks include HMAC signature for security:

```javascript
const crypto = require('crypto');

function verifySignature(payload, signature, secret) {
  const hmac = crypto.createHmac('sha256', secret);
  const digest = hmac.update(payload).digest('hex');
  return signature === digest;
}
```

### Webhook Delivery

- **Retry Logic**: Failed deliveries retry up to 5 times
- **Exponential Backoff**: Delays increase between retries
- **Delivery Status**: View success/failure in webhook dashboard

---

## Troubleshooting

### Common Issues

#### Transaction Stuck as Pending

**Possible Causes**:
- Network congestion
- Insufficient fee
- Wallet not properly signed

**Solutions**:
- Wait 5-10 minutes for confirmation
- Check transaction on blockchain explorer
- Contact support if stuck for >1 hour

#### Insufficient Balance Error

**Cause**: Not enough funds for amount + fee

**Solution**:
- Check your balance includes transaction fee
- Reduce payment amount
- Add more funds to wallet

#### Address Validation Failed

**Cause**: Invalid or incorrect address format

**Solution**:
- Verify address is correct Cardano address
- Check address starts with `addr1`
- Ensure address is for correct network (testnet/mainnet)

#### Wallet Connection Lost

**Cause**: Session expired or wallet disconnected

**Solution**:
- Reconnect your wallet
- Sign new authentication message
- Refresh page if needed

### Getting Help

- **Documentation**: Check our full documentation at docs.cardanopay.io
- **Support**: Email support@cardanopay.io
- **Community**: Join our Discord server
- **Status**: Check status.cardanopay.io for system status

---

## Security Best Practices

### Wallet Security

- Never share your seed phrase or private keys
- Use hardware wallets for large amounts
- Verify transaction details before signing
- Keep wallet software updated

### Transaction Verification

- Always verify recipient addresses
- Double-check amounts before submitting
- Review transaction details in your wallet
- Save transaction hashes for records

### Account Security

- Use strong, unique passwords
- Enable 2FA if available
- Log out when using shared computers
- Monitor transaction history regularly

---

## Glossary

- **ADA**: Native cryptocurrency of Cardano blockchain
- **Stablecoin**: Cryptocurrency pegged to stable asset (USD)
- **UTXO**: Unspent Transaction Output, Cardano's transaction model
- **CIP-30**: Cardano Improvement Proposal for wallet integration
- **Multi-sig**: Multiple signatures required for transaction
- **Datum**: Data attached to smart contract UTXO
- **Redeemer**: Action parameter for smart contract execution
- **Lovelace**: Smallest unit of ADA (1 ADA = 1,000,000 lovelace)

---

## Additional Resources

- **Cardano Documentation**: docs.cardano.org
- **CIP-30 Standard**: cips.cardano.org/cips/cip30
- **Blockfrost Explorer**: preview.cardanoscan.io (testnet)
- **Mainnet Explorer**: cardanoscan.io

---

*Last Updated: November 2025*
*Version: 1.0.0*
