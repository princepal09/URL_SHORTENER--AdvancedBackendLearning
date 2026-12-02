import { NextFunction, Request, Response } from "express";
import { verifyAccessToken } from "../modules/auth/auth.helper.js";
import { JwtPayloadType } from "../modules/auth/auth.type.js";
import jwt from "jsonwebtoken";
import { AppError } from "../utils/common/error/AppError.js";
import { ACCESS_COOKIE_NAME } from "../config/auth.js";

export const authMiddleware = (
  req: Request,
  _res: Response,
  next: NextFunction,
) => {
  try {
    const authHeader = req.headers.authorization;

    if (authHeader && !authHeader.startsWith("Bearer ")) {
      throw new AppError("Invalid format for authentication header", 401);
    }

    const accessToken = authHeader
      ? authHeader.split(" ")[1]
      : req.cookies?.[ACCESS_COOKIE_NAME];

    if (!accessToken) {
      throw new AppError("Access token missing", 401);
    }

    const payload = verifyAccessToken(accessToken) as JwtPayloadType;
    if (typeof payload.userId !== "string" || !payload.userId)
      throw new AppError("Invalid token", 401);

    req.user = {
      userId: payload.userId,
    };

    next();
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      return next(new AppError("Token expired", 401));
    }

    if (error instanceof jwt.JsonWebTokenError) {
      return next(new AppError("Invalid token", 401));
    }

    return next(error);
  }
};
