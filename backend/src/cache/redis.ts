import { createClient } from 'redis';
import { config } from '../config';

// Redis client type
export type RedisClient = ReturnType<typeof createClient>;

// Create Redis client
const redisClient = createClient({
  url: config.redis.url,
  socket: {
    reconnectStrategy: (retries) => {
      if (retries > 10) {
        console.error('❌ Redis: Max reconnection attempts reached');
        return new Error('Max reconnection attempts reached');
      }
      const delay = Math.min(retries * 100, 3000);
      console.log(`⚠️  Redis: Reconnecting in ${delay}ms (attempt ${retries})`);
      return delay;
    },
  },
});

// Error handling
redisClient.on('error', (err) => {
  console.error('❌ Redis Client Error:', err);
});

redisClient.on('connect', () => {
  console.log('✅ Redis connected');
});

redisClient.on('reconnecting', () => {
  console.log('⚠️  Redis reconnecting...');
});

redisClient.on('ready', () => {
  console.log('✅ Redis ready');
});

// Connect to Redis
export const connectRedis = async () => {
  if (!redisClient.isOpen) {
    await redisClient.connect();
  }
  return redisClient;
};

// Disconnect from Redis
export const disconnectRedis = async () => {
  if (redisClient.isOpen) {
    await redisClient.quit();
    console.log('✅ Redis disconnected');
  }
};

export { redisClient };
