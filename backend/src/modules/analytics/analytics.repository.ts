import { ClickAnalytics } from '../../../generated/prisma/client.js';
import { prisma } from '../../lib/prisma.js';
import { measureQuery } from '../../utils/common/helpers/measureQuery.js';
import {
  AnalyticsCursorType,
  createAnalyticsType,
  RecordClickInputType,
} from './analytics.types.js';
import { IAnalyticsRepository } from './anayltics.interface.js';

export class AnalyticsRepository implements IAnalyticsRepository {
  async createAnalytics(data: createAnalyticsType): Promise<ClickAnalytics> {
    return measureQuery("createAnalytics", () =>
      prisma.clickAnalytics.create({
        data,
      }),
    );
  }

  async recordClick(data: RecordClickInputType): Promise<void> {
   await measureQuery("recordClick", () =>
       prisma.$transaction([
         prisma.clickAnalytics.create({
          data: {
            shortUrlId: data.shortUrlId,
            ipAddress: data.ipAddress,
            userAgent: data.userAgent,
            referrer: data.referrer
          }
        }),

         prisma.shortURL.update({
          where: {
            id: data.shortUrlId,

          },
          data: {
            clickCount: {
              increment: 1
            }
          }
        })
      ])
    )
  }

  async findAnalyticsByShortUrlId(
    shortUrlId: string,
    limit: number,
    cursor?: AnalyticsCursorType,
  ): Promise<ClickAnalytics[]> {
    return measureQuery("findAnalyticsByShortUrlId", () =>
      prisma.clickAnalytics.findMany({
        where: {
          shortUrlId,
          ...(cursor && {
            OR: [
              {
                clickedAt: {
                  lt: cursor.clickedAt,
                },
              },
              {
                clickedAt: cursor.clickedAt,
                id: {
                  lt: cursor.id,
                },
              },
            ],
          }),
        },
        orderBy: [
          {
            clickedAt: "desc",
          },
          {
            id: "desc",
          },
        ],
        take: limit + 1,
      }),
    );
  }

}  
