import { GamesSection } from "@/components/sections/GamesSection";
import { SpkBanner } from "@/components/SpkBanner";
import { Footer } from "@/components/Footer";
import { createSeoMetadata } from "@/lib/seoMetadata";

export function generateMetadata() {
  return createSeoMetadata({
    title: "Finans Simülasyon Oyunları",
    description: "Pişmanlık ölçeri, hisse düellosu, risk profili ve portföy simülatörüyle finans senaryolarını deneyin.",
    pathname: "/oyunlar",
  });
}

export default function GamesPage() {
  return (
    <main className="app-bg min-h-screen">
      <SpkBanner />
      <div className="mx-auto max-w-7xl px-4 py-8">
        <GamesSection />
      </div>
      <Footer />
    </main>
  );
}
