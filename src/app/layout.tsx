import type { Metadata } from "next";
import { Space_Grotesk, Plus_Jakarta_Sans } from "next/font/google";
import { ThemeProvider } from "@/components/ThemeProvider";
import { AdSenseConsent } from "@/components/AdSenseConsent";
import { editorialConfig } from "@/lib/editorialConfig";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { MarketSidebar } from "@/components/MarketSidebar";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.veriakis.com"),
  title: {
    default: "VeriAkış | Gecikmeli Piyasa Verileri ve Portföy Takibi",
    template: "%s | VeriAkış",
  },
  description:
    "VeriAkış ile gecikmeli piyasa verilerini inceleyin, finansal hesaplayıcıları kullanın ve portföyünüzü takip edin.",
  authors: [{ name: "VeriAkış" }],
  creator: "VeriAkış",
  publisher: "VeriAkış",
  icons: {
    icon: "/gemini-svg.svg",
    shortcut: "/gemini-svg.svg",
    apple: "/gemini-svg.svg",
  },
  robots: {
    index: true,
    follow: true,
  },
};

const webAppJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "VeriAkış",
  applicationCategory: "FinanceApplication",
  operatingSystem: "Web",
  url: "https://www.veriakis.com",
  description:
    "Borsa İstanbul getiri hesaplama, enflasyon düzeltme, dolar bazlı reel kazanç ve topluluk sentiment araçları.",
  inLanguage: "tr-TR",
};

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "VeriAkış",
  url: "https://www.veriakis.com",
  logo: "https://www.veriakis.com/gemini-svg.svg",
  ...(editorialConfig.contactEmail ? { email: editorialConfig.contactEmail } : {}),
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Veri Akış",
  alternateName: ["VeriAkis", "veriakis.com", "Veri Akışı"],
  url: "https://www.veriakis.com",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const adsenseClient = process.env.NEXT_PUBLIC_ADSENSE_CLIENT ?? "ca-pub-7925528729215112";
  const adsEnabled = process.env.NEXT_PUBLIC_ADSENSE_ENABLED === "true";

  return (
    <html lang="tr" className={`antialiased ${spaceGrotesk.variable} ${jakarta.variable}`} suppressHydrationWarning>
      <body className="app-text min-h-screen">
        <ThemeProvider>{children}</ThemeProvider>
        <MarketSidebar />
        <Analytics />
        <SpeedInsights />
        <AdSenseConsent client={adsenseClient} enabled={adsEnabled} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppJsonLd) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }} />
      </body>
    </html>
  );
}