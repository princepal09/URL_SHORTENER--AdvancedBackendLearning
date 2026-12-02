export interface ShortLink {
  id: string;
  originalUrl: string;
  shortCode: string;
  clickCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface ClickEvent {
  id: string;
  clickedAt: string;
  country: string | null;
  referrer: string | null;
  userAgent: string | null;
}

export interface PageResult<T> {
  items: T[];
  nextCursor: string | null;
  hasMore: boolean;
}
export interface LinkUsage {
  used: number;
  freeLimit: number;
  isPro: boolean;
  remaining: number | null;
}
