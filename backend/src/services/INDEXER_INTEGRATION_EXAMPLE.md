# Indexer Service Integration Example

## Basic Integration

To integrate the indexer service into your application, follow these steps:

### 1. Import the Indexer Service

```typescript
import { indexerService } from './services';
```

### 2. Start the Indexer on Application Startup

Update `src/index.ts`:

```typescript
import { createApp } from './app';
import { config } from './config';
import { prisma, disconnectPrisma } from './db';
import { connectRedis, disconnectRedis } from './cache';
import { cardanoService, indexerService } from './services';

const startServer = async () => {
  try {
    // Test database connection
    await prisma.$connect();
    console.log('✅ Database connected');

    // Connect to Redis
    await connectRedis();

    // Initialize Cardano service
    try {
      await cardanoService.initialize();
    } catch (error) {
      console.warn('⚠️  Cardano service initialization failed, will retry on first use');
    }

    // Start transaction indexer
    try {
      await indexerService.start();
      console.log('✅ Transaction indexer started');
    } catch (error) {
      console.error('❌ Failed to start indexer:', error);
      // Continue without indexer - can be started manually later
    }

    const app = createApp();

    const server = app.listen(config.port, () => {
      console.log(`🚀 CardanoPay Backend Server`);
      console.log(`📍 Environment: ${config.env}`);
      console.log(`🌐 Port: ${config.port}`);
      console.log(`✅ Server is running at http://localhost:${config.port}`);
      console.log(`💚 Health check: http://localhost:${config.port}/health`);
    });

    // Graceful shutdown
    const shutdown = async () => {
      console.log('\n🛑 Shutting down gracefully...');
      
      server.close(async () => {
        console.log('✅ Server closed');
        
        // Stop indexer
        await indexerService.stop();
        console.log('✅ Indexer stopped');
        
        // Disconnect from Redis
        await disconnectRedis();
        
        // Disconnect from database
        await disconnectPrisma();
        console.log('✅ Database disconnected');
        
        process.exit(0);
      });

      // Force shutdown after 10 seconds
      setTimeout(() => {
        console.error('⚠️  Forced shutdown');
        process.exit(1);
      }, 10000);
    };

    process.on('SIGTERM', shutdown);
    process.on('SIGINT', shutdown);
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    await disconnectRedis();
    await disconnectPrisma();
    process.exit(1);
  }
};

startServer();
```

### 3. Setup Event Listeners (Optional)

Create a dedicated file for indexer event handlers:

```typescript
// src/services/indexer.handlers.ts
import { indexerService } from './indexer.service';
import { webhookService } from './webhook.service'; // When implemented

export const setupIndexerHandlers = () => {
  // Transaction indexed
  indexerService.on('transactionIndexed', ({ txHash, type }) => {
    console.log(`📝 Transaction indexed: ${txHash} (${type})`);
  });

  // Transaction updated
  indexerService.on('transactionUpdated', async ({ txHash, type, status }) => {
    console.log(`🔄 Transaction updated: ${txHash} (${type}) - ${status}`);
    
    // Trigger webhook notifications
    // await webhookService.notifyTransactionUpdate(txHash, type, status);
  });

  // Block indexed
  indexerService.on('blockIndexed', ({ height, txCount }) => {
    console.log(`📦 Block ${height} indexed with ${txCount} transactions`);
  });

  // Sync completed
  indexerService.on('synced', ({ from, to }) => {
    console.log(`✅ Synced blocks ${from} to ${to}`);
  });

  // Reorg handled
  indexerService.on('reorgHandled', ({ reorgBlock, stableBlock }) => {
    console.warn(`🔄 Blockchain reorg detected at block ${reorgBlock}`);
    console.warn(`   Rolled back to stable block ${stableBlock}`);
    
    // Send alert notification
    // await alertService.sendReorgAlert(reorgBlock, stableBlock);
  });

  // Errors
  indexerService.on('error', (error) => {
    console.error('❌ Indexer error:', error);
    
    // Log to error tracking service
    // await errorTracker.captureException(error);
  });
};
```

Then call it in your startup:

```typescript
import { setupIndexerHandlers } from './services/indexer.handlers';

