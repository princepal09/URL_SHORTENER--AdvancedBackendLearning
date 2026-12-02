import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { requestLogger } from './middlewares/request-logger.middleware.js';
import cookieParser from 'cookie-parser';
import { globalErrorHandler } from './middlewares/error.middleware.js';
import authRouter from './modules/auth/auth.route.js';
import urlRouter from './modules/url/url.route.js';
import { env } from './config/env.config.js';
import { globalRateLimitter } from './middlewares/rate-limit/global-rate-limit.middleware.js';
import healthRouter from './modules/health-check/health.route.js';
import paymentRouter, { paymentController } from './modules/payment/payment.route.js';
const app = express();

app.disable('x-powered-by'); //	Remove the framework-identification header
app.use(helmet());
app.use(requestLogger);
app.post(
  '/api/v1/payment/webhook',
  express.raw({ type: 'application/json' }),
  paymentController.webhook,
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(
  cors({
    origin: env?.FRONTEND_URL,
  }),
);
app.use(cookieParser());

app.use('/health', healthRouter);
app.use(globalRateLimitter);

app.use('/api/v1/payment', paymentRouter);
app.use('/api/v1/auth', authRouter);
app.use('/api/v1/url', urlRouter);

app.use(globalErrorHandler);
export default app;
