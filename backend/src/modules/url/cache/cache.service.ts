import redis from '../../../lib/redis.js';
import { logger } from '../../../config/logger.js';
import { calculateCacheTTL } from './cache.helper.js';
import { env } from '../../../config/env.config.js';

export const setCache = async (key: string, value: string) => {
  try {
    const ttlWithJitter = calculateCacheTTL(Number(env.URL_CACHE_TTL));
    await redis.set(key, value, 'EX', ttlWithJitter);
    logger.debug({
      event: 'CACHE_SET',
      key,
      ttl: ttlWithJitter,
    });
  } catch (err) {
    logger.error({ message: 'Redis setCache failed', key, error: err });
  }
};

export const getCache = async (key: string): Promise<string | null> => {
  try {
    // Sliding TTL: refresh expiry whenever the key is read.
    const result = await redis.multi().get(key).expire(key, env.URL_CACHE_TTL).exec();

    const getResult = result?.[0];

    if (!getResult) {
      return null;
    }

    const [getError, value] = getResult;

    if (getError) {
      throw getError;
    }

    return value as string | null;
  } catch (err) {
    logger.error({
      message: 'Redis getCache failed',
      key,
      error: err,
    });

    return null;
  }
};

export const deleteCache = async (key: string) => {
  try {
    await redis.del(key);
    logger.info({
      event: 'CACHE_INVALIDATED',
      key,
    });
  } catch (err) {
    logger.error({ message: 'Redis deleteCache failed', key, error: err });
  }
};
