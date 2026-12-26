# Tasarım rehberi

Bu dosya, tasarımı seçecek, değiştirecek ya da uygulamaya geçirecek kişi ve onun Claude'u içindir. Bu klasör uygulamadan ayrıdır: burada yapılan hiçbir şey siteyi değiştirmez.

## Durum

- **Uygulamada şu an:** D01 Koparmalı ilan (web ve mobil, açık ve koyu tema, 3B açılış sahnesi).
- **Seçim:** Henüz yapılmadı. Uygulama, seçim yapılana kadar D01 ile kalır.
- **Neden yeni tur var:** Proje sahibi bugünkü görünümü "biraz afiş gibi" buldu; sıcak ve yumuşak hatlı bir dil istedi. Animasyonları ve 3B'yi beğendi, kaybolmasınlar.
- **Eksik bilgi:** Sahibi, istediği dili anlatan "invited" adlı bir md dosyasından söz etti. Dosya depoda yok ve D05-D07 onu görmeden yapıldı. Sahibinden iste; gelirse `BRIEF-2.md` ile karşılaştır.

Seçim yapılınca bu bölümü ve `docs/PLAN.md` içindeki "Tasarım" satırını güncelle.

## Seçenekler

| Tasarım | Puan | Fikir | Bilinen eksiği |
|---|---|---|---|
| [D06 Minder](rounds/D06-minder/sheet.png) | 21 | Her yer bir yer minderi; gelen oturunca çöker | Kumaş hafif parlak, Planlarım yoğun |
| [D07 Çay tepsisi](rounds/D07-cay-tepsisi/sheet.png) | 25 | Her yer bir ince belli bardak; "Geliyorum" deyince dolar | Çay bardağı akla ilk gelen simge; bardaksız ekranlar sade kalıyor |
| [D05 Yumuşak koçan](rounds/D05-yumusak-kocan/sheet.png) | 26 | D01'in kalın, kıvrılan kâğıtlı hâli | Tanıtım sayfası hâlâ biraz el ilanı gibi |

Puan 0-100 arası sıradanlık puanıdır: düşük olan daha iyi, 30'un üstü elenir. Birkaç puanlık fark önemsizdir. Hakem yalnızca resimlere baktı, hareketleri değerlendirmedi. İlk öneri D06; karar tasarımı üstlenen kişinin ve proje sahibinin.

İlk turun tasarımları da duruyor: D01 (23, seçilen), D02 Büyüyen gün (27), D03 Masa (29), D04 Cümle (26).

**Bakmak için:** `secenekler.html` dosyasını Chrome'da aç. Bütün tasarımları yan yana gösterir; "Canlı hâlini dene" çalışan taslağı açar. Davet taslağında ad yazıp "Geliyorum"a basınca hareket görünür. Dosyaları GitHub'da değil, indirilen klasörde aç.

## Bu klasörde ne var

| Yol | İçerik |
|---|---|
| `BRIEF.md` | Ekranlar, ortak metinler, değişmeyen kurallar. Her tasarım buna uyar |
| `BRIEF-2.md` | Sıcak ve yumuşak tur için değişenler; çelişirse bu geçerli |
| `METRIC.md` | Puanlama ölçütleri |
| `rounds/Dxx-ad/` | Bir tasarım |
| `rounds/K01/` | Tasarım öncesi eski görünümün puanı; seçenek değil |
| `tools/shot.mjs` | Resimleri çeker, taşma, küçük yazı ve karşıtlık denetimi yapar |
| `tools/sayfa.mjs` | `secenekler.html` dosyasını yeniler |

Tasarım klasöründe: `davet.html`, `planlarim.html`, `tanitim.html` (ekranlar), aynı adlı `.png` dosyaları, `sheet.png` (hepsi yan yana), `idea.md` (fikir, renk rolleri, hareket, 3B planı), `design.json` (ad ve açıklama), `verdict.json` / `verdict.md` (hakemin puanı), yazı tipleri ve lisansları.

## Var olan bir tasarımı değiştirmek

