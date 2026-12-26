# Backlog — Prompter

Claude bu dosyayı **yukarıdan aşağıya** işler. Sıra önemlidir; bir işin bağımlılığı bitmeden ona geçilmez.

## Durum işaretleri

- `[ ]` yapılacak
- `[~]` kod bitti, **cihazda test bekliyor** (Furkan doğrulayınca `[x]` olur)
- `[x]` bitti
- `[!]` engellendi — sebebi satırın altında yazılı

## Etiketler

- **BULUT** — tamamen bulutta/otomatik yapılabilir (typecheck + lint + test yeterli)
- **CİHAZ** — kod otomatik yazılabilir ama doğrulama gerçek telefonda; bitince `[~]` yapılır
- **FURKAN** — benden bilgi, hesap veya onay gerekir; sormadan ilerleme

---

## Sprint 1 · Altyapı

- [x] **PRM-1** Expo + TypeScript projesi — BULUT
  - Kabul: proje kurulu, ESLint/Prettier, `typecheck`/`lint`/`test` script'leri hatasız.
- [x] **PRM-2** Development build — CİHAZ, FURKAN
  - Kabul: expo-dev-client kurulu; `app.config.ts` hazır; uygulama Android telefonda açılıyor.
  - Furkan'dan: uygulama adı, paket adı (ör. `com.termoland.prompter`).
  - Durum: ad `Cue Cam`, paket `com.ozkulfurkan.cuecam`; Android emülatörde (API 37) ve Furkan'ın telefonunda (EAS preview APK) açılıyor, 3 sekme görünüyor.
- [~] **PRM-3** EAS Build profilleri — CİHAZ, FURKAN
  - Kabul: `eas.json` (development, preview, production); Android preview APK telefona kuruluyor; iOS internal distribution.
  - Furkan'dan: `eas login`, gerekirse EXPO_TOKEN.
  - Durum: EAS projesi `@ozkulfurkan/cuecam`; Android keystore EAS'te.
  - ✅ Android: preview APK telefona kuruldu, bilgisayarsız açılıyor (Furkan doğruladı).
  - Ertelendi: iOS internal distribution — Apple Developer hesabı alınınca yapılacak; o zamana kadar madde `[~]` kalır.
- [x] **PRM-4** Navigasyon iskeleti — BULUT
  - Kabul: Senaryolar / Kayıt / Ayarlar sekmeleri; Kayıt tam ekran ayrı yığın; render testi geçiyor.
- [x] **PRM-5** Tasarım sistemi — BULUT, FURKAN
  - Kabul: `src/theme` (karanlık varsayılan + açık), Button/Card/IconButton/Slider/Screen; ekranlarda sabit renk/boyut yok.
  - Furkan'dan: 2 palet önerisinden birini seçmesi.
  - Seçim: Palet A · Sinema (amber vurgu). Arayüz metinleri şimdilik İngilizce (TR çeviri PRM-20).
  - Güncelleme (2026-12-26): vurgu bordo/gül oldu → PRM-40.
- [x] **PRM-6** Çökme raporlama (Sentry) — CİHAZ, FURKAN
  - Kabul: Sentry yapılandırılmış, DSN ortam değişkeninden; dev modda "Test çökmesi" butonu; olay panelde görünüyor.
  - Furkan'dan: Sentry hesabı ve DSN.
  - Durum: org `ozkulfurkan`, proje `cuecam`; DSN ve token `.env` ve EAS ortam değişkenlerinde. Emülatörde test olayı gönderildi (event `b6e3355654a047debb86b88ea2fa03b4`).
  - ✅ Test olayı Sentry panelinde görüldü (Furkan doğruladı).

## Sprint 2 · Kamera ve kayıt (önkoşul: PRM-2)

- [~] **PRM-7** Kamera ve mikrofon izinleri — CİHAZ
  - Kabul: izin akışı; reddedilince ayarlara yönlendirme; iOS izin metinleri TR/EN.
  - Durum: VisionCamera 5 + Nitro; Kayıt ekranında izin kapısı. Android emülatörde (API 37) tam akış denendi: izin iste → kamera → mikrofon, ilk ret → tekrar sor, ikinci ret → "Open Settings" → izin verilip dönünce "Camera ready".
  - Cihazda nasıl test edilir (Android telefon, yeni APK gerekir):
    1. Uygulamayı kaldırıp yeni derlemeyi kur (izinler sıfırdan başlasın).
    2. Kayıt sekmesine bas → "Camera and microphone" ekranı → "Allow access".
    3. Önce kamera, sonra mikrofon izni sorulmalı; ikisine de izin ver → "Camera ready".
    4. Telefon Ayarlar → Uygulamalar → Cue Cam → İzinler'den mikrofonu kapat, uygulamaya dön → Kayıt → "Microphone access is off" + "Open Settings".
    5. "Open Settings" Cue Cam'in ayar sayfasını açmalı; mikrofonu aç, geri dön → ekran kendiliğinden "Camera ready" olmalı.
  - iOS: izin metinleri TR/EN `app.config.ts`'te; Apple hesabı gelince iPhone'da aynı adımlar (Türkçe telefonda Türkçe metin görünmeli).
- [~] **PRM-8** Kamera önizleme — CİHAZ
  - Kabul: tam ekran önizleme, ön/arka geçişi, 30 fps.
  - Durum: tam ekran önizleme, ön kamerayla başlar (aynalı), sağ üstte değiştirme düğmesi; oturum 30 fps kısıtıyla açılır. Kamera yalnızca ekran açık ve uygulama ön plandayken çalışır. Android emülatörde: ön ve arka 30 fps, arka plana alınca kamera kapanıyor, dönünce devam ediyor.
  - Cihazda nasıl test edilir (dev build veya yeni APK):
    1. Kayıt sekmesi → tam ekran ön kamera görüntüsü; görüntü ayna gibi olmalı (sağ elini kaldırınca ekranda sağda).
    2. Dev build'de alt ortada "30 fps · front" yazısı görünmeli.
    3. Sağ üstteki düğmeyle arka kameraya geç → "30 fps · back"; tekrar bas → ön kamera.
    4. Ana ekrana çık, 5 sn bekle, geri dön → görüntü donmadan devam etmeli; telefonda kamera göstergesi arka planda sönmüş olmalı.
    5. Sol üstteki X ile kapat → ana ekran.
- [~] **PRM-9** Video ve ses kaydı — CİHAZ
  - Kabul: başlat/durdur, süre sayacı, 1080p, ses senkron.
  - Durum: alt ortada kayıt düğmesi, üstte kırmızı süre sayacı; video + ses aynı dosyaya (1080p hedef, 30 fps). Kayıt sürerken kamera değiştirme, Kapat ve geri tuşu kilitli. Dosya şimdilik uygulamanın geçici klasöründe (galeriye kaydetme PRM-10).
  - Emülatörde ölçülen: 19,9 sn kayıt; görüntü 19,88 sn / ses 19,90 sn (fark 20 ms), ~29 fps. Çözünürlük 720p ve ses AMR 8 kHz çıktı — emülatörün kayıt profilleri en fazla 720p ve yalnızca AMR tanımlıyor; 1080p ve AAC ses gerçek telefonda doğrulanmalı.
  - Cihazda nasıl test edilir (dev build veya yeni APK):
    1. Kayıt → kırmızı daireye bas → üstte 00:00'dan sayan kırmızı sayaç; düğme kareye döner, X ve kamera değiştirme gizlenir.
    2. Kayıt sürerken telefonun geri tuşu/hareketi ekranı kapatmamalı.
    3. Saniyeyi yüksek sesle sayarak ~20 sn konuş, kareye basıp durdur → dev build'de altta "Recorded 00:20 → …mp4" görünür.
    4. Galeriye kaydetme PRM-10'da geldiğinde: videoyu aç, dudak hareketi ile ses aynı anda olmalı; video bilgisinde 1080×1920 görünmeli, ses net (telefon kalitesi değil) olmalı.
    5. Arka arkaya 3 kısa kayıt al; her biri ayrı dosya olmalı, uygulama donmamalı.
