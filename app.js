// İzmir Toplu Taşıma Asistanı - Uygulama Mantığı
let map;
let stopMarkers = [];
let routePolyline = null;
let liveBusMarkers = [];
let liveBusInterval = null;
let showLiveBuses = true;
let currentFilterType = "ALL";

// İzmirim Kart Durumu (localStorage ile kalıcı)
let cardState = JSON.parse(localStorage.getItem("izmirimCardState")) || {
  balance: 125.0,
  tariff: "ogrenci",
  lastRideTime: null
};

const FARE_TABLE = {
  ogrenci: 10.0,
  tam: 25.0
};

document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  initTabs();
  initMap();
  populateSelects();
  renderLinesList();
  initCardWidget();
  initChat();
  initToolbar();
  startLiveBusSimulation();
});

/* Tema */
function initTheme() {
  const btn = document.getElementById("toggleThemeBtn");
  if (localStorage.getItem("izmirTheme") === "dark") {
    document.body.classList.add("dark");
    btn.textContent = "☀️";
  }
  btn.addEventListener("click", () => {
    document.body.classList.toggle("dark");
    const isDark = document.body.classList.contains("dark");
    btn.textContent = isDark ? "☀️" : "🌙";
    localStorage.setItem("izmirTheme", isDark ? "dark" : "light");
  });
}

/* Sekmeler */
function initTabs() {
  const tabBtns = document.querySelectorAll(".tab-btn");
  const tabContents = document.querySelectorAll(".tab-content");

  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      tabBtns.forEach((b) => b.classList.remove("active"));
      tabContents.forEach((c) => c.classList.remove("active"));
      btn.classList.add("active");
      document.getElementById(btn.dataset.tab).classList.add("active");
    });
  });
}

/* Harita Başlatma (Leaflet) */
function initMap() {
  map = L.map("map").setView([38.4192, 27.1287], 12);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "&copy; OpenStreetMap katkıcıları"
  }).addTo(map);

  renderStopMarkers();
}

function getStopColor(stop) {
  if (stop.types.includes("METRO")) return "#0284c7";
  if (stop.types.includes("IZBAN")) return "#2563eb";
  if (stop.types.includes("VAPUR")) return "#0891b2";
  return "#dc2626";
}

function renderStopMarkers() {
  stopMarkers.forEach((m) => map.removeLayer(m));
  stopMarkers = [];

  const accessibleOnly = document.getElementById("accessibleOnlyToggle").checked;

  IZMIR_STOPS.forEach((stop) => {
    if (accessibleOnly && !stop.accessible) return;

    const color = getStopColor(stop);
    const marker = L.circleMarker([stop.lat, stop.lng], {
      radius: 8,
      fillColor: color,
      color: "#fff",
      weight: 2,
      fillOpacity: 0.92
    }).addTo(map);

    const accText = stop.accessible ? "♿ Erişilebilir Durak" : "⚠️ Sınırlı Erişim";
    marker.bindPopup(`
      <strong>${stop.name}</strong><br/>
      İlçe: ${stop.district}<br/>
      Araçlar: ${stop.types.join(", ")}<br/>
      ${accText}
    `);

    marker.on("click", () => {
      document.getElementById("liveInfoBar").innerHTML =
        `📍 <strong>${stop.name}</strong> (${stop.district}) — Hat Türleri: <strong>${stop.types.join(", ")}</strong> | ${accText}`;
    });

    stopMarkers.push(marker);
  });
}

/* Açılır Seçim Kutuları */
function populateSelects() {
  const fromSel = document.getElementById("fromSelect");
  const toSel = document.getElementById("toSelect");

  IZMIR_STOPS.forEach((stop) => {
    const opt1 = new Option(stop.name, stop.id);
    const opt2 = new Option(stop.name, stop.id);
    fromSel.add(opt1);
    toSel.add(opt2);
  });

  fromSel.value = "1005"; // Tınaztepe Kampüs
  toSel.value = "1002";   // Alsancak Gar

  document.getElementById("accessibleOnlyToggle").addEventListener("change", () => {
    renderStopMarkers();
  });

  document.getElementById("planRouteBtn").addEventListener("click", () => {
    const fromStop = IZMIR_STOPS.find((s) => s.id === fromSel.value);
    const toStop = IZMIR_STOPS.find((s) => s.id === toSel.value);
    if (fromStop && toStop) {
      handleUserQuery(`${fromStop.name}'dan ${toStop.name}'a nasıl giderim?`);
    }
  });
}