1. Önce o tasarımın `idea.md` dosyasını oku. Renk değiştirirken rolü değiştir, tek tek yerleri değil.
2. Doğru dosyayı düzenle. D05-D07'de ekranlar üretilir; doğrudan HTML'de yaptığın değişiklik sonraki üretimde silinir:

   | Tasarım | Düzenlenecek yer | Üretme komutu (`tasarim` klasöründe) |
   |---|---|---|
   | D01-D04 | HTML dosyalarının kendisi | Yok |
   | D05 | `kaynak/` (`kocan.js` çizim, `ortak.css` renk ve yazı) | `node rounds/D05-yumusak-kocan/kaynak/build.mjs` |
   | D06 | `build.mjs` (ekranlar, renk), `minder.mjs` (minderin 3B modeli) | `node rounds/D06-minder/build.mjs` (yaklaşık 2,5 dakika; önce kökte `pnpm install`) |
   | D07 | `kaynak/` (`cay.js` bardak, `ui.css` renk ve yazı, `*.src.html` ekranlar) | `node rounds/D07-cay-tepsisi/kaynak/build.mjs` |

3. Resimleri yenile: `node tools/shot.mjs rounds/D06-minder`. Chrome bulunamazsa yolunu `CHROME_PATH` ortam değişkenine yaz. Denetimin söylediği her şeyi düzelt, resimleri tam boyda aç ve bak.
4. `idea.md` değişen karara uymuyorsa onu da güncelle.
5. Yeniden puanlat (aşağıda), sonra `node tools/sayfa.mjs`.

Büyük bir değişiklikse eskisini bozma: klasörü yeni numarayla kopyala (örneğin `D08-minder-sade`), kopyada çalış. `design.json` içindeki adı değiştir ve eski `verdict.*` dosyalarını sil.

## Yeni tasarım eklemek

1. Sıradaki numarayla klasör aç. `BRIEF.md`, `BRIEF-2.md` ve `METRIC.md` dosyalarını oku.
2. Aynı gerçek içeriği kullan; özellik, istatistik ya da yorum uydurma.
3. Var olanlardan yalnızca renkle değil; yerleşim, yazı ve biçimle ayrılsın.
4. Resimleri çek, denetle, puanlat, sayfayı yenile.

**Puanlama:** Tasarımı yapan kendi işini puanlamaz. Ayrı bir alt ajan yalnızca `METRIC.md` dosyasını ve PNG'leri görür; koda, `idea.md` dosyasına ve eski puanlara bakmaz. `verdict.json` biçimi: `{"scores": [10 tam sayı], "floor": 0, "floor_reason": "", "fit": true, "first_glance": "", "must_fix": []}`.

**Skill'ler:** Bu iş `anti-slop-workers` (turlar ve puanlama), `ui-motion-kit` (hareket) ve `frontend-design` (tasarım) ile yapıldı. Sende kuruluysa kullan. Değilse bu dosya, `BRIEF.md` ve `METRIC.md` yeterlidir.

## Değişmeyen kurallar

- Bir yer = bir nesne. Boş ve dolu yerler sayılarak görülür; oylar ve yedek sırası da aynı nesneyle anlatılır.
- Marka mavisi `#4553D8` tanınır bir rolde kalır.
- Durum yalnızca renkle anlatılmaz; yanında biçim ve yazı vardır.
- Yazı en az 12 px, gövde 16 px civarı, karşıtlık 4,5:1, dokunma hedefi en az 44 px.
- Yazı tipi ücretsiz, gömülebilir ve ğ ş ı İ harfleri tam olmalı. Uzak dosya yüklenmez.
- Hareket değerleri `packages/tokens/src/motion.ts` ile aynıdır. Tek oyuncul an "Geliyorum"dur. `prefers-reduced-motion` açıkken hareket olmaz.
- Üye olmayan misafir, katılanların adlarını ve açık adresi görmez. Tasarım bunları gösteremez.

## Seçilen tasarımı uygulamaya geçirmek

Proje sahibi seçimi onaylamadan başlama. Yeni bir dalda çalış (`tasarim/minder` gibi) ve pull request aç; `main` dalında teknik iş sürüyor.

