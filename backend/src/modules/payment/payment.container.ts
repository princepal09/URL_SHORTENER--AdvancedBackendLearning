import { PaymentRepository } from './payment.repository.js';
import { PaymentService } from './payment.service.js';

const paymentRepository = new PaymentRepository();

const paymentService = new PaymentService(paymentRepository);

export { paymentService };
