import { createSeoMetadata } from "@/lib/seoMetadata";
import PasswordResetClient from "./PasswordResetClient";

export function generateMetadata() {
  return createSeoMetadata({
    title: "Yeni Şifre Belirleyin",
    description: "VeriAkış hesabınız için güvenli bir yeni şifre oluşturun.",
    pathname: "/sifre-sifirla",
    noindex: true,
  });
}

export default function PasswordResetPage() {
  return <PasswordResetClient />;
}
