// Initialize Sentry first (before any other imports)
import { initSentry } from './config/sentry';
initSentry();

import { createApp } from './app';
import { config } from './config';
import { prisma, disconnectPrisma } from './db';
import { connectRedis, disconnectRedis } from './cache';
import { cardanoService } from './services';
import { payrollProcessorJob } from './jobs/payroll-processor.job';
import { webhookDeliveryWorker } from './workers/webhook-delivery.worker';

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

    // Start payroll processor job
    payrollProcessorJob.start();

    // Start webhook delivery worker
    await webhookDeliveryWorker.start();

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
      
      // Stop payroll processor job
      payrollProcessorJob.stop();
      
      // Stop webhook delivery worker
      await webhookDeliveryWorker.stop();
      
      server.close(async () => {
        console.log('✅ Server closed');
        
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
