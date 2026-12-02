"use client";

import { useState } from "react";
import { Link2, LoaderCircle, RefreshCw, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { formatNumber } from "../links.utils";
import type { ShortLink } from "../links.types";
import { LinkRow } from "./link-row";
import { MobileLinkCard } from "./mobile-link-card";

interface LinksTableProps {
  links: ShortLink[];
  loading: boolean;
  loadingMore: boolean;
  creating: boolean;
  error: string;
  hasMore: boolean;
  copiedLinkId: string | null;
  onRefresh: () => Promise<void>;
  onLoadMore: () => Promise<void>;
  onCreate: () => void;
  onCopy: (link: ShortLink) => Promise<void>;
  onEdit: (link: ShortLink) => void;
  onAnalytics: (link: ShortLink) => void;
}

export function LinksTable({
  links,
  loading,
  loadingMore,
  creating,
  error,
  hasMore,
  copiedLinkId,
  onRefresh,
  onLoadMore,
  onCreate,
  onCopy,
  onEdit,
  onAnalytics,
}: LinksTableProps) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("newest");
  const filtered = links
    .filter((link) =>
      `${link.originalUrl} ${link.shortCode}`
        .toLowerCase()
        .includes(query.toLowerCase()),
    )
    .sort((a, b) =>
      sort === "popular"
        ? b.clickCount - a.clickCount
        : b.createdAt.localeCompare(a.createdAt),
    );

  return (
    <section
      id="links"
      aria-labelledby="links-heading"
      className="w-full min-w-0 max-w-full scroll-mt-5 overflow-hidden rounded-[24px] border border-border/60 bg-card"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 pt-6 sm:px-6">
        <div className="flex items-center gap-2.5">
          <h2
            id="links-heading"
            className="text-lg font-semibold tracking-tight"
          >
            Your links
          </h2>
          <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs text-muted-foreground">
            {formatNumber(links.length)}
            {hasMore ? "+" : ""}
          </span>
        </div>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Refresh links"
          disabled={loading || loadingMore || creating}
          onClick={() => void onRefresh()}
          className="rounded-full"
        >
          <RefreshCw className={loading ? "animate-spin" : ""} />
        </Button>
      </div>
      <div className="flex min-w-0 flex-col gap-3 px-5 py-4 sm:flex-row sm:flex-wrap sm:px-6">
        <div className="relative min-w-0 flex-1 sm:min-w-40">
          <Search className="absolute top-3 left-3 size-4 text-muted-foreground" />
          <Input
            placeholder="Search loaded links…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label="Search loaded links"
            className="h-10 rounded-xl border-transparent bg-muted/50 pl-9"
          />
        </div>
        <select
          value={sort}
          onChange={(event) => setSort(event.target.value)}
          aria-label="Sort loaded links"
          className="h-10 w-full rounded-xl border border-border/70 bg-card px-3 text-xs text-muted-foreground outline-primary sm:w-auto"
        >
          <option value="newest">Newest first</option>
          <option value="popular">Most clicked</option>
        </select>
      </div>
      {loading ? (
        <div
          className="space-y-5 px-6 pb-8"
          role="status"
          aria-label="Loading links"
        >
          {[0, 1, 2, 3].map((id) => (
            <div key={id} className="flex items-center gap-3">
              <Skeleton className="size-10 rounded-xl" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-3 w-1/2" />
              </div>
              <Skeleton className="h-6 w-12" />
            </div>
          ))}
        </div>
      ) : error ? (
        <p className="px-6 pb-8 text-sm text-muted-foreground">
          Your links will appear when the connection is restored.
        </p>
      ) : filtered.length === 0 ? (
        <div className="px-6 py-14 text-center">
          <span className="mx-auto mb-4 grid size-16 place-items-center rounded-[22px] bg-primary/10 text-primary">
            {query ? <Search size={28} /> : <Link2 size={28} />}
          </span>
          <h3 className="text-lg font-semibold">
            {query ? "No matching links" : "Your first link starts here."}
          </h3>
          <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-muted-foreground">
            {query
              ? "Try another search, or load more links below."
              : "Turn a long address into something worth sharing. Your links will live right here."}
          </p>
          <Button
            variant="outline"
            className="mt-5 h-10 rounded-full px-5"
            onClick={query ? () => setQuery("") : onCreate}
          >
            {query ? "Clear search" : "Create your first link"}
          </Button>
        </div>
      ) : (
        <>
          <div className="grid min-w-0 grid-cols-1 gap-3 px-4 pb-4 sm:hidden">
            {filtered.map((link) => (
              <MobileLinkCard
                key={link.id}
                link={link}
                copied={copiedLinkId === link.id}
                onCopy={onCopy}
                onEdit={onEdit}
                onAnalytics={onAnalytics}
              />
            ))}
          </div>
          <div className="hidden w-full min-w-0 max-w-full overflow-x-auto sm:block">
            <table className="w-full min-w-[620px] text-left">
              <thead className="border-y border-border/50 bg-muted/25 text-[10px] font-medium tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-6 py-3 font-medium">LINK & DESTINATION</th>
                  <th className="px-3 py-3 font-medium">CLICKS</th>
                  <th className="px-3 py-3 font-medium">CREATED</th>
                  <th className="px-4 py-3 text-right font-medium">ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((link, index) => (
                  <LinkRow
                    key={link.id}
                    link={link}
                    index={index}
                    copied={copiedLinkId === link.id}
                    onCopy={onCopy}
                    onEdit={onEdit}
                    onAnalytics={onAnalytics}
                  />
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/50 px-6 py-4">
        <p className="text-[11px] text-muted-foreground">
          {query ? `${filtered.length} matches in ` : "Showing "}
          {links.length} loaded links
          {hasMore ? " · more available" : ""}
        </p>
        {hasMore && (
          <Button
            variant="outline"
            size="sm"
            className="rounded-full px-4"
            onClick={onLoadMore}
            disabled={loadingMore || loading || creating}
          >
            {loadingMore && <LoaderCircle className="animate-spin" />}
            Load more
          </Button>
        )}
      </div>
    </section>
  );
}
