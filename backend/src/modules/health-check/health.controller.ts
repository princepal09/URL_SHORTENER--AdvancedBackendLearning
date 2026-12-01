import { NextFunction, Request, Response } from "express";
import { prisma } from "../../lib/prisma.js";
import redis from "../../lib/redis.js";
import { catchAsync } from "../../utils/common/helpers/catchAsync.js";

export class HealthController {
  live = catchAsync(async (_req: Request, res: Response, _next: NextFunction) => {
    return res.status(200).json({
      success: true,
      status: "alive",
      timestamp: new Date().toISOString()
    })
  })

  ready = catchAsync(async (_req: Request, res: Response, _next: NextFunction) => {
    try {
      await prisma.$queryRaw`SELECT 1`
      await redis.ping()

      return res.status(200).json({
        success: true,
        status: "ready",
        timestamp: new Date().toISOString()
      })
    } catch (error) {
      return res.status(504).json({
        success: false,
        status: "not_ready"
      })
    }
  })

  health = catchAsync(async (_req: Request, res: Response, _next: NextFunction) => {
    try {
      await prisma.$queryRaw`SELECT 1`
      await redis.ping()

      return res.status(200).json({
        success: true,
        status: "ready",
        database: "up",
        redis: "up",
        timestamp: new Date().toISOString()
      })
    } catch (error) {
      return res.status(504).json({
        success: false,
        status: "unhealthy"
      })
    }
  })
}