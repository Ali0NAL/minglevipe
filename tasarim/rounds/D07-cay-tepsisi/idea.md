# Çay tepsisi
Fikir: "Bir çay koy, geliyorum." Bir plan bir tepsi, bir yer bir ince belli bardaktır. "Geliyorum" deyince bardak dolar; boş bardak boş yerdir.
Bilet: Bardağın kendisi biletin yerini tutar: dolu bardak ayrılmış yer, tepsinin yanındaki boş bardak yedek sırası.
Oylar: Her günün kendi tepsisi var; tepsinin boyu oy sayısı kadar uzar. Oy verince senin bardağın eklenip dolar.
Biçim: Yarıçap yok, tek eğri var: bardağın yan profili. Düğmeler, ad alanı, takvim ve menü ikonları bu eğriyle çizilir. Büyük yay yuvarlak masanın kenarıdır, ekran başına en çok bir kez kullanılır.
Roller: zemin #FCEFF1, masa #F0BFC0 (tepsinin durduğu yer), alan #FFFFFF, metin #32132F, sönük metin #6A3A53, eylem #4553D8, eylem üstü metin #FFFFFF, ikincil eylem #FFFFFF + #6A3A53 çizgi, çizgi #D79AA3, bildirim #B5300F.
Mavi: Yalnızca tepsi, altlık ve eylem; tanıtımda adres bölümü tepsinin içidir. Çay rengi yalnızca dolu yer, bildirim sayısı ve işaretteki ikinci bardak.
Durum: dolu/boş bardak renksiz de ayrılır; yanında her zaman sayı ya da söz var.
Yazı: Rosario (300-700, SIL OFL 1.1). Çizgilerinin ortası hafifçe incelir, bardağın beli gibi. Tek aile, başlık 700, gövde 450.
Kontenjan: 14'e kadar 5-4-5 dizilir; büyük grupta son 14 yer çizilir, toplam yazıyla verilir. Kontenjansız planda tepsi gelen kadar uzar.
Öteki ekranlar: Oluştur boş tepsiyle başlar, kontenjan arttıkça bardak konur. Koyu temada masa koyulaşır, çayın ışığı kalır.
Hareket: Açılışta bardaklar 45 ms arayla tepsiye oturur. Tek oyuncul an: "Geliyorum" deyince çay ince akar, yükselir, çalkalanıp durulur; sayı o anda iner. Azaltılmış harekette bardak ve sayı bir anda değişir.
3B sahne: Bardak bir dönel profildir; aynı 12 nokta WebGL'de LatheGeometry olur. Işık sol arkadan, gölge ve çayın turuncu ışığı sağ öne düşer.
