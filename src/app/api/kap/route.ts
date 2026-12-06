import { NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase/server";

type KapItem = {
  id: string;
  title: string;
  summary: string | null;
  kap_url: string;
  related_symbols: string[];
  category: string | null;
  publish_date: string;
  source: "kap.org.tr" | "supabase";
};

const KAP_HEADERS = {
  Accept: "application/json",
  "User-Agent": "Mozilla/5.0 (compatible; VeriAkisBot/1.0)",
  Referer: "https://www.kap.org.tr/",
};
const MAX_KAP_AGE_MS = 90 * 24 * 60 * 60 * 1000;

function dedupeAndSort(data: KapItem[], limit: number) {
  return data
    .reduce<KapItem[]>((acc, item) => {
      const key = item.id || `${item.title}-${item.publish_date}-${item.related_symbols.join(",")}`;
      if (acc.some((row) => (row.id || `${row.title}-${row.publish_date}-${row.related_symbols.join(",")}`) === key)) return acc;
      acc.push(item);
      return acc;
    }, [])
    .sort((a, b) => b.publish_date.localeCompare(a.publish_date))
    .slice(0, limit);
}

function toIsoDate(value: unknown): string | null {
  if (typeof value !== "string" && typeof value !== "number") return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString();
}

function normalizeKapPayload(payload: unknown, symbols: string[], limit: number): KapItem[] {
  const value = payload as { data?: unknown[]; items?: unknown[] };
  const list = Array.isArray(payload)
    ? payload
    : Array.isArray(value?.data)
      ? value.data
      : Array.isArray(value?.items)
        ? value.items
        : [];
  const cutoff = Date.now() - MAX_KAP_AGE_MS;
  const now = Date.now();

  const normalized = list.reduce<KapItem[]>((acc, raw) => {
    if (!raw || typeof raw !== "object") return acc;
    const item = raw as Record<string, unknown>;
    const code = String(item.companyCode ?? item.stockCode ?? item.symbol ?? item.ticker ?? "").trim().toUpperCase();
    if (!code || !symbols.includes(code)) return acc;

    const disclosureId = String(item.disclosureIndex ?? item.id ?? item.oid ?? item.uuid ?? "").trim();
    const title = String(item.title ?? item.headline ?? item.subject ?? "").trim();
    const publishDate = toIsoDate(item.publishDate ?? item.date ?? item.createdAt ?? item.createdDate);
    if (!title || !publishDate) return acc;
    const publishedAt = Date.parse(publishDate);
    if (publishedAt < cutoff || publishedAt > now) return acc;

    const kapUrl = String(item.url ?? item.disclosureUrl ?? "").trim()
      || (disclosureId ? `https://www.kap.org.tr/tr/Bildirim/${disclosureId}` : "https://www.kap.org.tr/tr/bildirim-sorgu");
    acc.push({
      id: disclosureId || `${code}-${title}-${publishDate}`,
      title,
      summary: typeof item.summary === "string"
        ? item.summary
        : typeof item.description === "string"
          ? item.description
          : null,
      kap_url: kapUrl,
      related_symbols: [code],
      category: typeof item.category === "string"
        ? item.category
        : typeof item.disclosureClass === "string"
          ? item.disclosureClass
          : "KAP",
      publish_date: publishDate,
      source: "kap.org.tr",
    });
    return acc;
  }, []);

  return dedupeAndSort(normalized, limit);
}

async function fetchKapOrgDisclosures(symbols: string[], limit: number) {
  const stockCodes = symbols.join(",");
  const urls = [
    `https://www.kap.org.tr/tr/api/disclosures/index?stockCodes=${encodeURIComponent(stockCodes)}`,
    `https://www.kap.org.tr/tr/api/disclosures?stockCodes=${encodeURIComponent(stockCodes)}`,
    "https://www.kap.org.tr/tr/api/disclosures/index",
    "https://www.kap.org.tr/tr/api/disclosures",
  ];

  for (const url of urls) {
    try {
      const response = await fetch(url, {
        method: "GET",
        headers: KAP_HEADERS,
        cache: "no-store",
        signal: AbortSignal.timeout(6000),
      });
      if (!response.ok) continue;

      const normalized = normalizeKapPayload(await response.json(), symbols, limit);
      if (normalized.length) return normalized;
    } catch {
      // Try the next official endpoint when this one is unavailable.
    }
  }

  return null;
}

export async function GET(request: Request) {
  const searchParams = new URL(request.url).searchParams;
  const symbols = Array.from(new Set((searchParams.get("symbols") ?? searchParams.get("symbol") ?? "")
    .split(",")
    .map((symbol) => symbol.trim().toUpperCase())
    .filter(Boolean)));
  if (!symbols.length) {
    return NextResponse.json({ data: [], error: "symbol veya symbols gerekli." }, { status: 400 });
  }

  const limit = symbols.length === 1 ? 20 : 120;
  const kapOrgData = await fetchKapOrgDisclosures(symbols, limit);
  if (kapOrgData?.length) {
    return NextResponse.json(
      { data: kapOrgData },
      { headers: { "Cache-Control": "no-store, no-cache, max-age=0" } },
    );
  }

  const supabase = await getSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ data: [], error: "KAP verisi şu anda alınamıyor." }, { status: 503 });
  }

  let query = supabase
    .from("kap_notifications")
    .select("id, title, summary, kap_url, related_symbols, category, publish_date")
    .gte("publish_date", new Date(Date.now() - MAX_KAP_AGE_MS).toISOString())
    .lte("publish_date", new Date().toISOString())
    .order("publish_date", { ascending: false });
  query = symbols.length === 1
    ? query.contains("related_symbols", symbols)
    : query.overlaps("related_symbols", symbols);

  const { data, error } = await query.limit(limit);
  if (error) {
    console.error("KAP verisi alınamadı.", error);
    return NextResponse.json({ data: [], error: "KAP verisi şu anda alınamıyor." }, { status: 503 });
  }

  const supabaseData: KapItem[] = (data ?? []).map((item) => ({
    id: String(item.id),
    title: item.title,
    summary: item.summary,
    kap_url: item.kap_url,
    related_symbols: item.related_symbols,
    category: item.category,
    publish_date: item.publish_date,
    source: "supabase",
  }));
  const recentData = supabaseData.filter((item) => {
    const date = Date.parse(item.publish_date);
    return Number.isFinite(date) && date <= Date.now() && date >= Date.now() - MAX_KAP_AGE_MS;
  });

  return NextResponse.json(
    { data: dedupeAndSort(recentData, limit) },
    { headers: { "Cache-Control": "private, max-age=120, stale-while-revalidate=300" } },
  );
}
