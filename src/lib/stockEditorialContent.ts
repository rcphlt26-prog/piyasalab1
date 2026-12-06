import { readFile } from "node:fs/promises";
import path from "node:path";
import { cache } from "react";

export type StockEditorialContent = {
  introduction: string;
  sectorOverview: string;
  businessActivity: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export const getStockEditorialContent = cache(async (ticker: string): Promise<StockEditorialContent | null> => {
  if (!/^[A-Z0-9.]+$/.test(ticker)) return null;

  const filePath = path.join(process.cwd(), "content", "hisse", `${ticker}.json`);
  let contents: string;
  try {
    contents = await readFile(filePath, "utf8");
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") return null;
    throw error;
  }

  const parsed: unknown = JSON.parse(contents);
  if (!isRecord(parsed)) throw new Error(`Hisse içerik dosyası nesne olmalı: ${ticker}`);
  const { introduction, sectorOverview, businessActivity } = parsed;
  if (
    typeof introduction !== "string" ||
    typeof sectorOverview !== "string" ||
    typeof businessActivity !== "string"
  ) {
    throw new Error(`Hisse içerik dosyasında metin alanı eksik veya geçersiz: ${ticker}`);
  }

  return { introduction, sectorOverview, businessActivity };
});

export function hasPublishableStockContent(content: StockEditorialContent | null): content is StockEditorialContent {
  return Boolean(content && [content.introduction, content.sectorOverview, content.businessActivity]
    .every((text) => text.trim().length > 0 && !/\bTODO\b/i.test(text)));
}
