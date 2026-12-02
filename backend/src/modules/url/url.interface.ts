import { ShortURL } from "../../../generated/prisma/client.js";
import { UpdateUrlInputType } from "./url.schema.js";
import { createShortUrlType, UrlCursor } from "./url.types.js";

export interface IUrlRepository {
  findShortUrlByShortCode(shortCode: string): Promise<ShortURL | null>;
  createShortUrl(data: createShortUrlType): Promise<ShortURL>;
  getUsage(userId: string): Promise<{ isPro: boolean; used: number } | null>;
  updateShortUrl(
    shortCode: string,
    data: UpdateUrlInputType,
  ): Promise<ShortURL | null>;
  findTopHotUrls(limit: number): Promise<ShortURL[]>;
  findShortUrlByIdAndUserId(
    id: string,
    userId: string,
  ): Promise<ShortURL | null>;
  findShortUrlsByUserId(
    userId: string,
    limit: number,
    cursor?: UrlCursor,
  ): Promise<ShortURL[]>;
  simulateLongQuery(): Promise<unknown>;
}
