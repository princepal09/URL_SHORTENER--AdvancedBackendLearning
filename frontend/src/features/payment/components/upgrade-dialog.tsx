"use client";

import { useEffect, useState } from "react";
import { flushSync } from "react-dom";
import axios from "axios";
import {
  Check,
  CreditCard,
  LoaderCircle,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { AuthUser } from "@/features/auth/auth.types";
import { authErrorMessage } from "@/features/auth/auth.api";
import { useAuthError } from "@/features/auth/hooks/use-auth-error";
import { getProPlan } from "../payment.api";
import type { ProPlan } from "../payment.types";
import { useRazorpay } from "../hooks/use-razorpay";

export function UpgradeDialog({
  open,
  onOpenChange,
  user,
  onUpgrade,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: AuthUser | null;
  onUpgrade: () => void;
}) {
  const [plan, setPlan] = useState<ProPlan | null>(null);
  const [planError, setPlanError] = useState("");
  const [retry, setRetry] = useState(0);
  const handleAuthError = useAuthError();
  const payment = useRazorpay({
    user,
    onBeforeCheckout: () => flushSync(() => onOpenChange(false)),
    onVerified: () => {
      onUpgrade();
      onOpenChange(false);
    },
    onVerificationError: () => onOpenChange(true),
  });
  useEffect(() => {
    if (!open || plan) return;
    const controller = new AbortController();
    getProPlan(controller.signal)
      .then((result) => {
        setPlan(result);
        setPlanError("");
      })
      .catch((error) => {
        if (!axios.isCancel(error) && !handleAuthError(error))
          setPlanError(authErrorMessage(error));
      });
    return () => controller.abort();
  }, [open, plan, retry, handleAuthError]);
  const busy = payment.phase !== "idle";
  const price = plan
    ? new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: plan.currency,
        maximumFractionDigits: 2,
      }).format(plan.amount / 100)
    : null;

  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        if (!busy) onOpenChange(value);
      }}
    >
      <DialogContent
        className="w-[calc(100%-2rem)]! max-w-[460px]! overflow-hidden rounded-[28px]! p-7! sm:p-8!"
        overlayClassName="bg-slate-950/50! backdrop-blur-sm!"
        showCloseButton={!busy}
      >
        <DialogHeader>
          <span className="mb-3 grid size-14 place-items-center rounded-2xl bg-primary/10 text-primary">
            <Sparkles size={26} />
          </span>
          <DialogTitle className="text-2xl font-semibold tracking-tight">
            More ideas. More little links.
          </DialogTitle>
          <DialogDescription className="leading-relaxed">
            Your first {plan?.freeUrlLimit ?? 5} URLs are free. Upgrade once to
            keep creating.
          </DialogDescription>
        </DialogHeader>
        {plan ? (
          <div className="rounded-2xl border border-primary/15 bg-primary/5 p-5">
            <div className="flex items-baseline gap-2">
              <strong className="text-4xl font-semibold tracking-tight">
                {price}
              </strong>
              <span className="text-sm text-muted-foreground">one time</span>
            </div>
            <p className="mt-2 text-sm font-medium">Lifetime Pro access</p>
            <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
              {[
                "Unlimited short URLs",
                "Keep all your existing links",
                "No monthly subscription",
              ].map((benefit) => (
                <li key={benefit} className="flex items-center gap-2">
                  <Check className="size-4 text-primary" />
                  {benefit}
                </li>
              ))}
            </ul>
          </div>
        ) : planError ? (
          <div role="alert" className="space-y-3 text-sm text-destructive">
            <p>{planError}</p>
            <Button
              variant="outline"
              onClick={() => {
                setPlanError("");
                setRetry((value) => value + 1);
              }}
            >
              Try again
            </Button>
          </div>
        ) : (
          <p
            role="status"
            className="flex items-center gap-2 py-6 text-sm text-muted-foreground"
          >
            <LoaderCircle className="size-4 animate-spin" />
            Loading plan…
          </p>
        )}
        {payment.error && (
          <p
            role="alert"
            className="rounded-xl bg-destructive/10 p-3 text-sm leading-relaxed text-destructive"
          >
            {payment.error}
          </p>
        )}
        {payment.pendingVerification ? (
          <>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Your payment response is saved for this page session. Retry
              confirmation instead of paying again. Keep this page open until it
              completes.
            </p>
            <Button
              className="h-12 rounded-full"
              disabled={busy}
              onClick={() => void payment.retryVerification()}
            >
              {busy && <LoaderCircle className="animate-spin" />}
              {busy ? "Confirming payment…" : "Retry payment confirmation"}
            </Button>
          </>
        ) : (
          <Button
            className="h-12 gap-2 rounded-full"
            disabled={!plan || !user || busy || !!user.isPro}
            onClick={() => void payment.startCheckout()}
          >
            {busy ? (
              <LoaderCircle className="animate-spin" />
            ) : (
              <CreditCard size={18} />
            )}
            {busy
              ? "Preparing checkout…"
              : `Upgrade to Pro${price ? ` · ${price}` : ""}`}
          </Button>
        )}
        <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
          <ShieldCheck size={14} />
          Payments handled by Razorpay
        </p>
      </DialogContent>
    </Dialog>
  );
}
