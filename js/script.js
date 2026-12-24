// ===== DATA ACARA (ubah di sini) =====
// maps: tempel link "Bagikan" dari Google Maps. Jika kosong, rute dibuat dari alamat "place".
const CONFIG = {
  couple: "Raka & Alya",
  events: {
    akad: { title: "Akad Nikah", start: "2027-04-04T08:00:00+07:00", end: "2027-04-04T11:00:00+07:00",
      maps: "https://www.google.com/maps?q=-6.7119265,106.883743&z=16",
      place: "Masjid Agung, Jl. Margonda Raya No. 1, Depok" },
    resepsi: { title: "Resepsi", start: "2027-04-04T11:00:00+07:00", end: "2027-04-04T15:00:00+07:00",
      maps: "https://www.google.com/maps?q=-6.7119265,106.883743&z=16",
      place: "Gedung Serbaguna, Jl. Margonda Raya No. 2, Depok" }
  }
};
const $ = (id) => document.getElementById(id);
const audio = $("audio");

// Notifikasi kecil
function notify(text) {
  $("toast").querySelector(".toast-body").textContent = text;
  bootstrap.Toast.getOrCreateInstance($("toast")).show();
}

// ===== LOADING SCREEN =====
const hideLoader = () => $("loader").classList.add("hide");
window.addEventListener("load", hideLoader);
setTimeout(hideLoader, 4000);

// ===== NAMA TAMU DARI URL: ?to=Nama+Tamu =====
const guest = new URLSearchParams(location.search).get("to");
if (guest) { $("guest").textContent = guest; $("name").value = guest.slice(0, 60); }

// ===== BUKA UNDANGAN & MUSIK =====
$("open").onclick = () => {
  $("cover").classList.add("open");
  document.body.classList.remove("locked");
  window.scrollTo(0, 0);
  audio.play().catch(() => notify("Tekan tombol putar untuk musik"));
  if (window.AOS) AOS.init({ duration: 900, once: true });
};
$("music").onclick = () => audio.paused ? audio.play().catch(() => notify("Musik tidak dapat diputar")) : audio.pause();
audio.onplay = () => $("music").innerHTML = '<i class="bi bi-pause-fill"></i>';
audio.onpause = () => $("music").innerHTML = '<i class="bi bi-play-fill"></i>';
$("top").onclick = () => window.scrollTo({ top: 0, behavior: "smooth" });

// ===== COUNTDOWN =====
function countdown() {
  let sec = Math.max(0, Math.floor((new Date(CONFIG.events.akad.start) - Date.now()) / 1000));
  $("d").textContent = Math.floor(sec / 86400);
  $("h").textContent = Math.floor(sec / 3600) % 24;
  $("m").textContent = Math.floor(sec / 60) % 60;
  $("s").textContent = sec % 60;
}
countdown();
setInterval(countdown, 1000);

// ===== GOOGLE MAPS & KALENDER =====
document.querySelectorAll(".calendar").forEach((button) => {
  const e = CONFIG.events[button.dataset.event];
  const format = (d) => new Date(d).toISOString().replace(/[-:]|\.\d{3}/g, "");
  button.parentElement.querySelector(".maps").href =
    e.maps || "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(e.place);
  button.onclick = () => window.open("https://calendar.google.com/calendar/render?" + new URLSearchParams({
    action: "TEMPLATE", text: `${e.title} ${CONFIG.couple}`,
    dates: `${format(e.start)}/${format(e.end)}`, location: e.place
  }), "_blank");
});

// ===== GALERI =====
document.querySelectorAll(".gallery img").forEach((img) => {
  img.tabIndex = 0;
  img.onclick = () => { $("bigPhoto").src = img.src; bootstrap.Modal.getOrCreateInstance($("lightbox")).show(); };
  img.onkeydown = (e) => { if (e.key === "Enter") img.click(); };
});

// ===== WEDDING GIFT: SALIN REKENING & ALAMAT =====
// Cara cadangan untuk browser yang tidak mendukung navigator.clipboard
function copyFallback(text) {
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.opacity = "0";
  document.body.appendChild(area);
  area.select();
  const success = document.execCommand("copy");
  area.remove();
  return success;
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (error) {
    return copyFallback(text);
  }
}

document.querySelectorAll("[data-copy]").forEach((button) => {
  button.onclick = async () => {
    const success = await copyText($(button.dataset.copy).textContent.trim());
    notify(success ? button.dataset.message : "Gagal menyalin, silakan salin manual");
  };
});

// ===== BUKU UCAPAN =====
let lastData = ""; // untuk mengecek apakah ada ucapan baru

async function showWishes() {
  try {
    const wishes = await getWishes();
    const data = JSON.stringify(wishes);
    if (data === lastData) return; // tidak ada perubahan
    lastData = data;

    $("list").replaceChildren(...wishes.map((w) => {
      const item = document.createElement("div");
      item.className = "wish";
      const title = document.createElement("strong");
      title.textContent = `${w.name} `;
      const status = document.createElement("span");
      status.textContent = `(${w.attendance})`;
      status.className = w.attendance === "Hadir" ? "hadir" : "tidak-hadir";
      title.append(status);
      const text = document.createElement("div");
      text.textContent = w.message;
      item.append(title, text);
      return item;
    }));
    if (!wishes.length) $("list").textContent = "Jadilah yang pertama mengirim doa.";
  } catch (error) {
    console.error(error); // detail error terlihat di Console (F12)
    if (!lastData) $("list").textContent = "Ucapan belum bisa dimuat.";
  }
}

$("form").onsubmit = async (e) => {
  e.preventDefault();
  const wish = { name: $("name").value.trim(), message: $("message").value.trim(), attendance: $("attendance").value };
  if (!wish.name || !wish.message) return notify("Nama dan ucapan wajib diisi");
  $("send").disabled = true;
  try {
    await saveWish(wish);
    $("message").value = "";
    notify("Ucapan berhasil dikirim");
    await showWishes(); // langsung tampil
  } catch (error) {
    console.error(error);
    notify("Gagal mengirim. Periksa koneksi lalu coba lagi.");
  }
  $("send").disabled = false;
};

showWishes();
setInterval(showWishes, 5000); // cek ucapan baru setiap 5 detik

// ===== KELOPAK BUNGA =====
for (let i = 0; i < 16; i++) {
  const p = document.createElement("span");
  p.style.left = Math.random() * 100 + "vw";
  p.style.animationDuration = 8 + Math.random() * 10 + "s";
  p.style.animationDelay = -Math.random() * 15 + "s";
  $("petals").append(p);
}

// ===== WARNA PILIHAN KEHADIRAN =====
function colorAttendance() {
  const value = $("attendance").value;
  $("attendance").classList.toggle("hadir", value === "Hadir");
  $("attendance").classList.toggle("tidak-hadir", value === "Tidak hadir");
}
$("attendance").addEventListener("change", colorAttendance);