const TYPE_COLORS = {
  ESHOT: "#dc2626",
  METRO: "#0284c7",
  IZBAN: "#2563eb",
  TRAMVAY: "#16a34a",
  VAPUR: "#0891b2"
};

const FARE_TABLE = { ogrenci: 10.0, tam: 25.0 };

function normalizeTr(text) {
  return (text || "")
    .toLowerCase()
    .replace(/ı/g, "i").replace(/ş/g, "s").replace(/ğ/g, "g")
    .replace(/ü/g, "u").replace(/ö/g, "o").replace(/ç/g, "c");
}

function distanceKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat/2)**2 +
    Math.cos(lat1*Math.PI/180) * Math.cos(lat2*Math.PI/180) * Math.sin(dLng/2)**2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

const map = L.map("map", { zoomControl: true }).setView([38.4192, 27.1287], 12);
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  attribution: "&copy; OpenStreetMap",
  maxZoom: 19
}).addTo(map);

const stopsLayer = L.layerGroup().addTo(map);
let routePolyline = null;
let userMarker = null;
let userAccuracyCircle = null;
let activeStopIds = [];
let selectedType = "ALL";

function renderStops() {
  stopsLayer.clearLayers();
  const accOnly = document.getElementById("accessible-only").checked;
  IZMIR_STOPS.forEach(s => {
    if (accOnly && !s.accessible) return;
    const color = TYPE_COLORS[s.types[0]] || "#dc2626";
    const marker = L.circleMarker([s.lat, s.lng], {
      radius: 7,
      fillColor: color,
      color: "#fff",
      weight: 2,
      fillOpacity: 0.95
    }).addTo(stopsLayer);
    const accTxt = s.accessible ? "♿ Erişilebilir" : "Sınırlı Erişim";
    marker.bindPopup(`<b>${s.name}</b><br>${s.district}<br>Hatlar: ${s.types.join(", ")}<br>${accTxt}`);
  });
}

function drawRoute(stopIds) {
  activeStopIds = stopIds || [];
  if (routePolyline) {
    map.removeLayer(routePolyline);
    routePolyline = null;
  }
  const coords = activeStopIds
    .map(id => IZMIR_STOPS.find(s => s.id === id))
    .filter(Boolean)
    .map(s => [s.lat, s.lng]);

  if (coords.length >= 2) {
    routePolyline = L.polyline(coords, { color: "#0077b6", weight: 5, opacity: 0.9, dashArray: "10,6" }).addTo(map);
    map.fitBounds(routePolyline.getBounds(), { padding: [45, 45] });
  }
}

function locateUser() {
  const info = document.getElementById("location-info");
  if (!navigator.geolocation) {
    info.textContent = "Tarayıcınız konum servisini desteklemiyor.";
    return;
  }
  info.textContent = "Konumunuz alınıyor... Lütfen tarayıcı iznini onaylayın.";
  navigator.geolocation.getCurrentPosition(
    pos => {
      const { latitude: lat, longitude: lng, accuracy } = pos.coords;
      if (userMarker) map.removeLayer(userMarker);
      if (userAccuracyCircle) map.removeLayer(userAccuracyCircle);

      userMarker = L.circleMarker([lat, lng], {
        radius: 8, fillColor: "#0ea5e9", color: "#fff", weight: 3, fillOpacity: 1
      }).addTo(map).bindPopup(`<b>Sizin Konumunuz</b><br>Hassasiyet: ±${Math.round(accuracy)} m`).openPopup();

      userAccuracyCircle = L.circle([lat, lng], {
        radius: Math.min(accuracy, 1500), color: "#0ea5e9", fillColor: "#bae6fd", fillOpacity: 0.25, weight: 1
      }).addTo(map);

      map.setView([lat, lng], 14);

      let nearest = null;
      let minDist = Infinity;
      IZMIR_STOPS.forEach(s => {
        const d = distanceKm(lat, lng, s.lat, s.lng);
        if (d < minDist) { minDist = d; nearest = s; }
      });

      if (nearest) {
        const distTxt = minDist < 1 ? `${Math.round(minDist * 1000)} m` : `${minDist.toFixed(1)} km`;
        info.textContent = `📍 Konum bulundu! En yakın durak: ${nearest.name} (${distTxt})`;
        document.getElementById("from-select").value = nearest.name;
      }
    },
    err => {
      if (err.code === 1) {
        info.textContent = "Konum izni reddedildi. Tarayıcı adres çubuğundan konum iznini açıp tekrar deneyin.";
      } else if (err.code === 2) {
        info.textContent = "Konum bilgisi şu an alınamıyor (GPS/ağ kapalı olabilir).";
      } else {
        info.textContent = "Konum isteği zaman aşımına uğradı. Tekrar deneyin.";
      }
    },
    { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 }
  );
}

