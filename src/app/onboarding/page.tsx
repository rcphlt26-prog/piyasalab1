import { createSeoMetadata } from "@/lib/seoMetadata";
import OnboardingClient from "./OnboardingClient";

export function generateMetadata() {
  return createSeoMetadata({
    title: "Profilini Oluştur",
    description: "VeriAkış topluluğunda kullanacağınız takma adı belirleyin.",
    pathname: "/onboarding",
    noindex: true,
  });
}

export default function OnboardingPage() {
  return <OnboardingClient />;
}
