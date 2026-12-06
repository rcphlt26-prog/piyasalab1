import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AssetDetailClient } from "@/components/AssetDetailClient";
import { SpkBanner } from "@/components/SpkBanner";
import { Footer } from "@/components/Footer";
import { StockEditorialContent } from "@/components/StockEditorialContent";
import { getMarketPriceMeta, marketSymbolByCode, normalizeSectorName, stockByTicker, stockDirectory } from "@/data/marketSymbols";
import { getMarketQuote } from "@/lib/marketQuotes";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { getStockEditorialContent, hasPublishableStockContent } from "@/lib/stockEditorialContent";

export const revalidate = 30;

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

const isStockAsset = (ticker: string) => {
  const market = marketSymbolByCode.get(ticker);
  return market ? market.category === "hisse" : stockByTicker.has(ticker);
};

async function getStockEditorialData(ticker: string) {
  const supabase = await getSupabaseServerClient();
  if (!supabase) return { financialSummary: null, dividendNotices: [] };

  const currentYear = new Date().getFullYear();
  const dividendStartDate = new Date();
  dividendStartDate.setFullYear(dividendStartDate.getFullYear() - 5);
  const [statementResult, kapResult] = await Promise.all([
    supabase
      .from("financial_statements")
      .select("year, quarter, revenue, net_profit, ebitda, total_debt, updated_at")
      .eq("symbol", ticker)
      .gte("year", currentYear - 2)
      .lte("year", currentYear)
      .order("year", { ascending: false })
      .order("quarter", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from("kap_notifications")
      .select("id, title, kap_url, publish_date, category")
      .contains("related_symbols", [ticker])
      .gte("publish_date", dividendStartDate.toISOString())
      .lte("publish_date", new Date().toISOString())
      .order("publish_date", { ascending: false })
      .limit(100),
  ]);

  if (statementResult.error) {
    console.error(`Finansal tablo özeti alınamadı (${ticker}).`, statementResult.error);
  }
  if (kapResult.error) {
    console.error(`Temettü KAP bildirimleri alınamadı (${ticker}).`, kapResult.error);
  }

  const kapRows = kapResult.error ? [] : kapResult.data ?? [];
  const dividendNotices: DividendNotice[] = kapRows
    .filter((notice) => /temettü|kâr payı|kar payı/i.test(`${notice.category ?? ""} ${notice.title}`))
    .slice(0, 10)
    .map(({ id, title, kap_url, publish_date }) => ({ id, title, kap_url, publish_date }));

  return {
    financialSummary: statementResult.error ? null : statementResult.data as FinancialSummary | null,
    dividendNotices,
  };
}

export async function generateMetadata({ params }: { params: Promise<{ symbol: string }> }): Promise<Metadata> {
  const { symbol } = await params;
  const ticker = decodeURIComponent(symbol).toUpperCase();
  const name = stockByTicker.get(ticker)?.name ?? marketSymbolByCode.get(ticker)?.label ?? ticker;
  const stock = isStockAsset(ticker);
  const editorialContent = stock ? await getStockEditorialContent(ticker) : null;
  const publishableEditorialContent = hasPublishableStockContent(editorialContent) ? editorialContent : null;
  // Hisse olmayan varlıklar (döviz, emtia, kripto) için kanonik adres /varlik/ sayfasıdır.
  const canonical = `https://www.veriakis.com/${stock ? "hisse" : "varlik"}/${encodeURIComponent(ticker)}`;
  const title = stock ? `${ticker} Hisse Fiyatı, Grafik ve Finansal Tablolar` : `${name} Gecikmeli Fiyatı ve Grafik`;
  const socialTitle = `${title} | VeriAkış`;
  const description = stock && publishableEditorialContent
    ? publishableEditorialContent.introduction.trim().replace(/\s+/g, " ").slice(0, 160)
    : stock
    ? `${name} (${ticker}) hisse fiyatı, tarihsel fiyat grafiği, finansal tablo verileri ve KAP bildirimleri VeriAkış'ta. Fiyatlar gecikmeli olabilir.`
    : `${name} (${ticker}) gecikmeli fiyatı ve tarihsel fiyat grafiği VeriAkış'ta. Yatırım yapmadan önce araştır.`;
  return {
    title,
    description,
    robots: { index: stock && Boolean(publishableEditorialContent), follow: true },
    alternates: { canonical },
    openGraph: { title: socialTitle, description, type: "article", url: canonical, images: [{ url: `/api/og?ticker=${encodeURIComponent(ticker)}`, width: 1200, height: 630, alt: `${ticker} VeriAkış piyasa kartı` }] },
    twitter: { card: "summary_large_image", title: socialTitle, description, images: [`/api/og?ticker=${encodeURIComponent(ticker)}`] },
  };
}

export default async function StockPage({ params }: { params: Promise<{ symbol: string }> }) {
  const { symbol } = await params;
  const ticker = decodeURIComponent(symbol).toUpperCase();
  const entry = stockByTicker.get(ticker) ?? null;
  const market = marketSymbolByCode.get(ticker) ?? null;
  if (!entry && !market) notFound();

  const stock = isStockAsset(ticker);
  const category = stock && getMarketPriceMeta(market).currency === "TRY" ? "Borsa İstanbul" : stock ? "Hisse Senedi" : "Piyasa Varlığı";
  const canonical = `https://www.veriakis.com/${stock ? "hisse" : "varlik"}/${encodeURIComponent(ticker)}`;
  const jsonLd = { "@context": "https://schema.org", "@type": "FinancialProduct", name: market?.label ?? entry?.name ?? ticker, tickerSymbol: ticker, category, url: canonical };
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Ana Sayfa", item: "https://www.veriakis.com/" },
      { "@type": "ListItem", position: 2, name: entry?.name ?? ticker, item: canonical },
    ],
  };
  const editorialContent = stock ? await getStockEditorialContent(ticker) : null;
  const [initialQuote, editorialData] = await Promise.all([
    getMarketQuote(ticker).catch((error) => {
      console.error(`Hisse fiyatı sunucuda alınamadı (${ticker}).`, error);
      return null;
    }),
    stock ? getStockEditorialData(ticker) : Promise.resolve({ financialSummary: null, dividendNotices: [] }),
  ]);
  const sector = entry?.sector ? normalizeSectorName(entry.sector) : null;
  const peers = entry
    ? stockDirectory
        .filter((item) => item.category === entry.category && normalizeSectorName(item.sector) === sector && item.ticker !== ticker)
        .slice(0, 6)
    : [];
  const name = entry?.name ?? market?.label ?? ticker;

  return (
    <main className="app-bg min-h-screen">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      {stock ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} /> : null}
      <SpkBanner />
      {stock ? (
        <div className="mx-auto max-w-5xl px-4 pt-6">
          <StockEditorialContent
            name={name}
            sector={sector}
            content={editorialContent}
            financialSummary={editorialData.financialSummary}
            dividendNotices={editorialData.dividendNotices}
            peers={peers}
          />
        </div>
      ) : null}
      <AssetDetailClient ticker={ticker} entry={entry} market={market} initialQuote={initialQuote} />
      <Footer />
    </main>
  );
}
