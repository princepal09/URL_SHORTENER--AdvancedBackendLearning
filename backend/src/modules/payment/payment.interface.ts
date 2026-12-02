import { Payment, User } from '../../../generated/prisma/client.js';

export interface CreatePaymentInput {
  userId: string;
  razorpayOrderId: string;
  amount: number;
  currency: string;
}

export interface IPaymentRepository {
  findUserById(userId: string): Promise<User | null>;

  createPayment(data: CreatePaymentInput): Promise<Payment>;

  findByOrderId(orderId: string): Promise<Payment | null>;

  completePayment(paymentId: string, razorpayPaymentId: string): Promise<void>;
}