const startServer = async () => {
  // ... other initialization ...
  
  // Setup indexer event handlers
  setupIndexerHandlers();
  
  // Start indexer
  await indexerService.start();
  
  // ... rest of startup ...
};
```

### 4. Add Indexer Status Endpoint

Create a health check endpoint that includes indexer status:

```typescript
// src/routes/health.routes.ts
import { Router } from 'express';
import { indexerService } from '../services';

const router = Router();

router.get('/health', async (req, res) => {
  const indexerStatus = indexerService.getStatus();
  const lastSyncedBlock = await indexerService.getLastSyncedBlock();
  
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    services: {
      database: 'connected',
      redis: 'connected',
      cardano: 'connected',
      indexer: {
        running: indexerStatus.isRunning,
        lastSyncedBlock,
        contractAddresses: indexerStatus.contractAddressCount,
      },
    },
  });
});

export default router;
```

### 5. Add Admin Endpoints for Indexer Control

```typescript
// src/routes/admin.routes.ts
import { Router } from 'express';
import { indexerService } from '../services';
import { authMiddleware, adminMiddleware } from '../middleware';

const router = Router();

// Protect admin routes
router.use(authMiddleware);
router.use(adminMiddleware);

// Start indexer
router.post('/indexer/start', async (req, res) => {
  try {
    await indexerService.start();
    res.json({ message: 'Indexer started successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to start indexer' });
  }
});

// Stop indexer
router.post('/indexer/stop', async (req, res) => {
  try {
    await indexerService.stop();
    res.json({ message: 'Indexer stopped successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to stop indexer' });
  }
});

// Get indexer status
router.get('/indexer/status', async (req, res) => {
  const status = indexerService.getStatus();
  const lastSyncedBlock = await indexerService.getLastSyncedBlock();
  
  res.json({
    ...status,
    lastSyncedBlock,
  });
});

// Add contract address to monitor
router.post('/indexer/addresses', async (req, res) => {
  const { address } = req.body;
  
  if (!address) {
    return res.status(400).json({ error: 'Address is required' });
  }
  
  indexerService.addContractAddress(address);
  res.json({ message: 'Address added to monitoring' });
});

// Remove contract address from monitoring
router.delete('/indexer/addresses/:address', async (req, res) => {
  const { address } = req.params;
  
  indexerService.removeContractAddress(address);
  res.json({ message: 'Address removed from monitoring' });
});

// Manually trigger sync
router.post('/indexer/sync', async (req, res) => {
  try {
    await indexerService.syncFromLastBlock();
    res.json({ message: 'Sync completed successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to sync' });
  }
});

export default router;
```

## Environment Variables

Ensure these environment variables are set:

```env
# Blockfrost
BLOCKFROST_API_KEY=your_blockfrost_api_key
BLOCKFROST_NETWORK=preview

# Redis (for caching)
REDIS_URL=redis://localhost:6379

# Database
DATABASE_URL=postgresql://user:password@localhost:5432/cardanopay
```

## Testing the Integration

1. Start the server:
```bash
npm run dev
```

2. Check indexer status:
```bash
curl http://localhost:3001/health
```

3. Monitor logs for indexer activity:
```
✅ Transaction indexer started
📋 Loaded 0 contract addresses to monitor
🔄 Syncing from block 12345...
✅ Synced to block 12350
```

## Production Considerations

1. **Error Handling**: Implement proper error tracking (Sentry, etc.)
2. **Monitoring**: Add metrics for indexer performance
3. **Alerting**: Set up alerts for indexer failures or reorgs
4. **Rate Limiting**: Monitor Blockfrost API usage
5. **Scaling**: Consider running indexer as a separate service for high-volume applications

## Troubleshooting

### Indexer Not Starting

- Check Blockfrost API key is valid
- Verify Redis connection
- Check database connection
- Review logs for specific errors

### Missing Transactions

- Verify contract addresses are added to monitoring
- Check last synced block is correct
- Manually trigger sync if needed

### High Memory Usage

- Reduce batch size for syncing
- Increase poll interval
- Consider running indexer separately

### Reorg Issues

- Check stable block depth configuration
- Verify rollback logic is working
- Monitor for frequent reorgs (may indicate network issues)
