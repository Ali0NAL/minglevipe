# Minglevipe

"Bir ara buluşalım" cümlesini günü, yeri ve katılımcısı belli bir plana çeviren web ve mobil uygulama. Ürün planı: [docs/PLAN.md](docs/PLAN.md)

## Yapı

| Yol | İçerik |
|---|---|
| `apps/web` | Next.js |
| `apps/mobile` | Expo (iOS, Android) |
| `packages/core` | Ortak kurallar ve doğrulama |
| `packages/api` | Supabase sorguları |
| `packages/i18n` | Metinler |
| `packages/tokens` | Renk, ölçü, çizim ve hareket |
| `supabase` | Veritabanı şeması ve erişim testleri |
| `tasarim` | Tasarım seçenekleri ve kuralları; başlangıç: [tasarim/CLAUDE.md](tasarim/CLAUDE.md) |

## Kurulum

Gerekenler: Node.js 22+, Docker Desktop (açık olmalı) ve pnpm. pnpm yoksa bir kez `npm install -g pnpm@11.29.1`.

1. `pnpm install`
2. `pnpm db:start`
3. `apps/web/.env.example` ve `apps/mobile/.env.example` dosyalarını aynı klasörlere `.env.local` adıyla kopyala. `pnpm supabase status` çıktısındaki publishable anahtarı ikisine de, secret anahtarı yalnızca web dosyasına yaz.
4. `pnpm web` ya da `pnpm mobile`

`.env.local` dosyaları ve yerel veritabanındaki kayıtlar depoda yoktur; her bilgisayarda bu adımlar yeniden yapılır.

Yerelde gerçek e-posta gönderilmez; giriş kodları http://127.0.0.1:54324 adresinde görünür.

## Giriş yolları

E-posta kodu her zaman açıktır. Diğerlerinin düğmesi, yalnızca sunucuda açılınca görünür.

**Google**

1. [Google Cloud Console](https://console.cloud.google.com/auth/clients) içinde "Web application" türünde bir OAuth istemcisi oluştur.
2. "Authorized JavaScript origins": `http://localhost:3000` ve `http://localhost:8081`
3. "Authorized redirect URIs": `http://127.0.0.1:54321/auth/v1/callback`
4. `supabase/.env.local` dosyası oluştur (Git'e girmez):

   ```
   GOOGLE_LOGIN=true
   GOOGLE_CLIENT_ID=...
   GOOGLE_CLIENT_SECRET=...
   ```

5. `pnpm db:stop`, sonra `pnpm db:start`.

Yayında aynı bilgiler Supabase paneline girilir; dönüş adresi `https://<proje>.supabase.co/auth/v1/callback` olur. Gerçek telefonda Google girişi de yayındaki projeyi ister, çünkü telefon bu bilgisayarın `127.0.0.1` adresine ulaşamaz.

**Apple:** Ücretli geliştirici hesabı ve https alan adı ister; `http://127.0.0.1` kabul etmediği için yerelde denenemez. Yayında Supabase paneline girilir. Gizli anahtar 6 ayda bir yenilenir.

**SMS:** Yerelde yalnızca `0555 000 00 00` numarası ve `123456` koduyla çalışır, SMS gitmez. Yayında Supabase paneline bir SMS sağlayıcısı (örneğin Twilio) girilir; her SMS ücretlidir. Yalnızca telefonla girenlere e-posta haberi gidemez.

**Instagram:** Meta, kişisel hesaplarla girişi 2024'te kapattı; yalnızca işletme ve içerik üreticisi hesapları girebilir ve uygulama incelemesi gerekir. Açmak için Supabase'de `custom:instagram` adlı özel sağlayıcı kurulur, sonra `INSTAGRAM_LOGIN` ve `EXPO_PUBLIC_INSTAGRAM_LOGIN` değerleri `true` yapılır. Bu yol denenmedi.

## Kontroller

| Komut | Ne yapar |
|---|---|
| `pnpm typecheck` | Tip denetimi |
| `pnpm test` | Birim testleri |
| `pnpm db:test` | Veritabanı erişim kuralları |
| `pnpm test:integration` | Uçtan uca giriş, etkinlik, oylama ve arkadaşlık (en çok 1,5 dakika); `SUPABASE_PUBLISHABLE_KEY` ve `SUPABASE_SECRET_KEY` ortam değişkenlerini ister. Veritabanı yeni başladıysa ilk çalıştırmada canlı mesaj testi düşebilir; tekrar çalıştır |
| `pnpm db:types` | Şema değişince veritabanı tiplerini yeniler |

## Yayın ve yönetim

- **Bildirim gönderimi:** Veritabanı, bekleyen bildirim varken dakikada bir `/api/bildirim-gonder` adresini çağırır. Yayında Supabase Vault'a `deliver_url` ve `deliver_secret` eklenir; web sunucusunda aynı anahtar `DELIVER_SECRET` olur. Yerelde bunları `supabase/seed.sql` kurar.
- **Şikâyetler:** Studio'da `select * from public.reports where resolved_at is null;` ile görülür, `select private.resolve_report('<id>', 'dismissed');` ile kapatılır. `removed` içeriği kaldırır, `suspended` ayrıca hesabı kapatır.
- **Kelime filtresi:** `private.banned_words` tablosu.
