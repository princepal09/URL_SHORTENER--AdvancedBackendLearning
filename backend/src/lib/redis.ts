import { Redis } from "ioredis";
import { env } from "../config/env.config.js";
import { logger } from "../config/logger.js";
import { createRedisConnectionOptions } from "./redis.options.js";

export const redisConnection = createRedisConnectionOptions(env.REDIS_URL);

export const redis = new Redis(redisConnection);

redis.on("connect", () => {
  logger.info("Redis connected successfully");
});

redis.on("ready", async () => {
  logger.info("Redis is ready.");
});

redis.on("error", (err) => {
  logger.error({
    status: false,
    message: "Redis failed to connect",
    error: err.message,
  });
});

export default redis;
