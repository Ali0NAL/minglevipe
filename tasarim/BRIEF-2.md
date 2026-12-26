# Brif 2: sıcak ve yumuşak hatlı

`BRIEF.md` geçerlidir (ekranlar, metinler, içerik, kurallar). Burada yalnızca değişenler yazar.

**Sahibinin sözü:** "sıcak yumuşak hatlı bir tasarım dili... şu anki tasarım biraz afiş gibi duruyor... animasyonlar gayet güzel... burdan da bir şey kaybetmeyelim."

**Anlamı:** Bir arkadaşının evine çağrılmış gibi. Sıcak renkler, kıvrımlı biçimler, dolgun ve dokunulası parçalar, sakin boy farkları, rahat boşluk. Dev, bağıran, sıkışık büyük başlık ve sert kesik kenar yok.

**Tuzak:** "Sıcak ve yumuşak" kolayca sıradanlaşır: krem zemin + terrakota + serif; pastel geçiş; her şey aynı yuvarlak kartta; hap rozetler; emoji; bulanık parıltı; şişirilmiş oyuncak görünümü. Yumuşaklık köşe yarıçapından değil, seçilen nesnenin kendi biçiminden gelmeli.

**Kaybolmayacaklar**
- Bir yer = bir nesne. Boş ve dolu yerler sayılarak görülür; "Geliyorum" deyince nesne değişir ve sayı birlikte iner.
- Oylar ve yedek sırası aynı nesneyle anlatılır.
- Marka mavisi `#4553D8` tanınır bir rolde kalır.
- Hareket: açılışta parçalar sırayla yerine oturur (45 ms arayla, toplam en çok 1,2 sn), basınca 0,96 küçülme, tek bir oyuncul an ("Geliyorum"). Yaylar `packages/tokens/src/motion.ts` ile aynı: snappy 18/320/0,6; smooth 22/180/1; bouncy 11/160/0,9. `prefers-reduced-motion` desteklenir.
- Derinlik: nesne üç boyutlu düşünülür. Tanıtımda, uygulamada WebGL sahnesi olacak bir büyük an bulunur; burada CSS 3B ya da SVG ile, gerçek ışık ve gölge mantığıyla çizilir. Bu brifte geçiş (gradient) yalnızca nesnenin hacmini göstermek için serbesttir, zemin süsü olarak değil.

**Çalışan taslak:** `davet.html` içinde ad yazıp "Geliyorum"a basınca nesne, sayı ve cevap durumu değişmeli. `tanitim.html` içindeki büyük nesneye dokununca tepki vermeli. Resim çekilirken (yüklendikten 1,5 sn sonra) her şey yerine oturmuş ve cevap verilmemiş olmalı.
