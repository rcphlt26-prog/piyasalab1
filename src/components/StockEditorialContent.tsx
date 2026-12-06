import Link from "next/link";
import { ExternalLink } from "lucide-react";
import type { StockEntry } from "@/data/marketSymbols";
import { hasPublishableStockContent, type StockEditorialContent as EditorialContent } from "@/lib/stockEditorialContent";
import { formatNumber } from "@/lib/utils";

type FinancialSummary = {
  year: number;
  quarter: number;
  revenue: number;
  net_profit: number;
  ebitda: number | null;
  total_debt: number | null;
  updated_at: string;
};

type DividendNotice = {
  id: string;
  title: string;
  kap_url: string;
  publish_date: string;
};

function formatAmount(value: number | null) {
  return typeof value === "number" && Number.isFinite(value)
    ? formatNumber(value, 0)
    : null;
}

function periodLabel(year: number, storedQuarter: number) {
  const quarter = storedQuarter % 3 === 0 ? storedQuarter / 3 : storedQuarter;
  return Number.isInteger(quarter) && quarter >= 1 && quarter <= 4
    ? `${year} ${quarter}. çeyrek`
    : String(year);
}

function isDate(value: string) {
  const date = new Date(value);
  return Number.isFinite(date.getTime()) ? date.toLocaleDateString("tr-TR") : null;
}

export function StockEditorialContent({
  name,
  sector,
  content,
  financialSummary,
  dividendNotices,
  peers,
}: {
  name: string;
  sector: string | null;
  content: EditorialContent | null;
  financialSummary: FinancialSummary | null;
  dividendNotices: DividendNotice[];
  peers: StockEntry[];
}) {
  const publishableContent = hasPublishableStockContent(content) ? content : null;

  return (
    <section className="section-card space-y-6" aria-labelledby="stock-editorial-title">
      <div>
        <p className="app-muted text-xs font-semibold uppercase tracking-wide">Şirket bilgileri</p>
        <h2 id="stock-editorial-title" className="app-text mt-1 text-xl font-bold">{name} hakkında</h2>
        {sector ? <p className="app-muted mt-1 text-sm">Sektör: {sector}</p> : null}
      </div>

      {publishableContent ? (
        <div className="space-y-4">
          <div>
            <h3 className="app-text text-base font-semibold">Şirket tanıtımı</h3>
            <p className="app-text-secondary mt-1 text-sm leading-6">{publishableContent.introduction}</p>
          </div>
          <div>
            <h3 className="app-text text-base font-semibold">Sektör ve konum</h3>
            <p className="app-text-secondary mt-1 text-sm leading-6">{publishableContent.sectorOverview}</p>
          </div>
          <div>
            <h3 className="app-text text-base font-semibold">Faaliyet alanı</h3>
            <p className="app-text-secondary mt-1 text-sm leading-6">{publishableContent.businessActivity}</p>
          </div>
        </div>
      ) : null}

      {financialSummary ? (
        <div className="app-border border-t pt-4">
          <h3 className="app-text text-base font-semibold">Son finansal tablo</h3>
          <p className="app-muted mt-1 text-xs">
            {periodLabel(financialSummary.year, financialSummary.quarter)}
            {isDate(financialSummary.updated_at) ? ` · Kayıt tarihi: ${isDate(financialSummary.updated_at)}` : ""}
          </p>
          <dl className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              ["Hasılat", formatAmount(financialSummary.revenue)],
              ["Net kâr", formatAmount(financialSummary.net_profit)],
              ["FAVÖK", formatAmount(financialSummary.ebitda)],
              ["Toplam borç", formatAmount(financialSummary.total_debt)],
            ].map(([label, value]) => value !== null ? (
              <div key={label} className="app-surface-2 rounded-lg p-3">
                <dt className="app-muted text-xs">{label}</dt>
                <dd className="app-text mt-1 text-sm font-semibold tabular-nums">{value}</dd>
              </div>
            ) : null)}
          </dl>
          <p className="app-muted mt-2 text-[11px]">Tutarlar kaynak kaydındaki birimle gösterilir.</p>
        </div>
      ) : null}

      {dividendNotices.length ? (
        <div className="app-border border-t pt-4">
          <h3 className="app-text text-base font-semibold">Temettüyle ilgili KAP bildirimleri</h3>
          <ul className="mt-2 space-y-2">
            {dividendNotices.map((notice) => (
              <li key={notice.id}>
                <a href={notice.kap_url} target="_blank" rel="noopener noreferrer" className="app-text-secondary inline-flex items-start gap-1.5 text-sm hover:text-primary">
                  <span>{notice.title}{isDate(notice.publish_date) ? ` · ${isDate(notice.publish_date)}` : ""}</span>
                  <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {peers.length ? (
        <div className="app-border border-t pt-4">
          <h3 className="app-text text-base font-semibold">Sektör akranları</h3>
          <ul className="mt-2 flex flex-wrap gap-2">
            {peers.map((peer) => (
              <li key={peer.ticker}>
                <Link href={`/hisse/${encodeURIComponent(peer.ticker)}`} className="app-surface-2 app-border app-text inline-flex flex-col rounded-lg border px-3 py-2 text-sm font-semibold hover:border-primary">
                  <span>{peer.ticker}</span>
                  <span className="app-muted text-xs font-normal">{peer.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
