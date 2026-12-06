import YahooFinance from "yahoo-finance2";
import { marketSymbols, marketSymbolByCode } from "@/data/marketSymbols";

export type MarketQuote = {
  code: string;
  label: string;
  price: number;
  changePct: number;
  source: string;
  timestamp: string;
  observation: "quote" | "daily-close";
};

const yahooFinance = new YahooFinance({ suppressNotices: ["yahooSurvey"] });

const GOLD_FACTORS: Record<string, number> = {
  GRAMALTIN: 1,
  CEYREKALTIN: 1.754,
  YARIMALTIN: 3.508,
  TAMALTIN: 7.016,
  ATAALTIN: 7.216,
  RESATALTIN: 7.216,
  BILEZIK22: 1,
};
const GRAM_METALS = new Set(["GRAMALTIN", "GRAMGUMUS"]);
const YAHOO_SYMBOL_ALIASES: Record<string, string[]> = {
  XU100: ["^XU100", "XU100.IS"],
  XU030: ["^XU030", "XU030.IS"],
};

function yahooSymbolsFor(code: string, defaultSymbol: string) {
  return YAHOO_SYMBOL_ALIASES[code] ?? [defaultSymbol];
}

const chunk = <T,>(items: T[], size: number): T[][] =>
  Array.from({ length: Math.ceil(items.length / size) }, (_, index) => items.slice(index * size, (index + 1) * size));

export async function getMarketQuotes(codes: string[]): Promise<MarketQuote[]> {
  const selected = codes
    .map((code) => marketSymbolByCode.get(code))
    .filter((symbol) => symbol !== undefined);

  if (!selected.length) return [];

  const needsMetalConversion = selected.some((symbol) => GRAM_METALS.has(symbol.code) || GOLD_FACTORS[symbol.code]);
  const yahooSymbols = [...new Set([
    ...selected.flatMap((symbol) => yahooSymbolsFor(symbol.code, symbol.yahooSymbol)),
    ...(needsMetalConversion ? ["GC=F", "SI=F", "TRY=X"] : []),
  ])];
  const settled = await Promise.allSettled(
    chunk(yahooSymbols, 20).map((symbols) => yahooFinance.quote(symbols)),
  );
  const list = settled.flatMap((result) => {
    if (result.status === "rejected") return [];
    return Array.isArray(result.value) ? result.value : [result.value];
  });
  const bySymbol = new Map(list.map((quote) => [quote.symbol, quote]));
  const ounceGold = Number(bySymbol.get("GC=F")?.regularMarketPrice ?? 0);
  const ounceSilver = Number(bySymbol.get("SI=F")?.regularMarketPrice ?? 0);
  const usdTry = Number(bySymbol.get("TRY=X")?.regularMarketPrice ?? 0);

  return selected.flatMap((item) => {
    const quote = yahooSymbolsFor(item.code, item.yahooSymbol)
      .map((symbol) => bySymbol.get(symbol))
      .find((candidate) => {
        const price = Number(candidate?.regularMarketPrice);
        const change = Number(candidate?.regularMarketChangePercent);
        return Number.isFinite(price) && price > 0 && Number.isFinite(change);
      });
    const convertedMetal = item.code === "GRAMGUMUS"
      ? (ounceSilver * usdTry) / 31.1035
      : GOLD_FACTORS[item.code]
        ? (ounceGold * usdTry * GOLD_FACTORS[item.code]) / 31.1035 * (item.code === "BILEZIK22" ? 0.9167 : 1)
        : 0;
    const rawPrice = convertedMetal || Number(quote?.regularMarketPrice ?? 0);
    if (!Number.isFinite(rawPrice) || rawPrice <= 0) return [];

    const marketTime = quote?.regularMarketTime;
    const marketDate = marketTime ? new Date(marketTime) : null;
    const timestamp = marketDate && Number.isFinite(marketDate.getTime())
      ? marketDate.toISOString()
      : "";
    const changePct = Number(quote?.regularMarketChangePercent);
    if (!Number.isFinite(changePct)) return [];

    return [{
      code: item.code,
      label: item.label,
      price: item.category === "kripto" ? Number(rawPrice.toPrecision(8)) : Number(rawPrice.toFixed(rawPrice >= 100 ? 2 : 4)),
      changePct: Number(changePct.toFixed(2)),
      source: "Yahoo Finance",
      timestamp,
      observation: "quote",
    }];
  });
}

export async function getMarketQuote(code: string): Promise<MarketQuote | null> {
  const [quote] = await getMarketQuotes([code]);
  if (quote) return quote;

  const market = marketSymbolByCode.get(code);
  if (!market) return null;
  if (GRAM_METALS.has(code) || GOLD_FACTORS[code]) return null;

  const period1 = new Date();
  period1.setUTCDate(period1.getUTCDate() - 7);
  const yahooSymbols = yahooSymbolsFor(market.code, market.yahooSymbol);
  for (const [index, yahooSymbol] of yahooSymbols.entries()) {
    try {
      const history = await yahooFinance.chart(yahooSymbol, {
        period1,
        interval: "1d",
        includePrePost: false,
      });
      const closes = history.quotes
        .filter((point) => point.close !== null && Number.isFinite(point.close))
        .sort((left, right) => left.date.getTime() - right.date.getTime());
      if (closes.length < 2) continue;

      const latest = closes[closes.length - 1];
      const previous = closes[closes.length - 2];
      const price = latest.close;
      if (price === null || previous.close === null || previous.close === 0) continue;

      return {
        code: market.code,
        label: market.label,
        price: market.category === "kripto" ? Number(price.toPrecision(8)) : Number(price.toFixed(price >= 100 ? 2 : 4)),
        changePct: Number(((price / previous.close - 1) * 100).toFixed(2)),
        source: "Yahoo Finance",
        timestamp: latest.date.toISOString(),
        observation: "daily-close",
      };
    } catch (error) {
      if (index === yahooSymbols.length - 1) throw error;
    }
  }
  return null;
}

export const availableMarketCodes = marketSymbols.map((symbol) => symbol.code);
