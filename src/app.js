// LOGITRACK Interactive Application Logic
const shipments = [
  {
    resi: "LT-2026-001",
    pengirim: "Toko Batik Sokaraja",
    penerima: "Haidar Aflathun",
    alamat: "Jl. KH. Ahmad Dahlan No. 12, Kembaran, Purwokerto",
    kurir: "Budi Santoso",
    status: "In Transit",
    eta: "14 Menit",
    progress: 68,
    lat: -7.4198,
    lng: 109.2615,
    history: [
      { time: "10:15", text: "Paket dipickup dari Toko Batik Sokaraja" },
      { time: "10:32", text: "Kurir menuju area Kembaran, Purwokerto" },
      { time: "10:45", text: "Posisi terkini terpantau GPS (Jl. Suparjo Rustam)" }
    ]
  },
  {
    resi: "LT-2026-002",
    pengirim: "Katering Sehat UMP",
    penerima: "Yudan Prihantara",
    alamat: "Perum Griya Satria Indah, Purwokerto Timur",
    kurir: "Andi Pratama",
    status: "Picked Up",
    eta: "28 Menit",
    progress: 30,
    lat: -7.4281,
    lng: 109.2422,
    history: [
      { time: "10:40", text: "Paket dipickup oleh kurir Andi Pratama" }
    ]
  },
  {
    resi: "LT-2026-003",
    pengirim: "Laundry Express Campus",
    penerima: "Dian Prasetya",
    alamat: "Jl. Dr. Angka No. 45, Purwokerto Utara",
    kurir: "Rizki Kurniawan",
    status: "Delivered",
    eta: "Tiba",
    progress: 100,
    lat: -7.4112,
    lng: 109.2338,
    history: [
      { time: "08:50", text: "Paket dipickup dari Laundry Express Campus" },
      { time: "09:10", text: "Kurir dalam perjalanan" },
      { time: "09:24", text: "Paket diterima dengan Proof of Delivery (PoD)" }
    ]
  }
];

let activeResi = "LT-2026-001";
let gpsInterval = null;
let courierMarkerPos = { x: 45, y: 55 };

// Theme Toggle
function initTheme() {
  const saved = localStorage.getItem("logitrack-theme");
  if (saved === "dark" || (!saved && window.matchMedia("(prefers-color-scheme: dark)").matches)) {
    document.documentElement.classList.add("dark");
  }
  updateThemeIcon();
}

function toggleTheme() {
  document.documentElement.classList.toggle("dark");
  const isDark = document.documentElement.classList.contains("dark");
  localStorage.setItem("logitrack-theme", isDark ? "dark" : "light");
  updateThemeIcon();
}

function updateThemeIcon() {
  const isDark = document.documentElement.classList.contains("dark");
  const icon = document.getElementById("theme-icon");
  if (icon) icon.textContent = isDark ? "☀️" : "🌙";
}

// Tab Navigation
function switchTab(tabId) {
  document.querySelectorAll(".tab-panel").forEach(el => el.classList.add("hidden"));
  const target = document.getElementById("tab-" + tabId);
  if (target) target.classList.remove("hidden");

  document.querySelectorAll(".nav-btn").forEach(btn => {
    btn.classList.remove("bg-blue-600", "text-white", "shadow-md");
    btn.classList.add("text-slate-600", "dark:text-slate-300", "hover:bg-slate-100", "dark:hover:bg-slate-800");
  });
  const activeBtn = document.querySelector(`.nav-btn[data-tab="${tabId}"]`);
  if (activeBtn) {
    activeBtn.classList.add("bg-blue-600", "text-white", "shadow-md");
    activeBtn.classList.remove("text-slate-600", "dark:text-slate-300", "hover:bg-slate-100", "dark:hover:bg-slate-800");
  }
  if (tabId === "admin") renderAdminTable();
  if (tabId === "courier") initSignaturePad();
}

