import type { Request, Response } from 'express';
import { paymentService } from './payment.container.js';
import { catchAsync } from '../../utils/common/helpers/catchAsync.js';
import { AppError } from '../../utils/common/error/AppError.js';
import { sendResponse } from '../../utils/response/AppResponse.js';

export class PaymentController {
  createOrder = catchAsync(async (req: Request, res: Response) => {
    const result = await paymentService.createOrder(req.user!.userId);

    sendResponse(res, 201, {
      success: true,
      message: 'Payment order created',
      data: result,
    });
  });

  verifyPayment = catchAsync(async (req: Request, res: Response) => {
    const result = await paymentService.verifyPayment(req.user!.userId, req.body);

    sendResponse(res, 200, {
      success: true,
      message: 'Payment verified. Pro activated.',
      data: result,
    });
  });

  webhook = catchAsync(async (req: Request, res: Response) => {
    const signature = req.get('x-razorpay-signature');

    if (!Buffer.isBuffer(req.body) || !signature) {
      throw new AppError('Invalid webhook request', 400);
    }

    await paymentService.handleWebhook(req.body, signature);

    res.status(200).json({ received: true });
  });
}
