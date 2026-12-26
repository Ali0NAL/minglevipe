# Minglevipe: Ürün ve Geliştirme Planı

Durum: 26 Aralık 2026'da onaylandı. Faz 1-5'in kodu ve yeni "koparmalı ilan" tasarımı web ile mobilde yazıldı, yerelde tarayıcıda denendi.

**Kalan denemeler:** Gerçek telefon, anlık bildirim ve ekran okuyucu denenmedi.

**Dışarıdan gerekenler:** Google ve Apple girişi, bot koruması (şimdilik yalnızca istek sınırı var), e-posta sağlayıcısı, alan adı, EAS projesi ve mağaza hesapları. `apps/web/content/legal.ts` içindeki Gizlilik ve Koşullar metinleri taslaktır; köşeli parantezli boşlukları doldurulmalı ve hukukçu görmeli.

**Tasarım:** Uygulamada `tasarim/rounds/D01-koparmali-ilan` var. Daha sıcak ve yumuşak hatlı üç yeni seçenek (D05, D06, D07) hazır, seçim bekliyor; seçme, düzenleme ve uygulamaya geçirme adımları [tasarim/CLAUDE.md](../tasarim/CLAUDE.md) içinde. Kurallar `tasarim/BRIEF.md` ve `tasarim/BRIEF-2.md` içinde. Ortak renk, çizim ve hareket değerleri `packages/tokens` paketinden gelir. Arayüz, anti-slop ve hareket kurallarına uyularak yazılır.

## 1. Ürün

**Tek cümle:** Minglevipe, "bir ara buluşalım" cümlesini günü, yeri ve katılımcısı belli bir plana çevirir.

**Sorun:** Planlar mesajlaşma gruplarında dağılıyor. Kimin geldiği, hangi günün uyduğu ve son kararın ne olduğu belli olmuyor.

**Hedef kitle (öneri):** 18 yaş üstü üniversite öğrencileri; tek kampüste başlangıç.

**Temel ilkeler**

1. Davet edilen kişi üye olmadan ve uygulama indirmeden cevap verebilir.
2. Bir etkinlik oluşturmak bir dakikadan kısa sürer.
3. Önce tanıdıklar, sonra yabancılar. Herkese açık keşif ilk sürümde yok.
4. Açık adres yalnızca düzenleyenin izin verdiği kişilere görünür.

### Rakipler ve konumumuz

| Ürün | Odağı | Bizim farkımız |
|---|---|---|
| Partiful | Arkadaş davetleri, cevap takibi, albüm | Türkçe, gün ve yer oylaması merkezde |
| Luma | Topluluk etkinlikleri, takvim, bilet | Küçük arkadaş planları |
| Meetup | Süreklilik gösteren ilgi grupları, düzenleyen aboneliği | Düzenleyene ücretsiz başlangıç |
| Hangify, EksikVar, EventGo | Türkiye'de yakındaki etkinlik ve yeni insanlar | Yabancı bulmak yerine mevcut arkadaş grubu |
| Eventle | Arkadaşların uygun zamanını görme | Üyeliksiz web daveti |

Bu tablo tanıtım sayfalarındaki bilgilere dayanır. Uygulamalar tek tek denenmedi; "farkımız" sütunu Faz 0'da denenerek doğrulanacak.

## 2. İlk sürümün kapsamı

| Özellik | Mobil | Web |
|---|:-:|:-:|
| Kayıt ve giriş (e-posta kodu, Google, Apple) | Var | Var |
| Etkinlik oluşturma, düzenleme, iptal | Var | Var |
| Davet linki ve link önizlemesi | Paylaşır | Gösterir |
| Üyeliksiz cevap | Yok | Var |
| Kontenjan ve yedek liste | Var | Var |
| Gün oylaması | Var | Var |
| Takvime ekleme | Var | Var |
| Arkadaşlar | Var | Yok |
| Etkinlik sohbeti | Var | Yok |
| Bildirim | Anlık bildirim | E-posta |
| Şikâyet, engelleme, hesap silme | Var | Var |

**İlk sürümde bilerek yok:** birebir mesaj, yakındaki etkinlikler, harita, masraf bölüşme, ödeme, albüm, mekân oylaması, SMS doğrulama.

### Ana akışlar

