import type { Request, Response } from "express";
import { paymentService } from "./payment.container.js";
import { catchAsync } from "../../utils/common/helpers/catchAsync.js";
import { sendResponse } from "../../utils/response/AppResponse.js";
import { PRO_PRICE, PRO_CURRENCY } from "../../lib/payment.js";
import { FREE_URL_LIMIT } from "../../config/plans.js";

export class PaymentController {
  getPlan = catchAsync(async (_req: Request, res: Response) => {
    sendResponse(res, 200, {
      success: true,
      message: "Pro plan fetched",
      data: {
        amount: PRO_PRICE,
        currency: PRO_CURRENCY,
        freeUrlLimit: FREE_URL_LIMIT,
      },
    });
  });

  createOrder = catchAsync(async (req: Request, res: Response) => {
    const result = await paymentService.createOrder(req.user!.userId);

    sendResponse(res, 201, {
      success: true,
      message: "Payment order created",
      data: result,
    });
  });

  verifyPayment = catchAsync(async (req: Request, res: Response) => {
    const result = await paymentService.verifyPayment(
      req.user!.userId,
      req.body,
    );

    sendResponse(res, 200, {
      success: true,
      message: "Payment verified. Pro activated.",
      data: result,
    });
  });
}
