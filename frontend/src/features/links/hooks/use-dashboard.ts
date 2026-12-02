"use client";

import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { authErrorMessage } from "@/features/auth/auth.api";
import { useAuthStore } from "@/features/auth/auth.store";
import { useAuthError } from "@/features/auth/hooks/use-auth-error";
import { getCurrentUser, getLinks, getUsage } from "../links.api";
import type { LinkUsage, PageResult, ShortLink } from "../links.types";

// Owns server data and pagination. Forms and dialogs keep their own UI state.
export function useDashboard() {
  const user = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);
  const handleAuthError = useAuthError();
  const [links, setLinks] = useState<ShortLink[]>([]);
  const [page, setPage] = useState<PageResult<ShortLink> | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [usage, setUsage] = useState<LinkUsage | null>(null);

  const refresh = useCallback(
    async (signal?: AbortSignal) => {
      setLoading(true);
      setError("");
      try {
        const [profile, result, allowance] = await Promise.all([
          getCurrentUser(signal),
          getLinks(null, signal),
          getUsage(signal),
        ]);
        if (signal?.aborted) return;
        setUser(profile);
        setLinks(result.items);
        setPage(result);
        setUsage(allowance);
      } catch (error) {
        if (axios.isCancel(error) || signal?.aborted) return;
        if (!handleAuthError(error)) setError(authErrorMessage(error));
      } finally {
        if (!signal?.aborted) setLoading(false);
      }
    },
    [handleAuthError, setUser],
  );

  useEffect(() => {
    const controller = new AbortController();
    void refresh(controller.signal);
    return () => controller.abort();
  }, [refresh]);

  async function loadMore() {
    if (!page?.nextCursor || loadingMore) return;
    setLoadingMore(true);
    try {
      const result = await getLinks(page.nextCursor);
      setLinks((previous) => {
        const seen = new Set(previous.map((link) => link.id));
        return [
          ...previous,
          ...result.items.filter((link) => !seen.has(link.id)),
        ];
      });
      setPage(result);
    } catch (error) {
      if (!handleAuthError(error)) toast.error(authErrorMessage(error));
    } finally {
      setLoadingMore(false);
    }
  }

  function addLink(link: ShortLink) {
    setUsage((previous) =>
      previous
        ? {
            ...previous,
            used: previous.used + 1,
            remaining: previous.isPro
              ? null
              : Math.max(0, previous.freeLimit - previous.used - 1),
          }
        : previous,
    );
    setLinks((previous) => [
      link,
      ...previous.filter((item) => item.id !== link.id),
    ]);
  }

  function replaceLink(updated: ShortLink) {
    setLinks((previous) =>
      previous.map((link) => (link.id === updated.id ? updated : link)),
    );
  }

  function activatePro() {
    if (user) setUser({ ...user, isPro: true });
    setUsage((previous) =>
      previous ? { ...previous, isPro: true, remaining: null } : previous,
    );
  }

  return {
    user,
    links,
    loading,
    loadingMore,
    error,
    hasMore: page?.hasMore ?? false,
    refresh,
    loadMore,
    addLink,
    replaceLink,
    usage,
    activatePro,
  };
}