**Düzenleyen:** Giriş → başlık, gün, yer → linki paylaş → cevapları izle. Gün belli değilse 2-5 seçenekli oylama açar.

**Misafir:** Link → davet sayfası → ad ve cevap → takvime ekle. Cevabını aynı cihazdan ya da kendisine verilen özel düzenleme linkinden değiştirebilir. İptal ve değişiklik haberi almak isterse e-postasını yazar.

**Misafirden üyeliğe:** Cevaptan sonra "Sohbete katılmak için üye ol" önerilir. Önceki cevabı hesabına bağlanır.

### İş kuralları

| Konu | Kural |
|---|---|
| Cevaplar | Geliyor, belki, gelemiyor. Yalnızca "geliyor" kontenjandan düşer |
| Kontenjan | Dolunca yeni "geliyor" cevapları yedek listeye girer |
| Yer açılması | Sıradaki yedek otomatik "geliyor" olur ve haber verilir |
| Kontenjan düşürme | Mevcut "geliyor" sayısının altına inemez |
| Oylama | Kişi birden çok güne oy verebilir. Süre dolunca en çok oy alan gün seçilir |
| Oylamada eşitlik | Otomatik karar verilmez, düzenleyene sorulur |
| Oylama bitince | Seçilen güne oy verenler "geliyor" olarak önerilir, kendileri onaylar |
| Gizlilik | Linki olanlar ya da yalnızca arkadaşlar |
| Adres | Semt herkese, açık adres "geliyor" diyenlere görünür. Düzenleyen isterse tek tek onaylar |
| Sohbet | Yalnızca "geliyor" ve "belki" diyen üyeler |
| Link | Düzenleyen linki yenileyebilir; eskisi çalışmaz |
| Engelleme | Engellenen üye, engelleyenin etkinliklerini hesabıyla göremez |

Bilinen sınır: linki elinde olan biri, hesabından çıkıp misafir olarak girebilir. Hassas etkinliklerde "yalnızca arkadaşlar" ya da tek tek onay seçilmelidir.

## 3. Ekranlar

**Mobil:** Karşılama, giriş, profil kurulumu · Planlarım · Etkinlik oluştur · Etkinlik detayı (katılımcılar, oylama, sohbet) · Arkadaşlar · Bildirimler · Profil ve ayarlar

Alt menü: Planlarım, Oluştur, Arkadaşlar, Profil.

**Web**

| Adres | İçerik |
|---|---|
| `/` | Tanıtım sayfası |
| `/e/[token]` | Davet sayfası ve cevap |
| `/giris` | Giriş |
| `/planlarim` | Kullanıcının etkinlikleri |
| `/yeni`, `/etkinlik/[id]` | Oluşturma ve yönetim |
| `/gizlilik`, `/kosullar`, `/hesap-sil` | Yasal sayfalar ve hesap silme |

**Tasarım:** Eski fikirdeki mavi (`#4553D8`) ve bilet görünümü korunur. Açık ve koyu tema baştan desteklenir. Arayüz Türkçe başlar, metinler çeviriye hazır tutulur.

## 4. Teknik mimari

| Katman | Seçim |
|---|---|
| Dil | TypeScript |
| Monorepo | pnpm workspaces + Turborepo |
| Mobil | Expo + Expo Router |
| Web | Next.js (App Router) |
| Veritabanı, giriş, dosya, canlı veri | Supabase (PostgreSQL) |
| Doğrulama | Zod, iki platformda ortak |
| Sunucu verisi | TanStack Query |
| Anlık bildirim | Expo Push |
| Test | Vitest, Playwright (web), Maestro (mobil), pgTAP (veritabanı kuralları) |
| Hata izleme | Sentry |

Sürümler kurulum günü seçilir. Expo'nun yalnızca kararlı SDK'sı kullanılır ve monorepo uyarıları için sürüm notları okunur.

```text
minglevipe/
  apps/
    mobile/        Expo
    web/           Next.js
  packages/
    core/          iş kuralları, tipler, Zod şemaları
    api/           Supabase istemcisi ve sorgular
    tokens/        renk, boşluk, yazı ölçüleri
    i18n/          metinler
  supabase/
    migrations/    veritabanı şeması
    functions/     bildirim ve e-posta gönderimi
    tests/         erişim kuralı testleri
  docs/
```

