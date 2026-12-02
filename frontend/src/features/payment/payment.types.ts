export interface ProPlan {
  amount: number;
  currency: string;
  freeUrlLimit: number;
}
export interface PaymentOrder {
  keyId: string;
  orderId: string;
  amount: number;
  currency: string;
}
export interface PaymentVerification {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}
export interface CheckoutOptions {
  key: string;
  amount: number;
  currency: string;
  order_id: string;
  name: string;
  description: string;
  prefill?: { name?: string; email?: string };
  theme: { color: string };
  handler: (response: PaymentVerification) => void;
  modal: { ondismiss: () => void };
}
export interface RazorpayCheckout {
  open: () => void;
  on: (
    event: "payment.failed",
    callback: (event: { error?: { description?: string } }) => void,
  ) => void;
}
declare global {
  interface Window {
    Razorpay?: new (options: CheckoutOptions) => RazorpayCheckout;
  }
}