**1. Taslakta eksik olanları tamamla.** Üç taslakta da yalnızca üç ekran var. Çizilecekler: tanıtımın telefon hâli, koyu tema, giriş, profil oluşturma, etkinlik oluşturma, etkinlik ayrıntısı, arkadaşlar, bildirimler, sohbet, boş / yükleniyor / hata durumları.

**2. Ortak değerleri değiştir** (`packages/tokens/src`):

| Dosya | Ne değişir |
|---|---|
| `theme.ts` | `idea.md` içindeki roller: zemin → `background`, alan → `surface`, metin → `text`, sönük metin → `textMuted`, çizgi → `border`, eylem → `primary`, eylem üstü → `onPrimary`, ikincil eylem → `secondary`. `light` ve `dark` birlikte |
| `paper.ts` | Kâğıt çizimi; yerine yeni nesnenin çizimi gelir. Web ve mobil aynı yolları kullanır |
| `icons.ts` | İkonlar. `brandIcons` (Google, Apple, Instagram) değişmez |
| `motion.ts` | Değişmez |

Rol adlarını koru: ekranlar bu adları kullanır. Yanındaki `*.test.ts` dosyalarını da güncelle.

**3. Yazı tipini değiştir.** Web: `apps/web/public/fonts`, `globals.css` başındaki `@font-face`, `app/layout.tsx` içindeki ön yükleme. Mobil: `apps/mobile/package.json` ve `app/_layout.tsx`; üç yazı tipinin de `@expo-google-fonts` paketi var (`sansita`, `rosario`, `winky-sans`). Paylaşım görseli (`apps/web/lib/share-image.tsx`) ayrıca elle denetlenir. Lisans dosyasını da ekle.

**4. Nesneyi çizen parçaları değiştir.**

| | Web (`apps/web`) | Mobil (`apps/mobile`) |
|---|---|---|
| Plan ve boş yerler | `components/poster.tsx`, `comb.tsx`, `event-poster.tsx` | `components/poster.tsx`, `comb.tsx`, `paper.tsx`, `event-poster.tsx` |
| Oylar | `components/poll-vote.tsx` | `components/poll-vote.tsx`, `vote-strips.tsx` |
| Cevap ve "Geliyorum" anı | `components/reply-buttons.tsx`, `member-reply.tsx`, `app/e/` | `components/event-reply.tsx` |
| Düğme ve alanlar | `app/globals.css` | `components/controls.tsx`, `press.tsx` |
| Tanıtım ve 3B sahne | `app/page.tsx`, `components/landing-places.tsx`, `paper-scene.ts` | `app/karsilama.tsx` |
| Logo ve ikon | `components/mark.tsx`, `app/icon.svg` | `assets/`, `app.json` içindeki renkler |

3B sahnede korunacaklar: three.js yalnızca gerekince yüklenir; WebGL yoksa, hareket azaltılmışsa ya da veri tasarrufu açıksa düz çizim görünür; görünen sayı ile sahnedeki nesne sayısı hep aynıdır. Yeni nesnenin 3B biçimi hazırdır: D06'da `minder.mjs`, D07'de `cay.js` (bardağın yan profili), D05'te `kaynak/kocan.js`.

**5. Dokunma:** `supabase/`, `packages/api/`, `packages/core/`, `apps/*/lib/session*`, `apps/*/lib/supabase*`, `apps/web/app/api/`, `apps/web/app/giris/tamamla/`. Ekranlardaki veri çağrıları, form alanları, hata metinleri ve erişilebilirlik etiketleri de korunur. Giriş ekranında yalnızca sunucuda açık olan yolların düğmesi görünür; Google ve Apple düğmelerinin rengi ve işareti markaların kurallarına uyar.

**6. Denetle:** `pnpm typecheck`, `pnpm test`, `pnpm build`. Sonra tarayıcıda telefon ve masaüstü genişliği, açık ve koyu tema, azaltılmış hareket. Misafir olarak davet linkinden cevap vermeyi ve bir oylamayı baştan sona dene.
