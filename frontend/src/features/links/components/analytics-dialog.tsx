"use client";
import { BarChart3, Globe2, LoaderCircle, MousePointer2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { destinationHost, formatDate } from "../links.utils";
import type { ShortLink } from "../links.types";
import { useLinkAnalytics } from "../hooks/use-link-analytics";

export function AnalyticsDialog({
  link,
  onClose,
}: {
  link: ShortLink;
  onClose: () => void;
}) {
  const { events, page, loading, error, countries, more, retry } =
    useLinkAnalytics(link.id);
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="max-h-[85svh] overflow-y-auto rounded-3xl p-6 sm:max-w-xl sm:p-8">
        <DialogHeader>
          <div className="mb-2 grid size-11 place-items-center rounded-2xl bg-primary/10 text-primary">
            <BarChart3 />
          </div>
          <DialogTitle className="text-2xl">
            Every click tells a story.
          </DialogTitle>
          <DialogDescription>
            /{link.shortCode} · {destinationHost(link.originalUrl)}
          </DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-muted/50 p-4">
            <MousePointer2 className="mb-2 size-4 text-primary" />
            <p className="text-2xl font-semibold">
              {link.clickCount.toLocaleString()}
            </p>
            <p className="text-xs text-muted-foreground">
              Lifetime clicks · last refresh
            </p>
          </div>
          <div className="rounded-2xl bg-muted/50 p-4">
            <Globe2 className="mb-2 size-4 text-primary" />
            <p className="text-2xl font-semibold">{events.length}</p>
            <p className="text-xs text-muted-foreground">
              Recent events loaded
            </p>
          </div>
        </div>
        {error ? (
          <div
            role="alert"
            className="space-y-3 rounded-xl bg-destructive/10 p-4 text-sm"
          >
            <p>{error}</p>
            <Button variant="outline" onClick={retry}>
              Try again
            </Button>
          </div>
        ) : (
          <>
            <div className="space-y-3">
              <h3 className="text-sm font-medium">
                Locations{" "}
                <span className="font-normal text-muted-foreground">
                  · loaded events
                </span>
              </h3>
              {Object.entries(countries)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 5)
                .map(([country, count]) => (
                  <div key={country} className="space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span>
                        {country === "Unknown"
                          ? "Location unavailable"
                          : country}
                      </span>
                      <span>{count}</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{ width: `${(count / events.length) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
            </div>
            <div className="space-y-3">
              <h3 className="text-sm font-medium">
                Recent activity{" "}
                <span className="font-normal text-muted-foreground">· UTC</span>
              </h3>
              {events.map((event) => (
                <div
                  key={event.id}
                  className="flex items-center justify-between gap-3 border-b border-border/60 py-2 text-xs"
                >
                  <span className="min-w-0 truncate text-muted-foreground">
                    {event.referrer
                      ? destinationHost(event.referrer)
                      : "Direct / unknown referrer"}
                  </span>
                  <time className="shrink-0" dateTime={event.clickedAt}>
                    {formatDate(event.clickedAt)} ·{" "}
                    {event.clickedAt.slice(11, 16)}
                  </time>
                </div>
              ))}
              {!loading && events.length === 0 && (
                <p className="rounded-xl bg-muted/50 p-5 text-sm leading-relaxed text-muted-foreground">
                  No clicks recorded yet. Share this link to make your first
                  connection.
                </p>
              )}
            </div>
            {loading ? (
              <div
                role="status"
                className="flex items-center justify-center gap-2 py-4 text-sm text-muted-foreground"
              >
                <LoaderCircle className="size-4 animate-spin" />
                Loading activity…
              </div>
            ) : (
              page?.hasMore && (
                <Button
                  variant="outline"
                  className="rounded-full"
                  onClick={more}
                >
                  Load more activity
                </Button>
              )
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
