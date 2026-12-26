# Minder
Fikir: Eve gelen her arkadaş için yere bir minder konur. Kabarık minder boş yer; biri "Geliyorum" deyince oturduğu yerden çöker ve kırışır. Aynı minder oyu (üst üste yığın, en yüksek gün kazanır) ve yedeği (duvara yaslı, yer bekler) anlatır.
Yerleşim: Kutu yok. Ekran bir odadır: açık duvar, koyu yer. Minderler sohbet halkası, duvar dibi sırası ya da yığın olur; bilgi aralarında kalan boş yerde durur.
Roller: zemin/duvar #F8CF98, yer #EFB473, alan #FFF4E2, metin #3A1330, sönük metin #6A3036, eylem #4553D8, eylem üstü metin #FFFFFF, çizgi #9A5A3C, oylama alanı #4C1D3D (metni #FFF4E2 / #F8D9B4), uyarı #8A1030.
Düz mavi tek şey söyler: boş yer; onu almak için basılan düğme de mavidir. Senin minderin keten üstüne mavi yollu, tek açık renkli olandır; Planlarım'da öne çekilmiş ve büyüktür. Evin kumaşları: vişne #A8324A, hardal #DD9A22, mürdüm #6A2F52, zeytin #8B8048.
Durum (renksiz): boş = yüksek ve düz, dolu = alçak, çukur ve kırışık, senin = açık renk ve yollu, yedek = dik duruyor. Yanında her zaman yazı var.
Desen: çubuklu, çintemani, kilim su yolu. Yalnızca birkaç minderde; zeminde hiç yok.
Yazı: Sansita 400 ve 700 (Omnibus-Type, SIL OFL 1.1). Uçları dolgun, gövdesi sakin; Türkçe harfleri tam.
Biçim: Düğme ve alanlar dikilmiş kılıf gibi, köşesi çekik, kenarı içe kavisli; birincil düğmede minderin biyesi var. İkonlar aynı parçadan.
Öteki ekranlar: Oluştur'da kontenjan arttıkça yere minder eklenir; 20'yi geçince son sıra çizilir, toplam yazıyla verilir. Kontenjansız planda yalnızca gelenler görünür.
Hareket: Minderler 45 ms arayla yere konur. Tek oyuncul an "Geliyorum": mavi minder bouncy yayla çöker, senin kumaşın ortadan kenara serilir, komşuları hoplar, sayı 3'ten 2'ye iner. Azaltılmış harekette son hâl hemen görünür.
3B: minder.mjs'teki yüzey denklemi (kabarıklık, fitil biye, düğme, çöküntü 0-1) WebGL ağının kendisidir; burada aynı model önceden ışıklandırılıp WebP olarak gömüldü. Yayı aynı "çöküntü" değeri sürer. node build.mjs üç ekranı üretir.
