# İzmir Toplu Taşıma Asistanı

**İlham Alınan Uygulamalar:** WienBot, City Brain  
**Çözülen Sorun:** Kullanıcıların İzmir'de hangi otobüs / İZBAN / Metro / Tramvay / Vapur hattıyla gideceğini bulmakta zorlanması.

## Özellikler
- **YZ Destekli Sohbet Asistanı:** "X'ten Y'ye nasıl giderim?" sorularına hat kodu, aktarma ve tahmini süre ile yanıt verir.
- **İnteraktif Harita (Leaflet):** ESHOT, Metro, İZBAN, Tramvay ve Vapur duraklarını harita üzerinde gösterir; seçilen rotayı çizer.
- **Erişilebilir Durak Filtresi:** Tek tıkla sadece engelli erişimine uygun durakları filtreler.
- **Canlı Otobüs Konumu:** `openapi.izmir.bel.tr` bağlantısını dener; tarayıcı CORS engeli veya ağ hatası durumunda otomatik olarak simülasyon/yedek modda kesintisiz çalışır.
- **Hatlar & Duraklar Rehberi:** Tür (ESHOT, Metro, İZBAN, Tramvay, Vapur) ve metin bazlı hızlı arama.
- **İzmirim Kart Simülatörü:** Bakiye yükleme, tam/öğrenci tarifesi ve **90 dakika ücretsiz aktarma** takibi (`localStorage` ile kalıcı).
- **Karanlık / Aydınlık Tema:** Tek tıkla tema geçişi.

## Kurulum & Çalıştırma
Herhangi bir kurulum veya sunucu gerekmez.
1. ZIP dosyasını bir klasöre çıkartın.
2. `index.html` dosyasına çift tıklayarak tarayıcınızda açın.
