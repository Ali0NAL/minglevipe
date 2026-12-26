# Tasarım brifi: Minglevipe

Minglevipe, "bir ara buluşalım" cümlesini günü, yeri ve katılımcısı belli bir plana çevirir. Farkı: davet edilen kişi uygulama indirmeden, üye olmadan, linke dokunup adını yazarak cevap verir; gün belli değilse grup birlikte oylar.

**Kim kullanır:** Türkiye'de 18+ üniversite öğrencileri, küçük arkadaş grupları. Çoğu davet sayfasını WhatsApp'tan, derste ya da otobüste, tek elle, birkaç saniyeliğine açar. Zor buldukları şey: grup sohbetinde kimin geldiğini ve son kararı bulmak.
**Sahibi ne istiyor:** "profesyonel bir iş istiyorum". Yapay zekâ yapmış gibi durmayacak.
**Neye benzememeli:** `reference/simdiki-*.jpg`. Koyu lacivert zemin, mor-mavi dolgu, her şey aynı yuvarlak kutuda. Sıradan bir iskelet.
3 tasarım yerleşim, renk, yazı ve biçim olarak açıkça farklı olmalı.

## Ekranlar
Her tasarımda bilgiler aynı. Özellik, slogan, istatistik, kullanıcı yorumu ya da süs etiketi uydurma. Bütün metinler Türkçe; cümle düzeninde.

**1. `davet.html`: Davet sayfası, telefon tarayıcısı, 390 geniş, kaydırılabilir.** Üye olmayan Deniz linke yeni dokundu.
- Halı saha maçı. 9 Ocak Cumartesi, 20:00. Kadıköy. Düzenleyen: Mert Can Yıldırımoğlu (uzun ad).
- Açıklama: "Bu sefer erken gelin, ısınmadan girince Efe'nin dizi gidiyor. Krampon yoksa halı saha ayakkabısı da olur."
- 14 kişilik; 11 kişi geliyor, 2 belki. 3 yer kaldı. Üye olmayan kişi listedeki adları GÖRMEZ, yalnızca sayıları görür.
- Açık adres: "Geliyorum" diyenlere görünür.
- Cevap: ad alanı ("Adın"), "Geliyorum", "Belki", "Gelemem". Üye olmak gerekmez.
- İkincil: Takvime ekle; "Etkinliği şikâyet et" (en sönük).
- Önce bulunacak: ne, ne zaman, ve cevap düğmeleri. Cevap düğmeleri 390x844'lük ilk görünümde olmalı.

**2. `planlarim.html`: Planlarım, mobil uygulama (iOS/Android), 390 x 844, tam sığar.** Üye Elif'in listesi. Üstte 47 px durum çubuğu, altta 34 px güvenli alan bırak.
- Halı saha maçı: 9 Ocak Cumartesi 20:00, Kadıköy, 11/14 geliyor, sen: Geliyorsun.
- Sinema gecesi: gün oylanıyor. 15 Ocak Cuma 4 oy, 16 Ocak Cumartesi 7 oy, 17 Ocak Pazar 2 oy. Oylama 10 Ocak'ta bitiyor. Elif henüz oy vermedi; bu en acil iş.
- Efe'nin doğum günü, sürpriz: 23 Ocak Cumartesi 19:30, Moda. Yedek listede, sıran 2.
- Arkadaşlarından: Piknik, Selin düzenliyor, 7 Şubat Pazar 13:00, Caddebostan. Cevap bekliyor.
- Alt menü: Planlarım (seçili), Oluştur, Arkadaşlar, Profil. Üstte bildirimler (3 okunmamış).
- Önce bulunacak: sıradaki plan ve senden beklenen iş (oy ver).

**3. `tanitim.html`: Tanıtım sayfası, masaüstü 1440 geniş, kaydırılabilir.** Link gelmeden siteyi açan biri.
- Ne olduğunu ürünün kendisiyle göster (davet, oylama, kim geliyor). Stok bölüm dizisi (hero, üç ikon kartı, logo şeridi, SSS) kullanma.
- Anlatılacaklar: üye olmadan cevap; gün oylaması ve kendiliğinden kapanma; kontenjan dolunca yedek liste; açık adresi yalnızca gelenler görür.
- Eylemler: "Etkinlik oluştur" (birincil), "Giriş yap". Altta: Gizlilik, Koşullar. Mağaza rozeti koyma; uygulama henüz mağazada yok.
- Ana başlığı sen yaz: düz, somut Türkçe. Slogan kokmasın.

## Kurallar
- Onaylı ürün kararı: marka mavisi `#4553D8` ve bilet fikri korunur. Mavi tasarımda tanınır bir rol taşımalı; zemini, yanındaki renkler ve miktarı serbest. Bilet fikri yorumlanabilir (yırtma, koçan, kapı girişi, sıra numarası...); düz "delikli kart" şart değil.
- Bir logo yazısı ya da işareti çiz ("Minglevipe"); üç ekranda da aynı, küçük boyda uygulama ikonu olabilecek kadar yalın.
- Tamamı açık temada. Rolleri (zemin, alan, metin, sönük metin, eylem, eylem üstü metin, çizgi, durum) `idea.md`'ye yaz; koyu tema sonra bu rollerden çıkacak.
- Next.js/CSS ve React Native ile yapılacak: bulanıklık, karma (blend) ve ağır SVG süzgeci gibi ikisinde birden olmayan etkilere dayanma.
- Yazı en az 12 px, gövde 16 px. Karşıtlık 4,5:1. Dokunma hedefi en az 44 px. Durumlar renksiz de anlaşılmalı.
- Yazı tipleri ücretsiz, gömülebilir, Türkçe karakterli (ğ ş ı İ ö ç ü). Dosyayı tasarım klasörüne koy; uzak dosya yok. `npm pack @fontsource/...` ya da `@fontsource-variable/...` ile indirilebilir (scratchpad'de aç, yalnızca gereken woff2 dosyalarını kopyala; hem latin hem latin-ext).
- Fotoğraf yok: gerçek etkinlikte görsel bulunmayacak.
- Açıklık etkiden önce gelir.

## Design skill
`~/.claude/plugins/marketplaces/claude-plugins-official/plugins/frontend-design/skills/frontend-design/SKILL.md`
- Kullan: konudan yola çıkma, yazı tipi seçimi, varsayılanlardan kaçınma, metin yazımı, "Restraint and self-critique".
- Atla: müşteriyle onaylaşma adımı.
- Çatışma: mavi ve bilet kararı skill'in serbestliğinden önce gelir.

## Tasarım başına dosyalar
`rounds/D01-kisa-ad/`: ekran başına bir HTML, `design.json`, `idea.md` (en çok 14 satır: fikir, roller ve renkler, yazı tipleri, öteki ekranlara nasıl büyür, hareketin fikri: tek bir akılda kalan an).
`design.json`: `{"name": "...", "group": "Tur 1", "text": "Sahibine bir iki düz cümle."}`
Resimler: `tasarim` klasöründe `node tools/shot.mjs rounds/D01-ad`. Aynı anda tek kopya çalıştır. PNG'leri, sheet.png'yi ve denetim raporunu üretir.
