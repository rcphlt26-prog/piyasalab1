"use client";

import Link from "next/link";
import { Mail } from "lucide-react";

export function Footer() {
  return (
    <footer className="app-border mt-10 border-t">
      <div className="mx-auto max-w-7xl px-4 py-8">
        <div className="grid gap-6 md:grid-cols-[1.4fr_1fr]">
          <div>
            <div className="mb-3 flex items-center gap-2">
              <svg className="w-5 h-5 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 17l4-8 4 4 4-6 4 5" />
              </svg>
              <span className="brand-gradient text-xl font-bold" style={{ fontFamily: "var(--font-display)" }}>
                VeriAkış
              </span>
            </div>
            <p className="app-text-secondary max-w-xl text-sm leading-relaxed">
              Veri Akış (veriakis.com) kullanıcılarına gecikmeli piyasa verileri ve finansal analiz araçları sunar. VeriAkış; borsa, döviz, altın ve enflasyon verileriyle çalışan interaktif hesaplayıcılar, hisse karnesi,
              yatırımcı forumu ve finansal oyunlar sunan bir bilgilendirme ve eğitim platformudur. Hesaplama girdilerinin
              bir bölümü tarayıcıda işlenir; piyasa verileri ve bazı özellikler API ve Supabase üzerinden sağlanır.
            </p>
            <a
              href="mailto:rcphlt26@gmail.com"
              className="app-text-secondary mt-3 inline-flex items-center gap-2 text-sm hover:text-primary"
            >
              <Mail className="h-4 w-4" /> rcphlt26@gmail.com
            </a>
          </div>

          <div className="app-surface-2 app-border rounded-xl border p-4">
            <h3 className="app-text mb-2 text-sm font-semibold">Yasal Uyarı (SPK)</h3>
            <p className="app-muted text-xs leading-relaxed">
              İçerikler genel bilgilendirme amaçlıdır; yatırım danışmanlığı veya yatırım tavsiyesi değildir. Geçmiş
              performans gelecekteki getiriyi garanti etmez.{" "}
              <Link href="/sorumluluk-reddi" className="text-primary underline hover:no-underline">Yasal uyarı ve risk açıklamasının tamamını okuyun.</Link>
            </p>
          </div>
        </div>

        <div className="app-border mt-6 flex flex-col items-center justify-between gap-2 border-t pt-4 text-xs sm:flex-row">
          <p className="app-muted">© 2024-{new Date().getFullYear()} VeriAkış. Tüm hakları saklıdır.</p>
          <nav aria-label="Yasal bağlantılar" className="flex flex-wrap justify-center gap-x-4 gap-y-2">
            <Link href="/gizlilik-politikasi" className="app-muted hover:text-primary">Gizlilik politikası</Link>
            <Link href="/kullanim-kosullari" className="app-muted hover:text-primary">Kullanım koşulları</Link>
            <Link href="/sorumluluk-reddi" className="app-muted hover:text-primary">Sorumluluk reddi</Link>
            <Link href="/hakkimizda-veri-metodolojisi" className="app-muted hover:text-primary">Hakkımızda & veri metodolojisi</Link>
            <Link href="/rehber" className="app-muted hover:text-primary">Finans rehberleri</Link>
            <Link href="/oyunlar" className="app-muted hover:text-primary">Finans oyunları</Link>
            <Link href="/iletisim" className="app-muted hover:text-primary">İletişim</Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
