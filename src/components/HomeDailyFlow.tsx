"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Building2, FileText } from "lucide-react";
import { Skeleton } from "@/components/ui/Skeleton";

type KapItem = {
  id: string;
  title: string;
  summary: string | null;
  kap_url: string;
  category: string | null;
  publish_date: string;
  related_symbols?: string[];
};
type Statement = {
  symbol: string;
  year: number;
  quarter: number;
  net_profit: number | null;
  revenue: number | null;
  updated_at: string;
};

const trackedSymbols = ["THYAO", "ASELS", "GARAN", "AKBNK", "EREGL", "TUPRS", "FROTO", "TCELL", "KCHOL", "SISE"];

function isRecentKap(item: KapItem) {
  const date = Date.parse(item.publish_date);
  return Number.isFinite(date) && date <= Date.now() && date >= Date.now() - 90 * 24 * 60 * 60 * 1000;
}

function formatAmount(value: number) {
  return new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 2 }).format(value);
}

export function HomeDailyFlow() {
  const [kap, setKap] = useState<KapItem[]>([]);
  const [statements, setStatements] = useState<Statement[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const load = async (url: string) => {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`Veri isteği başarısız: ${response.status}`);
      return response.json() as Promise<{ data?: unknown[] }>;
    };

    void Promise.allSettled([
      load(`/api/kap?symbols=${trackedSymbols.join(",")}`),
      load(`/api/financial-statements?symbols=${trackedSymbols.join(",")}`),
    ]).then(([kapResult, statementResult]) => {
      if (cancelled) return;
      if (kapResult.status === "rejected") console.error("KAP akışı yüklenemedi.", kapResult.reason);
      if (statementResult.status === "rejected") console.error("Finansal tablo akışı yüklenemedi.", statementResult.reason);

      const kapItems = kapResult.status === "fulfilled" ? kapResult.value.data as KapItem[] ?? [] : [];
      const statementItems = statementResult.status === "fulfilled" ? statementResult.value.data as Statement[] ?? [] : [];
      setKap(kapItems.filter(isRecentKap).sort((a, b) => b.publish_date.localeCompare(a.publish_date)).slice(0, 6));
      setStatements(statementItems.sort((a, b) => b.updated_at.localeCompare(a.updated_at)).slice(0, 6));
    }).finally(() => {
      if (!cancelled) setLoading(false);
    });

    return () => { cancelled = true; };
  }, []);

  if (loading) {
    return <section className="section-card grid gap-4 lg:grid-cols-2" aria-busy="true"><Skeleton className="h-48 w-full" /><Skeleton className="h-48 w-full" /></section>;
  }
  if (!kap.length && !statements.length) return null;

  return (
    <section className="section-card">
      <div className="mb-4">
        <p className="app-muted text-xs font-semibold uppercase tracking-wide">Güncel kayıtlar</p>
        <h2 className="app-text mt-1 text-2xl font-bold">KAP ve finansal tablo kayıtları</h2>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        {statements.length ? (
          <div className="app-surface-2 app-border rounded-xl border p-4">
            <div className="mb-3 flex items-center gap-2">
              <Building2 className="h-4 w-4 text-primary" />
              <h3 className="app-text text-sm font-semibold">Finansal tablolar</h3>
            </div>
            {statements.map((item) => (
              <Link key={`${item.symbol}-${item.year}-${item.quarter}`} href={`/hisse/${item.symbol}`} className="app-border mb-2 block border-b pb-2 last:mb-0 last:border-0 last:pb-0">
                <div className="flex items-center justify-between">
                  <span className="app-text text-xs font-semibold">{item.symbol}</span>
                  <span className="app-muted text-[10px]">{item.year} / {item.quarter}. çeyrek</span>
                </div>
                {item.revenue != null || item.net_profit != null ? (
                  <p className="app-muted mt-1 text-[11px]">
                    {item.revenue != null ? `Ciro: ${formatAmount(item.revenue)}` : null}
                    {item.revenue != null && item.net_profit != null ? " · " : null}
                    {item.net_profit != null ? `Net kâr: ${formatAmount(item.net_profit)}` : null}
                  </p>
                ) : null}
              </Link>
            ))}
          </div>
        ) : null}
        {kap.length ? (
          <div className="app-surface-2 app-border rounded-xl border p-4">
            <div className="mb-3 flex items-center gap-2">
              <FileText className="h-4 w-4 text-primary" />
              <h3 className="app-text text-sm font-semibold">KAP bildirimleri</h3>
            </div>
            {kap.map((item) => (
              <a key={item.id} href={item.kap_url} target="_blank" rel="noreferrer" className="app-border mb-2 block border-b pb-2 last:mb-0 last:border-0 last:pb-0">
                <p className="app-text text-xs font-semibold">{item.title}</p>
                <p className="app-muted mt-1 text-[11px]">{item.category ?? "KAP"} · {new Date(item.publish_date).toLocaleDateString("tr-TR")}</p>
              </a>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}
