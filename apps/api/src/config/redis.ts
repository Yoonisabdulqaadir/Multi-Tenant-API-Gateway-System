import { createClient } from 'redis';
import { logger } from '../utils/logger';

export const redisClient = createClient({
    url: process.env.REDIS_URL || 'redis://localhost:6379'
});

export const connectRedis = async (): Promise<void> => {
    try {
        await redisClient.connect();
        logger.info('Redis connected successfully');

        redisClient.on('error', (error) => {
            logger.error('Redis error:', error);
        });

        redisClient.on('reconnecting', () => {
            logger.info('Redis reconnecting...');
        });

        process.on('SIGINT', async () => {
            await redisClient.quit();
            logger.info('Redis connection closed through app termination');
        });
    } catch (error) {
        logger.error('Failed to connect to Redis:', error);
        process.exit(1);
    }
};

// Helper functions for rate limiting
export const getRateLimitKey = (identifier: string, window: string): string => {
    return `ratelimit:${identifier}:${window}`;
};

// Sliding window rate limiter using Lua script
export const checkRateLimit = async (
    key: string,
    limit: number,
    windowSeconds: number
): Promise<{ allowed: boolean; remaining: number; resetAt: number }> => {
    const now = Date.now();
    const windowStart = now - windowSeconds * 1000;

    const luaScript = `
    local key = KEYS[1]
    local now = tonumber(ARGV[1])
    local window = tonumber(ARGV[2])
    local limit = tonumber(ARGV[3])
    
    redis.call('ZREMRANGEBYSCORE', key, 0, now - window)
    local count = redis.call('ZCARD', key)
    
    if count < limit then
      redis.call('ZADD', key, now, now)
      redis.call('EXPIRE', key, window / 1000)
      return {1, limit - count - 1, now + window}
    else
      local oldest = redis.call('ZRANGE', key, 0, 0, 'WITHSCORES')
      local resetAt = tonumber(oldest[2]) + window
      return {0, 0, resetAt}
    end
  `;

    try {
        const result = await redisClient.eval(luaScript, {
            keys: [key],
            arguments: [now.toString(), (windowSeconds * 1000).toString(), limit.toString()]
        }) as number[];

        return {
            allowed: result[0] === 1,
            remaining: result[1],
            resetAt: result[2]
        };
    } catch (error) {
        logger.error('Rate limit check failed:', error);
        // Fail open - allow request if Redis is down
        return {
            allowed: true,
            remaining: limit,
            resetAt: now + windowSeconds * 1000
        };
    }
};

// Cache helpers
export const cacheGet = async <T>(key: string): Promise<T | null> => {
    try {
        const data = await redisClient.get(key);
        return data ? JSON.parse(data) : null;
    } catch (error) {
        logger.error('Cache get error:', error);
        return null;
    }
};

export const cacheSet = async (key: string, value: any, ttlSeconds?: number): Promise<void> => {
    try {
        const serialized = JSON.stringify(value);
        if (ttlSeconds) {
            await redisClient.setEx(key, ttlSeconds, serialized);
        } else {
            await redisClient.set(key, serialized);
        }
    } catch (error) {
        logger.error('Cache set error:', error);
    }
};

export const cacheDel = async (key: string): Promise<void> => {
    try {
        await redisClient.del(key);
    } catch (error) {
        logger.error('Cache delete error:', error);
    }
};

export const cacheDelPattern = async (pattern: string): Promise<void> => {
    try {
        const keys = await redisClient.keys(pattern);
        if (keys.length > 0) {
            await redisClient.del(keys);
        }
    } catch (error) {
        logger.error('Cache delete pattern error:', error);
    }
};
