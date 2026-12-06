import { SeoCalculator } from "@/components/calculators/SeoCalculator";
import { createSeoMetadata } from "@/lib/seoMetadata";

export function generateMetadata() {
  return createSeoMetadata({
    title: "Bileşik Getiri Hesaplama",
    description: "Başlangıç tutarınızın BIST 100 ve seçtiğiniz dönemlerde bileşik getiriyle yaklaşık değerini hesaplayın.",
    pathname: "/hesaplayicilar/bilesik-getiri",
  });
}

export default function CompoundReturnPage() {
  return <main className="app-bg min-h-screen px-4 py-10"><SeoCalculator mode="compound" title="Bileşik Getiri Hesaplama" intro="Başlangıç tutarı ve tarih aralığını seçin; tarihsel BIST 100 performansına göre paranızın yaklaşık bugünkü değerini görün." /></main>;
}
