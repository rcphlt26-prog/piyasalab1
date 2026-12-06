"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { ArrowRight, ChevronRight, ExternalLink, History, MessageCircle, Star } from "lucide-react";
import { useEffect, useState } from "react";
import { useWatchlist } from "@/hooks/useWatchlist";
import { useLiveQuote } from "@/hooks/useLiveQuotes";
import { useHistoricalPrices, type HistoricalPrice } from "@/hooks/useHistoricalPrices";
import { formatMarketPrice, formatNumber } from "@/lib/utils";
import { StockInsightCard } from "@/components/StockInsightCard";
import { StockCommunityWidget } from "@/components/StockCommunityWidget";
import { ShareButtons } from "@/components/ShareButtons";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { getMarketPriceMeta, normalizeSectorName, stockDirectory, type StockEntry, type MarketSymbol } from "@/data/marketSymbols";
import type { MarketQuote } from "@/lib/marketQuotes";

const OverlayLineChart = dynamic(() => import("@/components/ClientCharts").then((m) => m.OverlayLineChart), { ssr: false, loading: () => <Skeleton className="h-64 w-full" /> });
const PriceChart = dynamic(() => import("@/components/PriceChart").then((m) => m.PriceChart), { ssr: false, loading: () => <Skeleton className="h-[360px] w-full" /> });

type FinancialStatement = {
  id: string;
  symbol: string;
  year: number;
  quarter: number;
  net_profit: number | null;
  revenue: number | null;
  ebitda: number | null;
  total_debt: number | null;
  pe_ratio: number | null;
  pb_ratio: number | null;
  equity?: number | null;
  source?: string;
};

type KapNotification = {
  id: string;
  title: string;
  summary: string | null;
  kap_url: string;
  category: string | null;
  publish_date: string;
  source?: string;
};

type FundamentalsApiResponse = {
  symbol: string;
  fk: number | null;
  pddd: number | null;
  roe: number | null;
  temettuVerimi: number | null;
  piyasaDegeri: number | null;
  kaynakTarih?: string;
  kaynakTip?: "canli";
};

const CATEGORY_LABEL: Record<MarketSymbol["category"], string> = {
  endeks: "Endeks",
  hisse: "Hisse Senedi",
  doviz: "Döviz",
  emtia: "Emtia",
  kripto: "Kripto Para",
};

function formatUpdated(timestamp: string | undefined) {
  if (!timestamp) return null;
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleString("tr-TR", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
}

function formatMarketCapTry(value: number | null | undefined) {
  if (typeof value !== "number") return null;
  if (!Number.isFinite(value) || value <= 0) return null;
  const abs = Math.abs(value);
  const tr = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 1, minimumFractionDigits: 1 });
  if (abs >= 1_000_000_000_000) return `${tr.format(value / 1_000_000_000_000)} Trilyon ₺`;
  if (abs >= 1_000_000_000) return `${tr.format(value / 1_000_000_000)} Milyar ₺`;
  if (abs >= 1_000_000) return `${tr.format(value / 1_000_000)} Milyon ₺`;
  return `${new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 0 }).format(value)} ₺`;
}

