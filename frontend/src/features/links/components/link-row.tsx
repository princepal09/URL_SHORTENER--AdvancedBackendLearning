"use client";

import { LinkActions } from "./link-actions";
import {
  destinationHost,
  formatDate,
  formatNumber,
  publicLink,
} from "../links.utils";
import type { ShortLink } from "../links.types";

interface LinkRowProps {
  link: ShortLink;
  index: number;
  copied: boolean;
  onCopy: (link: ShortLink) => Promise<void>;
  onEdit: (link: ShortLink) => void;
  onAnalytics: (link: ShortLink) => void;
}

export function LinkRow({
  link,
  index,
  copied,
  onCopy,
  onEdit,
  onAnalytics,
}: LinkRowProps) {
  return (
    <tr className="border-b border-border/50 transition-colors last:border-0 hover:bg-muted/25">
      <td className="max-w-[300px] px-6 py-5">
        <div className="flex items-center gap-3">
          <span
            className={`grid size-10 shrink-0 place-items-center rounded-[14px] text-sm font-semibold ${index % 3 === 0 ? "bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-300" : index % 3 === 1 ? "bg-violet-50 text-violet-600 dark:bg-violet-950/40 dark:text-violet-300" : "bg-orange-50 text-orange-600 dark:bg-orange-950/40 dark:text-orange-300"}`}
          >
            {destinationHost(link.originalUrl).slice(0, 1).toUpperCase()}
          </span>
          <div className="min-w-0">
            <a
              href={publicLink(link.shortCode)}
              target="_blank"
              rel="noopener noreferrer"
              className="block truncate text-sm font-medium text-blue-600 hover:underline dark:text-blue-300"
            >
              /{link.shortCode}
            </a>
            <a
              href={link.originalUrl}
              target="_blank"
              rel="noopener noreferrer"
              title={link.originalUrl}
              className="mt-1 block truncate text-xs text-muted-foreground hover:text-foreground"
            >
              {destinationHost(link.originalUrl)}
              {new URL(link.originalUrl).pathname === "/"
                ? ""
                : new URL(link.originalUrl).pathname}
            </a>
          </div>
        </div>
      </td>
      <td className="px-3 py-5 text-sm font-medium tabular-nums">
        {formatNumber(link.clickCount)}
      </td>
      <td className="whitespace-nowrap px-3 py-5 text-xs text-muted-foreground">
        {formatDate(link.createdAt)}
      </td>
      <td className="px-4 py-5">
        <LinkActions
          link={link}
          copied={copied}
          onCopy={onCopy}
          onEdit={onEdit}
          onAnalytics={onAnalytics}
        />
      </td>
    </tr>
  );
}
