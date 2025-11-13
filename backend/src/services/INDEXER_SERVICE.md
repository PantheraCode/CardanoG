# Transaction Indexer Service

The Transaction Indexer Service monitors the Cardano blockchain for new transactions and updates the database with transaction status changes.

## Features

- **Blockchain Monitoring**: Polls Blockfrost every 20 seconds for new blocks
- **Transaction Parsing**: Extracts relevant information from transactions (amount, addresses, status)
- **Database Updates**: Creates or updates transaction records atomically
- **Related Record Updates**: Updates PayrollBatch and Proposal statuses
- **Reorg Handling**: Detects and handles blockchain reorganizations
- **Event Emission**: Emits events for webhook processing

## Usage

### Starting the Indexer

```typescript
import { indexerService } from './services/indexer.service';

// Start the indexer
await indexerService.start();
```

### Stopping the Indexer

```typescript
// Stop the indexer
await indexerService.stop();
```

### Adding Contract Addresses to Monitor

```typescript
// Add a treasury address to monitor
indexerService.addContractAddress('addr1...');

// Remove an address from monitoring
indexerService.removeContractAddress('addr1...');
```

### Listening to Events

```typescript
// Listen for transaction updates
indexerService.on('transactionIndexed', ({ txHash, type }) => {
  console.log(`Transaction ${txHash} of type ${type} indexed`);
});

// Listen for block indexing
indexerService.on('blockIndexed', ({ height, txCount }) => {
  console.log(`Block ${height} indexed with ${txCount} transactions`);
});

// Listen for sync completion
indexerService.on('synced', ({ from, to }) => {
  console.log(`Synced blocks ${from} to ${to}`);
});

// Listen for reorg events
indexerService.on('reorgHandled', ({ reorgBlock, stableBlock }) => {
  console.log(`Reorg at block ${reorgBlock} handled, rolled back to ${stableBlock}`);
});

// Listen for errors
indexerService.on('error', (error) => {
  console.error('Indexer error:', error);
});
```

## Architecture

### Monitoring Loop

The indexer polls Blockfrost every 20 seconds to check for new blocks. When new blocks are detected:

1. Check for potential blockchain reorganizations
2. Index each new block sequentially
3. Update the last synced block in Redis
4. Emit sync events

### Transaction Parsing

For each transaction, the indexer:

1. Fetches transaction details from Blockfrost
2. Determines transaction type (PAYMENT, ESCROW, PAYROLL, TREASURY)
3. Extracts amount, asset, from/to addresses
4. Parses metadata if present
5. Returns parsed transaction data

### Database Updates

Transaction updates are performed atomically using Prisma transactions:

1. Upsert transaction record
2. Update related records (PayrollBatch, Proposal)
3. Emit events for webhook processing

### Reorg Handling

The indexer detects blockchain reorganizations by:

1. Storing block hashes in Redis
2. Comparing cached hashes with current blockchain state
3. Rolling back affected transactions to PENDING status
4. Re-indexing from the last stable block (10 blocks before reorg)

## Configuration

The indexer uses the following configuration from `config`:

- `cardano.blockfrost.apiKey`: Blockfrost API key
- `cardano.blockfrost.network`: Network (preview, preprod, mainnet)

## Redis Keys

The indexer uses the following Redis keys:

- `indexer:last_synced_block`: Last synced block height
- `indexer:block_hash:{height}`: Block hash for reorg detection (24h TTL)

## Events

The indexer emits the following events:

- `started`: Indexer started
- `stopped`: Indexer stopped
- `blockIndexed`: Block indexed with transaction count
- `transactionIndexed`: Transaction indexed with type
- `transactionUpdated`: Transaction status updated
- `synced`: Blocks synced from/to
- `reorgHandled`: Blockchain reorg handled
- `error`: Error occurred

## Error Handling

The indexer handles errors gracefully:

- Failed block indexing continues with next block
- Failed transaction parsing logs error and continues
- Database errors are logged and re-thrown
- Reorg handling errors emit error events

## Performance Considerations

- Polls every 20 seconds to balance freshness and API usage
- Batches block syncing (10 blocks at a time)
- Uses Redis for caching to reduce database queries
- Atomic database updates prevent race conditions

## Future Enhancements

- WebSocket support for real-time updates
- Parallel transaction indexing
- Configurable poll interval
- Metrics and monitoring
- Retry logic for failed transactions
