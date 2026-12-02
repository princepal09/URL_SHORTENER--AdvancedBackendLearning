import { api } from "@/lib/axios";
import type { AuthUser } from "@/features/auth/auth.types";
import type {
  ClickEvent,
  PageResult,
  ShortLink,
  LinkUsage,
} from "./links.types";

const dashboardApi = api;

export async function getUsage(signal?: AbortSignal) {
  const response = await dashboardApi.get<{ data: LinkUsage }>("/url/usage", {
    signal,
  });
  return response.data.data;
}

export async function getCurrentUser(signal?: AbortSignal) {
  const response = await dashboardApi.get<{ data: AuthUser }>("/auth/me", {
    signal,
  });
  return response.data.data;
}

export async function getLinks(cursor?: string | null, signal?: AbortSignal) {
  const response = await dashboardApi.get<{ data: PageResult<ShortLink> }>(
    "/url",
    { params: { limit: 20, ...(cursor ? { cursor } : {}) }, signal },
  );
  return response.data.data;
}

export async function createLink(originalUrl: string) {
  const response = await dashboardApi.post<{ data: ShortLink }>("/url", {
    originalUrl,
  });
  return response.data.data;
}

export async function updateLink(shortCode: string, originalUrl: string) {
  const response = await dashboardApi.patch<{ data: ShortLink }>(
    `/url/${encodeURIComponent(shortCode)}`,
    { updatedOriginalUrl: originalUrl },
  );
  return response.data.data;
}

export async function getAnalytics(
  id: string,
  cursor?: string | null,
  signal?: AbortSignal,
) {
  const response = await dashboardApi.get<{ data: PageResult<ClickEvent> }>(
    `/url/${encodeURIComponent(id)}/analytics`,
    { params: { limit: 50, ...(cursor ? { cursor } : {}) }, signal },
  );
  return response.data.data;
}
