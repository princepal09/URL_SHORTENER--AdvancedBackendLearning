-- DropIndex
DROP INDEX "click_analytics_clickedAt_idx";

-- DropIndex
DROP INDEX "click_analytics_shortUrlId_idx";

-- AlterTable
ALTER TABLE "short_urls" ADD COLUMN     "clickCount" INTEGER NOT NULL DEFAULT 0;

-- CreateIndex
CREATE INDEX "click_analytics_shortUrlId_clickedAt_id_idx" ON "click_analytics"("shortUrlId", "clickedAt" DESC, "id" DESC);

-- CreateIndex
CREATE INDEX "short_urls_userId_createdAt_id_idx" ON "short_urls"("userId", "createdAt" DESC, "id" DESC);
