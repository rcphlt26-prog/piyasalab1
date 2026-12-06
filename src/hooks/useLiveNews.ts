"use client";

import useSWR from "swr";
import type { NewsItem } from "@/data/newsData";
import { fetchNews } from "@/lib/supabase/data";

type NewsSource = "google" | "supabase" | "none";
type LiveNewsResult = { items: NewsItem[]; source: NewsSource };
const MAX_NEWS_AGE_MS = 30 * 24 * 60 * 60 * 1000;

function recentNews(items: NewsItem[]): NewsItem[] {
  const now = Date.now();
  const cutoff = now - MAX_NEWS_AGE_MS;
  return items.filter((item) => {
    const publishedAt = Date.parse(item.date);
    return Number.isFinite(publishedAt) && publishedAt >= cutoff && publishedAt <= now;
  });
}

async function fetchLiveNews(): Promise<LiveNewsResult> {
  try {
    const response = await fetch("/api/cron/fetch-news", { cache: "no-store" });
    const payload = (await response.json()) as { items?: NewsItem[] };
    const items = recentNews(payload.items ?? []);
    if (response.ok && items.length) return { items, source: "google" };
  } catch {
    // Canlı RSS akışı geçici olarak erişilemezse bir sonraki kaynağa düş.
  }

  const storedNews = recentNews(await fetchNews() ?? []);
  if (storedNews?.length) return { items: storedNews, source: "supabase" };

  return { items: [], source: "none" };
}

export function useLiveNews() {
  const { data, error, isLoading } = useSWR<LiveNewsResult>("live-news", fetchLiveNews, {
    refreshInterval: 120_000,
    dedupingInterval: 30_000,
    focusThrottleInterval: 30_000,
    revalidateOnReconnect: true,
  });

  return {
    items: data?.items ?? [],
    source: data?.source ?? "none",
    error,
    isLoading,
  };
}
