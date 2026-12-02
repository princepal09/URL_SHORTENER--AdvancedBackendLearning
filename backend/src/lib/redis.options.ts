import type { RedisOptions } from "ioredis";

// Cache clients, queues, and workers must connect to the same Redis database.
export function createRedisConnectionOptions(connectionUrl: string) {
  const url = new URL(connectionUrl);
  if (url.protocol !== "redis:" && url.protocol !== "rediss:") {
    throw new Error("Redis URL must use redis:// or rediss://");
  }

  const database = url.pathname.slice(1);
  if (database && !/^\d+$/.test(database)) {
    throw new Error("Invalid Redis database index");
  }

  return {
    host: url.hostname.replace(/^\[|\]$/g, ""),
    port: Number(url.port || 6379),
    ...(url.username ? { username: decodeURIComponent(url.username) } : {}),
    ...(url.password ? { password: decodeURIComponent(url.password) } : {}),
    db: Number(database || 0),
    ...(url.protocol === "rediss:" ? { tls: {} } : {}),
    family: 0,
    connectTimeout: 10000,
    maxRetriesPerRequest: null,
  } satisfies RedisOptions;
}