/* YZ Sohbet Asistanı */
function initChat() {
  const form = document.getElementById("chatForm");
  const input = document.getElementById("chatInput");

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const q = input.value.trim();
    if (!q) return;
    input.value = "";
    handleUserQuery(q);
  });

  document.querySelectorAll(".chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      handleUserQuery(chip.dataset.query);
    });
  });
}

function appendMessage(html, sender = "bot") {
  const container = document.getElementById("chatMessages");
  const wrapper = document.createElement("div");
  wrapper.className = `msg ${sender}`;
  wrapper.innerHTML = `<div class="msg-bubble">${html}</div>`;
  container.appendChild(wrapper);
  container.scrollTop = container.scrollHeight;
}

function normalizeTr(text) {
  return text.toLowerCase().replace(/ı/g, "i").replace(/ş/g, "s").replace(/ğ/g, "g").replace(/ü/g, "u").replace(/ö/g, "o").replace(/ç/g, "c");
}

function handleUserQuery(query) {
  appendMessage(query, "user");
  const qNorm = normalizeTr(query);
  const accessibleOnly = document.getElementById("accessibleOnlyToggle").checked;

  // Özel sorular
  if (qNorm.includes("erisilebilir") || qNorm.includes("engelli")) {
    const accStops = IZMIR_STOPS.filter((s) => s.accessible).map((s) => s.name).join(", ");
    appendMessage(`♿ <strong>Erişilebilir Duraklar (${IZMIR_STOPS.filter((s) => s.accessible).length} adet):</strong><br/>${accStops}<br/><br/>Sol üstteki <em>"Sadece erişilebilir duraklar"</em> kutucuğunu işaretleyerek haritayı filtreleyebilirsin.`);
    return;
  }

  // Hazır kombinasyonlarda eşleşme ara
  let matched = ROUTE_COMBINATIONS.find((rc) => {
    const hasFrom = rc.fromKeywords.some((k) => qNorm.includes(normalizeTr(k)));
    const hasTo = rc.toKeywords.some((k) => qNorm.includes(normalizeTr(k)));
    return hasFrom && hasTo;
  });

  if (matched) {
    drawRouteOnMap(matched.stopIds, matched.title);
    let stepsHtml = matched.steps
      .map(
        (s) =>
          `<div style="margin:6px 0;"><span class="route-badge badge-${s.badge}">${s.code}</span> ${s.text}</div>`
      )
      .join("");

    let accNote = accessibleOnly
      ? `<div style="margin-top:6px;font-size:0.78rem;color:var(--success);">♿ Erişilebilir durak filtresi aktif.</div>`
      : "";

    appendMessage(`
      <div class="route-card">
        <div class="route-card-title">🧭 ${matched.title} (${matched.duration})</div>
        ${stepsHtml}
        <div style="margin-top:6px;font-size:0.78rem;color:var(--text-muted);">${matched.alt}</div>
        ${accNote}
      </div>
      <div style="margin-top:6px;font-size:0.78rem;">Rota harita üzerinde çizildi ve duraklar işaretlendi.</div>
    `);
    return;
  }

  // Genel eşleşme: seçili durak isimlerine göre dinamik öneri
  const foundStops = IZMIR_STOPS.filter((s) =>
    qNorm.includes(normalizeTr(s.name.split(" ")[0])) || qNorm.includes(normalizeTr(s.district))
  );

  if (foundStops.length >= 2) {
    const s1 = foundStops[0];
    const s2 = foundStops[1];
    drawRouteOnMap([s1.id, "1008", s2.id], `${s1.name} → ${s2.name}`);
    appendMessage(`
      <div class="route-card">
        <div class="route-card-title">🧭 ${s1.name} → ${s2.name}</div>
        <div><span class="route-badge badge-ESHOT">Aktarma</span> <strong>Halkapınar Aktarma</strong> üzerinden Metro/İZBAN veya uygun ESHOT hatlarıyla ulaşım sağlayabilirsin.</div>
        <div style="margin-top:6px;font-size:0.78rem;color:var(--text-muted);">Tahmini süre: ~30-45 dk (trafiğe göre değişir).</div>
      </div>
    `);
  } else {
    appendMessage(
      `Bunu daha net planlayabilmem için kalkış ve varış noktasını yazar mısın? Örneğin:<br/>• <em>"Buca'dan Alsancak'a nasıl giderim?"</em><br/>• <em>"Konak'tan Bornova'ya nasıl giderim?"</em><br/>• <em>"Havalimanı'ndan Konak'a nasıl giderim?"</em>`
    );
  }
}

