import { SeoCalculator } from "@/components/calculators/SeoCalculator";
import { createSeoMetadata } from "@/lib/seoMetadata";

export function generateMetadata() {
  return createSeoMetadata({
    title: "Maliyet Ortalaması Hesaplama",
    description: "Düzenli alımlarda toplam yatırımınızı ve yaklaşık ortalama maliyetinizi hesaplayın.",
    pathname: "/hesaplayicilar/maliyet-ortalamasi",
  });
}

export default function AverageCostPage() {
  return <main className="app-bg min-h-screen px-4 py-10"><SeoCalculator mode="average" title="Maliyet Ortalaması Hesaplama" intro="Aylık yatırım tutarınızı ve alış fiyatınızı girerek düzenli alım planınızın yaklaşık maliyetini görün." /></main>;
}
