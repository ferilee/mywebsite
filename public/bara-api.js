// Animasi latar seluruh beranda: bara api sedikit di atas aurora yang sangat
// tipis. Canvas-nya fixed sepenuh viewport dan transparan, jadi gradasi
// marun body tetap terlihat dan animasi berlanjut mulus saat halaman
// digulir, tanpa tepi kotak section. Karena kini juga di belakang kartu
// tembus pandang dan teks sepanjang halaman, kepekatannya sedikit lebih
// rendah daripada versi hero saja. Hanya dimuat di beranda, tidak di blog,
// artikel, admin, atau login.

// Jumlah bara mengikuti luas viewport tetapi dijepit: demo yang disetujui
// berisi 46 butir di panel sekitar 700x330. Viewport ponsel tinggi tetapi
// sempit, jadi tingginya dibatasi dalam hitungan dan jumlahnya lebih sedikit.
// Batas atas yang sama di viewport penuh membuat baranya lebih jarang.
export function jumlahBara(lebar, tinggi) {
  var luas = Math.min(lebar * tinggi, lebar * 420);
  var jumlah = Math.round(luas / 5200);
  var maks = lebar < 640 ? 30 : 64;
  return Math.max(16, Math.min(maks, jumlah));
}

// Bara memudar saat mendekati atas viewport.
export function pudarKeAtas(y, tinggi) {
  if (tinggi <= 0) return 0;
  return Math.max(0, Math.min(1, y / (tinggi * 0.35)));
}

// Pengaruh kursor: penuh di titik kursor, habis pada radius 130px.
export function pengaruhKursor(jarak) {
  return Math.max(0, 1 - jarak / 130);
}

