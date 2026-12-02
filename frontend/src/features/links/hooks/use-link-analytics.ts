"use client";
import { useEffect, useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { authErrorMessage } from "@/features/auth/auth.api";
import { getAnalytics } from "../links.api";
import type { ClickEvent, PageResult } from "../links.types";

export function useLinkAnalytics(linkId: string) {
  const router = useRouter();
  const [events, setEvents] = useState<ClickEvent[]>([]);
  const [page, setPage] = useState<PageResult<ClickEvent> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    getAnalytics(linkId, null, controller.signal)
      .then((result) => {
        setEvents(result.items);
        setPage(result);
        setError("");
      })
      .catch((err) => {
        if (axios.isCancel(err)) return;
        if (axios.isAxiosError(err) && err.response?.status === 401)
          router.replace("/login?next=/dashboard");
        else setError(authErrorMessage(err));
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [linkId, retry, router]);
  async function more() {
    if (!page?.nextCursor || loading) return;
    setLoading(true);
    try {
      const result = await getAnalytics(linkId, page.nextCursor);
      setEvents((previous) => [...previous, ...result.items]);
      setPage(result);
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 401)
        router.replace("/login?next=/dashboard");
      else toast.error(authErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }
  const countries = events.reduce<Record<string, number>>((all, event) => {
    const country = event.country || "Unknown";
    all[country] = (all[country] || 0) + 1;
    return all;
  }, {});
  return {
    events,
    page,
    loading,
    error,
    countries,
    more,
    retry: () => {
      setLoading(true);
      setRetry((value) => value + 1);
    },
  };
}
