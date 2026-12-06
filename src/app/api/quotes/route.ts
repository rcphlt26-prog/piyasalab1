import { NextResponse } from "next/server";
import { availableMarketCodes, getMarketQuotes } from "@/lib/marketQuotes";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 30;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const requested = (searchParams.get("symbols") || availableMarketCodes.join(","))
    .split(",")
    .map((code) => code.trim().toUpperCase())
    .filter((code) => availableMarketCodes.includes(code));

  if (!requested.length) {
    return NextResponse.json({ data: [], error: "Geçerli sembol bulunamadı." }, { status: 400 });
  }

  try {
    const data = await getMarketQuotes(requested);
    return NextResponse.json(
      { data },
      { headers: { "Cache-Control": data.length ? "public, s-maxage=30, stale-while-revalidate=60" : "no-store" } },
    );
  } catch (error) {
    console.error("Piyasa kotasyonları alınamadı.", error);
    return NextResponse.json(
      { data: [], error: "Piyasa verisi şu anda alınamıyor." },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