function drawRouteOnMap(stopIds, label) {
  if (routePolyline) {
    map.removeLayer(routePolyline);
  }
  const coords = stopIds
    .map((id) => IZMIR_STOPS.find((s) => s.id === id))
    .filter(Boolean)
    .map((s) => [s.lat, s.lng]);

  if (coords.length >= 2) {
    routePolyline = L.polyline(coords, {
      color: "#0077b6",
      weight: 5,
      opacity: 0.85,
      dashArray: "8, 6"
    }).addTo(map);
    map.fitBounds(routePolyline.getBounds(), { padding: [45, 45] });
    document.getElementById("liveInfoBar").innerHTML =
      `🗺️ Aktif Rota: <strong>${label}</strong> (${coords.length} ana nokta haritada gösteriliyor).`;
  }
}

/* Hatlar & Duraklar Sekmesi */
function renderLinesList() {
  const listEl = document.getElementById("linesList");
  const searchInput = document.getElementById("stopSearchInput");
  const pills = document.querySelectorAll(".pill");

  function update() {
    const q = normalizeTr(searchInput.value.trim());
    listEl.innerHTML = "";

    const filtered = IZMIR_LINES.filter((line) => {
      const matchType = currentFilterType === "ALL" || line.type === currentFilterType;
      const matchQuery =
        !q ||
        normalizeTr(line.code).includes(q) ||
        normalizeTr(line.name).includes(q) ||
        normalizeTr(line.note).includes(q);
      return matchType && matchQuery;
    });

    filtered.forEach((line) => {
      const div = document.createElement("div");
      div.className = "line-item";
      div.innerHTML = `
        <div class="line-item-header">
          <div>
            <span class="route-badge badge-${line.type}">${line.code}</span>
            <strong>${line.name}</strong>
          </div>
          <span style="font-size:0.75rem;color:var(--text-muted);">${line.duration}</span>
        </div>
        <div class="line-item-desc">${line.note} • Sıklık: ${line.freq}</div>
      `;
      div.addEventListener("click", () => {
        drawRouteOnMap(line.stops, `${line.code} - ${line.name}`);
      });
      listEl.appendChild(div);
    });
  }

  searchInput.addEventListener("input", update);
  pills.forEach((pill) => {
    pill.addEventListener("click", () => {
      pills.forEach((p) => p.classList.remove("active"));
      pill.classList.add("active");
      currentFilterType = pill.dataset.type;
      update();
    });
  });

  update();
}

/* İzmirim Kart Widget */
function initCardWidget() {
  const balanceEl = document.getElementById("cardBalanceDisplay");
  const tariffSel = document.getElementById("tariffSelect");
  const typeLabel = document.getElementById("cardTypeLabel");
  const statusBox = document.getElementById("transferStatusBox");

  function saveAndRender() {
    localStorage.setItem("izmirimCardState", JSON.stringify(cardState));
    balanceEl.textContent = `${cardState.balance.toFixed(2).replace(".", ",")} ₺`;
    tariffSel.value = cardState.tariff;
    typeLabel.textContent = cardState.tariff === "ogrenci" ? "Öğrenci Tarifesi" : "Tam Tarife";
  }

  tariffSel.addEventListener("change", () => {
    cardState.tariff = tariffSel.value;
    saveAndRender();
  });

  document.querySelectorAll("[data-topup]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const amt = Number(btn.dataset.topup);
      cardState.balance += amt;
      saveAndRender();
      statusBox.innerHTML = `✅ <strong>+${amt} ₺</strong> yüklendi. Yeni bakiye güncellendi.`;
    });
  });

  document.getElementById("simulateRideBtn").addEventListener("click", () => {
    const now = Date.now();
    const isTransfer = cardState.lastRideTime && now - cardState.lastRideTime < 90 * 60 * 1000;
    const fare = isTransfer ? 0 : FARE_TABLE[cardState.tariff];

    if (cardState.balance < fare) {
      statusBox.innerHTML = `⚠️ Yetersiz bakiye! Lütfen yükleme yap.`;
      return;
    }

    cardState.balance -= fare;
    if (!isTransfer) {
      cardState.lastRideTime = now;
      statusBox.innerHTML = `🚌 İlk biniş onaylandı: <strong>-${fare.toFixed(2)} ₺</strong>. 90 dakika boyunca ücretsiz aktarma hakkın başladı!`;
    } else {
      statusBox.innerHTML = `🔄 <strong>90 Dakika Aktarma: 0,00 ₺</strong>! Ücretsiz aktarma hakkın kullanıldı.`;
    }
    saveAndRender();
  });

  saveAndRender();
}