// Tracking Search
function searchResi(e) {
  if (e) e.preventDefault();
  const input = document.getElementById("resi-input").value.trim().toUpperCase();
  const found = shipments.find(s => s.resi === input);
  if (found) {
    activeResi = found.resi;
    renderTrackingDetail(found);
  } else {
    alert("Nomor resi tidak ditemukan. Coba: LT-2026-001, LT-2026-002, atau LT-2026-003");
  }
}

function renderTrackingDetail(s) {
  document.getElementById("track-resi").textContent = s.resi;
  document.getElementById("track-status").textContent = s.status;
  document.getElementById("track-kurir").textContent = s.kurir;
  document.getElementById("track-eta").textContent = s.eta;
  document.getElementById("track-penerima").textContent = s.penerima;
  document.getElementById("track-alamat").textContent = s.alamat;
  document.getElementById("track-coords").textContent = `${s.lat.toFixed(4)}, ${s.lng.toFixed(4)}`;
  document.getElementById("track-progress").style.width = s.progress + "%";

  const statusEl = document.getElementById("track-status");
  if (s.status === "Delivered") {
    statusEl.className = "px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300";
  } else if (s.status === "In Transit") {
    statusEl.className = "px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300";
  } else {
    statusEl.className = "px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300";
  }

  const timeline = document.getElementById("track-timeline");
  timeline.innerHTML = s.history.map(h => `
    <div class="flex gap-3 items-start">
      <div class="w-2.5 h-2.5 mt-1.5 rounded-full bg-blue-600 shrink-0"></div>
      <div>
        <p class="text-xs text-slate-400">${h.time} WIB</p>
        <p class="text-sm font-medium text-slate-800 dark:text-slate-100">${h.text}</p>
      </div>
    </div>
  `).join("");
}

// Simulate live GPS movement on map
function startMapSimulation() {
  setInterval(() => {
    const marker = document.getElementById("gps-marker");
    if (!marker) return;
    courierMarkerPos.x = 25 + Math.sin(Date.now() / 3000) * 18 + 20;
    courierMarkerPos.y = 35 + Math.cos(Date.now() / 3500) * 14 + 10;
    marker.style.left = courierMarkerPos.x + "%";
    marker.style.top = courierMarkerPos.y + "%";

    const current = shipments.find(s => s.resi === activeResi);
    if (current && current.status === "In Transit") {
      current.lat += (Math.random() - 0.5) * 0.0004;
      current.lng += (Math.random() - 0.5) * 0.0004;
      const coordEl = document.getElementById("track-coords");
      if (coordEl) coordEl.textContent = `${current.lat.toFixed(4)}, ${current.lng.toFixed(4)}`;
    }
  }, 2000);
}

// Admin Table
function renderAdminTable() {
  const tbody = document.getElementById("admin-table-body");
  if (!tbody) return;
  tbody.innerHTML = shipments.map(s => `
    <tr class="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50">
      <td class="py-3 px-4 font-semibold text-blue-600 dark:text-blue-400">${s.resi}</td>
      <td class="py-3 px-4">${s.penerima}</td>
      <td class="py-3 px-4">${s.kurir}</td>
      <td class="py-3 px-4">
        <span class="px-2.5 py-1 rounded-full text-xs font-medium ${
          s.status === "Delivered"
            ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300"
            : s.status === "In Transit"
            ? "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300"
            : "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300"
        }">${s.status}</span>
      </td>
      <td class="py-3 px-4 text-right">
        <button onclick="viewShipment('${s.resi}')" class="px-3 py-1 rounded-full text-xs bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90 transition">Lacak</button>
      </td>
    </tr>
  `).join("");
  document.getElementById("stat-total").textContent = shipments.length;
  document.getElementById("stat-transit").textContent = shipments.filter(s => s.status === "In Transit").length;
  document.getElementById("stat-delivered").textContent = shipments.filter(s => s.status === "Delivered").length;
}

