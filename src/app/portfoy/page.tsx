import { PortfolioSection } from "@/components/sections/PortfolioSection";
import { AuthSuccessToast } from "@/components/AuthSuccessToast";
import { createSeoMetadata } from "@/lib/seoMetadata";

export function generateMetadata() {
  return createSeoMetadata({
    title: "Kişisel Portföy",
    description: "Portföyünüzü ve gecikmeli fiyatlara dayalı performansını kişisel panelinizden takip edin.",
    pathname: "/portfoy",
    noindex: true,
  });
}

export default async function PortfolioPage({ searchParams }: { searchParams: Promise<{ auth?: string }> }) {
  const params = await searchParams;
  return (
    <main className="app-bg min-h-screen px-4 py-8">
      {params.auth === "verified" ? <AuthSuccessToast /> : null}
      <PortfolioSection />
    </main>
  );
}
