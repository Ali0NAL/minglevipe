// TASLAK: yayından önce bir hukukçu incelemeli. Köşeli parantezli yerler doldurulmadan yayımlanmaz.
// Süreler ve veri listesi veritabanıyla aynı olmalı (supabase/migrations).

export type LegalPage = {
  title: string;
  updated: string;
  intro: string;
  sections: { title: string; body: string[] }[];
};

export const privacy: LegalPage = {
  title: 'Gizlilik ve aydınlatma metni',
  updated: '26 Aralık 2026',
  intro:
    'Minglevipe, arkadaşlarınla plan yapman için gereken en az bilgiyi toplar. Reklam göstermeyiz, verilerini satmayız, konumunu ve rehberini istemeyiz.',
  sections: [
    {
      title: 'Veri sorumlusu',
      body: ['[Şirket ya da kişi adı], [adres], [e-posta].'],
    },
    {
      title: 'Üyelerden topladıklarımız',
      body: [
        'E-posta adresin ya da telefon numaran, adın, kullanıcı adın ve 18 yaşını doldurduğuna dair beyanın.',
        'Google ya da Apple ile girersen bu hesabın bize ilettiği ad, e-posta adresi ve profil fotoğrafı bağlantısı. Fotoğrafı kullanmayız.',
        'Düzenlediğin etkinlikler, verdiğin cevaplar ve oylar, arkadaşların, sohbet mesajların, engellediğin kişiler ve yaptığın şikâyetler.',
        'Uygulamada bildirime izin verirsen telefonunun bildirim anahtarı.',
      ],
    },
    {
      title: 'Üye olmadan cevap verenlerden topladıklarımız',
      body: [
        'Yazdığın ad, cevabın ya da oyun. İstersen, değişiklikleri haber verebilmemiz için e-posta adresin.',
        'Kötüye kullanımı önlemek için IP adresinin geri çevrilemeyen bir özeti. Bu özet en çok iki gün saklanır; IP adresinin kendisini veritabanına yazmayız.',
      ],
    },
    {
      title: 'Neden kullanıyoruz',
      body: [
        'Etkinliği yürütmek, kontenjanı ve oylamayı hesaplamak, sana haber vermek (sözleşmenin kurulması ve ifası).',
        'Kötüye kullanımı önlemek ve şikâyetleri incelemek (meşru menfaat ve hukuki yükümlülük).',
        '[Hukuki sebepler hukukçu tarafından kesinleştirilecek.]',
      ],
    },
    {
      title: 'Kim ne görür',
      body: [
        'Etkinliğin adını, gününü, semtini, düzenleyenin adını ve kaç kişinin geldiğini davet linkini açan herkes görür. Etkinlik "yalnızca arkadaşlarım" ise linkle bile yalnızca arkadaşlar görür.',
        'Katılımcıların adlarını, cevap vermiş üyeler görür. Açık adresi yalnızca "Geliyorum" diyenler, düzenleyen istediyse yalnızca onayladıkları görür.',
        'Sohbeti yalnızca "Geliyorum" ya da "Belki" diyen üyeler okur.',
      ],
    },
    {
      title: 'Kimlerle paylaşıyoruz',
      body: [
        'Hizmeti çalıştırmak için kullandığımız altyapı sağlayıcılarıyla: veritabanı ve giriş (Supabase), web sunucusu [sağlayıcı], e-posta gönderimi [sağlayıcı], SMS gönderimi [sağlayıcı], anlık bildirim (Expo, Apple, Google).',
        '[Sunucu bölgesi ve yurt dışına aktarımın hukuki dayanağı burada açıklanacak.]',
      ],
    },
    {
      title: 'Ne kadar saklıyoruz',
      body: [
        'Misafir bilgilerini ve sohbet mesajlarını etkinlikten 90 gün sonra, bildirimleri oluşturulduktan 90 gün sonra sileriz.',
        'Hesabını sildiğinde profilin, etkinliklerin, cevapların, mesajların ve arkadaşlıkların hemen silinir. Hakkında yapılmış şikâyetler, şikâyet edilen içeriğin o andaki hâliyle birlikte [süre] saklanır.',
      ],
    },
    {
      title: 'Çerezler',
      body: [
        'Yalnızca zorunlu çerezleri kullanırız: oturumunu açık tutan çerez ve üye olmadan verdiğin cevabı sonra değiştirebilmeni sağlayan çerez. İzleme ya da reklam çerezi yoktur.',
      ],
    },
    {
      title: 'Hakların',
      body: [
        "KVKK'nın 11. maddesine göre verilerinin işlenip işlenmediğini öğrenebilir, düzeltilmesini ya da silinmesini isteyebilir, işlemeye itiraz edebilirsin. Hesabını uygulamadan ya da web sitesinden kendin silebilirsin. Diğer istekler için: [e-posta].",
      ],
    },
  ],
};

export const terms: LegalPage = {
  title: 'Kullanım koşulları',
  updated: '26 Aralık 2026',
  intro: "Minglevipe'ı kullanarak bu koşulları kabul edersin.",
  sections: [
    {
      title: 'Kimler kullanabilir',
      body: ['Üye olmak için 18 yaşını doldurmuş olmalısın. Hesabın sana aittir, devredemezsin.'],
    },
    {
      title: 'Etkinlikler',
      body: [
        'Etkinlikleri kullanıcılar düzenler. Minglevipe etkinliklerin düzenleyicisi, tarafı ya da güvencesi değildir.',
        'Düzenlediğin etkinliğin bilgilerinin doğru olmasından ve gerekli izinlerden sen sorumlusun.',
        'Tanımadığın kişilerle buluşurken dikkatli ol; açık adresini yalnızca güvendiklerinle paylaş.',
      ],
    },
    {
      title: 'Yapılmayacaklar',
      body: [
        'Taciz, tehdit, nefret söylemi, cinsel içerik, dolandırıcılık, istenmeyen toplu mesaj ve başkasının kimliğine bürünmek yasaktır. Bunlara hoşgörümüz yoktur.',
        'Başkasının adresini, telefonunu ya da fotoğrafını izni olmadan paylaşma.',
        'Hizmeti otomatik araçlarla zorlama, sınırlarını aşmaya çalışma.',
      ],
    },
    {
      title: 'Şikâyet ve engelleme',
      body: [
        'Etkinlikleri, mesajları ve kişileri şikâyet edebilir, kişileri engelleyebilirsin. Şikâyetleri en geç 24 saat içinde inceleriz.',
        'Kurallara uymayan içeriği kaldırabilir, hesabı kapatabiliriz. Karara itiraz için: [e-posta].',
      ],
    },
    {
      title: 'Hizmet',
      body: [
        'Minglevipe ücretsizdir ve geliştirilmektedir; kesintisiz çalışacağını garanti edemeyiz.',
        'Bu koşulları değiştirirsek yürürlüğe girmeden önce haber veririz.',
        '[Uygulanacak hukuk ve yetkili mahkeme hukukçu tarafından eklenecek.]',
      ],
    },
  ],
};