/* Canlı Otobüs Simülasyonu & OpenAPI Denemesi */
function initToolbar() {
  const toggleBtn = document.getElementById("toggleLiveBusBtn");
  toggleBtn.addEventListener("click", () => {
    showLiveBuses = !showLiveBuses;
    toggleBtn.classList.toggle("active", showLiveBuses);
    toggleBtn.textContent = showLiveBuses
      ? "🚌 Canlı Otobüs Konumları (Açık)"
      : "🚌 Canlı Otobüs Konumları (Kapalı)";
    if (!showLiveBuses) {
      liveBusMarkers.forEach((m) => map.removeLayer(m));
      liveBusMarkers = [];
    } else {
      updateSimulatedBuses();
    }
  });

  document.getElementById("tryOpenApiBtn").addEventListener("click", tryFetchIzmirOpenApi);
}

const simulatedBuses = [
  { line: "171", plate: "35 ESH 171", path: ["1005", "1004", "1003", "1001"], idx: 0, progress: 0 },
  { line: "878", plate: "35 ESH 878", path: ["1005", "1004", "1003"], idx: 1, progress: 0.3 },
  { line: "470", plate: "35 ESH 470", path: ["1003", "1008", "1002"], idx: 0, progress: 0.5 }
];

function updateSimulatedBuses() {
  if (!showLiveBuses) return;
  liveBusMarkers.forEach((m) => map.removeLayer(m));
  liveBusMarkers = [];

  simulatedBuses.forEach((bus) => {
    const start = IZMIR_STOPS.find((s) => s.id === bus.path[bus.idx]);
    const end = IZMIR_STOPS.find((s) => s.id === bus.path[(bus.idx + 1) % bus.path.length]);
    if (!start || !end) return;

    const lat = start.lat + (end.lat - start.lat) * bus.progress;
    const lng = start.lng + (end.lng - start.lng) * bus.progress;

    const icon = L.divIcon({
      className: "live-bus-icon",
      html: `<div style="background:#f59e0b;color:#fff;font-size:10px;font-weight:700;padding:2px 5px;border-radius:6px;border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,0.3);">${bus.line}</div>`,
      iconSize: [34, 20]
    });

    const m = L.marker([lat, lng], { icon }).addTo(map);
    m.bindPopup(`<strong>Hat ${bus.line}</strong><br/>Plaka: ${bus.plate}<br/>Yön: ${end.name}<br/><em>(Simülasyon Verisi)</em>`);
    liveBusMarkers.push(m);

    bus.progress += 0.15;
    if (bus.progress >= 1) {
      bus.progress = 0;
      bus.idx = (bus.idx + 1) % bus.path.length;
    }
  });
}

function startLiveBusSimulation() {
  updateSimulatedBuses();
  liveBusInterval = setInterval(updateSimulatedBuses, 3000);
}

async function tryFetchIzmirOpenApi() {
  const badge = document.getElementById("apiStatusBadge");
  const infoBar = document.getElementById("liveInfoBar");
  infoBar.innerHTML = "🔄 <strong>openapi.izmir.bel.tr</strong> canlı uç noktasına bağlanılıyor...";

  try {
    // Örnek gayriresmî/açık veri uç noktası denemesi (CORS kısıtlamasına takılabilir)
    const resp = await fetch("https://openapi.izmir.bel.tr/api/iztek/durakyaklasan/10001");
    if (!resp.ok) throw new Error("API yanıt vermedi");
    const data = await resp.json();
    badge.classList.add("live");
    badge.innerHTML = `<span class="dot"></span> Canlı Veri: OpenAPI Bağlandı`;
    infoBar.innerHTML = `✅ OpenAPI verisi alındı (${Array.isArray(data) ? data.length : 1} kayıt).`;
  } catch (err) {
    badge.classList.remove("live");
    badge.innerHTML = `<span class="dot"></span> Canlı Veri: Simülasyon / Yedek Mod`;
    infoBar.innerHTML = `ℹ️ Tarayıcı CORS kısıtı veya erişim nedeniyle <strong>openapi.izmir.bel.tr</strong> yanıt vermedi. Uygulama <strong>yerel ESHOT yedek verisi ve canlı simülasyon</strong> ile sorunsuz çalışmaya devam ediyor.`;
  }
}
