"use client";

import { useEffect, useMemo, useState } from "react";
import { RefreshCw, TrendingDown, TrendingUp } from "lucide-react";
import { formatNumber } from "@/lib/utils";
import { Skeleton } from "@/components/ui/Skeleton";

type FinancialStatement = {
  year: number;
  quarter: number;
  net_profit: number | null;
  revenue: number | null;
  ebitda: number | null;
  total_debt: number | null;
  pe_ratio: number | null;
  pb_ratio: number | null;
  equity?: number | null;
};

type FundamentalsApiResponse = {
  symbol: string;
  fk: number | null;
  pddd: number | null;
  roe: number | null;
  temettuVerimi: number | null;
  piyasaDegeri: number | null;
  kaynakTarih?: string;
  error?: string;
};

function TrendIcon({ positive }: { positive: boolean }) {
  return positive ? <TrendingUp className="h-4 w-4 text-bull" aria-hidden="true" /> : <TrendingDown className="h-4 w-4 text-bear" aria-hidden="true" />;
}

const amount = (value: number | null | undefined) =>
  typeof value === "number" && Number.isFinite(value) ? formatNumber(value, 0) : null;

function formatMarketCapTry(value: number | null) {
  if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) return null;
  const tr = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 1, minimumFractionDigits: 1 });
  if (value >= 1_000_000_000_000) return `${tr.format(value / 1_000_000_000_000)} Trilyon ₺`;
  if (value >= 1_000_000_000) return `${tr.format(value / 1_000_000_000)} Milyar ₺`;
  if (value >= 1_000_000) return `${tr.format(value / 1_000_000)} Milyon ₺`;
  return `${new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 0 }).format(value)} ₺`;
}

function formatSourceDate(iso?: string) {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleString("tr-TR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function StockInsightCard({ statements, loading, ticker }: { ticker: string; statements: FinancialStatement[]; loading: boolean }) {
  const [apiFundamentals, setApiFundamentals] = useState<FundamentalsApiResponse | null>(null);
  const [fundamentalsLoading, setFundamentalsLoading] = useState(true);
  const [fundamentalsError, setFundamentalsError] = useState<string | null>(null);
  const [retryTick, setRetryTick] = useState(0);

  useEffect(() => {
    let cancelled = false;

    void fetch(`/api/fundamentals/${encodeURIComponent(ticker)}`, { cache: "no-store" })
      .then(async (response) => {
        const payload = (await response.json().catch(() => ({}))) as FundamentalsApiResponse;
        if (!response.ok) throw new Error(payload.error ?? "Piyasa verisi şu anda alınamıyor.");
        return payload;
      })
      .then((payload) => {
        if (!cancelled) {
          setApiFundamentals(payload);
          setFundamentalsError(null);
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setApiFundamentals(null);
          setFundamentalsError(error instanceof Error ? error.message : "Piyasa verisi şu anda alınamıyor.");
        }
      })
      .finally(() => {
        if (!cancelled) setFundamentalsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [ticker, retryTick]);

  const latest = statements[statements.length - 1];
  const previous = statements.length > 1 ? statements[statements.length - 2] : null;
  const metrics = useMemo<Array<[string, string | null]>>(() => [
    ["F/K", typeof apiFundamentals?.fk === "number" && Number.isFinite(apiFundamentals.fk) ? formatNumber(apiFundamentals.fk, 1) : null],
    ["PD/DD", typeof apiFundamentals?.pddd === "number" && Number.isFinite(apiFundamentals.pddd) ? formatNumber(apiFundamentals.pddd, 2) : null],
    ["Piyasa değeri", formatMarketCapTry(apiFundamentals?.piyasaDegeri ?? null)],
    ["FAVÖK", amount(latest?.ebitda)],
    ["Net kâr", amount(latest?.net_profit)],
    ["Ciro", amount(latest?.revenue)],
    ["Borç", amount(latest?.total_debt)],
    ["Özsermaye", amount(latest?.equity)],
    ["Temettü verimi", typeof apiFundamentals?.temettuVerimi === "number" && Number.isFinite(apiFundamentals.temettuVerimi) ? `%${formatNumber(apiFundamentals.temettuVerimi, 1)}` : null],
    ["ROE", typeof apiFundamentals?.roe === "number" && Number.isFinite(apiFundamentals.roe) ? `%${formatNumber(apiFundamentals.roe, 1)}` : null],
  ], [apiFundamentals, latest]);

  const profitChange = latest?.net_profit != null && previous?.net_profit != null && previous.net_profit !== 0
    ? ((latest.net_profit - previous.net_profit) / Math.abs(previous.net_profit)) * 100
    : null;
  const revenueChange = latest?.revenue != null && previous?.revenue != null && previous.revenue !== 0
    ? ((latest.revenue - previous.revenue) / Math.abs(previous.revenue)) * 100
    : null;
  const trends = [
    { label: "Net kâr değişimi", value: profitChange },
    { label: "Hasılat değişimi", value: revenueChange },
  ].filter((item): item is { label: string; value: number } => item.value !== null && Number.isFinite(item.value));
  const availableMetrics = metrics.filter((metric): metric is [string, string] => metric[1] !== null);

  if (!loading && !fundamentalsLoading && !availableMetrics.length && !fundamentalsError) return null;

  return (
    <section className="section-card" aria-labelledby="financials-title">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <h2 id="financials-title" className="app-text text-lg font-bold">Temel finansal bilgiler</h2>
        {apiFundamentals ? (
          <span className="rounded-full bg-[var(--up-bg)] px-2 py-1 text-[11px] font-semibold text-[var(--up)]">
            Yahoo Finance · Gecikmeli veri{formatSourceDate(apiFundamentals.kaynakTarih) ? ` · ${formatSourceDate(apiFundamentals.kaynakTarih)}` : ""}
          </span>
        ) : null}
        {!loading && latest ? <p className="app-muted mt-1 text-xs">Son kayıtlı dönem: {latest.year} / {latest.quarter}. çeyrek. Tutarlar kayıttaki birimle gösterilir.</p> : null}
      </div>

      {fundamentalsError ? (
        <div className="mb-4 rounded-lg border border-[var(--color-gold)] bg-[var(--color-gold)]/10 p-3 text-xs text-gold">
          <p>{fundamentalsError}</p>
          <button type="button" onClick={() => { setFundamentalsError(null); setFundamentalsLoading(true); setRetryTick((value) => value + 1); }} className="mt-2 inline-flex items-center gap-1 font-semibold text-primary">
            <RefreshCw className="h-3.5 w-3.5" /> Yeniden dene
          </button>
        </div>
      ) : null}

      {loading || fundamentalsLoading ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3" aria-busy="true">{Array.from({ length: 6 }, (_, index) => <Skeleton key={index} className="h-16 w-full" />)}</div>
      ) : availableMetrics.length ? (
        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {availableMetrics.map(([label, value]) => (
            <div key={label} className="app-surface-2 min-w-0 rounded-lg p-3">
              <dt className="app-muted text-xs">{label}</dt>
              <dd className="app-text mt-1 truncate text-base font-semibold tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      ) : null}

      {trends.length ? (
        <div className="app-border mt-4 grid gap-3 border-t pt-4 sm:grid-cols-2">
          {trends.map((item) => (
            <div key={item.label} className="flex items-start gap-2">
              <TrendIcon positive={item.value >= 0} />
              <div><p className="app-text text-sm font-semibold">{item.label}</p><p className="app-muted text-xs">%{formatNumber(item.value, 1)}</p></div>
            </div>
          ))}
        </div>
      ) : null}
    </section>
  );
}
