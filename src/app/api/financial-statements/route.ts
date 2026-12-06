import { NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase/server";

export const revalidate = 300;

export async function GET(request: Request) {
  const searchParams = new URL(request.url).searchParams;
  const symbols = Array.from(new Set((searchParams.get("symbols") ?? searchParams.get("symbol") ?? "")
    .split(",")
    .map((symbol) => symbol.trim().toUpperCase())
    .filter(Boolean)));
  if (!symbols.length) return NextResponse.json({ data: [], error: "symbol veya symbols gerekli." }, { status: 400 });

  const supabase = await getSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ data: [], error: "Finansal tablo kaynağı şu anda kullanılamıyor." }, { status: 503 });
  }

  let query = supabase
    .from("financial_statements")
    .select("id, symbol, year, quarter, net_profit, revenue, ebitda, total_debt, pe_ratio, pb_ratio, updated_at")
    .gte("year", new Date().getFullYear() - 5)
    .lte("year", new Date().getFullYear());
  query = symbols.length === 1
    ? query.eq("symbol", symbols[0])
      .order("year", { ascending: true })
      .order("quarter", { ascending: true })
    : query.in("symbol", symbols).order("updated_at", { ascending: false });

  const { data, error } = await query.limit(symbols.length === 1 ? 40 : 240);
  if (error) {
    console.error("Finansal tablo verisi alınamadı.", error);
    return NextResponse.json({ data: [], error: "Finansal tablo verisi şu anda alınamıyor." }, { status: 503 });
  }

  return NextResponse.json(
    { data: data ?? [] },
    { headers: { "Cache-Control": "private, max-age=300, stale-while-revalidate=600" } },
  );
}
