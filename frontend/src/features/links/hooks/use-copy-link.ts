"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { publicLink } from "../links.utils";
import type { ShortLink } from "../links.types";

export function useCopyLink() {
  const [copiedLinkId, setCopiedLinkId] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  async function copyLink(link: ShortLink) {
    try {
      await navigator.clipboard.writeText(publicLink(link.shortCode));
      setCopiedLinkId(link.id);
      toast.success("Link copied. Share something good!");
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopiedLinkId(null), 2000);
    } catch {
      toast.error(
        "Couldn't copy the link. Select and copy the short URL instead.",
      );
    }
  }

  return { copiedLinkId, copyLink };
}