- [~] **PRM-10** Galeriye kaydetme — CİHAZ
  - Kabul: video "Prompter" albümünde; eski Android, yeni Android ve iOS'ta çalışıyor.
  - Durum: kayıt bitince video "Prompter" albümüne kaydedilir (yoksa oluşturulur), sonra uygulamanın geçici kopyası silinir. Galeri izni ilk kayıt bitiminde istenir; reddedilirse mesaj + "Open Settings". İzinler yalnızca video için (Android 13+ READ_MEDIA_VIDEO; eski Android depolama izni; iOS fotoğraf arşivi, TR/EN metin).
  - Android emülatörde (API 37 = yeni Android) doğrulandı: izin penceresi → "Saved to the "Prompter" album"; 3 kayıt `Pictures/Prompter/` altında, geçici klasör boş.
  - Cihazda nasıl test edilir:
    1. Uygulamayı kaldırıp yeni APK'yı kur. Kayıt → kısa bir video çek → durdur.
    2. Galeri izni sorulmalı → "Allow all" → altta "Saved to the "Prompter" album".
    3. Telefonun Galeri/Fotoğraflar uygulamasında "Prompter" albümünü aç; video orada ve oynuyor olmalı. Videonun bilgilerinde 1080×1920 ve net ses olmalı (PRM-9 doğrulaması).
    4. İkinci bir video çek → aynı albüme eklenmeli (ikinci "Prompter" albümü oluşmamalı).
    5. Ayarlar → Uygulamalar → Cue Cam → İzinler → Fotoğraflar ve videolar → "İzin verme"; yeni kayıt → "Not saved…" mesajı + "Open Settings" düğmesi.
    6. Eski Android (9 veya altı) cihaz varsa aynı adımlar: izin penceresi "dosyalara erişim" olarak görünür.
    7. iOS: Apple hesabı gelince aynı adımlar; Fotoğraflar → Albümler → "Prompter".