Arayüz bileşenleri iki platformda ayrı yazılır. Ortak olan; kurallar, tipler, sorgular, metinler ve tasarım değerleridir.

### Veri modeli

| Tablo | İçerik |
|---|---|
| `profiles` | Ad, kullanıcı adı, fotoğraf |
| `friendships` | İki kullanıcı ve durum |
| `blocks` | Engelleyen ve engellenen |
| `events` | Başlık, açıklama, başlangıç, saat dilimi, semt, kontenjan, görünürlük, durum |
| `event_private` | Açık adres ve koordinat |
| `event_links` | Davet anahtarının özeti, son kullanma, iptal |
| `rsvps` | Etkinlik, üye ya da misafir, cevap, yedek sırası, adres onayı |
| `guests` | Ad, isteğe bağlı e-posta, düzenleme anahtarının özeti |
| `polls`, `poll_options`, `poll_votes` | Gün oylaması |
| `messages` | Etkinlik sohbeti |
| `devices` | Bildirim anahtarları |
| `notifications` | Bildirimler ve gönderim durumu |
| `reports` | Şikâyetler ve sonuçları |

### Kritik teknik kararlar

- **Adres ayrı tabloda durur.** Satır düzeyi güvenlik (RLS) sütun gizlemez; `events` içinde kalsaydı etkinliği gören herkes adresi okuyabilirdi.
- **Kontenjan veritabanında yönetilir.** Cevap, etkinlik satırını kilitleyen tek bir işlemle kaydedilir. Son yeri iki kişi aynı anda alamaz.
- **Misafir veritabanına doğrudan erişmez.** İstekler sunucudan geçer; anahtar kontrolü, istek sınırı ve bot koruması uygulanır.
- **Anahtarlar açık saklanmaz.** Davet ve düzenleme anahtarlarının yalnızca özeti tutulur. Düzenleyen linki sonradan yeniden görmek isterse yeni link üretilir.
- **Zaman UTC saklanır**, etkinliğin saat dilimi ayrıca tutulur.
- **Bildirim önce tabloya yazılır**, sonra gönderilir. Gönderim başarısız olursa yeniden denenir.
- **Oylama sunucuda kapanır**, telefonun açık olmasına bağlı değildir.

## 5. Güvenlik ve yasal hazırlık

**Mağaza koşulları:** Apple, kullanıcı içeriği barındıran uygulamalardan içerik filtreleme, şikâyet ve engelleme ister. Hesap açılabiliyorsa silme işlemi de uygulama içinden başlatılabilmelidir. Bunlar ilk sürümün zorunlu parçasıdır. Google girişi sunulduğu için Apple ile giriş de eklenir.

**KVKK:** Bulut sunucusu yurt dışındaysa kişisel veri aktarımı gündeme gelir. Standart sözleşme yolu seçilirse, imzaların tamamlanmasından sonra beş iş günü içinde Kuruma bildirim gerekir. Sağlayıcı ve bölge seçimi, gerçek kullanıcı verisi alınmadan önce bir hukukçuyla kesinleştirilmelidir.

**Veri azaltma:** İlk sürümde telefon, sürekli konum ve rehber istenmez. 18 yaş beyanı alınır. Misafir verileri etkinlikten 90 gün sonra silinir (öneri).

## 6. Yol haritası

Her faz çalışan bir sonuçla biter; bitiş ölçütü sağlanmadan sonrakine geçilmez.

| Faz | İş | Bitiş ölçütü |
|---|---|---|
| **0. Doğrulama** | 8-10 öğrenciyle görüşme, rakipleri deneme, isim ve alan adı kontrolü, ana ekran tasarımları | Sorun görüşmelerde doğrulandı |
| **1. Temel** | Monorepo, Supabase, giriş, tasarım değerleri, otomatik testler | Aynı hesapla mobil ve webden giriş yapılıyor |
| **2. Etkinlik ve davet** | Etkinlik, davet linki, misafir cevabı, kontenjan, yedek liste, takvim | Üye olmayan biri telefon tarayıcısından cevap veriyor; eşzamanlı cevap testi geçiyor |
| **3. Birlikte karar** | Gün oylaması, otomatik kapanış, arkadaşlar | Oylama kendiliğinden etkinliğe dönüşüyor |
| **4. İletişim** | Sohbet, anlık bildirim, e-posta, hatırlatma | Gerçek iOS ve Android cihazda bildirim geliyor |
| **5. Yayın hazırlığı** | Şikâyet, engelleme, hesap silme, yasal metinler, erişilebilirlik | Erişim kuralı testleri geçiyor, mağaza kontrol listesi tamam |
| **6. Kapalı beta** | Tek kampüste 5-10 arkadaş grubu | Aşağıdaki ölçütler değerlendirildi |