const fromSel = document.getElementById("from-select");
const toSel = document.getElementById("to-select");
IZMIR_STOPS.forEach(s => {
  fromSel.add(new Option(s.name, s.name));
  toSel.add(new Option(s.name, s.name));
});
fromSel.value = "Tınaztepe Kampüs";
toSel.value = "Alsancak Gar";

document.querySelectorAll(".tab").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach(b => b.classList.remove("active"));
    document.querySelectorAll(".tab-content").forEach(c => c.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById("tab-" + btn.dataset.tab).classList.add("active");
  });
});

const chatBox = document.getElementById("chat-messages");
function addMsg(text, who = "bot") {
  const div = document.createElement("div");
  div.className = "msg " + who;
  div.textContent = text;
  chatBox.appendChild(div);
  chatBox.scrollTop = chatBox.scrollHeight;
}
addMsg("Merhaba! Ben İzmir Toplu Taşıma Asistanı.\nGerçek ESHOT (171, 878, 470, 515, 104, 105, 253), Metro (M1), İZBAN, Tramvay (T1/T2) ve Vapur hatlarını biliyorum.\nÜstteki '📍 Konumum' butonuyla bulunduğun yere en yakın durağı otomatik bulabilirsin.");

function handleQuery(query) {
  addMsg(query, "user");
  const q = normalizeTr(query);
  const info = document.getElementById("location-info");

  if (q.includes("erisilebilir") || q.includes("engelli")) {
    const names = IZMIR_STOPS.filter(s => s.accessible).map(s => s.name);
    addMsg(`♿ Erişilebilir Duraklar (${names.length} adet):\n` + names.join(", "));
    return;
  }

  const matched = ROUTE_COMBINATIONS.find(rc =>
    rc.fromKw.some(k => q.includes(normalizeTr(k))) &&
    rc.toKw.some(k => q.includes(normalizeTr(k)))
  );

  if (matched) {
    drawRoute(matched.stopIds);
    addMsg(`Rota: ${matched.title} (${matched.duration})\n` + matched.steps.join("\n") + `\n\n${matched.alt}`);
    info.textContent = `Aktif Rota: ${matched.title} (${matched.duration})`;
    return;
  }

  const found = IZMIR_STOPS.filter(s =>
    q.includes(normalizeTr(s.name.split(" ")[0])) || q.includes(normalizeTr(s.district))
  );
  if (found.length >= 2) {
    drawRoute([found[0].id, "1008", found[1].id]);
    addMsg(`${found[0].name} → ${found[1].name}\nHalkapınar Aktarma üzerinden Metro / İZBAN veya uygun ESHOT hatlarıyla ulaşım sağlayabilirsiniz.`);
    info.textContent = `Aktif Rota: ${found[0].name} → ${found[1].name}`;
  } else {
    addMsg("Kalkış ve varış noktasını daha net yazar mısın?\nÖrnek: 'Tınaztepe'den Konak'a nasıl giderim?' veya 'Havalimanından Alsancak'a nasıl giderim?'");
  }
}

document.getElementById("chat-form").addEventListener("submit", e => {
  e.preventDefault();
  const inp = document.getElementById("chat-input");
  const val = inp.value.trim();
  if (!val) return;
  inp.value = "";
  handleQuery(val);
});

document.querySelectorAll(".chip").forEach(ch => {
  ch.addEventListener("click", () => handleQuery(ch.dataset.q));
});

