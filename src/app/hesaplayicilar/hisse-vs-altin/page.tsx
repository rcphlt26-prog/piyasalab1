import { SeoCalculator } from "@/components/calculators/SeoCalculator";
import { createSeoMetadata } from "@/lib/seoMetadata";

export function generateMetadata() {
  return createSeoMetadata({
    title: "Hisse ve Altın Karşılaştırması",
    description: "Aynı başlangıç tutarının BIST 100 ve gram altınla tarihsel performansını karşılaştırın.",
    pathname: "/hesaplayicilar/hisse-vs-altin",
  });
}

export default function StockVsGoldPage() {
  return <main className="app-bg min-h-screen px-4 py-10"><SeoCalculator mode="stockGold" title="Hisse vs Altın: 100.000 TL 5 Yıl Önce Ne Oldu?" intro="Aynı başlangıç tutarını BIST 100 ve Gram Altın ile karşılaştırın; tarihsel performans farkını tek ekranda görün." /></main>;
}
