import { createSeoMetadata } from "@/lib/seoMetadata";
import HomePageClient from "./HomePageClient";

export function generateMetadata() {
  return createSeoMetadata({
    title: "Gecikmeli Piyasa Verileri ve Portföy Takibi",
    description: "Borsa İstanbul hisseleri, gecikmeli piyasa verileri, finansal hesaplayıcılar ve portföy araçları.",
    pathname: "/",
  });
}

export default function HomePage() {
  return <HomePageClient />;
}
