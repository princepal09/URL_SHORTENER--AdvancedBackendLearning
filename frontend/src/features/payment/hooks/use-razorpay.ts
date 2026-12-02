"use client";

import { useRef, useState } from "react";
import { toast } from "sonner";
import { useAuthError } from "@/features/auth/hooks/use-auth-error";
import { authErrorMessage } from "@/features/auth/auth.api";
import type { AuthUser } from "@/features/auth/auth.types";
import { createProOrder, verifyProPayment } from "../payment.api";
import { loadRazorpay } from "../razorpay";
import type { PaymentVerification } from "../payment.types";

interface Options {
  user: AuthUser | null;
  onBeforeCheckout: () => void;
  onVerified: () => void;
  onVerificationError: () => void;
}

export function useRazorpay({
  user,
  onBeforeCheckout,
  onVerified,
  onVerificationError,
}: Options) {
  const [phase, setPhase] = useState<
    "idle" | "preparing" | "checkout" | "verifying"
  >("idle");
  const [error, setError] = useState("");
  const [pendingVerification, setPendingVerification] =
    useState<PaymentVerification | null>(null);
  const active = useRef(false);
  const verifying = useRef(false);
  const handleAuthError = useAuthError();

  async function verify(data: PaymentVerification) {
    verifying.current = true;
    setPhase("verifying");
    setPendingVerification(data);
    setError("");
    try {
      const result = await verifyProPayment(data);
      if (!result.isPro) throw new Error("Payment verification is incomplete.");
      setPendingVerification(null);
      onVerified();
      toast.success("Pro is active! You can now create unlimited links.");
    } catch (error) {
      if (!handleAuthError(error)) {
        setError("Payment needs confirmation. " + authErrorMessage(error));
        onVerificationError();
      }
    } finally {
      active.current = false;
      verifying.current = false;
      setPhase("idle");
    }
  }

  async function startCheckout() {
    if (active.current || !user || user.isPro || pendingVerification) return;
    active.current = true;
    setError("");
    setPhase("preparing");
    try {
      const Razorpay = await loadRazorpay();
      const order = await createProOrder();
      const checkout = new Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        order_id: order.orderId,
        name: "Shortly",
        description: "One-time Pro upgrade · unlimited short links",
        prefill: { name: user.name, email: user.email },
        theme: { color: "#0866ff" },
        handler: (data) => {
          void verify(data);
        },
        modal: {
          ondismiss: () => {
            if (!verifying.current) {
              active.current = false;
              setPhase("idle");
            }
          },
        },
      });
      checkout.on("payment.failed", (event) => {
        toast.error(
          event.error?.description ||
            "Payment failed. You can retry in Checkout.",
        );
      });
      // Close our dialog before the third-party checkout takes keyboard focus.
      onBeforeCheckout();
      setPhase("checkout");
      checkout.open();
    } catch (error) {
      active.current = false;
      setPhase("idle");
      if (!handleAuthError(error)) {
        setError(
          error instanceof Error && !("isAxiosError" in error)
            ? error.message
            : authErrorMessage(error),
        );
        onVerificationError();
      }
    }
  }

  async function retryVerification() {
    if (!pendingVerification || active.current) return;
    active.current = true;
    await verify(pendingVerification);
  }

  return {
    phase,
    error,
    pendingVerification,
    startCheckout,
    retryVerification,
  };
}
