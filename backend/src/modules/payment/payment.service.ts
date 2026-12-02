import { createHmac, timingSafeEqual } from 'node:crypto';
import { env } from '../../config/env.config.js';
import { PRO_CURRENCY, PRO_PRICE, razorpay } from '../../lib/payment.js';
import { AppError } from '../../utils/common/error/AppError.js';
import { IPaymentRepository } from './payment.interface.js';
import { VerifyPaymentInput } from './payment.schema.js';
import { z } from 'zod';

function validSignature(message: string | Buffer, signature: string, secret: string): boolean {
  if (!/^[a-f0-9]{64}$/i.test(signature)) return false;

  const expected = createHmac('sha256', secret).update(message).digest();

  return timingSafeEqual(expected, Buffer.from(signature, 'hex'));
}
const capturedEventSchema = z.object({
  event: z.literal('payment.captured'),
  payload: z.object({
    payment: z.object({
      entity: z.object({
        id: z.string().min(1),
        order_id: z.string().min(1),
      }),
    }),
  }),
});

export class PaymentService {
  constructor(private paymentRepo: IPaymentRepository) {}

  async createOrder(userId: string) {
    const user = await this.paymentRepo.findUserById(userId);

    if (!user) throw new AppError('User not found', 404);
    if (user.isPro) throw new AppError('You already have Pro', 409);

    const order = await razorpay.orders.create({
      amount: PRO_PRICE,
      currency: PRO_CURRENCY,
    });

    await this.paymentRepo.createPayment({
      userId,
      razorpayOrderId: order.id,
      amount: PRO_PRICE,
      currency: PRO_CURRENCY,
    });

    return {
      keyId: env.RAZORPAY_KEY_ID,
      orderId: order.id,
      amount: PRO_PRICE,
      currency: PRO_CURRENCY,
    };
  }

  async verifyPayment(userId: string, data: VerifyPaymentInput) {
    const valid = validSignature(
      `${data.razorpay_order_id}|${data.razorpay_payment_id}`,
      data.razorpay_signature,
      env.RAZORPAY_KEY_SECRET,
    );
    if (!valid) {
      throw new AppError('Invalid payment signature', 400);
    }

    return this.confirmPayment(data.razorpay_order_id, data.razorpay_payment_id, userId);
  }

  private async confirmPayment(orderId: string, razorpayPaymentId: string, userId?: string) {
    const payment = await this.paymentRepo.findByOrderId(orderId);
    if (!payment) throw new AppError('Order not found', 404);
    if (userId && payment.userId !== userId) {
      throw new AppError('Order does not belong to you', 403);
    }
    if (payment.status === 'SUCCESS') {
      if (payment.razorpayPaymentId !== razorpayPaymentId) {
        throw new AppError('Payment does not match this order', 409);
      }

      return { isPro: true };
    }

    const remote = await razorpay.payments.fetch(razorpayPaymentId);
    if (
      remote.order_id !== payment.razorpayOrderId ||
      Number(remote.amount) !== payment.amount ||
      remote.currency !== payment.currency
    ) {
      throw new AppError('Payment details do not match', 400);
    }
    if (remote.status !== 'captured') {
      throw new AppError('Payment is not captured yet. Check again shortly.', 409);
    }

    await this.paymentRepo.completePayment(payment.id, razorpayPaymentId);

    return { isPro: true };
  }

  async handleWebhook(rawBody: Buffer, signature: string) {
    if (!validSignature(rawBody, signature, env.RAZORPAY_WEBHOOK_SECRET)) {
      throw new AppError('Invalid webhook signature', 400);
    }

    let event: unknown;

    try {
      event = JSON.parse(rawBody.toString('utf8'));
    } catch {
      throw new AppError('Invalid webhook JSON', 400);
    }

    const envelope = z
      .object({
        event: z.string(),
      })
      .safeParse(event);

    if (!envelope.success) {
      throw new AppError('Invalid webhook event', 400);
    }

    // Acknowledge other authenticated events without processing them.
    if (envelope.data.event !== 'payment.captured') return;

    const parsed = capturedEventSchema.safeParse(event);

    if (!parsed.success) {
      throw new AppError('Invalid payment event', 400);
    }

    const payment = parsed.data.payload.payment.entity;

    await this.confirmPayment(payment.order_id, payment.id);
  }
}
