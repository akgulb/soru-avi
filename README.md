# Soru Avı

3. sınıf çocuklar için tablette oynanan, süreli bir soru oyunu.

- **1229 çoktan seçmeli soru:** MEB *3. Sınıf Çalışma Soruları 1–2* kitaplarından Türkçe, Matematik, Fen Bilimleri ve Hayat Bilgisi soruları, ÖDSGM İngilizce çalışma yapraklarından da İngilizce soruları. Doğru cevaplar kitapların cevap anahtarlarından alındı.
- **Süre başta seçilir:** 5, 10, 15 veya 20 dk; istenirse − / + ile başka bir süre. Süre bitince kaç soru çözüldüğü, kaçının doğru, kaçının yanlış olduğu ve ders ders dağılım gösterilir.
- **Haftadan haftaya ilerler:** Her turda seçili her dersten 1 soru gelir: önce 1. haftadan Türkçe, Matematik, Fen, Hayat Bilgisi ve İngilizce, sonra 2. haftadan, sonra 3. haftadan… Aynı haftanın içinden hangi sorunun geleceği rastgele seçilir. Bir sonraki oyun, kalınan haftadan devam eder.
- **Hangi haftaya kadar:** Varsayılan olarak okul takviminde bugüne kadar geçen haftalar seçilir (2026–2027 takvimi, ara tatiller hariç). Kaydırma çubuğuyla değiştirilebilir. Bu sınıra gelince sorular yeniden 1. haftadan başlar ve daha önce doğru yapılan sorular atlanır.
- **Yanlışlar geri döner:** Yanlış yapılan sorular kaydedilir ve sonraki oyunlarda 5 soruda bir "Tekrar" olarak yeniden sorulur. Doğru yapılınca listeden çıkar.
- **Birden çok oyuncu:** Her çocuğun ayrı ilerlemesi, geçmiş oyunları ve yanlış soruları olur.
- Soru görselindeki küçük yazıları okumak için soruya dokununca görsel büyür.

Veriler yalnızca tablette saklanır, hiçbir sunucuya gönderilmez. İlk açılışta sorular (~34 MB) bir kez indirilir; sonra internet olmadan da çalışır.

## Haftalar hakkında not
Kitaplarda hafta bilgisi yok. Bu yüzden 1. kitap (1. dönem) 1–18. haftalara, 2. kitap (2. dönem) 19–37. haftalara kitaptaki sırasıyla eşit olarak dağıtıldı. İngilizce de ünite sırasıyla yıla yayıldı. Matematik, Fen ve Hayat Bilgisi ünite ünite ilerler. Türkçede ise sorular kazanımlara göre sıralanmıştır. Okulda işlenen konu sırası birebir tutmayabilir.

## Tablete kurulum
**iPad:** Linki **Safari**'de aç → **Paylaş** → **Ana Ekrana Ekle**.
**Android tablet:** Linki **Chrome**'da aç → **⋮** → **Ana ekrana ekle** / **Uygulamayı yükle**.

## Yayınlama (bir kez)
Kütüphane uygulamasında yaptığın gibi GitHub Pages ile:

1. github.com → **New repository** → ad: `soru-avi` → **Public** → **Create**.
2. **uploading an existing file** → zip'ten çıkan klasördeki her şeyi (`data` klasörü dahil) sürükle bırak → **Commit changes**.
   (Web'den yüklemede tek seferde en fazla 100 dosya, dosya başına en fazla 25 MB sınırı var; buradaki dosyalar bu sınırların altında.)
3. **Settings → Pages** → Branch: **main**, **/ (root)** → **Save**.
4. 1–2 dakika sonra `https://akgulb.github.io/soru-avi/` adresinde açılır.
