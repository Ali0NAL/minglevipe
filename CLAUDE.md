# Minglevipe

"Bir ara buluşalım" cümlesini günü, yeri ve katılımcısı belli bir plana çeviren web ve mobil uygulama. Ürün kararları: [docs/PLAN.md](docs/PLAN.md). Kurulum, giriş yolları ve komutlar: [README.md](README.md).

## İş bölümü

İki iş aynı anda yürüyor. Hangisini yaptığını bilmiyorsan kullanıcıya sor.

| İş | Dosyaları |
|---|---|
| **Tasarım:** görünümü seçmek, değiştirmek, uygulamaya geçirmek | `tasarim/`, `packages/tokens/`, `apps/web/app/globals.css`, ekranların görünümü |
| **Teknik altyapı:** giriş, veritabanı, bildirim, iş kuralları | `supabase/`, `packages/api/`, `packages/core/`, `apps/*/lib/`, `apps/web/app/api/`, `apps/web/app/giris/tamamla/` |

- Tasarımla ilgili her işten önce [tasarim/CLAUDE.md](tasarim/CLAUDE.md) dosyasını oku. Tasarımın durumu ve seçim orada yazar.
- Öbür işin dosyasını değiştirmen gerekiyorsa önce kullanıcıya söyle, değişikliği küçük tut ve ayrı commit yap.
- `apps/*/app` ve `apps/*/components` ortaktır: aynı dosyada hem görünüm hem davranış vardır. Tasarım işi veri çağrılarını ve form davranışını, teknik iş görünümü olduğu gibi bırakır.

## Kurallar

- Arayüz ve belgeler Türkçe. Ekrandaki metinler `packages/i18n` paketinden gelir.
- Renk, ölçü, çizim ve hareket değerleri `packages/tokens` paketinden gelir; ekranlara elle değer yazma.
- Next.js kodu yazmadan önce [apps/web/AGENTS.md](apps/web/AGENTS.md) dosyasını oku.
- `.env.local` dosyalarını ve anahtarları asla commit etme.
- Bitirmeden önce `pnpm typecheck` ve `pnpm test`. Veritabanı değiştiyse `pnpm db:test`, web değiştiyse `pnpm build` de çalıştır.
- Yayınlanmış bir migration dosyasını değiştirme; yenisini ekle.
