// src/config/redis.ts
import Redis from 'ioredis';
import { logger } from '../utils/logger';

export const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
  lazyConnect: true,
  maxRetriesPerRequest: 3,
  retryStrategy: (times) => Math.min(times * 50, 2000),
});

redis.on('connect', () => logger.info('✅ Redis connected'));
redis.on('error', (err) => logger.error('❌ Redis error', err));

export const cache = {
  get: async <T>(key: string): Promise<T | null> => {
    const val = await redis.get(key);
    return val ? (JSON.parse(val) as T) : null;
  },
  set: async (key: string, value: unknown, ttlSeconds = 300): Promise<void> => {
    await redis.setex(key, ttlSeconds, JSON.stringify(value));
  },
  del: async (key: string): Promise<void> => {
    await redis.del(key);
  },
  invalidatePattern: async (pattern: string): Promise<void> => {
    const keys = await redis.keys(pattern);
    if (keys.length) await redis.del(...keys);
  },
};