import { BarChart3, Globe2, Sparkles } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { destinationHost } from "../links.utils";
import type { ShortLink } from "../links.types";

export function DashboardInsights({
  links,
  loading,
}: {
  links: ShortLink[];
  loading: boolean;
}) {
  const destinations = Object.entries(
    links.reduce<Record<string, number>>((all, link) => {
      const host = destinationHost(link.originalUrl);
      all[host] = (all[host] || 0) + 1;
      return all;
    }, {}),
  )
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4);
  return (
    <aside className="grid gap-5 sm:grid-cols-2 xl:grid-cols-1">
      <section className="rounded-[24px] border border-border/60 bg-card p-5">
        <div className="mb-5 flex items-center gap-2">
          <Globe2 size={17} className="text-primary" />
          <h2 className="text-sm font-semibold">Top destinations</h2>
        </div>
        <p className="-mt-3 mb-5 text-[11px] text-muted-foreground">
          Where your loaded links lead.
        </p>
        {loading ? (
          <Skeleton className="h-24 w-full rounded-xl" />
        ) : destinations.length === 0 ? (
          <p className="py-5 text-xs leading-relaxed text-muted-foreground">
            Your destinations will appear as you create links.
          </p>
        ) : (
          <div className="space-y-5">
            {destinations.map(([host, count]) => (
              <div key={host}>
                <div className="mb-2 flex justify-between gap-2 text-xs">
                  <span className="truncate">{host}</span>
                  <span className="shrink-0 text-muted-foreground">
                    {count} {count === 1 ? "link" : "links"}
                  </span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-primary/75"
                    style={{
                      width: `${(count / links.length) * 100}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
      <section className="rounded-[24px] border border-blue-100 bg-[#edf4ff] p-5 dark:border-blue-950 dark:bg-[#15243b]">
        <span className="mb-4 grid size-10 place-items-center rounded-2xl bg-card text-primary">
          <Sparkles size={20} />
        </span>
        <h2 className="text-base font-semibold tracking-tight">
          Make every link count.
        </h2>
        <p className="mt-2 text-xs leading-[1.9] text-muted-foreground">
          Share your short link, then use the analytics icon to see the
          connections you’re making.
        </p>
        <div className="mt-5 flex items-center gap-2 border-t border-blue-200/60 pt-4 text-xs text-blue-600 dark:border-blue-900 dark:text-blue-300">
          <BarChart3 size={15} />
          Real clicks. Clearer insights.
        </div>
      </section>
    </aside>
  );
}