function formatSourceBadgeDate(timestamp?: string) {
  if (!timestamp) return null;
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleString("tr-TR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
}

function formatCloseDate(timestamp: string | undefined) {
  if (!timestamp) return null;
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" });
}

function formatHistoricalCloseDate(time: HistoricalPrice["time"] | undefined) {
  if (time === undefined) return null;
  const date = typeof time === "number"
    ? new Date(time * 1000)
    : typeof time === "string"
      ? new Date(time)
      : new Date(Date.UTC(time.year, time.month - 1, time.day));
  return Number.isNaN(date.getTime()) ? null : formatCloseDate(date.toISOString());
}

export function AssetDetailClient({
  ticker,
  entry,
  market,
  initialQuote,
}: {
  ticker: string;
  entry: StockEntry | null;
  market: MarketSymbol | null;
  initialQuote: MarketQuote | null;
}) {
  const [quantity, setQuantity] = useState("1");
  const [statements, setStatements] = useState<FinancialStatement[]>([]);
  const [kapNotifications, setKapNotifications] = useState<KapNotification[]>([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [showCommunity, setShowCommunity] = useState(false);
  const [fundamentalsData, setFundamentalsData] = useState<FundamentalsApiResponse | null>(null);
  const [fundamentalsLoading, setFundamentalsLoading] = useState(true);
  const [fundamentalsError, setFundamentalsError] = useState<string | null>(null);
  const [fundamentalsRetryTick, setFundamentalsRetryTick] = useState(0);
  const { isWatched, toggle } = useWatchlist();
  const name = entry?.name ?? market?.label ?? ticker;
  const liveQuote = useLiveQuote(ticker) ?? initialQuote;
  const { data: historicalPrices, loading: historyLoading, source: historySource, meta: historyMeta } = useHistoricalPrices(ticker);
  const priceMeta = getMarketPriceMeta(market);
  const isStock = market ? market.category === "hisse" : Boolean(entry);
  const sector = entry?.sector ? normalizeSectorName(entry.sector) : "";
  const categoryLabel = market ? CATEGORY_LABEL[market.category] : entry?.category ?? "Piyasa";
  const venue = isStock && priceMeta.currency === "TRY" ? "Borsa İstanbul" : categoryLabel;
  const changePct = typeof liveQuote?.changePct === "number" && Number.isFinite(liveQuote.changePct) ? liveQuote.changePct : undefined;
  const currentPrice = typeof liveQuote?.price === "number" && Number.isFinite(liveQuote.price) && liveQuote.price > 0 ? liveQuote.price : undefined;
  const updated = formatUpdated(liveQuote?.timestamp);
  const closeDate = formatCloseDate(liveQuote?.timestamp);
  const watched = isWatched(ticker);
  const quantityValue = Math.max(0, Number(quantity) || 0);
  const watchedLabel = watched ? "İzleme listesinde" : "İzleme Listesine Ekle";

  useEffect(() => {
    if (!isStock) return;

    let cancelled = false;

    void fetch(`/api/fundamentals/${encodeURIComponent(ticker)}`, { cache: "no-store" })
      .then(async (response) => {
        const payload = (await response.json().catch(() => ({}))) as FundamentalsApiResponse & { error?: string };
        if (!response.ok) throw new Error(payload.error ?? "Piyasa verisi alınamadı, lütfen tekrar deneyin.");
        return payload;
      })
      .then((payload: FundamentalsApiResponse) => {
        if (!cancelled) setFundamentalsData(payload);
      })
      .catch((error) => {
        if (!cancelled) {
          setFundamentalsData(null);
          setFundamentalsError(error instanceof Error ? error.message : "Piyasa verisi alınamadı, lütfen tekrar deneyin.");
        }
      })
      .finally(() => {
        if (!cancelled) setFundamentalsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isStock, ticker, fundamentalsRetryTick]);

  useEffect(() => {
    if (!isStock) return;
    let cancelled = false;
    const load = async (url: string) => {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`Veri isteği başarısız: ${response.status}`);
      return response.json() as Promise<{ data?: unknown[] }>;
    };

    void Promise.allSettled([
      load(`/api/financial-statements?symbol=${encodeURIComponent(ticker)}`),
      load(`/api/kap?symbol=${encodeURIComponent(ticker)}`),
    ]).then(([financialResult, kapResult]) => {
      if (cancelled) return;
      if (financialResult.status === "rejected") console.error("Finansal tablo verisi yüklenemedi.", financialResult.reason);
      if (kapResult.status === "rejected") console.error("KAP bildirimleri yüklenemedi.", kapResult.reason);

      const currentYear = new Date().getFullYear();
      const financialItems = financialResult.status === "fulfilled" ? financialResult.value.data as FinancialStatement[] ?? [] : [];
      const kapItems = kapResult.status === "fulfilled" ? kapResult.value.data as KapNotification[] ?? [] : [];
      setStatements(financialItems
        .filter((item) => item.year >= currentYear - 5 && item.year <= currentYear && item.quarter >= 1 && item.quarter <= 4)
        .sort((a, b) => a.year - b.year || a.quarter - b.quarter)
        .slice(0, 8));
      const cutoff = Date.now() - 90 * 24 * 60 * 60 * 1000;
      setKapNotifications(kapItems
        .filter((item) => {
          const date = Date.parse(item.publish_date);
          return Number.isFinite(date) && date <= Date.now() && date >= cutoff;
        })
        .sort((a, b) => b.publish_date.localeCompare(a.publish_date))
        .slice(0, 10));
    }).finally(() => {
      if (!cancelled) setDataLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [isStock, ticker]);

  const historicalClose = historicalPrices[historicalPrices.length - 1]?.value;
  const historicalCloseDate = formatHistoricalCloseDate(historicalPrices[historicalPrices.length - 1]?.time);
  const positionPrice = currentPrice ?? (typeof historicalClose === "number" && historicalClose > 0 ? historicalClose : undefined);
  const positionValue = positionPrice === undefined ? undefined : positionPrice * quantityValue;
  const marketCap = formatMarketCapTry(fundamentalsData?.piyasaDegeri);
  const headerMetrics: Array<[string, string]> = [
    ...(typeof fundamentalsData?.fk === "number" && Number.isFinite(fundamentalsData.fk) ? [["F/K", formatNumber(fundamentalsData.fk, 1)] as [string, string]] : []),
    ...(typeof fundamentalsData?.pddd === "number" && Number.isFinite(fundamentalsData.pddd) ? [["PD/DD", formatNumber(fundamentalsData.pddd, 2)] as [string, string]] : []),
    ...(marketCap ? [["Piyasa değeri", marketCap] as [string, string]] : []),
  ];

  const financialChartData = statements.map((statement) => ({
    year: `${statement.year}/${statement.quarter}`,
    ...(statement.revenue != null ? { Ciro: statement.revenue } : {}),
    ...(statement.net_profit != null ? { "Net Kâr": statement.net_profit } : {}),
    ...(statement.total_debt != null ? { Borç: statement.total_debt } : {}),
  }));
  const chartKeys = [
    ...(financialChartData.length > 1 && financialChartData.every((point) => point.Ciro !== undefined) ? ["Ciro"] : []),
    ...(financialChartData.length > 1 && financialChartData.every((point) => point["Net Kâr"] !== undefined) ? ["Net Kâr"] : []),
    ...(financialChartData.length > 1 && financialChartData.every((point) => point.Borç !== undefined) ? ["Borç"] : []),
  ];

  const priceSummary: Array<[string, string]> = [
    ["Piyasa", venue],
    ...(sector ? [["Sektör", sector] as [string, string]] : []),
    ...(typeof historyMeta?.weekHigh52 === "number" && Number.isFinite(historyMeta.weekHigh52) && historyMeta.weekHigh52 > 0 ? [["52 hafta en yüksek", formatMarketPrice(historyMeta.weekHigh52)] as [string, string]] : []),
    ...(typeof historyMeta?.weekLow52 === "number" && Number.isFinite(historyMeta.weekLow52) && historyMeta.weekLow52 > 0 ? [["52 hafta en düşük", formatMarketPrice(historyMeta.weekLow52)] as [string, string]] : []),
  ];

  const peers = stockDirectory
    .filter((item) => normalizeSectorName(item.sector) === sector && item.ticker !== ticker && item.category !== "Global Hisseler")
    .slice(0, 6);

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-6">
      <nav aria-label="Sayfa yolu" className="app-muted flex items-center gap-1 text-sm">
        <Link href="/" className="hover:text-primary">Ana Sayfa</Link>
        <ChevronRight className="h-4 w-4" aria-hidden="true" />
        <span className="app-text">{ticker}</span>
      </nav>

      <header className="section-card">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <p className="app-muted text-xs font-semibold uppercase tracking-wide">{venue}{sector ? ` · ${sector}` : ""}</p>
            <h1 className="app-text mt-1 break-words text-2xl font-bold sm:text-3xl" style={{ fontFamily: "var(--font-display)" }}>{ticker} <span className="app-text-secondary text-lg font-medium sm:text-xl">— {name}</span></h1>
            {positionPrice !== undefined ? (
              <div className="mt-4 flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <p className="app-text text-4xl font-bold tabular-nums">{formatMarketPrice(positionPrice)} <span className="app-muted text-base font-medium">{priceMeta.currencyLabel}</span></p>
                {changePct === undefined ? null : <p className={`text-lg font-semibold tabular-nums ${changePct >= 0 ? "text-bull" : "text-bear"}`}>{changePct >= 0 ? "+" : ""}{formatNumber(changePct)}%</p>}
                <span className="rounded-full bg-[var(--color-gold)]/12 px-2 py-1 text-[11px] font-semibold text-gold">
                  {liveQuote?.observation === "daily-close" || currentPrice === undefined ? "Son kapanış" : "Gecikmeli veri"}
                </span>
              </div>
            ) : null}
            {positionPrice !== undefined ? (
              <p className="app-muted mt-2 text-xs">
                {priceMeta.unitLabel} fiyatı
                {liveQuote?.observation === "daily-close" ? (closeDate ? ` · ${closeDate}` : "") : currentPrice === undefined ? (historicalCloseDate ? ` · ${historicalCloseDate}` : "") : updated ? ` · Son işlem: ${updated}` : ""}
              </p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={() => toggle(ticker)}
            aria-pressed={watched}
            className={`inline-flex min-h-12 w-full shrink-0 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold sm:w-auto ${watched ? "app-surface-3 app-text" : "bg-[var(--color-primary-dark)] text-white hover:opacity-90"}`}
          >
            <Star className={`h-4 w-4 ${watched ? "fill-current text-gold" : ""}`} aria-hidden="true" /> {watched ? watchedLabel : `+ ${watchedLabel}`}
          </button>
        </div>
      </header>

      {isStock && (fundamentalsLoading || headerMetrics.length > 0 || fundamentalsError) ? (
        <section className="section-card" aria-labelledby="live-fundamentals-title">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <h2 id="live-fundamentals-title" className="app-text text-base font-bold">Temel oran özeti</h2>
            {fundamentalsData ? <span className="rounded-full bg-[var(--up-bg)] px-2 py-1 text-[11px] font-semibold text-[var(--up)]">Yahoo Finance · Gecikmeli veri{formatSourceBadgeDate(fundamentalsData.kaynakTarih) ? ` · ${formatSourceBadgeDate(fundamentalsData.kaynakTarih)}` : ""}</span> : null}
          </div>

          {fundamentalsError ? (
            <div className="mb-3 rounded-lg border border-[var(--color-gold)] bg-[var(--color-gold)]/10 p-3 text-xs text-gold">
              <p>{fundamentalsError}</p>
              <button type="button" onClick={() => setFundamentalsRetryTick((v) => v + 1)} className="mt-2 inline-flex items-center gap-1 font-semibold text-primary">
                Yeniden dene
              </button>
            </div>
          ) : null}

          {fundamentalsLoading ? (
            <div className="grid gap-3 sm:grid-cols-3" aria-busy="true">
              <Skeleton className="h-14 w-full" />
              <Skeleton className="h-14 w-full" />
              <Skeleton className="h-14 w-full" />
            </div>
          ) : (
            <dl className="grid gap-3 sm:grid-cols-3">
              {headerMetrics.map(([label, value]) => <div key={label} className="app-surface-2 rounded-lg p-3"><dt className="app-muted text-xs">{label}</dt><dd className="app-text mt-1 text-base font-semibold tabular-nums">{value}</dd></div>)}
            </dl>
          )}
        </section>
      ) : null}

      <section className="section-card" aria-labelledby="chart-title">
        <h2 id="chart-title" className="app-text mb-4 text-lg font-bold">{ticker} fiyat grafiği</h2>
        {historyLoading ? <Skeleton className="h-[360px] w-full" /> : historicalPrices.length > 0 ? <PriceChart data={historicalPrices} height={360} /> : <EmptyState title="Grafik verisi şu anda alınamıyor." description="Daha sonra tekrar deneyin." />}
        {historySource ? <p className="app-muted mt-2 text-right text-[11px]">Kaynak: {historySource}</p> : null}
        <dl className="app-border mt-4 grid grid-cols-2 gap-3 border-t pt-4 sm:grid-cols-4">
          {priceSummary.map(([label, value]) => (
            <div key={label} className="min-w-0"><dt className="app-muted text-xs">{label}</dt><dd className="app-text mt-0.5 truncate text-sm font-semibold tabular-nums">{value}</dd></div>
          ))}
        </dl>
      </section>

      {isStock ? <StockInsightCard ticker={ticker} statements={statements} loading={dataLoading} /> : null}

      {isStock && peers.length ? (
        <section className="section-card" aria-labelledby="peer-title">
          <h2 id="peer-title" className="app-text mb-3 text-lg font-bold">Sektörel akran kıyası</h2>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {peers.map((peer) => (
              <Link key={peer.ticker} href={`/hisse/${peer.ticker}`} className="app-surface-2 app-border rounded-lg border p-3">
                <p className="app-text text-sm font-semibold">{peer.ticker}</p>
                <p className="app-muted text-xs">{peer.name}</p>
                <p className="app-text mt-2 text-xs">Aynı sektörde karşılaştırma için detay sayfasını açın.</p>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {isStock && chartKeys.length > 0 ? (
        <section className="section-card" aria-labelledby="statement-history-title">
          <h2 id="statement-history-title" className="app-text mb-3 text-lg font-bold">Finansal tablo geçmişi</h2>
          <OverlayLineChart data={financialChartData} keys={chartKeys} />
        </section>
      ) : null}

      {priceMeta.currency !== "USD" ? (
        <section className="section-card flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between" aria-labelledby="param-cta-title">
          <div className="flex items-start gap-3">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-dark)] text-white"><History className="h-5 w-5" aria-hidden="true" /></span>
            <div>
              <h2 id="param-cta-title" className="app-text text-base font-bold">Bu hisseye geçmişte yatırım yapsaydın ne olurdu?</h2>
              <p className="app-muted mt-1 text-xs">Gerçek geçmiş kapanış fiyatlarıyla hesapla.</p>
            </div>
          </div>
          <Link href="/#param-ne-olurdu" className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-[var(--color-primary-dark)] px-5 text-sm font-semibold text-white hover:opacity-90">Geçmiş yatırımını hesapla <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
        </section>
      ) : null}

      {isStock && (dataLoading || kapNotifications.length > 0) ? (
        <section className="section-card" aria-labelledby="kap-title">
          <h2 id="kap-title" className="app-text mb-3 text-lg font-bold">KAP bildirimleri</h2>
          {dataLoading ? (
            <div className="space-y-3" aria-busy="true">{[0, 1, 2].map((key) => <Skeleton key={key} className="h-14 w-full" />)}</div>
          ) : (
            <ol className="relative ml-2 border-l border-[var(--border)] pl-4">
              {kapNotifications.slice(0, 8).map((item) => (
                <li key={item.id} className="relative pb-4 last:pb-0">
                  <span className="absolute -left-[0.64rem] top-1.5 h-2.5 w-2.5 rounded-full bg-[var(--color-primary)]" aria-hidden="true" />
                  <a href={item.kap_url} target="_blank" rel="noopener noreferrer" className="block hover:text-primary">
                    <div className="app-muted flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px]">
                      <span className="rounded-full bg-[var(--color-primary)]/10 px-2 py-0.5 font-semibold text-primary">{item.category ?? "KAP"}</span>
                      <span>{new Date(item.publish_date).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" })}</span>
                    </div>
                    <p className="app-text mt-1.5 flex items-start gap-1.5 break-words text-sm font-semibold leading-snug">{item.title}<ExternalLink className="app-muted mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" /></p>
                    {item.summary ? <p className="app-muted mt-1 line-clamp-2 text-xs">{item.summary}</p> : null}
                  </a>
                </li>
              ))}
            </ol>
          )}
        </section>
      ) : null}

      {positionPrice !== undefined ? <section className="section-card" aria-labelledby="value-title">
        <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
          <div>
            <h2 id="value-title" className="app-text text-base font-semibold">Hızlı değer hesapla</h2>
            <p className="app-muted mt-1 text-xs">Kaç {priceMeta.unitLabel.toLowerCase()} {name} tuttuğunuzu girin.</p>
          </div>
          <div className="grid grid-cols-[minmax(0,140px)_1fr] items-end gap-3 sm:min-w-[340px]">
            <label className="app-text-secondary min-w-0 text-xs">
              {priceMeta.unitLabel}
              <input type="number" min="0" step="any" value={quantity} onChange={(event) => setQuantity(event.target.value)} className="app-surface-2 app-border app-text mt-1 min-h-11 w-full rounded-lg border px-3 text-sm outline-none" />
            </label>
            <div className="app-surface-2 min-w-0 rounded-lg px-3 py-2">
              <p className="app-muted text-[11px]">Toplam değer</p>
              {positionValue !== undefined ? <p className="app-text truncate text-base font-bold tabular-nums">{formatMarketPrice(positionValue)} {priceMeta.currencyLabel}</p> : null}
            </div>
          </div>
        </div>
      </section> : null}

      {isStock ? (
        <section className="section-card" aria-labelledby="community-title">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="community-title" className="app-text inline-flex items-center gap-2 text-lg font-bold"><MessageCircle className="h-5 w-5 text-primary" aria-hidden="true" /> Forum tartışmaları</h2>
            <button type="button" onClick={() => setShowCommunity((value) => !value)} aria-expanded={showCommunity} className="app-border app-text min-h-11 rounded-lg border px-4 text-sm font-semibold">{showCommunity ? "Gizle" : "Tartışmaları göster"}</button>
          </div>
          {showCommunity ? <div className="mt-4"><StockCommunityWidget ticker={ticker} /></div> : null}
        </section>
      ) : null}

      <div className="space-y-3">
        <ShareButtons title={`${ticker} Hisse Fiyatı, Grafik ve Finansal Tablolar`} />
        <p className="app-muted text-xs leading-5">Fiyatlar gecikmeli olabilir. Temel oranlar Yahoo Finance kaynağından, finansal tablolar ve KAP bildirimleri kayıtlı kaynaklardan alınır; veri yoksa ilgili değer gösterilmez. Bu sayfa yatırım tavsiyesi değildir.</p>
      </div>
    </div>
  );
}
