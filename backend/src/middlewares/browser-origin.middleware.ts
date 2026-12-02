import type { RequestHandler } from "express";
import { env } from "../config/env.config.js";
import { ACCESS_COOKIE_NAME, REFRESH_COOKIE_NAME } from "../config/auth.js";
import { AppError } from "../utils/common/error/AppError.js";

// Credentialed browser writes must originate from the configured frontend.
export const browserOriginMiddleware: RequestHandler = (req, _res, next) => {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return next();
  const origin = req.get("origin");
  const hasAuthCookie = !!(
    req.cookies?.[ACCESS_COOKIE_NAME] || req.cookies?.[REFRESH_COOKIE_NAME]
  );
  if (
    (origin && origin !== new URL(env.FRONTEND_URL).origin) ||
    (!origin && hasAuthCookie && !req.headers.authorization)
  ) {
    return next(new AppError("Invalid request origin", 403));
  }
  next();
};
