import { readdir } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { guideArticles } from "@/data/guideArticles";
import { stockByTicker } from "@/data/marketSymbols";
import { getStockEditorialContent, hasPublishableStockContent } from "@/lib/stockEditorialContent";

export const dynamic = "force-dynamic";
export const revalidate = 3600;

const BASE_URL = "https://www.veriakis.com";

type SitemapEntry = {
  url: string;
  lastModified?: string;
  changeFrequency?: "daily" | "weekly" | "monthly" | "yearly";
  priority?: number;
};

function escapeXml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const urls: SitemapEntry[] = [
    { url: "", changeFrequency: "daily", priority: 1.0 },
    { url: "/rehber", changeFrequency: "weekly", priority: 0.9 },
    { url: "/hesaplayicilar", changeFrequency: "weekly", priority: 0.85 },
    { url: "/hesaplayicilar/bilesik-getiri", changeFrequency: "monthly", priority: 0.8 },
    { url: "/hesaplayicilar/hisse-vs-altin", changeFrequency: "monthly", priority: 0.8 },
    { url: "/hesaplayicilar/maliyet-ortalamasi", changeFrequency: "monthly", priority: 0.8 },
    { url: "/hesaplayicilar/temettu-getirisi", changeFrequency: "monthly", priority: 0.8 },
    { url: "/oyunlar", changeFrequency: "weekly", priority: 0.75 },
    { url: "/hakkimizda-veri-metodolojisi", changeFrequency: "yearly", priority: 0.4 },
    { url: "/cerezler", changeFrequency: "yearly", priority: 0.3 },
    { url: "/gizlilik", changeFrequency: "yearly", priority: 0.3 },
    { url: "/gizlilik-politikasi", changeFrequency: "yearly", priority: 0.3 },
    { url: "/kullanim-sartlari", changeFrequency: "yearly", priority: 0.3 },
    { url: "/kullanim-kosullari", changeFrequency: "yearly", priority: 0.3 },
    { url: "/sorumluluk-reddi", changeFrequency: "yearly", priority: 0.3 },
    { url: "/yasal-uyari", changeFrequency: "yearly", priority: 0.3 },
    { url: "/iletisim", changeFrequency: "yearly", priority: 0.4 },
  ];

  for (const article of guideArticles) {
    urls.push({
      url: `/rehber/${encodeURIComponent(article.slug)}`,
      lastModified: article.frontmatter.dateModified,
      changeFrequency: "monthly",
      priority: 0.7,
    });
  }

  const contentDirectory = path.join(process.cwd(), "content", "hisse");
  const contentFiles = await readdir(contentDirectory);
  const tickers = contentFiles
    .filter((fileName) => fileName.endsWith(".json"))
    .map((fileName) => fileName.slice(0, -".json".length))
    .filter((ticker) => stockByTicker.has(ticker));
  const stockContents = await Promise.all(
    tickers.map(async (ticker) => ({
      ticker,
      content: await getStockEditorialContent(ticker),
    })),
  );
  for (const { ticker, content } of stockContents) {
    if (!hasPublishableStockContent(content)) continue;
    urls.push({
      url: `/hisse/${encodeURIComponent(ticker)}`,
      changeFrequency: "weekly",
      priority: 0.9,
    });
  }

  // Aynı URL'lerin mükerrer eklenmesini önle
  const uniqueUrls = Array.from(
    new Map(urls.map((item) => [item.url, item])).values()
  );

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${uniqueUrls
  .map(
    (item) => `  <url>
    <loc>${escapeXml(`${BASE_URL}${item.url}`)}</loc>
    ${item.lastModified ? `<lastmod>${item.lastModified}</lastmod>` : ""}
    <changefreq>${item.changeFrequency}</changefreq>
    <priority>${item.priority?.toFixed(1) ?? "0.7"}</priority>
  </url>`
  )
  .join("")}
</urlset>`;

  return new NextResponse(xml.trim(), {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}