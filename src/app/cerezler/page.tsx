import { LegalPage } from "@/components/LegalPage";
import { createSeoMetadata } from "@/lib/seoMetadata";

export function generateMetadata() {
  return createSeoMetadata({
    title: "Çerez Politikası",
    description: "VeriAkış'ın yerel depolama, reklam ve benzeri teknolojileri nasıl kullandığı hakkında bilgi.",
    pathname: "/cerezler",
  });
}

export default function CookiesPage() {
  return (
    <LegalPage title="Çerez Politikası" description="VeriAkış’ın gerekli yerel depolama, reklam ve benzeri teknolojileri nasıl kullandığını açıklar." updatedAt="6 Aralık 2026">
      <p>VeriAkış, tema tercihi, uyarı görünürlüğü ve anonim kullanıcı tercihlerini hatırlamak için gerekli yerel depolama teknolojilerini kullanabilir.</p>
      <h2 className="app-text text-lg font-semibold">Google AdSense ve reklam tanımlayıcıları</h2>
      <p>Google AdSense etkinleştirildiğinde Google ve reklam iş ortakları reklam sunumu, sıklık sınırı ve performans ölçümü için çerezler, reklam kimlikleri veya benzeri çevrimiçi tanımlayıcılar kullanabilir. Bölgeye, kullanıcı tercihine ve Google yapılandırmasına bağlı olarak reklamlar kişiselleştirilmiş ya da kişiselleştirilmemiş olabilir. Bu teknolojiler ve Google çerezleri hakkında ayrıntı için <a className="text-primary underline" href="https://policies.google.com/technologies/ads" target="_blank" rel="noopener noreferrer">Google reklam teknolojileri açıklamasını</a> inceleyin.</p>
      <h2 className="app-text text-lg font-semibold">Onay ve tercihleri yönetme</h2>
      <p><strong>Opt-out (tercih dışı bırakma):</strong> Reklamlar etkinleştirilmişse tercih bandındaki “Reddet” seçeneği VeriAkış AdSense betiğinin yüklenmesini engeller. Tercihinizi daha sonra değiştirmek için reklamlar etkin durumdayken sayfanın altındaki “Çerez tercihleri” bağlantısını kullanabilirsiniz. Kişiselleştirilmiş reklamları <a className="text-primary underline" href="https://myadcenter.google.com/" target="_blank" rel="noopener noreferrer">Google Reklam Merkezinden</a> kapatabilirsiniz. Kişiselleştirme tercihini kapatmak tüm reklamları durdurmayabilir; bu durumda kişiselleştirilmemiş reklamlar gösterilebilir.</p>
      <p>Tarayıcınızın ayarlarından çerezleri silebilir veya engelleyebilirsiniz. Bu işlem Google veya diğer sağlayıcıların sakladığı bazı tanımlayıcıları kaldırabilir; ancak reklamları bütünüyle engellemez ve bazı site özelliklerinin çalışmasını etkileyebilir. Çerez tercihlerinin kaydedilmesi için tarayıcı yerel depolaması kullanılır.</p>
    </LegalPage>
  );
}
