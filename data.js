// İzmir Toplu Taşıma Asistanı - Gerçek Hat & Durak Koordinat Verisi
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
  { id: "1012", name: "Balçova", district: "Balçova", lat: 38.3905, lng: 27.0432, types: ["ESHOT", "METRO"], accessible: true },
  { id: "1013", name: "Adnan Menderes Havalimanı", district: "Gaziemir", lat: 38.2924, lng: 27.1570, types: ["ESHOT", "IZBAN"], accessible: true },
  { id: "1014", name: "Göztepe", district: "Konak", lat: 38.4008, lng: 27.0902, types: ["ESHOT", "METRO", "TRAMVAY"], accessible: false },
  { id: "1015", name: "Lozan Meydanı", district: "Konak", lat: 38.4316, lng: 27.1436, types: ["ESHOT"], accessible: true },
  { id: "1016", name: "Bostanlı İskele", district: "Karşıyaka", lat: 38.4553, lng: 27.0963, types: ["ESHOT", "VAPUR", "TRAMVAY"], accessible: true },
  { id: "1017", name: "Alaybey", district: "Karşıyaka", lat: 38.4587, lng: 27.1292, types: ["ESHOT", "TRAMVAY"], accessible: true },
  { id: "1018", name: "Çiğli İZBAN", district: "Çiğli", lat: 38.4961, lng: 27.0604, types: ["ESHOT", "IZBAN"], accessible: true },
  { id: "1019", name: "Gaziemir İZBAN", district: "Gaziemir", lat: 38.3204, lng: 27.1398, types: ["ESHOT", "IZBAN"], accessible: true },
  { id: "1020", name: "Kaymakamlık (Narlıdere)", district: "Narlıdere", lat: 38.3924, lng: 26.9935, types: ["METRO", "ESHOT"], accessible: true },
  { id: "1021", name: "Üçyol", district: "Konak", lat: 38.4061, lng: 27.1194, types: ["METRO", "ESHOT"], accessible: true },
  { id: "1022", name: "Çankaya", district: "Konak", lat: 38.4239, lng: 27.1369, types: ["METRO", "ESHOT"], accessible: true },
  { id: "1023", name: "Hilal Aktarma", district: "Konak", lat: 38.4293, lng: 27.1558, types: ["METRO", "IZBAN"], accessible: true }
];

const IZMIR_LINES = [
  { code: "171", name: "Tınaztepe - Konak", type: "ESHOT", duration: "38-45 dk", freq: "6-10 dk", accessible: true, stops: ["1005", "1004", "1003", "1001"], note: "Tınaztepe'den Buca üzerinden Konak'a doğrudan ana ESHOT hattı." },
  { code: "878", name: "Tınaztepe - Şirinyer Aktarma Merkezi", type: "ESHOT", duration: "18-25 dk", freq: "5-10 dk", accessible: true, stops: ["1005", "1004", "1003"], note: "Tınaztepe ve Buca'dan İZBAN aktarması için sık kullanılan besleme hattı." },
  { code: "470", name: "Tınaztepe - Lozan Meydanı", type: "ESHOT", duration: "40-50 dk", freq: "10-15 dk", accessible: true, stops: ["1005", "1004", "1003", "1015"], note: "Buca'dan Alsancak / Lozan Meydanı yönüne direkt ulaşım." },
  { code: "104", name: "Buca Toplu Konutları - Konak", type: "ESHOT", duration: "45 dk", freq: "10-15 dk", accessible: true, stops: ["1004", "1003", "1001"], note: "Buca içinden Konak'a doğrudan bağlantı." },
  { code: "105", name: "Çamlıkule - Konak", type: "ESHOT", duration: "42 dk", freq: "10-12 dk", accessible: true, stops: ["1004", "1003", "1001"], note: "Buca Çamlıkule - Konak hattı." },
  { code: "515", name: "Tınaztepe - Evka-3 Metro", type: "ESHOT", duration: "40-50 dk", freq: "12-18 dk", accessible: true, stops: ["1005", "1006", "1007"], note: "DEÜ Tınaztepe Kampüsü ile Bornova / Ege Üniversitesi arası direkt hat." },
  { code: "253", name: "Halkapınar Metro - Konak", type: "ESHOT", duration: "22-28 dk", freq: "8-12 dk", accessible: true, stops: ["1008", "1002", "1015", "1001"], note: "Halkapınar'dan Alsancak ve Konak'a sahil/bulvar bağlantısı." },
  { code: "M1", name: "Kaymakamlık (Narlıdere) - Evka-3", type: "METRO", duration: "42 dk", freq: "4-6 dk", accessible: true, stops: ["1020", "1012", "1011", "1014", "1021", "1001", "1022", "1023", "1008", "1006", "1007"], note: "İzmir Metrosu ana aksı (Narlıdere uzatması dahil)." },
  { code: "İZBAN", name: "Havalimanı - Gaziemir - Şirinyer - Alsancak - Karşıyaka - Çiğli", type: "IZBAN", duration: "45 dk (merkez)", freq: "10-12 dk", accessible: true, stops: ["1013", "1019", "1003", "1023", "1008", "1002", "1010", "1018"], note: "Banliyö hattı. Artı Para / gittiğin kadar öde sistemi uygulanır." },
  { code: "T1", name: "Alaybey - Karşıyaka - Bostanlı Tramvayı", type: "TRAMVAY", duration: "25 dk", freq: "6-10 dk", accessible: true, stops: ["1017", "1009", "1016"], note: "Karşıyaka sahil şeridi tramvay hattı." },
  { code: "T2", name: "Fahrettin Altay - Konak - Halkapınar Tramvayı", type: "TRAMVAY", duration: "32 dk", freq: "6-10 dk", accessible: true, stops: ["1011", "1014", "1001", "1002", "1008"], note: "Konak tramvayı sahil hattı." },
  { code: "VAPUR-1", name: "Konak - Karşıyaka Vapuru", type: "VAPUR", duration: "20 dk", freq: "15-20 dk", accessible: true, stops: ["1001", "1009"], note: "İZDENİZ trafiksiz körfez ulaşımı." },
  { code: "VAPUR-2", name: "Konak - Bostanlı Vapuru", type: "VAPUR", duration: "25 dk", freq: "20-30 dk", accessible: true, stops: ["1001", "1016"], note: "Konak ile Bostanlı İskele arası deniz ulaşımı." }
];

