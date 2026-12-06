import { SeoCalculator } from "@/components/calculators/SeoCalculator";
import { createSeoMetadata } from "@/lib/seoMetadata";

export function generateMetadata() {
  return createSeoMetadata({
    title: "Temettü Getirisi Hesaplama",
    description: "Temettü verimi ve yeniden yatırım etkisini kullanarak yatırımınızın yaklaşık değerini hesaplayın.",
    pathname: "/hesaplayicilar/temettu-getirisi",
  });
}

export default function DividendReturnPage() {
  return <main className="app-bg min-h-screen px-4 py-10"><SeoCalculator mode="dividend" title="Temettü Getirisi Hesaplama" intro="Yıllık temettü verimi ve yeniden yatırım etkisini hesaba katarak uzun vadeli getiriyi sade biçimde inceleyin." /></main>;
}
