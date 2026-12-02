import type { RequestHandler } from "express";
import { env } from "../config/env.config.js";
import { ACCESS_COOKIE_NAME, REFRESH_COOKIE_NAME } from "../config/auth.js";
import { AppError } from "../utils/common/error/AppError.js";
import { logger } from "../config/logger.js";

// Credentialed browser writes must originate from the configured frontend.
export const browserOriginMiddleware: RequestHandler = (req, _res, next) => {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return next();
  const origin = req.get("origin");
  const expectedOrigin = new URL(env.FRONTEND_URL).origin;
  const hasAuthCookie = !!(
    req.cookies?.[ACCESS_COOKIE_NAME] || req.cookies?.[REFRESH_COOKIE_NAME]
  );
  if (
    (origin && origin !== expectedOrigin) ||
    (!origin && hasAuthCookie && !req.headers.authorization)
  ) {
    logger.warn({
      event: "REQUEST_ORIGIN_REJECTED",
      method: req.method,
      path: req.path,
      receivedOrigin: origin ?? null,
      expectedOrigin,
      reason: origin ? "origin_mismatch" : "missing_origin_with_auth_cookie",
    });
    return next(new AppError("Invalid request origin", 403));
  }
  next();
};