const ROUTE_COMBINATIONS = [
  {
    fromKw: ["buca", "tinaztepe", "sirinyer", "heykel"],
    toKw: ["alsancak", "gar", "lozan"],
    title: "Buca / Tınaztepe → Alsancak Gar",
    duration: "~38-45 dk",
    steps: [
      "1) [ESHOT 878] Tınaztepe / Buca'dan binip Şirinyer İZBAN'da inin.",
      "2) [İZBAN] Kuzey yönlü trene binip Alsancak Gar'da inin."
    ],
    alt: "Alternatif: 470 numaralı ESHOT ile aktarmasız Lozan Meydanı'na gidebilirsiniz.",
    stopIds: ["1005", "1004", "1003", "1002"]
  },
  {
    fromKw: ["buca", "tinaztepe", "heykel"],
    toKw: ["konak"],
    title: "Buca / Tınaztepe → Konak",
    duration: "~38-45 dk",
    steps: [
      "1) [ESHOT 171] Tınaztepe'den 171'e binerek aktarmasız Konak'a ulaşabilirsiniz."
    ],
    alt: "Alternatif: 878 → Şirinyer İZBAN → Hilal → M1 Metro ile Konak.",
    stopIds: ["1005", "1004", "1003", "1001"]
  },
  {
    fromKw: ["buca", "tinaztepe"],
    toKw: ["bornova", "evka"],
    title: "Tınaztepe → Bornova / Evka-3",
    duration: "~40-50 dk",
    steps: [
      "1) [ESHOT 515] Tınaztepe Kampüs'ten 515'e binerek doğrudan Evka-3 Metro'ya ulaşabilirsiniz."
    ],
    alt: "Alternatif: 878 → Şirinyer İZBAN → Halkapınar → M1 Metro (Evka-3).",
    stopIds: ["1005", "1006", "1007"]
  },
  {
    fromKw: ["konak"],
    toKw: ["bornova", "evka"],
    title: "Konak → Bornova / Evka-3",
    duration: "~20-25 dk",
    steps: [
      "1) [METRO M1] Konak istasyonundan Evka-3 yönüne binip Bornova veya Evka-3'te inin."
    ],
    alt: "Tüm Metro istasyonlarında asansör ve engelli erişimi vardır.",
    stopIds: ["1001", "1022", "1023", "1008", "1006", "1007"]
  },
  {
    fromKw: ["havalimani", "adnan menderes", "gaziemir"],
    toKw: ["konak", "alsancak"],
    title: "Havalimanı → Konak / Alsancak",
    duration: "~35-45 dk",
    steps: [
      "1) [İZBAN] Havalimanı'ndan kuzey yönlü trene binin.",
      "2) Alsancak için Alsancak Gar'da; Konak için Hilal veya Halkapınar'da M1 Metro'ya aktarma yapın."
    ],
    alt: "Hilal aktarması Konak yönü için en hızlı bağlantıdır.",
    stopIds: ["1013", "1019", "1003", "1023", "1001"]
  },
  {
    fromKw: ["karsiyaka", "bostanli"],
    toKw: ["konak"],
    title: "Karşıyaka / Bostanlı → Konak",
    duration: "~20-25 dk",
    steps: [
      "1) [VAPUR] Karşıyaka veya Bostanlı İskele'den Konak Vapuruna binin."
    ],
    alt: "Alternatif: İZBAN → Halkapınar → M1 Metro.",
    stopIds: ["1009", "1001"]
  }
];
