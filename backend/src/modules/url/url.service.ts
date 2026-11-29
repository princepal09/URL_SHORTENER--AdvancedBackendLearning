import { logger } from '../../config/logger.js';
import { AppError } from '../../utils/common/error/AppError.js';
import { bloomService } from '../bloom/bloom.container.js';
import { deleteCache, getCache, setCache } from './cache/cache.service.js';
import {
  createShortCode,
  decodeCursor,
  encodeCursor,
  getShortUrlCacheKey,
  parseUrl,
} from './url.helpers.js';
import { IUrlRepository } from './url.interface.js';
import { UpdateUrlInputType, UrlInputType } from './url.schema.js';

export class UrlService {
  constructor(private urlRepo: IUrlRepository) {}

  async createShortUrl(data: UrlInputType, userId: string) {
    const originalUrl = data.originalUrl;

    const parsedOriginalUrl = parseUrl(originalUrl);
    const MAX_RETRIES = 5;

    for (let i = 0; i < MAX_RETRIES; i++) {
      const shortCode = createShortCode();

      const existingShortUrl = await this.urlRepo.findShortUrlByShortCode(shortCode);

      if (existingShortUrl) {
        continue;
      }

      const shortUrl = await this.urlRepo.createShortUrl({
        originalUrl: parsedOriginalUrl,
        userId,
        shortCode,
      });

      try {
        await bloomService.add(shortCode);

        logger.info({
          event: 'BLOOM_FILTER_UPDATED',
          shortCode,
        });
      } catch (error) {
        logger.warn({
          event: 'BLOOM_FILTER_UPDATE_FAILED',
          shortCode,
          error: error instanceof Error ? error.message : 'Unknown error',
        });
      }

      return shortUrl;
    }

    throw new AppError('Short code for this url already exists', 400);
  }

  async getOriginalUrlFromShortCode(shortCode: string) {
    const cachedShortUrl = await getCache(getShortUrlCacheKey(shortCode));

    if (cachedShortUrl) {
      const parsedCachedShortUrl = JSON.parse(cachedShortUrl);
      logger.info({ event: 'CACHE_HIT' }, shortCode);
      return parsedCachedShortUrl;
    }

    logger.info({
      event: 'CACHE_MISS',
      shortCode,
    });
    const shortUrl = await this.urlRepo.findShortUrlByShortCode(shortCode);

    if (!shortUrl) {
      throw new AppError('Short URL not found', 404);
    }

    await setCache(
      getShortUrlCacheKey(shortUrl.shortCode),
      JSON.stringify({
        shortUrlId: shortUrl.id,
        originalUrl: shortUrl.originalUrl,
      }),
    );

    return shortUrl;
  }

  async updateShortUrl(userId: string, shortCode: string, data: UpdateUrlInputType) {
    const shortUrl = await this.urlRepo.findShortUrlByShortCode(shortCode);

    if (!shortUrl) {
      throw new AppError('Short URl not found', 404);
    }

    if (shortUrl?.userId !== userId) {
      throw new AppError('You are not allowed to perform this action', 403);
    }

    const updatedShortUrl = await this.urlRepo.updateShortUrl(shortCode, data);

    if (!updatedShortUrl) {
      throw new AppError('You are not allowed to perform this action', 403);
    }

    await deleteCache(getShortUrlCacheKey(shortCode));

    await setCache(
      getShortUrlCacheKey(updatedShortUrl.shortCode),
      JSON.stringify({
        shortUrlId: updatedShortUrl.id,
        originalUrl: updatedShortUrl.originalUrl,
      }),
    );

    return updatedShortUrl;
  }

  async getUserUrls(userId: string, limit: number, cursor?: string) {
    const safeLimit = Math.min(Math.max(limit, 1), 100);
  
    const decodedCursor = cursor ? decodeCursor(cursor) : undefined;
  
    const urls = await this.urlRepo.findShortUrlsByUserId(
      userId,
      safeLimit,
      decodedCursor,
    );
  
    const hasMore = urls.length > safeLimit;
    const pageItems = hasMore ? urls.slice(0, safeLimit) : urls;
    const lastItem = pageItems[pageItems.length - 1];
  
    const nextCursor =
      hasMore && lastItem
        ? encodeCursor({
            createdAt: lastItem.createdAt,
            id: lastItem.id,
          })
        : null;
  
    return {
      items: pageItems,
      nextCursor,
      hasMore,
    };
  }
}
