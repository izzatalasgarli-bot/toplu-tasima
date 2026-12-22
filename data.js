// İzmir Toplu Taşıma Asistanı - Referans Veri Seti
// Not: Kaynak olarak acikveri.bizizmir.com (ESHOT hat/durak) yapısı baz alınmıştır.
// Canlı OpenAPI (openapi.izmir.bel.tr) erişilemediğinde veya CORS engeli olduğunda
// uygulama bu yerel veri setiyle kesintisiz ve sorunsuz çalışır.

const IZMIR_STOPS = [
  { id: "1001", name: "Konak", district: "Konak", lat: 38.4189, lng: 27.1287, types: ["ESHOT", "METRO", "TRAMVAY", "VAPUR"], accessible: true },
  { id: "1002", name: "Alsancak Gar", district: "Konak", lat: 38.4396, lng: 27.1476, types: ["ESHOT", "IZBAN", "TRAMVAY"], accessible: true },
  { id: "1003", name: "Şirinyer İZBAN", district: "Buca", lat: 38.3932, lng: 27.1525, types: ["ESHOT", "IZBAN"], accessible: true },
  { id: "1004", name: "Buca Heykel", district: "Buca", lat: 38.3845, lng: 27.1712, types: ["ESHOT"], accessible: false },
  { id: "1005", name: "Tınaztepe Kampüs", district: "Buca", lat: 38.3688, lng: 27.2073, types: ["ESHOT"], accessible: true },
  { id: "1006", name: "Bornova Metro", district: "Bornova", lat: 38.4622, lng: 27.2165, types: ["ESHOT", "METRO"], accessible: true },
  { id: "1007", name: "Evka-3", district: "Bornova", lat: 38.4675, lng: 27.2321, types: ["ESHOT", "METRO"], accessible: true },
  { id: "1008", name: "Halkapınar Aktarma", district: "Konak", lat: 38.4352, lng: 27.1684, types: ["ESHOT", "METRO", "IZBAN", "TRAMVAY"], accessible: true },
  { id: "1009", name: "Karşıyaka İskele", district: "Karşıyaka", lat: 38.4557, lng: 27.1194, types: ["ESHOT", "VAPUR", "TRAMVAY"], accessible: true },
  { id: "1010", name: "Karşıyaka İZBAN", district: "Karşıyaka", lat: 38.4589, lng: 27.1118, types: ["ESHOT", "IZBAN"], accessible: true },
  { id: "1011", name: "Fahrettin Altay", district: "Karabağlar", lat: 38.3965, lng: 27.0706, types: ["ESHOT", "METRO", "TRAMVAY"], accessible: true },
  { id: "1012", name: "Balçova (Ekonomi Üni.)", district: "Balçova", lat: 38.3905, lng: 27.0432, types: ["ESHOT", "METRO"], accessible: true },
  { id: "1013", name: "Adnan Menderes Havalimanı", district: "Gaziemir", lat: 38.2924, lng: 27.1570, types: ["ESHOT", "IZBAN"], accessible: true },
  { id: "1014", name: "Göztepe", district: "Konak", lat: 38.4008, lng: 27.0902, types: ["ESHOT", "METRO", "TRAMVAY"], accessible: false }
];

const IZMIR_LINES = [
  {
    code: "171",
    name: "Tınaztepe - Konak",
    type: "ESHOT",
    duration: "38 dk",
    accessible: true,
    stops: ["1005", "1004", "1003", "1001"],
    freq: "8-12 dk",
    note: "Buca merkezinden Konak'a doğrudan ESHOT hattı."
  },
  {
    code: "878",
    name: "Tınaztepe - Şirinyer Aktarma",
    type: "ESHOT",
    duration: "22 dk",
    accessible: true,
    stops: ["1005", "1004", "1003"],
    freq: "6-10 dk",
    note: "İZBAN aktarması için en sık kullanılan besleme hattı."
  },
  {
    code: "470",
    name: "Tınaztepe - Lozan Meydanı",
    type: "ESHOT",
    duration: "45 dk",
    accessible: true,
    stops: ["1005", "1004", "1003", "1002"],
    freq: "12-15 dk",
    note: "Buca'dan Alsancak/Lozan yönüne direkt ulaşım."
  },
  {
    code: "M1",
    name: "Fahrettin Altay - Evka-3",
    type: "METRO",
    duration: "34 dk",
    accessible: true,
    stops: ["1012", "1011", "1014", "1001", "1008", "1006", "1007"],
    freq: "4-6 dk",
    note: "İzmir Metrosu ana aksı, yüksek kapasiteli ve erişilebilir."
  },
  {
    code: "İZBAN",
    name: "Cumaovası / Havalimanı - Aliağa",
    type: "IZBAN",
    duration: "42 dk (merkez)",
    accessible: true,
    stops: ["1013", "1003", "1008", "1002", "1010"],
    freq: "10-12 dk",
    note: "Banliyö hattı. Gittiğin kadar öde sistemi geçerlidir."
  },
  {
    code: "T2",
    name: "Konak Tramvayı",
    type: "TRAMVAY",
    duration: "32 dk",
    accessible: true,
    stops: ["1011", "1014", "1001", "1002", "1008"],
    freq: "6-10 dk",
    note: "Sahil şeridinden Konak, Alsancak ve Halkapınar bağlantısı."
  },
  {
    code: "VAPUR",
    name: "Konak - Karşıyaka",
    type: "VAPUR",
    duration: "20 dk",
    accessible: true,
    stops: ["1001", "1009"],
    freq: "15-20 dk",
    note: "Trafiksiz, manzaralı deniz ulaşımı."
  }
];

