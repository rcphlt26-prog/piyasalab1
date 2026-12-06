import { createSeoMetadata } from "@/lib/seoMetadata";
import RecoveryClient from "./RecoveryClient";

export function generateMetadata() {
  return createSeoMetadata({
    title: "Şifre Sıfırlama Bağlantısı",
    description: "Hesabınıza erişmek için şifre sıfırlama bağlantınızı doğrulayın.",
    pathname: "/auth/recovery",
    noindex: true,
  });
}

export default function RecoveryCallbackPage() {
  return <RecoveryClient />;
}
