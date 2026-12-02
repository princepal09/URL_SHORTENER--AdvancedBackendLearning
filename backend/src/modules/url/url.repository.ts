import { ShortURL } from "../../../generated/prisma/client.js";
import { prisma } from "../../lib/prisma.js";
import { measureQuery } from "../../utils/common/helpers/measureQuery.js";
import { IUrlRepository } from "./url.interface.js";
import {
  createShortUrlType,
  updateShortUrlType,
  UrlCursor,
} from "./url.types.js";
import { FREE_URL_LIMIT } from "../../config/plans.js";
import { AppError } from "../../utils/common/error/AppError.js";

export class UrlRespository implements IUrlRepository {
  constructor() {}

  async createShortUrl(data: createShortUrlType): Promise<ShortURL> {
    return measureQuery("createShortUrl", () =>
      prisma.$transaction(async (tx) => {
        // Serialize creation for this user so concurrent requests cannot
        // both consume the final free slot. Values are parameterized.
        await tx.$queryRaw`SELECT id FROM "User" WHERE id = ${data.userId} FOR UPDATE`;
        const user = await tx.user.findUnique({
          where: { id: data.userId },
          select: { isPro: true },
        });
        if (!user) throw new AppError("User not found", 404);
        if (!user.isPro) {
          const used = await tx.shortURL.count({
            where: { userId: data.userId },
          });
          if (used >= FREE_URL_LIMIT)
            throw new AppError(
              "Your 5 free URLs are used. Upgrade to Pro to create more links.",
              402,
            );
        }
        return tx.shortURL.create({ data });
      }),
    );
  }

  async getUsage(userId: string) {
    return measureQuery("getUrlUsage", async () => {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { isPro: true, _count: { select: { shortURLs: true } } },
      });
      return user ? { isPro: user.isPro, used: user._count.shortURLs } : null;
    });
  }

  async findShortUrlByShortCode(shortCode: string): Promise<ShortURL | null> {
    return measureQuery("findShortUrlbyShortCode", () =>
      prisma.shortURL.findUnique({
        where: {
          shortCode,
        },
      }),
    );
  }

  async updateShortUrl(
    shortCode: string,
    data: updateShortUrlType,
  ): Promise<ShortURL | null> {
    return measureQuery("updateShortUrl", () =>
      prisma.shortURL.update({
        where: {
          shortCode,
        },
        data: {
          originalUrl: data.updatedOriginalUrl,
        },
      }),
    );
  }

  async findTopHotUrls(limit: number): Promise<ShortURL[]> {
    return measureQuery("findTopHotUrls", () =>
      prisma.shortURL.findMany({
        orderBy: {
          clickCount: "desc",
        },
        take: limit,
      }),
    );
  }

  async findShortUrlByIdAndUserId(id: string, userId: string) {
    return measureQuery("findShortUrlByIdAndUserId", () =>
      prisma.shortURL.findFirst({
        where: {
          id,
          userId,
        },
      }),
    );
  }

  async findShortUrlsByUserId(
    userId: string,
    limit: number = 10,
    cursor?: UrlCursor,
  ): Promise<ShortURL[]> {
    return measureQuery("findShortUrlsByUserId", () =>
      prisma.shortURL.findMany({
        where: {
          userId,

          ...(cursor && {
            OR: [
              {
                createdAt: {
                  lt: cursor.createdAt,
                },
              },

              {
                createdAt: cursor.createdAt,

                id: {
                  lt: cursor.id,
                },
              },
            ],
          }),
        },
        orderBy: [
          {
            createdAt: "desc",
          },
          {
            id: "desc",
          },
        ],

        take: limit + 1,
      }),
    );
  }

  async simulateLongQuery(): Promise<unknown> {
    console.log(`Starting query: ${new Date().toISOString()}`);

    const result = await prisma.$queryRaw`
           SELECT 'done'::text
           FROM pg_sleep(10)
         `;
    console.log(`Finished query: ${new Date().toISOString()}`);

    return result;
  }
}
