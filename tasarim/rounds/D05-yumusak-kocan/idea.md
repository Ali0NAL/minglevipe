# Yumuşak koçan
Fikir: Koparmalı ilan aynı ilan; kâğıdı kalınlaştı, iki yüzlü oldu ve kıvrılıyor. Bir koçan bir yer. Gelen koparır, asılı kalan boştur.
Anlam: Mavi yüz plan ve boş yer; sarı arka yüz seni ilgilendiren: biletin, senden beklenen oylama, yedekteki sıran. Rulo = bekleyen koçan, yarı kopuk koçan = "belki".
Roller: zemin #F9CFC4 (sıcak duvar), kâğıt/eylem #4553D8, eylem üstü metin #FFFFFF, arka yüz #FFBE55, arka yüz üstü metin ve metin #3D1A3A, sönük metin #74404E, alan #FFF3ED, giriş alanı #FFFFFF, çizgi #E4A396, yırtık lif #FFF1DF. Kenar kalınlığı: #303CB4, #DE9434.
Durum: şekil ve yazı birlikte söyler; yalnızca renge bırakılan durum yok.
Yazı: tek aile, Winky Sans (SIL OFL 1.1). Kalem ucu yuvarlak, harfleri elden çıkmış gibi; dar olduğu için koçana sığar. Başlık 600, gövde 400.
Biçim: Yumuşaklık kâğıttan gelir: kıvrık köşe, lifli yırtık, bükülen uç. Düğme koçan gibidir: üstü düz kesik, altı yuvarlak.
Hacim: Koçan tek bir eğri olarak hesaplanır; ışık sol üstten, renk kâğıdın yönünden çıkar. Aynı eğri WebGL'de köşe konumu olur (bugünkü paper-scene.ts gibi); React Native'de aynı yollar react-native-svg ile çizilir.
Hareket: Açılışta rulolar 45 ms arayla açılır (smooth). "Geliyorum": koçan çekilir, kopar, uçarken sarı yüzüne döner ve ad alanının yerine bilet olarak serilir; sayı aynı anda 2 olur.
Öteki ekranlar: Oluştur boş mavi ilandır, kontenjan yazdıkça koçan eklenir; bildirimler sarı koçanlar; etkinlik ayrıntısı davetle aynı kalıp.
Sınır: 14'ten çok yerde son 14 koçan çizilir, toplam yazıyla verilir.