Faz 0 ile Faz 1 birlikte yürüyebilir. Faz 2 sonunda ürünün asıl fikri denenebilir hâle gelir.

**Betadan sonra:** önce arkadaş grupları, tekrarlayan etkinlik, mekân oylaması, masraf ve albüm; sonra herkese açık keşif; en son biletleme ve ücretli paket.

### Başarı ölçütleri

Ana ölçüt: **haftada, en az 3 kişinin "geliyor" dediği etkinlik sayısı.**

| Ölçüt | Beta için başlangıç hedefi |
|---|---|
| Davet sayfasını açanlardan cevap verenler | %50 |
| İlk ay içinde ikinci etkinliğini oluşturanlar | %30 |
| Misafirlerden üye olanlar | %15 |

Hedefler tahmindir, sektör verisine dayanmaz; ilk beta sonuçlarıyla güncellenir.

## 7. Maliyet

| Kalem | Not |
|---|---|
| Supabase | Geliştirmede ücretsiz plan. Ücretsiz projeler hareketsiz kalınca durdurulabildiği için betada ücretli plan (aylık 25 dolardan başlıyor) |
| Apple ve Google geliştirici hesapları | Mağazada yayın için gerekli |
| Web barındırma, e-posta, alan adı | Sağlayıcı seçilince fiyatlanacak |
| Hukuki danışmanlık | KVKK ve metinler için teklif alınacak |

## 8. Riskler

| Risk | Önlem |
|---|---|
| İnsanlar WhatsApp'tan ayrılmak istemez | Ayrılmaları gerekmez; link orada paylaşılır |
| Misafir formu kötüye kullanılır | İstek sınırı, bot koruması, link yenileme |
| Adres yanlış kişiye görünür | Ayrı tablo, otomatik erişim testleri, onay seçeneği |
| Kapsam büyür | İlk sürüm listesi dışındaki istekler beta sonrasına yazılır |
| Mobil ve web farklı davranır | Kurallar `packages/core` ve veritabanında tek yerde |

## 9. Bekleyen kararlar

| Karar | Öneri | Son zaman |
|---|---|---|
| Hedef kitle | Tek kampüste üniversite öğrencileri | Faz 0 |
| Yaş sınırı | 18+ | Faz 1 |
| İsim ve marka uygunluğu | Mağaza, alan adı ve marka kaydı kontrol edilmeli; henüz yapılmadı | Faz 0 |
| Sunucu bölgesi ve KVKK yolu | Hukukçu görüşüyle | Faz 2'de gerçek veri alınmadan önce |

## Kaynaklar

- [Luma: Luma ve Partiful karşılaştırması](https://help.luma.com/p/luma-vs-partiful) (rakibin kendi anlatımı)
- [Luma: Luma ve Meetup karşılaştırması](https://help.luma.com/p/luma-vs-meetup) (rakibin kendi anlatımı)
- [Hangify](https://apps.apple.com/tr/app/hangify/id6758019166), [EksikVar](https://apps.apple.com/qa/app/eksikvar/id6755917245), [EventGo](https://apps.apple.com/vc/app/eventgo/id6479253646), [Eventle](https://apps.apple.com/tr/app/eventle/id6474272088?l=tr)
- [Expo SDK belgeleri](https://docs.expo.dev/versions/latest/)
- [Supabase fiyatları](https://supabase.com/pricing)
- [Apple inceleme kuralları](https://developer.apple.com/app-store/review/guidelines/), [hesap silme](https://developer.apple.com/support/offering-account-deletion-in-your-app)
- [KVKK standart sözleşme duyurusu](https://www.kvkk.gov.tr/Icerik/8170/Yurt-Disina-Kisisel-Veri-Aktariminda-Kullanilacak-Standart-Sozlesmelerde-Dikkat-Edilmesi-Gereken-Hususlara-Iliskin-Kamuoyu-Duyurusu)
