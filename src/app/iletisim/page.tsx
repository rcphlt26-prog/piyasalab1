import { Mail, MessageSquare, ShieldCheck } from "lucide-react";
import { LegalPage } from "@/components/LegalPage";
import { ContactForm } from "@/components/ContactForm";
import { createSeoMetadata } from "@/lib/seoMetadata";
import { editorialConfig } from "@/lib/editorialConfig";

export function generateMetadata() {
  return createSeoMetadata({
    title: "İletişim",
    description: "Gizlilik, telif, içerik kaldırma, reklam ve genel sorularınız için VeriAkış ekibine ulaşın.",
    pathname: "/iletisim",
  });
}

export default function ContactPage() {
  return (
    <LegalPage title="İletişim" description="Gizlilik, telif, içerik kaldırma, reklam ve genel sorularınız için VeriAkış ekibine ulaşın." updatedAt="6 Aralık 2026">
      {editorialConfig.contactEmail ? (
        <div className="grid gap-3 sm:grid-cols-2">
          <a href={`mailto:${editorialConfig.contactEmail}`} className="app-surface-2 app-border rounded-xl border p-4 transition hover:border-[var(--color-primary)]">
            <Mail className="mb-3 h-5 w-5 text-primary" />
            <h2 className="app-text font-semibold">Genel iletişim</h2>
            <p className="app-muted mt-1 text-sm">{editorialConfig.contactEmail}</p>
          </a>
          <a href={`mailto:${editorialConfig.contactEmail}?subject=İçerik%20ve%20telif%20bildirimi`} className="app-surface-2 app-border rounded-xl border p-4 transition hover:border-[var(--color-primary)]">
            <MessageSquare className="mb-3 h-5 w-5 text-primary" />
            <h2 className="app-text font-semibold">İçerik veya telif bildirimi</h2>
            <p className="app-muted mt-1 text-sm">İçerik kaldırma taleplerinizi gönderin.</p>
          </a>
        </div>
      ) : null}
      <div className="app-surface-2 app-border flex gap-3 rounded-xl border p-4">
        <ShieldCheck className="mt-1 h-5 w-5 shrink-0 text-primary" />
        <p>Başvurunuzda ilgili sayfanın bağlantısını, talebinizin nedenini ve size ulaşabileceğimiz bilgiyi paylaşın. Hassas kişisel veya finansal bilgileri e-posta ile göndermeyin.</p>
      </div>
      <section aria-labelledby="contact-form-title">
        <h2 id="contact-form-title" className="app-text mb-3 text-xl font-semibold">Mesaj gönderin</h2>
        <ContactForm />
        <p className="app-muted mt-2 text-xs">Form, cihazınızdaki varsayılan e-posta uygulamasını açar; e-posta gönderilmeden önce içeriği gözden geçirebilirsiniz.</p>
      </section>
    </LegalPage>
  );
}