import { AppError } from '../../utils/common/error/AppError.js';
import { IUrlRepository } from '../url/url.interface.js';
import { AnalyticsCursorType, RecordClickInputType } from './analytics.types.js';
import { IAnalyticsRepository } from './anayltics.interface.js';

export class AnalyticsService {
  constructor(
    private analyticsRepo: IAnalyticsRepository,
    private urlRepo: IUrlRepository,
  ) {}

  async recordClick(data: RecordClickInputType) {
    await this.analyticsRepo.recordClick(data);
  }

  async getAnalytics(userId: string, shortUrlId: string, limit: number, cursor?: string) {
    const shortUrl = await this.urlRepo.findShortUrlByIdAndUserId(shortUrlId, userId);

    if (!shortUrl) {
      throw new AppError('You are not allowed to perform this action', 403);
    }

    const safeLimit = Number.isFinite(limit) ? Math.min(Math.max(Math.floor(limit), 1), 100) : 20;

    const decodedCursor = cursor ? this.decodeAnalyticsCursor(cursor) : undefined;

    // Repository should use take: limit + 1.
    const analytics = await this.analyticsRepo.findAnalyticsByShortUrlId(
      shortUrlId,
      safeLimit,
      decodedCursor,
    );

    const hasMore = analytics.length > safeLimit;
    const items = analytics.slice(0, safeLimit);
    const lastItem = items[items.length - 1];

    const nextCursor =
      hasMore && lastItem
        ? this.encodeAnalyticsCursor({
            clickedAt: lastItem.clickedAt,
            id: lastItem.id,
          })
        : null;

    return {
      items,
      nextCursor,
      hasMore,
    };
  }

  private encodeAnalyticsCursor(cursor: AnalyticsCursorType): string {
    return Buffer.from(JSON.stringify(cursor), 'utf8').toString('base64url');
  }

  private decodeAnalyticsCursor(cursor: string): AnalyticsCursorType {
    try {
      const decoded: unknown = JSON.parse(Buffer.from(cursor, 'base64url').toString('utf8'));

      if (
        typeof decoded !== 'object' ||
        decoded === null ||
        !('clickedAt' in decoded) ||
        !('id' in decoded) ||
        typeof decoded.clickedAt !== 'string' ||
        typeof decoded.id !== 'string' ||
        decoded.id.trim().length === 0
      ) {
        throw new Error('Invalid cursor structure');
      }

      const clickedAt = new Date(decoded.clickedAt);

      if (Number.isNaN(clickedAt.getTime())) {
        throw new Error('Invalid cursor date');
      }

      return {
        clickedAt,
        id: decoded.id,
      };
    } catch {
      throw new AppError('Invalid analytics cursor', 400);
    }
  }
}
