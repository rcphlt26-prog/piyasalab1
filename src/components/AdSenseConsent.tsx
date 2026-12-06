"use client";

import { useEffect, useState } from "react";
import Script from "next/script";

const CONSENT_KEY = "VeriAkis-ads-consent";
const CONSENT_EVENT = "veriakis-ads-consent-changed";
const SETTINGS_EVENT = "veriakis-open-ads-settings";

export function openAdsConsentSettings() {
  window.dispatchEvent(new Event(SETTINGS_EVENT));
}

export function hasAdsConsent() {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(CONSENT_KEY) === "accepted";
  } catch {
    return false;
  }
}

export function AdSenseConsent({ client, enabled }: { client?: string; enabled: boolean }) {
  const [consent, setConsent] = useState<"accepted" | "rejected" | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    if (!enabled) return;

    const sync = () => {
      try {
        const value = window.localStorage.getItem(CONSENT_KEY);
        setConsent(value === "accepted" || value === "rejected" ? value : null);
      } catch {
        // Keep the in-memory choice when browser storage is unavailable.
      }
    };
    const showSettings = () => setSettingsOpen(true);
    sync();
    window.addEventListener(CONSENT_EVENT, sync);
    window.addEventListener("storage", sync);
    window.addEventListener(SETTINGS_EVENT, showSettings);
    return () => {
      window.removeEventListener(CONSENT_EVENT, sync);
      window.removeEventListener("storage", sync);
      window.removeEventListener(SETTINGS_EVENT, showSettings);
    };
  }, [enabled]);

  function save(value: "accepted" | "rejected") {
    try {
      window.localStorage.setItem(CONSENT_KEY, value);
    } catch {
      // Continue for this session when storage is blocked.
    }
    setConsent(value);
    setSettingsOpen(false);
    window.dispatchEvent(new Event(CONSENT_EVENT));
  }

  if (!enabled || !client) return null;

  return (
    <>
      {consent === "accepted" ? (
        <Script
          id="adsense-loader"
          async
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${client}`}
          crossOrigin="anonymous"
        />
      ) : null}
      {consent === null || settingsOpen ? (
        <aside className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-xl rounded-2xl border border-[var(--color-primary)]/30 bg-[var(--color-surface)] p-4 shadow-2xl" aria-label="Reklam ve çerez tercihleri">
          <p className="app-text text-sm font-semibold">Reklam ve çerez tercihleri</p>
          <p className="app-text-secondary mt-1 text-xs leading-5">
            Kabul ederseniz Google AdSense reklamları yüklenebilir; Google çerezleri veya reklam tanımlayıcıları reklam sunumu,
            ölçüm ve tercihinize göre kişiselleştirme için kullanılabilir. Reddetmeniz AdSense betiğinin yüklenmesini engeller.
            Kişiselleştirme tercihleri{" "}
            <a href="https://myadcenter.google.com/" target="_blank" rel="noopener noreferrer" className="text-primary underline">
              Google Reklam Merkezinden
            </a>{" "}
            yönetilebilir. Ayrıntılar için <a href="/cerezler" className="text-primary underline">Çerez Politikası</a> sayfasını inceleyin.
          </p>
          {/* TODO: Replace this basic prompt with a Google-certified CMP before enabling personalized ads. */}
          <div className="mt-3 flex flex-wrap justify-end gap-2">
            <button type="button" onClick={() => save("rejected")} className="app-border app-text rounded-lg border px-3 py-2 text-xs">Reddet</button>
            <button type="button" onClick={() => save("accepted")} className="rounded-lg bg-[var(--color-primary)] px-3 py-2 text-xs font-semibold text-white">Kabul et</button>
          </div>
        </aside>
      ) : null}
    </>
  );
}
