import { ProfileClient } from "@/components/ProfileClient";
import { createSeoMetadata } from "@/lib/seoMetadata";

export function generateMetadata() {
  return createSeoMetadata({
    title: "Profil Ayarları",
    description: "VeriAkış profil bilgilerinizi ve takma adınızı yönetin.",
    pathname: "/profil",
    noindex: true,
  });
}

export default function ProfilePage() {
  return <main className="app-bg min-h-screen px-4 py-10"><ProfileClient /></main>;
}