- [!] **PRM-11** Ön kamera ayna ayarı — CİHAZ
  - Kabul: önizleme aynalı; kaydın aynalı olup olmayacağı seçilebiliyor.
  - Ertelendi (Furkan, 2026-11-02): seçenek şimdilik eklenmeyecek, ihtiyaç olursa sonra. Karar: kayıt aynasız olmalı (önizleme aynalı kalır).
  - Şu anki durum: önizleme ön kamerada aynalı (`mirrorMode="auto"`). Kaydedilen dosyanın aynalı olup olmadığı telefonda kontrol edilmeli: üzerinde yazı olan bir şeyle ön kamerada çek, galeride yazı düz okunuyor mu?
  - Uygulama notu: VisionCamera'nın `Camera` bileşeni tek bir `mirrorMode`'u önizleme ve kayda birlikte uygular. Aynasız kayıt + aynalı önizleme için kamera `mirrorMode="off"` çalıştırılıp yalnızca önizleme görünümü yatayda çevrilebilir (Android'de `implementationMode="compatible"` gerekir).

## Sprint 3 · Prompter motoru (MVP)

- [~] **PRM-12** Akan yazı motoru — CİHAZ
  - Kabul: akış Reanimated ile UI thread'de; kamera ve kayıt açıkken takılma yok. Hız→piksel/sn hesabı saf fonksiyon + test.
  - Durum: `useFrameCallback` ile her karede UI thread'de ilerliyor (JS zamanlayıcısı yok); hız seviyesi satır/sn'ye bağlı (yazı büyüyünce aynı okuma temposu). `pixelsPerSecond`, `advanceOffset`, `maxScrollOffset` saf ve testli. Metin şimdilik örnek senaryo (PRM-17'ye kadar).
  - Emülatörde: kayıt + kamera açıkken akış sürekli; hız 8'de ~1 satır/sn ölçüldü. Bulunan ve düzeltilen iki hata: worklet olmayan fonksiyon çağrısı (çökme) ve metin yüksekliğinin kutuya sıkışması (akış duruyordu).
  - Cihazda nasıl test edilir:
    1. Kayıt → kırmızı düğme → 3-2-1 → metin akmaya başlamalı.
    2. 1 dakika boyunca akışı izle: takılma, sıçrama, titreme olmamalı (özellikle kayıt başladığı anda ve ilk saniyelerde).
    3. Kaydı galeride aç: prompter metni videoda görünmemeli.
- [~] **PRM-13** Hız ve yazı boyutu kontrolleri — BULUT
  - Kabul: kayıt sırasında kaydırıcıyla değişiyor; son değer MMKV'de hatırlanıyor.
  - Durum: altta "Speed 1–10" ve "Size 24–64" kaydırıcıları; kayıt sırasında da çalışıyor, değişiklik bir sonraki karede uygulanıyor. Değerler MMKV'de; uygulama kapatılıp açılınca geri geliyor (emülatörde doğrulandı, testli).
  - Not: Kod tarafı tamam; `[x]` yerine `[~]` çünkü kayıt sırasında kaydırıcının akışı takıltmadığı telefonda görülmeli.
- [~] **PRM-14** Lens altı yerleşim — CİHAZ
  - Kabul: yazı ekranın üstünde, kameraya yakın, dar sütun, yarı saydam zemin.
  - Durum: kutu üst düğme satırının hemen altında, ekran genişliğinin ~%72'si (240–420 dp), yüksekliğin ~%30'u, yarı saydam siyah zemin. Yerleşim hesabı saf fonksiyon + test.
  - Cihazda: kayıtta metne bakarken çekilen videoda gözler kameraya bakıyor gibi görünmeli; çentikli/delikli ekranda kutu ön kameranın altında kalmalı.
- [x] **PRM-15** Geri sayım ve dokununca duraklat — BULUT
  - Kabul: 3-2-1 sonrası kayıt ve akış birlikte başlıyor; dokunma akışı durduruyor.
  - Durum: kayıt düğmesi 3-2-1 sayar (sırasında düğmeyle iptal edilebilir), sonra kayıt başlar; metin yalnızca kayıt gerçekten başladığında akar. Metne dokunmak akışı duraklatır/sürdürür ("Paused · tap the text to continue"), kayıt devam eder. Testli ve emülatörde doğrulandı.
- [~] **PRM-16** Ekran yönü kilidi — CİHAZ
  - Kabul: yön kayıt başında sabit; video doğru yönde.
  - Karar (Furkan, 2026-11-02): dikey + yatay kayıt desteklenecek.
  - Durum: uygulama dikey; yalnız Kayıt ekranı telefonla döner. Geri sayım başladığı anda o anki yönde kilitlenir, kayıt bitince serbest kalır, ekran kapanınca uygulama dikeye döner. Video yönü ekrandan alınır (`orientationSource="interface"`). Yatayda yazı kutusu kameranın olduğu kenara, kontroller karşı tarafa geçer. Yön/kilit/yerleşim saf fonksiyonlar + testler.
  - Emülatörde: ana ekran döndürmede dikey kaldı; Kayıt yataya döndü (kamera solda → kutu solda); yatayda kayıt sırasında telefon dikeye çevrilince ekran yatay kaldı; dosya `orientation=270` (yatay oynatılır), dikey kayıtlar `orientation=0`.
  - Ayrıca: arka plandan dönünce görünen durum çubuğu artık Kayıt ekranında yeniden gizleniyor.
  - Cihazda nasıl test edilir:
    1. Telefonun otomatik döndürmesi açık olsun. Ana ekranda telefonu yan çevir → ekran dikey kalmalı.
    2. Kayıt'a gir, telefonu sola ve sağa yatır → ekran dönmeli; yazı kutusu her seferinde ön kameranın olduğu kenarda olmalı (kamera solda ise kutu solda).
    3. Yatayda kayda başla, kayıt sırasında telefonu dikey çevir → ekran yatay kalmalı. Durdur → ekran tekrar dönebilmeli.
    4. Galeride yatay videoyu aç: yatay ve DÜZ (baş aşağı değil) oynamalı. Aynısını telefonu diğer yöne yatırarak tekrarla.
    5. Dikey kayıt da dikey ve düz oynamalı.
    6. Kayıt ekranını X ile kapat → uygulama dikeye dönmeli.

## Sprint 4 · Senaryolar ve ayarlar

- [x] **PRM-17** Senaryo listesi ve editör — BULUT
  - Kabul: ekle, düzenle, sil, ara; başlık + metin.
  - Durum: Senaryolar sekmesi (arama, en son düzenlenen üstte, satırdan doğrudan kayıt); editör (başlık + metin, her tuşta kaydeder, silme onayı, boş bırakılan yeni senaryo atılır). Kayıt sekmesi en son kullanılan senaryoyu açar; senaryo yoksa örnek metin. Arama Türkçe/aksan duyarsız. Testli, emülatörde denendi.
- [x] **PRM-18** Yerel depolama — BULUT
  - Kabul: senaryolar ve ayarlar uygulama kapanınca kaybolmuyor (MMKV).
  - Durum: senaryolar `scripts.v1` anahtarında (bozuk veri uygulamayı çökertmez), son kullanılan senaryo, hız/boyut, kalite ve dil MMKV'de. Ekranlar ortak bir depoya abone; bir ekrandaki değişiklik diğerlerine anında yansır. Testli.
- [x] **PRM-19** Metin içe aktarma — BULUT
  - Kabul: panodan yapıştırma ve .txt seçme.
  - Durum: editörde "Yapıştır" (panodaki metni sona ekler; pano boşsa uyarı) ve ".txt içe aktar" (sona ekler; başlık boşsa dosya adından). Windows satır sonları/BOM temizlenir. Emülatörde .txt içe aktarma Türkçe karakterlerle denendi; yapıştırma telefonda denenmeli (emülatöre pano verisi gönderilemedi).
- [x] **PRM-20** Ayarlar ekranı — BULUT
  - Kabul: varsayılan hız, yazı boyutu, ayna, kalite (720p/1080p/4K), dil.
  - Durum: hız ve boyut (kayıt ekranıyla aynı değerler), kayıt kalitesi 720p/1080p/4K (kamera desteklemezse en yakını), dil Sistem/English/Türkçe (anında uygulanır, hatırlanır). Tüm arayüz TR/EN; eksik çeviri test ile yakalanır.
  - Ayna seçeneği yok: PRM-11 ertelendi.
- [x] **PRM-21** Okuma süresi tahmini — BULUT
  - Kabul: kelime sayısı ve hızdan tahmini süre; hesap fonksiyonu test edilmiş.
  - Durum: liste ve editörde "29 kelime · Hız 10 ile ~00:05". Hız 4 ≈ 150 kelime/dk, akış motoruyla aynı tanım. Testli.
- [~] **PRM-22** Kayıtlar ekranı — CİHAZ
  - Kabul: uygulamayla çekilen videolar listeleniyor, oynatılıyor, paylaşılıyor.
  - Durum: Kayıtlar sekmesi "Prompter" albümünü listeler (en yeni üstte, tarih + süre), her açılışta yenilenir; dokununca tam ekran oynatıcı (sistem kontrolleriyle), paylaş düğmesi sistem paylaşım menüsünü açar. Emülatörde: 8 kayıt listelendi, yatay video doğru yönde oynadı, paylaşım menüsü .mp4 ile açıldı.
  - Not: expo-media-library dokümanı süreyi "saniye" diyor ama iki platform da milisaniye döndürüyor; kaynak koddan doğrulandı ve buna göre çevriliyor.
  - Cihazda nasıl test edilir:
    1. Birkaç kısa video çek, Kayıtlar sekmesine geç → en yeni üstte, süreleri doğru olmalı.
    2. Bir kayda dokun → tam ekran oynamalı, ses gelmeli; X ile kapan.
    3. Paylaş → WhatsApp/Drive gibi bir uygulamaya gönder; video karşı tarafta oynamalı.
    4. Galeri iznini kapatıp Kayıtlar'a gel → "İzin ver" düğmesi çıkmalı.

## Sprint 5 · Sağlamlık

- [~] **PRM-23** Kesinti yönetimi — CİHAZ
  - Kabul: arama gelince / arka plana geçince kayıt güvenle duruyor, dosya bozulmuyor.
  - Durum: uygulama arka plana geçince (Android'de tam ekran gelen arama da buraya düşer) kayıt `stopRecording` ile düzgünce durdurulur; kamera oturumu dosya bitene kadar açık tutulur. iOS'ta arama/FaceTime/Siri mikrofonu alınca VisionCamera'nın kesinti olayı (`audio-device-in-use-by-another-client`) aynı yolu tetikler. iOS kesintide kaydı "hata" ile bitirse bile dosya diskteyse kurtarılıp galeriye kaydedilir. Arka planda biten kayıt, uygulamaya dönülünce galeriye yazılır; uygulama arka planda öldürülürse bir sonraki Kayıt ekranı açılışında kaydedilir (yol MMKV'de bekletilir). Geri sayım sırasında arka plana geçilirse geri sayım iptal olur. Ekranda: "Kayıt kesildi — video "Prompter" albümüne kaydedildi". iOS `inactive` (Kontrol Merkezi, arama bildirimi bandı) kaydı durdurmaz.
  - Mantık saf fonksiyonlarda (`interruption.ts`, `recording.ts` reducer, `saveNotice`) + Recorder entegrasyon testleri.
  - Bilinen sınır: Android'de küçük (heads-up) arama bildirimi uygulamayı arka plana atmaz; aramayı açarsan Android mikrofonu aramaya verir ve kayıt sessiz devam edebilir. Bunu yakalamak için `READ_PHONE_STATE` izni gerekir — eklenmedi, cihaz testinde görülürse karar verilecek.
  - Cihazda nasıl test edilir (yeni build gerekmez, dev build/APK güncellemesi yeterli):
    1. Kayıt → kayda başla, ~10 sn konuş → ana ekrana çık (home hareketi), 5 sn bekle, uygulamaya dön.
    2. Ekranda "Kayıt kesildi — video "Prompter" albümüne kaydedildi" görünmeli; galeride ~10 sn'lik video oynamalı, sonu bozuk olmamalı.
    3. Kayıt sırasında başka bir telefondan seni ara. Android: aramayı aç/kapat, uygulamaya dön → bildirim + video galeride olmalı (heads-up bildirimde sesin kesilip kesilmediğini not et). iPhone: aynı.
    4. Kayıt sırasında uygulama değiştiriciye geç, uygulamayı yukarı kaydırıp öldür → uygulamayı tekrar aç → Kayıt sekmesi → bildirim çıkmalı ve video galeriye eklenmeli.
    5. Geri sayım (3-2-1) sırasında ana ekrana çık, dön → kayıt başlamamış olmalı.
    6. iPhone: kayıt sırasında Kontrol Merkezi'ni aç/kapat → kayıt devam etmeli.
- [~] **PRM-24** Depolama ve ısı uyarıları — CİHAZ
  - Kabul: kayıt öncesi boş alan kontrolü; az alanda ve ısınmada uyarı.
  - Durum — depolama: her kayıttan önce boş alan okunur (`Paths.availableDiskSpace`, yeni paket yok). Tahmini boyut: 720p ≈ 90 MB/dk, 1080p ≈ 150 MB/dk, 4K ≈ 450 MB/dk (yüksek tarafta). 300 MB sistem payı bırakılır ve kalan alanın yarısı kullanılabilir sayılır (kayıt bitince galeri kopyası oluşana kadar dosya iki kez yer kaplar). 10 dk'dan az sığıyorsa "Depolama azalıyor: yaklaşık N dk 1080p video sığar", 2 dk'dan az sığıyorsa daha sert uyarı; "Vazgeç" / "Yine de kaydet". Ayrıca kayıt cihazına `maxFileSize` verilir: yer biterken kayıt kendiliğinden düzgünce kapanır, dosya bozulmaz ve "Kayıt durdu: depolama neredeyse dolu — video kaydedildi" yazar.
  - Durum — ısı: hazır bakımlı bir kütüphane bulunamadı; küçük bir yerel Expo modülü yazıldı: `modules/thermal-state` (iOS `ProcessInfo.thermalState` + değişim bildirimi, Android 10+ `PowerManager` thermal status + dinleyici; Android'in 7 seviyesi iOS'un 4 seviyesine indirildi). Kayıt ekranında "serious" → turuncu "Telefon ısınıyor…", "critical" → kırmızı "Telefon çok sıcak…" bildirimi; "critical" iken kayda basınca uyarı penceresi. Android 9 ve altında ve modülün olmadığı eski build'lerde durum "unknown" → uyarı yok, uygulama çökmez.
  - ⚠️ Yeni native kod: **yeni development build gerekiyor**. Native kod bu ortamda derlenemedi (Android SDK/Xcode yok); autolinking'in modülü bulduğu doğrulandı. Build hata verirse `modules/thermal-state/` klasörü silinip build alınabilir — JS tarafı modül yokken de çalışır (yalnız ısı uyarısı kapanır).
  - Saf fonksiyonlar + testler: `storageSpace.ts`, `preRecordCheck.ts`, `thermal.ts`; Recorder entegrasyon testleri (uyarı, yine de kaydet, boyut sınırı, ısı bildirimleri).
  - Cihazda nasıl test edilir (yeni dev build ile):
    1. Build başarıyla alınıyor mu (iOS ve Android) — en önemli adım.
    2. Kayıt → kayda bas: telefonda bol yer varsa uyarı çıkmadan 3-2-1 başlamalı.
    3. Az yer testi: Ayarlar → kalite 4K seç. Telefonda boş alan ~5 GB'tan azsa uyarı çıkmalı (4K'da 10 dk ≈ 9 GB gerekir). Uyarıdaki dakika makul mü? "Vazgeç" kaydı başlatmamalı, "Yine de kaydet" başlatmalı.
    4. (İsteğe bağlı) Yer bitme testi: büyük dosyalarla telefonu doldurup 4K kayıt al → kayıt kendiliğinden durmalı, "depolama neredeyse dolu — video kaydedildi" yazmalı, video galeride oynamalı.
    5. Isı: telefonu ısıtmak zor; 4K'da 10–15 dk kayıt veya güneşte/şarjdayken dene. Dev build'de turuncu/kırmızı bildirim görülürse not al. Hiç görmezsen de sorun değil — asıl kontrol, uygulamanın açılıp kayıt yapabilmesi.
- [~] **PRM-25** Bluetooth kumanda / klavye — CİHAZ
  - Kabul: boşluk duraklatır, oklar hızı değiştirir, kayıt uzaktan başlar.
  - Durum: yeni paket `expo-key-event` (Expo Modules API ile yazılmış, iOS + Android, bakımı sürüyor) → **yeni development build gerekiyor**. Paket, native modülü olmayan eski bir build'de yüklenmez (kayıt ekranı çökmez, yalnız tuşlar çalışmaz). Tuşlar yalnızca Kayıt ekranı açıkken dinlenir.
  - Tuş eşlemesi tek dosyada: `src/features/prompter/keyBindings.ts`
    - Boşluk / Enter / (Android) medya oynat-duraklat → yazıyı duraklat/devam (yalnız kayıt sırasında; dokunmakla aynı)
    - Yukarı / aşağı ok → hız +1 / −1 (basılı tutunca tekrarlar)
    - Page Down / sağ ok / (Android) medya sonraki → yazıyı 3 satır ileri atlat; Page Up / sol ok / (Android) medya önceki → 3 satır geri (duraklatılmışken de çalışır)
    - **R** / (Android) medya kayıt tuşu → kaydı başlat (3-2-1) / geri sayımı iptal / durdur
    - Ses tuşları bilerek boşta: Android'de ses ayarı bozulmasın. "Selfie kumandası" (ses+ gönderen) kullanılacaksa `keyBindings.ts`'te `toggleRecording`'e `'android:24'` eklenmesi yeterli. iOS'ta ses ve medya tuşları uygulamaya hiç ulaşmaz (sistem kısıtı).
  - ❓ Furkan'a soru: Page Up/Down'ı "metni atlat" olarak atadım (sayfa çeviren kumandalarda en işe yarar davranış). Hız değiştirmesini istersen `keyBindings.ts`'te iki satırlık değişiklik.
  - Saf mantık + testler: `keymap.ts` (çakışma kontrolü, platform kodları, basılı tutma kuralları), `jumpOffset`; Recorder entegrasyon testleri (kayıt, geri sayım iptali, duraklatma, hız sınırı, atlama).
  - Cihazda nasıl test edilir (yeni dev build ile; Bluetooth klavye veya kumanda eşleştir):
    1. Kayıt ekranını aç. **R** → 3-2-1 başlamalı; geri sayım sırasında tekrar **R** → iptal. Tekrar **R** → kayıt başlar, bir daha **R** → durur ve galeriye kaydeder.
    2. Kayıt sırasında **Boşluk** → "Duraklatıldı" yazısı, metin durur (kayıt devam eder); tekrar **Boşluk** → devam. **Enter** aynı işi yapmalı.
    3. **Yukarı/aşağı ok** → alttaki "Hız" değeri değişmeli (1–10 arası); basılı tutunca hızlıca artmalı.
    4. **Page Down / Page Up** (veya sağ/sol ok) → metin 3 satır ileri/geri atlamalı.
    5. Elindeki ucuz kumandayı dene: hangi tuşu ne yapıyor? Çalışmayan tuş olursa, dev build'de Metro konsolunda `No mapping found for keyCode: …` uyarısındaki kodu bana yaz, eşlemeye ekleyeyim.
    6. Android'de ses tuşlarının hâlâ sesi değiştirdiğini kontrol et.
- [~] **PRM-26** Cihaz test matrisi — CİHAZ, FURKAN
  - Kabul: Samsung A, Xiaomi, eski Android, güncel iPhone, eski iPhone'da kayıt+kaydet akışı geçiyor; bulgular yeni PRM olarak bu dosyaya eklendi.
  - Durum: kontrol listesi hazır → `docs/test-matrix.md`. PRM-7 … PRM-25 (+ PRM-27 ön kontrolü) her adım bir satır, her cihaz bir sütun (`[x]` geçti / `[!]` hata / `[-]` uygulanamaz); başta cihaz/build bilgi tablosu, cihaza özel dikkat notları, sonda Bulgular tablosu.
  - Furkan'dan: testleri cihazlarda yapmak. Night-2 sonrası **yeni build** ile doldurulmalı (PRM-24/25 native kod ekledi). iOS sütunları Apple hesabı (PRM-3) gelene kadar `[-]`.
  - Cihazda nasıl test edilir: `docs/test-matrix.md`'yi sırayla doldur; her `[!]` için Bulgular tablosuna ve buraya `BUG-<no>` ekle.
- [~] **PRM-27** Uzun kayıt performansı — CİHAZ
  - Kabul: 10 dk kayıtta kare düşmesi ve ses kayması yok.
  - Durum — gereksiz render: kayıt süresi sayacı saniyede 4 kez kesirli değer yazıp tüm kayıt ekranını saniyede 4 kez yeniden çiziyordu; artık tam saniye tutuluyor (saniyede 1 render, test: 10 sn'de ≤ 11 commit). Kesinti/kumanda dinleyicileri sabit fonksiyonlarla bir kez abone oluyor (her render'da yeniden abone olmuyor). VisionCamera'nın kendi dinleyicileri zaten sabit (kaynakta kontrol edildi).
  - Durum — UI thread: akış `useFrameCallback` + `useAnimatedStyle` ile; test, 10 sn'lik karede Prompter'ın React tarafında hiç yeniden çizilmediğini doğruluyor. Kumanda "atlama"sı da UI thread'deki kare geri çağrısında uygulanıyor.
  - Durum — sızıntı denetimi: tüm `AppState`/yön/ısı/tuş abonelikleri ve zamanlayıcılar (`setInterval`, `setTimeout`, `requestAnimationFrame`) ekran kapanınca temizleniyor; performans paneli için test var.
  - Geliştirme modu performans paneli (yalnız `__DEV__`): kayıt ekranında, yazı kutusunun altında (yatayda kontrol tarafında) iki satır: `UI 60 (min 57) · JS 59 (min 41)` ve `drop 3 · heap 42 MB · 02:14`. UI = akışın çalıştığı thread'in FPS'i, JS = JS thread FPS'i, min = en kötü 1 saniye, drop = kaçan UI kareleri (60/120 Hz ekranı kendisi öğrenir), heap = Hermes JS belleği (10 dk boyunca sürekli artıyorsa sızıntı), süre = son kayıt başından beri. Her yeni kayıtta sıfırlanır.
  - Not: dev build'de JS FPS normalden düşük görünür (geliştirme modu yavaştır); asıl ölçüt UI FPS ve drop. Kesin sonuç için aynı test preview APK'da (panelsiz) videoya bakılarak yapılır.
  - Cihazda nasıl test edilir (dev build; telefon şarjda değil, oda sıcaklığında):
    1. Ayarlar → 1080p. Uzun bir senaryo seç (10 dk'lık metin; yoksa birkaç kez yapıştır), hız 4.
    2. Kayıt → başla. Paneldeki ilk değerleri not al (UI/JS FPS, heap).
    3. 10 dk kayıt yap; 1., 5. ve 10. dakikada paneli not al (veya ekran görüntüsü).
    4. Beklenen: UI ≈ ekran hızı (60 veya 120), UI min ≥ ~50, drop 10 dk'da birkaç düzineyi geçmiyor; heap dalgalanabilir ama sürekli tırmanmıyor; akış gözle takılmıyor.
    5. Kaydı durdur → galeride videonun sonuna git: dudak ile ses hâlâ senkron mu (saniye sayarak konuş)? Videonun süresi ekrandaki sayaçla aynı mı?
    6. Aynısını preview APK ile (panel yok) bir kez daha yapıp videoda kare atlama olup olmadığına bak.
    7. Sonuçları `docs/test-matrix.md` 27.1 satırına ve buraya yaz.

## Ek istekler · Kayıt ekranı (Furkan, 2026-11-02)

- [~] **PRM-34** Metin kutusunun konumu ve boyutu elle ayarlanabilir — CİHAZ
  - Güncelleme (2026-12-27): kutu artık ekranın her yerine taşınabiliyor → BUG-2.
  - Kabul: Kayıt başlamadan önce metin kutusu sürüklenerek taşınabiliyor, sağ alt köşedeki tutamaçla büyütülüp küçültülebiliyor; geri sayım/kayıt sırasında kilitli. Ayar her kamera yönü için (dikey, yatay-sol, yatay-sağ) ayrı ve kalıcı; sıfırla düğmesi varsayılana döndürüyor. Kutu güvenli alanın ve üst düğme sırasının dışına taşamıyor, en küçük 160×96.
  - Durum: kutu turuncu kesikli çerçeveyle gösteriliyor (yalnız kayıt dışındayken). Konum/boyut ekran oranı olarak MMKV'de (`prompter.box.top|left|right`) saklanıyor, başka ekran boyutunda ölçekleniyor. Yatayda kontroller (kaydırıcılar, kayıt düğmesi) varsayılan düzende kalıyor; kutu üstlerine taşınırsa kullanıcı tercihi. Mantık `features/prompter/boxEdit.ts` + testler; emülatörde taşıma, boyutlama, sıfırla ve kayıt sırasında kilit doğrulandı.
  - Cihazda nasıl test edilir (yeni APK veya dev build; native değişiklik yok):
    1. Kayıt ekranını aç: metin kutusunun etrafında turuncu kesikli çerçeve ve sağ altta turuncu yuvarlak tutamaç görünmeli.
    2. Kutuyu parmakla sürükle → birlikte gelmeli; ekranın kenarlarından ve üstteki X/kamera düğmelerinin altından dışarı çıkamamalı.
    3. Sağ alttaki tutamacı sürükle → kutu büyüyüp küçülmeli, yazı yeni genişliğe göre satır kırmalı; çok küçültünce belli bir boyutta durmalı.
    4. Kutunun sağ üst köşesinde beliren ↺ düğmesine bas → kutu varsayılan yerine/boyutuna dönmeli, düğme kaybolmalı.
    5. Kutuyu yeniden taşı, kayıt ekranından çık, uygulamayı tamamen kapatıp aç → kutu aynı yerde olmalı.
    6. Telefonu yatay çevir → yatayın kendi kutusu (varsayılan) gelmeli; orada da taşı. Dikeye dön → dikey ayarın korunmuş olmalı.
    7. Kayda bas → geri sayım başlayınca çerçeve, tutamaç ve ↺ kaybolmalı; kutu sürüklenmemeli. Kayıt bitince geri gelmeli.
    8. Kutuyu kameraya en yakın yere koyup bir deneme kaydı yap: gözlerin lense yakın görünüyor mu?

- [~] **PRM-35** Basılı tutunca 2× akış hızı — CİHAZ
  - Kabul: Kayıt sırasında ekrana (yazıya ya da boş bir yere) basılı tutulunca yazı 2 kat hızlı akıyor, bırakınca normal hıza dönüyor; kısa dokunuş eskisi gibi duraklatıyor/devam ettiriyor.
  - Durum: 300 ms'den uzun basış "tutma" sayılıyor; tutarken yazı kutusunun altında turuncu "2× hız" etiketi çıkıyor. Hız çarpanı akış motorunda (`scrollSpeed`, UI thread), duraklatılmışken etkisi yok, her yeni kayıtta sıfırlanıyor. Testler + emülatörde doğrulandı (etiket görünüyor, bırakınca kayboluyor, kayıt galeriye kaydedildi).
  - Cihazda nasıl test edilir:
    1. Uzun bir senaryo ile kayda başla.
    2. Yazının üstüne parmağını basılı tut → ~0,3 sn sonra "2× hız" etiketi çıkmalı ve yazı belirgin şekilde hızlanmalı; bırak → etiket kaybolmalı, eski hıza dönmeli.
    3. Aynısını yazı kutusunun dışında, kameranın görüntüsü üzerinde boş bir yerde dene → aynı davranış.
    4. Yazıya kısa dokun → "Duraklatıldı" (hızlanma olmamalı); tekrar kısa dokun → devam.
    5. Basılı tutarken kaydırıcıları ve kayıt düğmesini kullanmayı dene → onlar normal çalışmalı.
    6. Akış hızlanırken takılma/sarsıntı var mı bak (özellikle yüksek hızda).

## Ek istekler · Tasarım ve kullanılabilirlik (Furkan, 2026-12-24)

- [x] **PRM-36** Tekil tasarım dili ve ekran hataları — BULUT
  - Kabul: tüm sekmelerde aynı başlık yerleşimi; boş/izin/hata durumları tek bileşenle; kamera üstündeki düğme ve bildirimler tek stil; bilinen ekran hataları giderildi.
  - Durum — yeni ortak bileşenler (`src/components`): `ScreenHeader` (sekme başlıkları aynı yükseklik/boşluk), `EmptyState` (ikon + başlık + açıklama + düğmeler: Senaryolar, Kayıtlar, izin kapısı, editör), `Notice` (kamera üstü bant: bilgi/uyarı/hata tonları), `Section` + `ListItem` (Ayarlar grupları ve Hakkında bağlantıları), `IconButton` `overlay` türü (kamera/video üstünde yarı saydam koyu daire). Kullanılmayan `PlaceholderScreen` silindi.
  - Düzeltilen hatalar:
    - Hız/yazı boyutu ekranlar arasında senkron değildi: kayıtta değiştirince Ayarlar sekmesi eski değeri, Senaryolar listesi ve editör eski okuma süresini gösteriyordu. Artık ortak depo (`prompterSettingsStore`, `useSyncExternalStore`), testli.
    - Türkçe arayüzde editördeki kırmızı kayıt düğmesi "Kaydet" yazıyordu ("save" gibi okunuyor) → "Kayda başla".
    - Kayıtlar sekmesi yüklenirken boş beyaz ekran → yükleniyor göstergesi; yükleme hatasında "Tekrar dene" düğmesi.
    - Geçersiz/silinmiş bir senaryo açılınca editör boş ekran gösteriyordu → "Bu senaryo artık yok" + Kapat.
    - Kayıt ekranındaki kaydetme bildirimi diğer bantlardan farklı renkteydi (açık kart) → hepsi aynı `Notice` stili; hata durumları kırmızı.
  - Ayarlar: gruplar küçük başlık + kart + dipnot düzeninde; yazı boyutu kaydırıcısının altında canlı önizleme; Hakkında bağlantıları ikonlu satırlar (dış bağlantılarda ↗).

- [~] **PRM-37** Kayıt ekranında senaryo seçimi — CİHAZ
  - Kabul: kayıt ekranında hangi senaryonun okunduğu görünüyor; kameradan çıkmadan başka senaryo seçilebiliyor.
  - Durum: üst ortada (Kapat ile kamera değiştirme arasında) senaryo adı etiketi; dokununca senaryo listesi açılıyor (kelime sayısı + okuma süresi, seçili olan işaretli), seçince metin başa dönüp değişiyor ve "son kullanılan" olarak hatırlanıyor. Listenin altındaki "Yeni senaryo yaz" kayıt ekranını editörle değiştirir. Etiket kayıt/geri sayım sırasında gizli. Senaryo yokken etiket "Örnek senaryo". Senaryolar boşken listede "Örnek senaryoyla dene" düğmesi doğrudan kayıt ekranını açar. Testli (`__tests__/navigation.test.tsx`).
  - Cihazda nasıl test edilir:
    1. En az iki senaryo oluştur. Kayıt sekmesi → üst ortada son düzenlenen senaryonun adı görünmeli.
    2. Etikete dokun → liste açılmalı (iPhone'da alttan kart, Android'de tam ekran); seçili olanın yanında ✓.
    3. Diğer senaryoyu seç → liste kapanmalı, metin kutusunda yeni senaryo en baştan görünmeli.
    4. Bir kayıt yapıp durdur, sonra senaryo değiştir → yeni metin baştan başlamalı (önceki kaydın sonunda kalmamalı).
    5. Kayıt ekranını kapatıp Kayıt sekmesini yeniden aç → son seçilen senaryo gelmeli.
    6. Telefon yataydayken etikete dokun → liste yatayda da açılmalı ve kapanınca kamera bozulmadan dönmeli.
    7. Kayda bas → geri sayım ve kayıt sırasında etiket görünmemeli.
    8. Tüm senaryoları sil → Senaryolar ekranında "Örnek senaryoyla dene" → kayıt ekranı, etikette "Örnek senaryo".

- [~] **PRM-38** Kayıt silme — CİHAZ
  - Kabul: Kayıtlar sekmesinden bir video onayla silinebiliyor.
  - Durum: her satırda çöp kutusu düğmesi (ayrıca satıra uzun basma); onay penceresi → video galeriden silinir (yalnız albümden değil), liste anında güncellenir. iOS ayrıca kendi sistem onayını sorar; orada vazgeçilirse liste yeniden yüklenir ve video yerinde kalır. Boş Kayıtlar ekranında "Video çek" düğmesi.
  - Cihazda nasıl test edilir:
    1. İki kısa video çek → Kayıtlar sekmesi.
    2. Bir satırdaki çöp kutusuna bas → "Bu kayıt silinsin mi?" → Sil. iPhone'da ikinci (sistem) onayı da ver → satır kaybolmalı; Galeri/Fotoğraflar'da "Prompter" albümünde de olmamalı (iPhone: "Son Silinenler"e gider).
    3. iPhone: sistem onayında "Vazgeç" → video listede kalmalı.
    4. Diğer satıra uzun bas → aynı onay penceresi çıkmalı.
    5. ⚠️ Android: uygulamayı silip yeniden kurduktan sonra, eski kurulumun çektiği bir videoyu silmeyi dene. Android 11+ bu durumda ek izin isteyebilir veya silmeyi reddedebilir; olan davranışı (hata/onay/silindi) not et.
    6. Hepsini sil → "Henüz kayıt yok" + "Video çek" düğmesi kayıt ekranını açmalı.

- [~] **PRM-39** Bordo-beyaz logo — CİHAZ
  - Kabul: göz alıcı, bordo zemin + beyaz glif; ikon, açılış ekranı, Android ikonları ve Play görselleri aynı kaynaktan.
  - Durum: yeni glif (`assets/source/glyph.svg`): beyaz kamera lensi, ortasında "oynat" işareti oyuk olarak kesilmiş (bordo zemin içinden görünür), sağ üstte kayıt noktası, altında akan senaryo satırları. Zemin bordo degrade (`#A51D3A` → `#7A1028` → `#5A0A1C`). Tüm PNG'ler yeniden üretildi (`scripts/generate-icons.mjs`). Açılış ekranı ve Android adaptive ikon zemini bordo (`BRAND_BACKGROUND`, `app.config.ts`). Uygulama içi tema (koyu + amber vurgu) değişmedi.
  - Cihazda nasıl test edilir (yeni build gerekir — ikon native):
    1. Eski uygulamayı kaldır, yeni build'i kur.
    2. Ana ekranda ikon: bordo zemin, beyaz lens ve oynat işareti, altında 3 beyaz çizgi; yuvarlak/kare launcher'larda kenarlar kırpılmamış.
    3. Android 13+: "Temalı simgeler" açıkken ikon tek renk görünmeli ve oynat işareti lensin içinde boşluk olarak seçilmeli.
    4. Soğuk başlatma: bordo zeminde beyaz logo, ardından uygulama; beyaz/siyah flaş olmamalı.
    5. iPhone: ana ekranda ve Ayarlar → Bildirimler listesinde (küçük boy) logo okunaklı mı bak.

- [~] **PRM-40** Modern arayüz, bordo/gül tema — CİHAZ, FURKAN
  - Kabul: uygulama içi tasarım logoyla uyumlu ve güncel görünüyor; tüm ekranlar aynı dilde.
  - Karar (Furkan, 2026-12-26): vurgu rengi bordo/gül (PRM-5'teki amber yerine).
  - Durum — palet (`src/theme/palettes.ts`): koyu temada bordo tonlu siyah zemin `#0E0A0C`, kart `#1A1216`, vurgu `#D6335A` (beyaz yazı 4,7:1), yeni `accentSoft` (ikon kutucukları için hafif bordo zemin); açık temada vurgu `#A3183A`. Kayıt kırmızısı aynı. WCAG kontrast testleri geçiyor.
  - Durum — ölçüler/tipografi (`tokens.ts`): büyük ve sıkı başlıklar (34 pt, kalın, dar harf aralığı), yeni `overline` bölüm başlığı, daha yuvarlak köşeler, 52 pt yüksekliğinde düğmeler, kalın kaydırıcı rayı + beyaz topuz.
  - Durum — bileşenler: çerçevesiz kartlar (açık temada yumuşak gölge), ikonlu düğmeler, büyüteç ikonlu dolgulu arama alanı, `accent` türü yuvarlak ikon düğmesi, ikon kutucuklu ayar satırları, yeni boş durum ikonu.
  - Durum — ekranlar: Senaryolar başlığında senaryo sayısı ve bordo "+" düğmesi; senaryo kartlarında kelime ve okuma süresi küçük etiketler, bordo kayıt düğmesi; Kayıtlar satırları kart; editörde ikonlu Yapıştır/İçe aktar/Kayda başla; tanıtımda kart içinde ✓ maddeler ve uzayan sayfa göstergesi; sekme çubuğu ve editör başlığı düz, çizgisiz. Tanıtım sitesi ve mağaza görsel betiği de yeni renklerde.
  - ⚠️ Ekranlar bu ortamda görsel olarak açılamadı (web önizlemesi native modüller yüzünden çalışmıyor); görünüm telefonda kontrol edilmeli.
  - Cihazda nasıl test edilir (yeni build veya dev build; native değişiklik yok, açılış ekranı rengi PRM-39 build'iyle gelir):
    1. Senaryolar: başlık büyük ve kalın, altında "N senaryo"; sağda bordo yuvarlak "+"; arama alanında büyüteç; kartlarda kelime sayısı (gri) ve okuma süresi (bordo) etiketleri, sağda bordo kamera düğmesi.
    2. Uzun bir başlık ve boş senaryo ile kart düzeni bozulmuyor mu bak; çok senaryoda kaydırma akıcı mı?
    3. Editör: başlık çubuğu düz (alt çizgi yok), metin alanı çerçevesiz kart; Yapıştır / .txt içe aktar / Kayda başla düğmelerinde ikon.
    4. Kayıtlar: satırlar kart, solda bordo zeminli oynat ikonu.
    5. Ayarlar: bölüm başlıkları küçük büyük harf; kaydırıcıda beyaz topuz + bordo dolgu; kalite ve dil seçicilerinde seçili olan bordo; Hakkında satırlarında bordo ikon kutucukları.
    6. Tanıtım (Ayarlar → Tanıtımı yeniden göster): bordo halkalı büyük ikon, maddeler kart içinde ✓ ile, sayfa göstergesinde aktif sayfa uzun çubuk.
    7. Sekme çubuğu: seçili sekme bordo, çubuğun üstünde çizgi yok.
    8. Telefonun yazı boyutunu en büyüğe al: başlık ve düğme yazıları taşmıyor/kesilmiyor mu?
    9. Genel izlenim: beğenmediğin renk/boyut varsa yaz, tek yerden (`src/theme`) ayarlanır.

## Sprint 6 · Yayın

- [x] **PRM-28** İkon, açılış ekranı, uygulama adı — BULUT, FURKAN
  - ✅ Furkan telefonda kontrol etti ve onayladı (2026-11-02): ikon, açılış ekranı, ilk açılış rehberi ve izin akışı tamam; `docs/RELEASE.md` Adım 1 geçti, yayına hazır.
  - Durum: ad `Cue Cam` (PRM-2'de seçildi). Yeni ikon: koyu zemin, amber kamera lensi + kırmızı kayıt noktası, altında akan senaryo satırları (lensin altında okuma fikri). Tek kaynak `assets/source/glyph.svg`; tüm PNG'ler `scripts/generate-icons.mjs` ile üretiliyor (iOS/genel ikon 1024, Android adaptive ön/arka/tek renk, açılış ekranı, favicon, Play ikonu 512 ve Play öne çıkan görsel 1024×500 → `store/graphics/`). Varsayılan Expo `expo.icon` kaldırıldı; iOS da `icon.png` kullanıyor. Açılış ekranında glif 200 pt.
  - Yayın ayarları: iPad kapalı (`supportsTablet: false` → iPad ekran görüntüsü gerekmez), `ITSAppUsesNonExemptEncryption: false` (her yüklemede şifreleme sorusu çıkmaz), iOS gizlilik manifesti (`privacyManifests`).
  - Cihazda nasıl test edilir (yeni preview APK gerekir — native değişiklik):
    1. Eski uygulamayı kaldır, yeni APK'yı kur.
    2. Ana ekranda ikon: koyu zemin, turuncu lens, altında 3 çizgi; kenarlar kırpılmamış (yuvarlak/kare launcher'larda da).
    3. Android 13+: Ayarlar → Duvar kağıdı → "Temalı simgeler" açıkken ikon tek renk görünmeli.
    4. Uygulamayı soğuk başlat: koyu zeminde ortada ikon glifi, ardından Senaryolar ekranı; beyaz flaş olmamalı.
- [x] **PRM-29** İlk açılış rehberi — BULUT
  - Kabul: 3 ekranlık tanıtım + izinlerin neden istendiği.
  - Durum: ilk açılışta `app/onboarding.tsx` (Kayıt yaparken oku → Hızı sen belirlersin → Cue Cam neden izin ister?). Son sayfa kamera/mikrofon/fotoğraf izinlerinin nedenini yazıyor ve "Kamera ve mikrofona izin ver" ile sistem diyaloglarını açıyor (ret de olsa uygulamaya geçer); "Şimdi değil"/"Geç" hiçbir şey sormaz. Fotoğraf izni yine ilk kayıtta sorulur. Tamamlanma MMKV'de (`onboarding.completed.v1`); kök navigasyon `Stack.Protected` ile rehber bitene kadar sekmeleri kapatıyor. Ayarlar → Hakkında: "Tanıtımı yeniden göster", "Gizlilik politikası", "Destek ile iletişim", sürüm.
  - Telefonda bakılacak (yeni APK ile): uygulamayı silip kur → rehber açılmalı, 3 sayfa, son sayfada izin diyalogları sırayla; Ayarlar → Tanıtımı yeniden göster rehberi tekrar açmalı.
- [~] **PRM-30** Gizlilik politikası ve veri formları — FURKAN
  - Kabul: yayında gizlilik sayfası; App Store gizlilik etiketleri ve Play "Veri güvenliği" formu dolu.
  - Durum: gizlilik politikası TR/EN (`docs/privacy/`), destek sayfası + SSS TR/EN (`docs/support/`), basit tanıtım sayfası (`docs/index.html`). GitHub Pages ile yayınlanacak: `https://ozkulfurkan.github.io/cuecam/privacy/`. Uygulamada Ayarlar → Hakkında'dan açılıyor (dile göre TR/EN). Form cevapları hazır: `store/privacy-labels.md` (App Store), `store/data-safety.md` (Play), diğer Play "App content" cevapları `store/play-console.md`. iOS gizlilik manifesti aynı beyanla `app.config.ts`'te.
  - İletişim olarak GitHub Issues kullanıldı (e-postanı herkese açık sayfaya koymadım); istersen politikaya e-posta ekle.
  - Furkan'dan:
    1. GitHub → repo → Settings → Pages → Source: "Deploy from a branch", Branch: `main`, klasör `/docs` → Save. (Bu branch `main`'e birleşince.) 1–2 dk sonra linki aç.
    2. Sentry → cuecam → Settings → Security & Privacy → "Prevent Storing of IP Addresses" aç.
    3. Formları dosyalardaki cevaplarla doldur (App Store Connect'te ve Play Console'da).
    4. ⚠️ Play "Photo and video permissions" beyanı — `store/play-console.md`'deki metni kullan.
- [~] **PRM-31** Mağaza listeleri — BULUT, FURKAN
  - Kabul: ekran görüntüleri, TR/EN açıklama, anahtar kelimeler (metinler `store/` klasöründe).
  - Durum: TR/EN metinler `store/listings.json` (App Store: ad "Cue Cam: Teleprompter Video" / "Cue Cam: Prompter Kamera", alt başlık, tanıtım metni, açıklama, anahtar kelimeler, yenilikler; Play: başlık, kısa ve uzun açıklama). Karakter sınırları ve anahtar kelime kuralları (100 bayt, tekrar yok, ad/alt başlıktaki kelimeler yok) `store/listings.test.ts` ile denetleniyor. Play ikonu ve öne çıkan görsel `store/graphics/`. Ekran görüntüleri için çekim listesi ve çerçeveleme betiği: `store/README.md`, `scripts/frame-screenshots.mjs` (App Store 1290×2796, Play 1080×1920, başlıklı).
  - Furkan'dan: metinleri oku/onayla; telefonda 6+6 ham ekran görüntüsü al → `store/README.md` adımları. App Store'da "Cue Cam" adı alınmışsa adı `listings.json`'da değiştir (test sınırı kontrol eder).
- [~] **PRM-32** Kapalı test — CİHAZ, FURKAN
  - Kabul: TestFlight ve Play kapalı testi tamam, kritik hata yok.
  - Durum (hazırlık): `eas.json` — her derleme profili kendi EAS ortamını kullanıyor (production derlemesi production ortamındaki Sentry DSN'ini alır), production Android AAB; gönderim profilleri `production` (Play dahili test, taslak), `closed-test` (Play kapalı test "alpha") ve `store` (Play üretim, taslak). Adım adım rehber: `docs/RELEASE.md` (Adım 0–5 Android, Adım 7 iOS/TestFlight).
  - ⚠️ Yeni kişisel Play hesaplarında üretimden önce 12 test kullanıcısıyla 14 gün kapalı test zorunlu; ilk AAB Play Console'a elle yüklenmeli.
  - Furkan'dan: `docs/RELEASE.md` Adım 0–5; iOS için Apple Developer üyeliği.
- [ ] **PRM-33** Mağazalara gönderim — FURKAN
  - Kabul: EAS Submit ile iki mağazaya gönderildi.
  - Hazırlık: komutlar ve App Store Connect alanları `docs/RELEASE.md` Adım 6–7'de. Önkoşul: PRM-32.

---

## Notlar / bulgular

(Cihaz testinde çıkan hatalar buraya `BUG-<no>` olarak eklenir ve ilgili sprintin sonuna sıralanır.)

- [~] **BUG-1** iOS 26: senaryo düzenleyicide başlık alanı üst çubuğun altında kalıyor — CİHAZ
  - Bulgu (Furkan, TestFlight 1.0.0 (1), iPhone): "Title" alanı durum çubuğu ve "Edit script" başlığıyla üst üste biniyor; geri düğmesinde "(tabs)" yazıyor.
  - Sebep: iOS 26 başlık çubuğunu varsayılan olarak saydam (liquid glass) çiziyor ve ekranı altına yerleştiriyor; geri düğmesi önceki rotanın adını (`(tabs)` grubu) gösteriyor.
  - Düzeltme: `app/_layout.tsx` → düzenleyici ekranında saydam olmayan başlık (`headerTransparent: false`, tema arka plan rengi) ve yalnız ok olan geri düğmesi (`headerBackButtonDisplayMode: 'minimal'`).
  - Cihazda nasıl test edilir (yeni TestFlight build):
    1. Senaryolar → bir senaryoya dokun → düzenleyici açılınca "Title" alanı başlık çubuğunun **altında** başlamalı, saatle/başlıkla çakışmamalı.
    2. Sol üstte yalnız geri oku olmalı, "(tabs)" yazmamalı; oka basınca Senaryolar listesine dönmeli.
    3. Yeni senaryo (+) ile de aynı ekranı aç ve kontrol et; klavye açıkken metin alanı klavyenin üstünde kalmalı.
    4. Android'de düzenleyici başlığı eskisi gibi görünmeli.

- [~] **BUG-2** Kayıt ekranı ve tema geri bildirimi (Furkan, TestFlight 1.0.0 (3), 2026-12-27) — CİHAZ
  - Yatayda düğmeler ve metin üst üste biniyordu: kayıt düğmesi artık kameradan uzak kenarda, dikeyde ortada; hız/boyut kaydırıcıları ayar düğmesiyle açılıp kapanıyor (yatayda kapalı, dikeyde açık başlar). iOS yatayda yan boşluğu tek kenarda bildirebildiği için iki kenarda büyük olan kullanılıyor (`useScreenInsets`). Yatayda eski kayıtlı kutu konumları bir kez sıfırlanır.
  - Metin kutusu ekranın her yerine sürüklenebiliyor (PRM-34'teki "üst düğme sırasının dışına taşamaz" kuralı kalktı); düğmeler kutunun üstünde kalır. Sıfırla düğmesi kayıt düğmesinin yanına taşındı.
  - Geri sayımdan sonra kayıt hemen başlar, metin 2 sn bekler (`SCROLL_DELAY_MS`).
  - Yazı boyutu aralığı 8–48 (önceden 24–64).
  - Varsayılan tema açık bordo-beyaz; kamera üstündeki paneller siyah yerine bordo.
  - Metin kutusunun arka planı kaldırıldı (Furkan, build 5: "kendimi göremiyorum"); okunabilirlik harf gölgesiyle.
  - Doğrulama: birim testleri ve Android emülatörü (dikey, yatay-sol, sürükleme, kayıt). iPhone'da bakılacak:
    1. Telefonu iki yöne de yatır: metin, X, kamera, kayıt ve ayar düğmeleri çakışmamalı; hiçbiri Dynamic Island'ın altında kalmamalı.
    2. Ayar düğmesine bas → kaydırıcılar açılmalı, tekrar basınca kapanmalı.
    3. Kutuyu dört köşeye sürükle; tutamaç hep ekranda kalmalı; ↺ varsayılana döndürmeli.
    4. Kayda bas: 3-2-1, sonra 2 sn sabit metin, sonra akış.
    5. Boyutu 8 ve 48 yap; Ayarlar ekranındaki önizleme de değişmeli.
    6. Tüm ekranlar açık/bordo mu; klavye ve sistem uyarıları açık renkte mi?

- Gözlem (PRM-8, Android emülatör): Kayıt ekranında uygulama arka plandan dönünce gizli durum çubuğu yeniden görünüyor. → PRM-16'da düzeltildi (öne gelince yeniden gizleniyor); telefonda doğrulanmalı.