// Hızlı YZ yanıtları için örnek rota kombinasyonları
const ROUTE_COMBINATIONS = [
  {
    fromKeywords: ["buca", "tınaztepe", "tinaztepe", "şirinyer", "sirinyer", "heykel"],
    toKeywords: ["alsancak", "gar"],
    title: "Buca / Tınaztepe → Alsancak Gar",
    duration: "~38-45 dk",
    steps: [
      { badge: "ESHOT", code: "878", text: "Tınaztepe / Buca'dan binip Şirinyer İZBAN durağında in." },
      { badge: "IZBAN", code: "İZBAN", text: "Kuzey yönlü (Menemen/Aliağa) trene aktarma yapıp Alsancak Gar'da in." }
    ],
    alt: "Alternatif: 470 numaralı ESHOT ile aktarmasız Lozan/Alsancak yönüne gidebilirsin.",
    stopIds: ["1005", "1004", "1003", "1002"]
  },
  {
    fromKeywords: ["buca", "tınaztepe", "tinaztepe", "heykel"],
    toKeywords: ["konak"],
    title: "Buca / Tınaztepe → Konak",
    duration: "~38 dk",
    steps: [
      { badge: "ESHOT", code: "171", text: "Tınaztepe'den 171'e binerek aktarmasız Konak'a ulaşabilirsin." }
    ],
    alt: "Alternatif: 878 ile Şirinyer İZBAN → Halkapınar → M1 Metro ile Konak.",
    stopIds: ["1005", "1004", "1003", "1001"]
  },
  {
    fromKeywords: ["konak"],
    toKeywords: ["bornova", "evka"],
    title: "Konak → Bornova / Evka-3",
    duration: "~20-25 dk",
    steps: [
      { badge: "METRO", code: "M1", text: "Konak Metro istasyonundan Evka-3 yönüne bin, Bornova durağında in." }
    ],
    alt: "Tüm Metro istasyonlarında asansör ve engelli erişimi mevcuttur.",
    stopIds: ["1001", "1008", "1006", "1007"]
  },
  {
    fromKeywords: ["karşıyaka", "karsiyaka"],
    toKeywords: ["şirinyer", "sirinyer", "buca"],
    title: "Karşıyaka → Şirinyer / Buca",
    duration: "~32-40 dk",
    steps: [
      { badge: "IZBAN", code: "İZBAN", text: "Karşıyaka İZBAN istasyonundan güney yönlü trene binip Şirinyer'de in." },
      { badge: "ESHOT", code: "878", text: "Buca içine devam edeceksen Şirinyer'den 878'e ücretsiz 90 dk aktarma yap." }
    ],
    alt: "Alternatif: Vapur ile Konak'a geçip 171 ESHOT hattına binebilirsin.",
    stopIds: ["1010", "1002", "1008", "1003", "1004"]
  },
  {
    fromKeywords: ["havalimanı", "havalimani", "adnan menderes", "gaziemir"],
    toKeywords: ["konak", "alsancak"],
    title: "Adnan Menderes Havalimanı → Konak",
    duration: "~35-45 dk",
    steps: [
      { badge: "IZBAN", code: "İZBAN", text: "Havalimanı İZBAN istasyonundan kuzey yönüne binip Halkapınar'da in." },
      { badge: "METRO", code: "M1", text: "Halkapınar'da M1 Metrosu'na aktarma yaparak Konak'ta in." }
    ],
    alt: "Alternatif: Direkt Alsancak için İZBAN'dan Alsancak Gar'da inebilirsin.",
    stopIds: ["1013", "1003", "1008", "1001"]
  }
];
