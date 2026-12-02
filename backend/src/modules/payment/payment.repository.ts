import type { Payment, User } from '../../../generated/prisma/client.js';
import { prisma } from '../../lib/prisma.js';
import { measureQuery } from '../../utils/common/helpers/measureQuery.js';
import { AppError } from '../../utils/common/error/AppError.js';
import type { CreatePaymentInput, IPaymentRepository } from './payment.interface.js';

export class PaymentRepository implements IPaymentRepository {
  async findUserById(userId: string): Promise<User | null> {
    return measureQuery('findUserById', () =>
      prisma.user.findUnique({
        where: {
          id: userId,
        },
      }),
    );
  }

  async createPayment(data: CreatePaymentInput): Promise<Payment> {
    return measureQuery('createPayment', () =>
      prisma.payment.create({
        data,
      }),
    );
  }

  async findByOrderId(orderId: string): Promise<Payment | null> {
    return measureQuery('findByOrderId', () =>
      prisma.payment.findUnique({
        where: {
          razorpayOrderId: orderId,
        },
      }),
    );
  }

  async completePayment(paymentId: string, razorpayPaymentId: string): Promise<void> {
    return measureQuery('completePayment', () =>
      prisma.$transaction(async (tx) => {
        const updated = await tx.payment.updateMany({
          where: {
            id: paymentId,
            status: {
              not: 'SUCCESS',
            },
          },
          data: {
            status: 'SUCCESS',
            razorpayPaymentId,
            paidAt: new Date(),
          },
        });
        const payment = await tx.payment.findUniqueOrThrow({
          where: {
            id: paymentId,
          },
        });

        if (payment.razorpayPaymentId !== razorpayPaymentId) {
          throw new AppError('Order already has a different payment', 409);
        }

        if (updated.count === 1) {
          await tx.user.update({
            where: {
              id: payment.userId,
            },
            data: {
              isPro: true,
            },
          });
        }
      }),
    );
  }
}
