import type { CheckoutOptions, RazorpayCheckout } from "./payment.types";

let scriptPromise: Promise<void> | null = null;

// Load the official SDK once, and allow another attempt if loading fails.
export async function loadRazorpay(): Promise<
  new (options: CheckoutOptions) => RazorpayCheckout
> {
  if (window.Razorpay) return window.Razorpay;
  if (!scriptPromise) {
    scriptPromise = new Promise<void>((resolve, reject) => {
      const script = document.createElement("script");
      const timeout = setTimeout(() => fail(), 20000);
      function fail() {
        clearTimeout(timeout);
        script.remove();
        scriptPromise = null;
        reject(
          new Error("Could not load Razorpay Checkout. Please try again."),
        );
      }
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.async = true;
      script.onload = () => {
        clearTimeout(timeout);
        if (window.Razorpay) resolve();
        else fail();
      };
      script.onerror = fail;
      document.head.appendChild(script);
    });
  }
  await scriptPromise;
  if (!window.Razorpay) throw new Error("Razorpay Checkout is unavailable.");
  return window.Razorpay;
}
