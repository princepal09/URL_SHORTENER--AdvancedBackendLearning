export function publicLink(shortCode: string) {
  const base = (
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1"
  ).replace(/\/$/, "");
  return `${base}/url/${encodeURIComponent(shortCode)}`;
}

export function destinationHost(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export function formatDate(date: string) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(date));
}

export const formatNumber = (value: number) => value.toLocaleString("en");
