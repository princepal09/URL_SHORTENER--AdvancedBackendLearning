"use client";
import { BarChart3, Check, Copy, ExternalLink, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { publicLink } from "../links.utils";
import type { ShortLink } from "../links.types";

export interface LinkActionsProps {
  link: ShortLink;
  copied: boolean;
  onCopy: (link: ShortLink) => Promise<void>;
  onEdit: (link: ShortLink) => void;
  onAnalytics: (link: ShortLink) => void;
}

export function LinkActions({
  link,
  copied,
  onCopy,
  onEdit,
  onAnalytics,
}: LinkActionsProps) {
  return (
    <div className="flex shrink-0 justify-end gap-0.5 max-sm:[&_button]:size-11 max-sm:[&_a]:size-11">
      <Button
        variant="ghost"
        size="icon-sm"
        className="rounded-lg text-muted-foreground hover:text-primary"
        aria-label={`Copy /${link.shortCode}`}
        title="Copy link"
        onClick={() => void onCopy(link)}
      >
        {copied ? <Check /> : <Copy />}
      </Button>
      <Button
        variant="ghost"
        size="icon-sm"
        className="rounded-lg text-muted-foreground hover:text-primary"
        aria-label={`Edit /${link.shortCode}`}
        title="Edit destination"
        onClick={() => onEdit(link)}
      >
        <Pencil />
      </Button>
      <Button
        variant="ghost"
        size="icon-sm"
        className="rounded-lg text-muted-foreground hover:text-primary"
        aria-label={`Analytics for /${link.shortCode}`}
        title="View analytics"
        onClick={() => onAnalytics(link)}
      >
        <BarChart3 />
      </Button>
      <a
        href={publicLink(link.shortCode)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Open /${link.shortCode}`}
        title="Open short link"
        className="grid size-7 place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-primary"
      >
        <ExternalLink size={14} />
      </a>
    </div>
  );
}
