import { BarChart3, Link2, MousePointer2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { destinationHost, formatNumber } from "../links.utils";
import type { ShortLink } from "../links.types";

interface DashboardStatsProps {
  links: ShortLink[];
  loading: boolean;
  hasMore: boolean;
}

export function DashboardStats({
  links,
  loading,
  hasMore,
}: DashboardStatsProps) {
  const clicks = links.reduce((total, link) => total + link.clickCount, 0);
  const topLink = [...links].sort((a, b) => b.clickCount - a.clickCount)[0];
  return (
    <section
      aria-label="Link overview"
      className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-3"
    >
      {[
        {
          label: "Links loaded",
          value: formatNumber(links.length),
          detail: hasMore
            ? "More links available below"
            : "Ready for your next connection",
          icon: Link2,
          style:
            "bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-300",
        },
        {
          label: "Clicks on these links",
          value: formatNumber(clicks),
          detail: "Lifetime clicks · loaded links",
          icon: MousePointer2,
          style:
            "bg-violet-50 text-violet-600 dark:bg-violet-950/40 dark:text-violet-300",
        },
        {
          label: "Most clicked link",
          value:
            topLink && topLink.clickCount > 0
              ? `/${topLink.shortCode}`
              : "Your next one?",
          detail:
            topLink && topLink.clickCount > 0
              ? `${formatNumber(topLink.clickCount)} clicks · ${destinationHost(topLink.originalUrl)}`
              : "Every great story starts at zero",
          icon: BarChart3,
          style:
            "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-300",
        },
      ].map((stat) => (
        <div
          key={stat.label}
          className="min-w-0 rounded-[22px] border border-border/60 bg-card p-5"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-muted-foreground">
              {stat.label}
            </p>
            <span
              className={`grid size-9 shrink-0 place-items-center rounded-xl ${stat.style}`}
            >
              <stat.icon size={18} />
            </span>
          </div>
          {loading ? (
            <Skeleton className="mt-4 h-8 w-24" />
          ) : (
            <p
              className={`mt-3 truncate font-semibold tracking-tight ${stat.label === "Most clicked link" ? "text-xl" : "text-[30px]"}`}
            >
              {stat.value}
            </p>
          )}
          <p className="mt-1.5 truncate text-[11px] text-muted-foreground">
            {stat.detail}
          </p>
        </div>
      ))}
    </section>
  );
}