function mulai() {
  var canvas = document.getElementById('bara-api-latar');
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext('2d');
  if (!ctx) return;

  var lebar = 0;
  var tinggi = 0;
  var waktu = 0;
  var bara = [];
  var kursor = null;
  var acuan = { x: 0, y: 0 };
  var raf = 0;
  var terakhir = 0;
  var gerakMinimum = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function buatBara(acakTinggi) {
    return {
      x: Math.random() * lebar,
      y: acakTinggi ? Math.random() * tinggi : tinggi + 8,
      r: 0.7 + Math.random() * 1.9,
      kecepatan: 7 + Math.random() * 17,
      fase: Math.random() * Math.PI * 2,
      teal: Math.random() < 0.12
    };
  }

  function isiBara() {
    bara = [];
    var jumlah = jumlahBara(lebar, tinggi);
    for (var i = 0; i < jumlah; i++) bara.push(buatBara(true));
  }

  function pendaran(x, y, radius, warna) {
    var gradasi = ctx.createRadialGradient(x, y, 0, x, y, radius);
    gradasi.addColorStop(0, warna);
    gradasi.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gradasi;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  function gambarAurora() {
    // Cahaya studio merah dan teal, jauh lebih tipis daripada aksen situs.
    // Radiusnya mengikuti lebar viewport agar tetap berupa pendaran luas.
    var skala = Math.max(0.8, Math.min(1.6, lebar / 1050));
    pendaran(lebar * 0.78 + Math.cos(waktu * 0.2) * 50,
      tinggi * 0.32 + Math.sin(waktu * 0.28) * 34, 280 * skala, 'rgba(217,4,41,0.16)');
    pendaran(lebar * 0.16 + Math.sin(waktu * 0.16) * 40,
      tinggi * 0.84 + Math.cos(waktu * 0.24) * 26, 240 * skala, 'rgba(150,10,28,0.13)');
    pendaran(lebar * 0.95 + Math.cos(waktu * 0.15 + 2) * 36,
      tinggi * 0.76 + Math.sin(waktu * 0.22) * 30, 200 * skala, 'rgba(13,148,136,0.11)');
    pendaran(acuan.x, acuan.y, 150, 'rgba(255,70,70,0.10)');
  }

  function gambarBara(dt) {
    var kepekatan = lebar < 640 ? 0.65 : 0.85;
    for (var i = 0; i < bara.length; i++) {
      var b = bara[i];
      b.y -= b.kecepatan * dt;
      b.x += Math.sin(waktu * 1.3 + b.fase) * 8 * dt;
      if (b.y < -8) bara[i] = b = buatBara(false);

      var dx = b.x - acuan.x;
      var dy = b.y - acuan.y;
      var jarak = Math.sqrt(dx * dx + dy * dy) || 1;
      var dekat = pengaruhKursor(jarak);
      // Di dekat kursor bara menjauh sambil sedikit berputar.
      var x = b.x + (dx / jarak) * dekat * 24 - (dy / jarak) * dekat * 16;
      var y = b.y + (dy / jarak) * dekat * 24 + (dx / jarak) * dekat * 16;
      var kelip = 0.45 + 0.55 * Math.abs(Math.sin(waktu * 2 + b.fase * 3));
      var alpha = (0.2 + 0.6 * kelip) * (0.5 + dekat * 0.8) *
        pudarKeAtas(b.y, tinggi) * kepekatan;
      var warna = b.teal ? '45,212,191' : (b.r > 1.9 ? '255,120,60' : '240,30,50');
      pendaran(x, y, b.r * (5 + dekat * 5), 'rgba(' + warna + ',' + (alpha * 0.5) + ')');
      ctx.fillStyle = 'rgba(' + warna + ',' + Math.min(1, alpha) + ')';
      ctx.beginPath();
      ctx.arc(x, y, b.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function gambar(dt) {
    ctx.clearRect(0, 0, lebar, tinggi);
    ctx.globalCompositeOperation = 'lighter';
    gambarAurora();
    if (!gerakMinimum) gambarBara(dt);
    ctx.globalCompositeOperation = 'source-over';
  }

  function bingkai(sekarang) {
    raf = window.requestAnimationFrame(bingkai);
    if (document.hidden) {
      terakhir = sekarang;
      return;
    }
    var dt = Math.min(0.05, (sekarang - terakhir) / 1000 || 0.016);
    terakhir = sekarang;
    waktu += dt;
    var tujuan = kursor || {
      x: lebar * 0.68 + Math.cos(waktu * 0.4) * lebar * 0.18,
      y: tinggi / 2 + Math.sin(waktu * 0.6) * tinggi * 0.28
    };
    acuan.x += (tujuan.x - acuan.x) * 0.07;
    acuan.y += (tujuan.y - acuan.y) * 0.07;
    gambar(dt);
  }

  function ukur() {
    var kotak = canvas.getBoundingClientRect();
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    lebar = kotak.width;
    tinggi = kotak.height;
    canvas.width = Math.round(lebar * dpr);
    canvas.height = Math.round(tinggi * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!acuan.x && !acuan.y) acuan = { x: lebar * 0.68, y: tinggi / 2 };
    isiBara();
    if (gerakMinimum) gambar(0);
  }

  function gerakKursor(kejadian) {
    // Canvas fixed sepenuh viewport: koordinat kursor langsung terpakai.
    kursor = { x: kejadian.clientX, y: kejadian.clientY };
  }

  var pengamatUkuran = null;
  if (window.ResizeObserver) {
    pengamatUkuran = new ResizeObserver(ukur);
    pengamatUkuran.observe(canvas);
  } else {
    window.addEventListener('resize', ukur);
  }
  window.addEventListener('pointermove', gerakKursor, { passive: true });
  window.addEventListener('pagehide', function () {
    if (raf) window.cancelAnimationFrame(raf);
    if (pengamatUkuran) pengamatUkuran.disconnect();
    window.removeEventListener('resize', ukur);
    window.removeEventListener('pointermove', gerakKursor);
  }, { once: true });

  ukur();
  // Gerak minimum: aurora statis tipis saja, tanpa bara dan tanpa loop.
  if (!gerakMinimum) raf = window.requestAnimationFrame(bingkai);
}

if (typeof document !== 'undefined') mulai();
