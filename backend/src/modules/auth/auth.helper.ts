import bcrypt from "bcrypt";
import { env } from "../../config/env.config.js";
import { JwtPayloadType } from "./auth.type.js";
import { Response } from "express";
import ms from "ms";
import jwt, { JwtPayload, SignOptions } from "jsonwebtoken";
import { measureOperation } from "../../utils/common/helpers/measureOperation.js";
import { ACCESS_COOKIE_NAME, REFRESH_COOKIE_NAME } from "../../config/auth.js";

export const hashPassword = async (password: string) => {
  return measureOperation("bcrypt.hash", () =>
    bcrypt.hash(password, env?.SALT_ROUNDS),
  );
};

export const comparePassword = async (
  password: string,
  hashedPassword: string,
) => {
  return measureOperation("bcrypt.compare", () =>
    bcrypt.compare(password, hashedPassword),
  );
};

export const signAccessToken = (payload: JwtPayloadType) => {
  return jwt.sign(payload, env?.ACCESS_TOKEN_SECRET!, {
    expiresIn: env?.ACCESS_TOKEN_EXPIRES_IN as SignOptions["expiresIn"],
  });
};

export const signRefreshToken = (payload: JwtPayloadType) => {
  return jwt.sign(payload, env?.REFRESH_TOKEN_SECRET!, {
    expiresIn: env?.REFRESH_TOKEN_EXPIRES_IN as SignOptions["expiresIn"],
  });
};

export const verifyAccessToken = (token: string) => {
  return jwt.verify(token, env?.ACCESS_TOKEN_SECRET!) as JwtPayload;
};

export const verifyRefreshToken = (token: string) => {
  return jwt.verify(token, env?.REFRESH_TOKEN_SECRET!) as JwtPayload;
};

const authCookieOptions = () => ({
  path: "/",
  httpOnly: true,
  secure: env.NODE_ENV === "production",
  sameSite: "lax" as const,
  ...(env.COOKIE_DOMAIN ? { domain: env.COOKIE_DOMAIN } : {}),
});

export const setAuthCookies = (
  res: Response,
  refreshToken: string,
  accessToken: string,
) => {
  res.cookie(ACCESS_COOKIE_NAME, accessToken, {
    ...authCookieOptions(),
    maxAge: ms(env.ACCESS_TOKEN_EXPIRES_IN as ms.StringValue),
  });
  res.cookie(REFRESH_COOKIE_NAME, refreshToken, {
    ...authCookieOptions(),
    maxAge: ms(env.REFRESH_TOKEN_EXPIRES_IN as ms.StringValue),
  });
};

export const clearAuthCookies = (res: Response) => {
  res.clearCookie(ACCESS_COOKIE_NAME, authCookieOptions());
  res.clearCookie(REFRESH_COOKIE_NAME, authCookieOptions());
};
