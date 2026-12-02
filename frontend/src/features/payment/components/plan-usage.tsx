import { Check, LoaderCircle, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { LinkUsage } from "@/features/links/links.types";

export function PlanUsage({
  usage,
  loading,
  onUpgrade,
}: {
  usage: LinkUsage | null;
  loading: boolean;
  onUpgrade: () => void;
}) {
  if (!usage || loading)
    return (
      <div
        role="status"
        className="flex items-center gap-2 rounded-2xl border border-border/60 bg-card p-5 text-sm text-muted-foreground"
      >
        <LoaderCircle className="size-4 animate-spin" />
        Loading your plan…
      </div>
    );
  return (
    <section
      aria-label="Your plan and URL allowance"
      className="flex min-w-0 flex-col items-stretch justify-between gap-4 rounded-[22px] border border-blue-100 bg-blue-50/60 p-5 sm:flex-row sm:items-center dark:border-blue-950 dark:bg-blue-950/20"
    >
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-card text-primary">
          {usage.isPro ? <Check size={22} /> : <Sparkles size={22} />}
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-semibold">
            {usage.isPro
              ? "Shortly Pro · unlimited links"
              : `${usage.used} / ${usage.freeLimit} free URLs used`}
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            {usage.isPro
              ? "Your one-time upgrade is active. Keep the ideas coming."
              : usage.remaining === 0
                ? "Your free allowance is used. Upgrade to create more."
                : `${usage.remaining} free ${usage.remaining === 1 ? "URL" : "URLs"} remaining · no monthly reset`}
          </p>
          {!usage.isPro && (
            <div className="mt-2.5 h-1.5 max-w-64 overflow-hidden rounded-full bg-primary/10">
              <div
                className="h-full rounded-full bg-primary"
                style={{
                  width: `${Math.min(usage.used / usage.freeLimit, 1) * 100}%`,
                }}
              />
            </div>
          )}
        </div>
      </div>
      {!usage.isPro && (
        <Button
          className="h-10 w-full min-w-0 gap-2 rounded-full px-5 sm:w-auto"
          onClick={onUpgrade}
        >
          <Sparkles size={16} />
          Upgrade to Pro
        </Button>
      )}
    </section>
  );
}
