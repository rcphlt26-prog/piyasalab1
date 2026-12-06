import { LegalPage } from "@/components/LegalPage";
import { createSeoMetadata } from "@/lib/seoMetadata";

export function generateMetadata() {
  return createSeoMetadata({
    title: "Gizlilik Politikası",
    description: "VeriAkış'ta kişisel verilerin işlenmesi, kullanıcı tercihleri ve gizlilik başvuruları hakkında bilgi.",
    pathname: "/gizlilik",
  });
}

export default function PrivacyPage() {
  return (
    <LegalPage title="Gizlilik Politikası" description="VeriAkış, hangi verilerin neden işlendiğini, hangi hizmet sağlayıcıların kullanıldığını ve kullanıcıların tercihlerini nasıl yönetebileceğini açıklar." updatedAt="6 Aralık 2026">
      <section>
        <h2 className="app-text mb-2 text-xl font-semibold">1. Kapsam ve sorumlu iletişim</h2>
        <p>Bu politika veriakis.com alan adı ve VeriAkış markasıyla sunulan web uygulaması için geçerlidir. Gizlilik, veri erişimi veya kaldırma talepleriniz için <a className="text-primary underline" href="/iletisim">iletişim formunu</a> kullanabilirsiniz.</p>
      </section>
      <section>
        <h2 className="app-text mb-2 text-xl font-semibold">2. Hangi veriler işlenir?</h2>
        <ul className="list-disc space-y-2 pl-5">
          <li><strong className="app-text">Teknik veriler:</strong> tarayıcı, cihaz, IP adresi, güvenlik günlükleri ve sayfa etkileşimleri; hizmetin güvenli ve çalışır tutulması için.</li>
          <li><strong className="app-text">Forum verileri:</strong> kullanıcının seçtiği takma ad, yorum, tepki, oy ve seçilen hisse başlığı. Hassas kişisel bilgi paylaşmayın.</li>
          <li><strong className="app-text">Yerel tercihler:</strong> tema, uyarı görünürlüğü ve izleme listesi gibi tercihler tarayıcının localStorage alanında tutulabilir.</li>
          <li><strong className="app-text">Hesaplama girdileri:</strong> hesaplayıcı verileri mümkün olduğunca tarayıcı içinde işlenir; kişisel finansal profil oluşturulmaz.</li>
        </ul>
      </section>
      <section>
        <h2 className="app-text mb-2 text-xl font-semibold">3. Kullanım amaçları ve hukuki dayanak</h2>
        <p>Veriler; hizmeti sunmak, forumu ve Realtime bağlantılarını çalıştırmak, kötüye kullanımı önlemek, performansı ölçmek, yasal yükümlülükleri yerine getirmek ve açık rıza gereken durumlarda reklam tercihlerini yönetmek amacıyla kullanılır. Reklam ve isteğe bağlı ölçüm teknolojileri, gerekli izin mekanizmaları işletilmeden etkinleştirilmemelidir.</p>
      </section>
      <section>
        <h2 className="app-text mb-2 text-xl font-semibold">4. Üçüncü taraf hizmetler</h2>
        <p>Forum ve anonim izleme listesi özelliklerinde Supabase; piyasa verilerinde veri sağlayıcı servisleri; reklam etkinleştirildiğinde Google AdSense kullanılabilir. Google ve reklam iş ortakları reklam sunumu ve ölçümü için çerezler, reklam kimlikleri veya benzeri çevrimiçi tanımlayıcılar kullanabilir. Bu sağlayıcılar kendi gizlilik politikalarına ve teknik çerezlerine sahip olabilir. VeriAkış, sağlayıcıların hizmet sürekliliğini veya veri doğruluğunu garanti etmez.</p>
      </section>
      <section>
        <h2 className="app-text mb-2 text-xl font-semibold">5. Çerezler ve reklam tercihleri</h2>
        <p>Gerekli yerel depolama teknolojileri temel tercihleri hatırlamak için kullanılır. Google AdSense etkinleştirildiğinde, tercih ve bölge ayarlarına bağlı olarak kişiselleştirilmiş ya da kişiselleştirilmemiş reklamlar gösterilebilir. Kişiselleştirilmiş reklamları <a className="text-primary underline" href="https://myadcenter.google.com/" target="_blank" rel="noopener noreferrer">Google Reklam Merkezinden</a> kapatabilir, tarayıcı ayarlarınızdan çerezleri silebilir veya engelleyebilirsiniz. Reklamlar etkinleştirilmişse tercih bandındaki “Reddet” seçeneği AdSense betiğinin yüklenmesini engeller; reklamlar etkin durumdayken alt kısımdaki “Çerez tercihleri” bağlantısından seçiminizi değiştirebilirsiniz. Ayrıntılar için <a className="text-primary underline" href="/cerezler">Çerez Politikası</a> sayfasına bakın.</p>
      </section>
      <section>
        <h2 className="app-text mb-2 text-xl font-semibold">6. Saklama, güvenlik ve kullanıcı hakları</h2>
        <p>Veriler, amaç için gerekli süre kadar veya yasal saklama yükümlülükleri devam ettiği sürece tutulur. Yetkisiz erişimi önlemek için makul teknik ve idari önlemler alınır; internet üzerindeki hiçbir aktarımın tamamen risksiz olduğu garanti edilemez. Erişim, düzeltme, silme, itiraz ve bilgi talebi için iletişim formunu kullanabilirsiniz.</p>
      </section>
      <section>
        <h2 className="app-text mb-2 text-xl font-semibold">7. Politika değişiklikleri</h2>
        <p>Hizmet veya mevzuat değişikliklerinde bu politika güncellenebilir. Güncel metin her zaman bu sayfada yayınlanır ve üst bölümdeki güncelleme tarihi yenilenir.</p>
      </section>
    </LegalPage>
  );
}