document.getElementById("btn-find-route").addEventListener("click", () => {
  handleQuery(`${fromSel.value}'dan ${toSel.value}'a nasıl giderim?`);
});

document.getElementById("accessible-only").addEventListener("change", renderStops);
document.getElementById("btn-locate").addEventListener("click", locateUser);
document.getElementById("btn-clear-route").addEventListener("click", () => {
  drawRoute([]);
  document.getElementById("location-info").textContent = "Rota temizlendi.";
});

function renderLines() {
  const list = document.getElementById("lines-list");
  const q = normalizeTr(document.getElementById("line-search").value.trim());
  list.innerHTML = "";

  IZMIR_LINES.forEach(line => {
    if (selectedType !== "ALL" && line.type !== selectedType) return;
    if (q && !(normalizeTr(line.code).includes(q) || normalizeTr(line.name).includes(q) || normalizeTr(line.note).includes(q))) return;

    const card = document.createElement("div");
    card.className = "line-card";
    card.innerHTML = `
      <div class="line-head">
        <span class="line-code" style="background:${TYPE_COLORS[line.type] || '#0077b6'}">${line.code}</span>
        <span class="line-meta">${line.duration} • Sıklık: ${line.freq}</span>
      </div>
      <div class="line-name">${line.name}</div>
      <div class="line-note">${line.note}</div>
    `;
    card.addEventListener("click", () => {
      drawRoute(line.stops);
      document.getElementById("location-info").textContent = `Hat ${line.code}: ${line.name} (${line.freq})`;
    });
    list.appendChild(card);
  });
}

document.getElementById("line-search").addEventListener("input", renderLines);
document.querySelectorAll(".pill").forEach(p => {
  p.addEventListener("click", () => {
    document.querySelectorAll(".pill").forEach(x => x.classList.remove("active"));
    p.classList.add("active");
    selectedType = p.dataset.type;
    renderLines();
  });
});

const STORE_KEY = "izmirim_kart_state_v2";
let cardState = JSON.parse(localStorage.getItem(STORE_KEY) || "null") || {
  balance: 125.0, tariff: "ogrenci", lastRide: null
};

function saveCard() {
  localStorage.setItem(STORE_KEY, JSON.stringify(cardState));
  document.getElementById("card-balance").textContent = cardState.balance.toFixed(2).replace(".", ",") + " ₺";
  document.getElementById("card-tariff-label").textContent =
    (cardState.tariff === "ogrenci" ? "Öğrenci Tarifesi" : "Tam Tarife") + " • Tarayıcıda Kayıtlı";
  document.getElementById("tariff-select").value = cardState.tariff;
}

document.getElementById("tariff-select").addEventListener("change", e => {
  cardState.tariff = e.target.value;
  saveCard();
});
document.getElementById("btn-topup-50").addEventListener("click", () => {
  cardState.balance += 50; saveCard();
  document.getElementById("transfer-status").textContent = "+50 ₺ yüklendi.";
});
document.getElementById("btn-topup-100").addEventListener("click", () => {
  cardState.balance += 100; saveCard();
  document.getElementById("transfer-status").textContent = "+100 ₺ yüklendi.";
});
document.getElementById("btn-ride").addEventListener("click", () => {
  const now = Date.now();
  const isTransfer = cardState.lastRide && (now - cardState.lastRide) < 90 * 60 * 1000;
  const fare = isTransfer ? 0 : FARE_TABLE[cardState.tariff];
  if (cardState.balance < fare) {
    document.getElementById("transfer-status").textContent = "Yetersiz bakiye! Lütfen yükleme yapın.";
    return;
  }
  cardState.balance -= fare;
  if (!isTransfer) {
    cardState.lastRide = now;
    document.getElementById("transfer-status").textContent = `İlk biniş onaylandı: -${fare.toFixed(2)} ₺. 90 dakika ücretsiz aktarma başladı!`;
  } else {
    document.getElementById("transfer-status").textContent = "90 Dakika Aktarma: 0,00 ₺! Ücretsiz aktarma hakkınız kullanıldı.";
  }
  saveCard();
});

renderStops();
renderLines();
saveCard();
