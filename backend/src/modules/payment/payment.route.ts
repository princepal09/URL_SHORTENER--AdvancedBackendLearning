import { Router } from "express";
import { PaymentController } from "./payment.controller.js";
import { verifyPaymentSchema } from "./payment.schema.js";
import { authMiddleware } from "../../middlewares/authentication.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";

const router = Router();

const paymentController = new PaymentController();

router.get("/plan", authMiddleware, paymentController.getPlan);

router.post("/create-order", authMiddleware, paymentController.createOrder);

router.post(
  "/verify",
  authMiddleware,
  validate(verifyPaymentSchema),
  paymentController.verifyPayment,
);

export default router;