function viewShipment(resi) {
  document.getElementById("resi-input").value = resi;
  searchResi();
  switchTab("track");
}

function addNewShipment(e) {
  e.preventDefault();
  const pengirim = document.getElementById("new-pengirim").value.trim();
  const penerima = document.getElementById("new-penerima").value.trim();
  const alamat = document.getElementById("new-alamat").value.trim();
  const kurir = document.getElementById("new-kurir").value;
  if (!pengirim || !penerima || !alamat) return;

  const num = String(shipments.length + 1).padStart(3, "0");
  const now = new Date();
  const timeStr = now.getHours().toString().padStart(2, "0") + ":" + now.getMinutes().toString().padStart(2, "0");
  shipments.unshift({
    resi: `LT-2026-${num}`,
    pengirim,
    penerima,
    alamat,
    kurir,
    status: "Picked Up",
    eta: "30 Menit",
    progress: 25,
    lat: -7.4244,
    lng: 109.2302,
    history: [{ time: timeStr, text: `Resi dibuat oleh Admin & ditugaskan ke ${kurir}` }]
  });
  e.target.reset();
  renderAdminTable();
  alert(`Resi baru LT-2026-${num} berhasil ditambahkan!`);
}

// Courier GPS Toggle
function toggleCourierGPS() {
  const btn = document.getElementById("gps-toggle-btn");
  const statusText = document.getElementById("courier-gps-status");
  if (gpsInterval) {
    clearInterval(gpsInterval);
    gpsInterval = null;
    btn.textContent = "Aktifkan Siaran GPS";
    btn.classList.remove("bg-red-600");
    btn.classList.add("bg-blue-600");
    statusText.textContent = "GPS Nonaktif";
  } else {
    btn.textContent = "Hentikan Siaran GPS";
    btn.classList.remove("bg-blue-600");
    btn.classList.add("bg-red-600");
    statusText.textContent = "Mengirim koordinat setiap 5 detik...";
    gpsInterval = setInterval(() => {
      const lat = (-7.4200 + (Math.random() - 0.5) * 0.01).toFixed(5);
      const lng = (109.2400 + (Math.random() - 0.5) * 0.01).toFixed(5);
      statusText.textContent = `GPS Aktif • Koordinat: ${lat}, ${lng}`;
    }, 2500);
  }
}

// Signature Pad for PoD
let sigInitialized = false;
function initSignaturePad() {
  if (sigInitialized) return;
  const canvas = document.getElementById("sig-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  let drawing = false;

  const getPos = (e) => {
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return { x: clientX - rect.left, y: clientY - rect.top };
  };

  const start = (e) => { drawing = true; const p = getPos(e); ctx.beginPath(); ctx.moveTo(p.x, p.y); e.preventDefault(); };
  const move = (e) => {
    if (!drawing) return;
    const p = getPos(e);
    ctx.lineWidth = 2.5;
    ctx.lineCap = "round";
    ctx.strokeStyle = "#2563eb";
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    e.preventDefault();
  };
  const end = () => { drawing = false; };

  canvas.addEventListener("mousedown", start);
  canvas.addEventListener("mousemove", move);
  canvas.addEventListener("mouseup", end);
  canvas.addEventListener("mouseleave", end);
  canvas.addEventListener("touchstart", start, { passive: false });
  canvas.addEventListener("touchmove", move, { passive: false });
  canvas.addEventListener("touchend", end);
  sigInitialized = true;
}

function clearSignature() {
  const canvas = document.getElementById("sig-canvas");
  if (!canvas) return;
  canvas.getContext("2d").clearRect(0, 0, canvas.width, canvas.height);
}

function submitPoD() {
  alert("Proof of Delivery (PoD) berhasil disimpan! Status paket diperbarui menjadi Delivered.");
  clearSignature();
}

// Init on load
window.addEventListener("DOMContentLoaded", () => {
  initTheme();
  renderTrackingDetail(shipments[0]);
  startMapSimulation();
});
