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
| `tasarim` | Tasarım denemeleri ve kuralları |

## Kurulum

Gerekenler: Node.js 22+, Docker Desktop (açık olmalı) ve pnpm. pnpm yoksa bir kez `npm install -g pnpm@11.29.1`.

1. `pnpm install`
2. `pnpm db:start`
3. `apps/web/.env.example` ve `apps/mobile/.env.example` dosyalarını aynı klasörlere `.env.local` adıyla kopyala. `pnpm supabase status` çıktısındaki publishable anahtarı ikisine de, secret anahtarı yalnızca web dosyasına yaz.
4. `pnpm web` ya da `pnpm mobile`

`.env.local` dosyaları ve yerel veritabanındaki kayıtlar depoda yoktur; her bilgisayarda bu adımlar yeniden yapılır.

Yerelde gerçek e-posta gönderilmez; giriş kodları http://127.0.0.1:54324 adresinde görünür.

## Kontroller

| Komut | Ne yapar |
|---|---|
| `pnpm typecheck` | Tip denetimi |
| `pnpm test` | Birim testleri |
| `pnpm db:test` | Veritabanı erişim kuralları |
| `pnpm test:integration` | Uçtan uca giriş, etkinlik, oylama ve arkadaşlık (en çok 1,5 dakika); `SUPABASE_PUBLISHABLE_KEY` ve `SUPABASE_SECRET_KEY` ortam değişkenlerini ister |
| `pnpm db:types` | Şema değişince veritabanı tiplerini yeniler |

## Yayın ve yönetim

- **Bildirim gönderimi:** Veritabanı, bekleyen bildirim varken dakikada bir `/api/bildirim-gonder` adresini çağırır. Yayında Supabase Vault'a `deliver_url` ve `deliver_secret` eklenir; web sunucusunda aynı anahtar `DELIVER_SECRET` olur. Yerelde bunları `supabase/seed.sql` kurar.
- **Şikâyetler:** Studio'da `select * from public.reports where resolved_at is null;` ile görülür, `select private.resolve_report('<id>', 'dismissed');` ile kapatılır. `removed` içeriği kaldırır, `suspended` ayrıca hesabı kapatır.
- **Kelime filtresi:** `private.banned_words` tablosu.
