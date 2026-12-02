"use client";

import { MousePointer2 } from "lucide-react";
import { LinkActions, type LinkActionsProps } from "./link-actions";
import {
  destinationHost,
  formatDate,
  formatNumber,
  publicLink,
} from "../links.utils";

export function MobileLinkCard(props: LinkActionsProps) {
  const { link } = props;
  return (
    <article className="min-w-0 rounded-2xl border border-border/70 bg-card p-4">
      <div className="flex min-w-0 items-center gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-blue-50 text-sm font-semibold text-blue-600 dark:bg-blue-950/40 dark:text-blue-300">
          {destinationHost(link.originalUrl).slice(0, 1).toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <a
            href={publicLink(link.shortCode)}
            target="_blank"
            rel="noopener noreferrer"
            className="block truncate text-sm font-semibold text-blue-600 dark:text-blue-300"
          >
            /{link.shortCode}
          </a>
          <a
            href={link.originalUrl}
            target="_blank"
            rel="noopener noreferrer"
            title={link.originalUrl}
            className="mt-1 block truncate text-xs text-muted-foreground"
          >
            {link.originalUrl}
          </a>
        </div>
      </div>
      <p className="mt-3 text-xs text-muted-foreground">
        Created {formatDate(link.createdAt)}
      </p>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 border-t border-border/60 pt-2">
        <span className="flex items-center gap-1.5 text-xs font-medium">
          <MousePointer2 size={14} className="text-muted-foreground" />
          {formatNumber(link.clickCount)} clicks
        </span>
        <LinkActions {...props} />
      </div>
    </article>
  );
}
