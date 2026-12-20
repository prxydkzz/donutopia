/* Komponen yang dipakai di SEMUA halaman: menu atas, footer, login/daftar, keranjang, checkout */
(function () {
  const here = location.pathname.split('/').pop() || 'index.html';
  const pages = [['index.html', 'Beranda'], ['menu-donat.html', 'Menu Donat'], ['alat-tulis.html', 'Alat Tulis'],
                 ['cara-pesan.html', 'Cara Pesan'], ['tentang.html', 'Tentang'], ['faq.html', 'FAQ'], ['kontak.html', 'Kontak']];
  const links = pages.map(([f, t]) => `<a href="${f}"${f === here ? ' class="active"' : ''}>${t}</a>`).join('');

  const header = `<header class="nav" id="nav">
    <a href="index.html" class="logo">🍩 DONUTOPIA</a>
    <button class="burger" id="burger" aria-label="Buka menu"><span></span><span></span><span></span></button>
    <nav id="menu">${links}<a href="pesanan-saya.html" id="myOrdersLink"${here === 'pesanan-saya.html' ? ' class="active"' : ''} hidden>Pesanan Saya</a><a href="admin.html" id="adminLink" hidden>⚙ Panel Admin</a><a href="index.html" id="logoutBtn" hidden>Keluar</a></nav>
    <button class="profile" id="profileBtn" aria-label="Profil saya" hidden><span class="av-mini" id="pAv"></span><span id="pName"></span></button>
    <button class="cart" id="cartBtn" aria-label="Keranjang">🛒 <b id="cartCount">0</b></button>
  </header>`;

  const footer = `<footer>
    <div class="f-logo">🍩 DONUTOPIA</div>
    <div class="f-links">${links}</div>
    <p class="f-copy">©2026 DONUTOPIA<span class="f-love"> <a href="tentang.html#tim">Kenali tim kami</a></span></p>
  </footer>`;

  const shared = `<section class="auth" id="auth" hidden>
    <div class="auth-box">
      <div class="auth-logo">🍩</div>
      <h2>Selamat datang di DONUTOPIA</h2>
      <p>Masuk atau buat akun dengan email atau nomor telepon untuk melihat menu dan memesan.</p>
      <div class="auth-tabs">
        <button type="button" class="chip active" data-m="login">Masuk</button>
        <button type="button" class="chip" data-m="register">Daftar</button>
      </div>
      <form id="authForm">
        <input id="aName" placeholder="Nama lengkap" autocomplete="name" hidden>
        <input id="aEmail" type="text" placeholder="Email atau nomor telepon" autocomplete="username" required>
        <input id="aPass" type="password" placeholder="Kata sandi (min. 6 karakter)" autocomplete="current-password" minlength="6" required>
        <button class="btn" id="aBtn" type="submit">Masuk</button>
        <p class="hint" id="aErr"></p>
      </form>
    </div>
  </section>
<div class="overlay" id="overlay"></div>

  <!-- KERANJANG -->
  <aside class="drawer" id="drawer" aria-label="Keranjang belanja">
    <div class="d-head"><h3>🛒 Keranjang</h3><button class="x" data-close>✕</button></div>
    <div class="d-body" id="cartItems"></div>
    <div class="d-foot">
      <div class="tot"><span>Total</span><b id="cartTotal">Rp 0</b></div>
      <button class="btn" id="checkoutBtn">Lanjut ke Pemesanan</button>
    </div>
  </aside>

  <!-- CHECKOUT -->
  <div class="modal" id="checkoutModal">
    <form class="m-box" id="checkoutForm">
      <div class="d-head"><h3>Data Pemesanan</h3><button type="button" class="x" data-close>✕</button></div>
      <input id="cName" placeholder="Nama lengkap" required>
      <input id="cPhone" placeholder="Nomor WhatsApp (contoh 0812xxxx)" inputmode="tel" required>
      <select id="cType"><option value="ambil">Ambil di toko</option><option value="antar">Diantar ke alamat</option></select>
      <input id="cAddr" placeholder="Alamat lengkap pengantaran" hidden>
      <label class="lbl">Waktu ambil / antar</label>
      <input id="cTime" type="datetime-local" required>
      <textarea id="cNote" rows="2" placeholder="Catatan (misal: tulisan di kotak donat)"></textarea>
      <label class="lbl">Metode pembayaran</label>
      <select id="cPay" required><option value="">Pilih metode pembayaran</option></select>
      <div class="pay-box" id="payInfo" hidden>
        <p class="pay-t" id="payTitle"></p>
        <div class="pay-num">
          <div><small>Nomor tujuan</small><b id="payNum"></b><small id="payName"></small></div>
          <button type="button" class="chip" id="payCopy">Salin</button>
        </div>
        <p class="hint">Transfer sebesar <b id="payAmt"></b> ke nomor di atas (cek nama pemilik sebelum mengirim), lalu tekan Buat Pesanan. Pembayaran e-wallet langsung tercatat lunas.</p>
      </div>
      <p class="hint" id="payCod" hidden>Bayar tunai saat pesanan diterima / diambil. Status pembayaran menunggu sampai uang diterima.</p>
      <div class="tot"><span>Total</span><b id="coTotal"></b></div>
      <button class="btn" type="submit">Buat Pesanan</button>
      <p class="hint">Setelah ini WhatsApp terbuka untuk mengirim pesananmu ke tim produksi donat dan/atau ATK sesuai isi keranjang.</p>
    </form>
  </div>

  <!-- SUKSES -->
  <div class="modal" id="doneModal">
    <div class="m-box center">
      <div class="ok">✅</div><h3>Pesanan tersimpan!</h3>
      <p>Nomor pesananmu <b id="doneId"></b>.<br>Langkah terakhir: kirim pesananmu ke tim produksi lewat WhatsApp, lalu tekan <b>Kirim</b> di WhatsApp.</p>
      <p id="donePay"></p>
      <div class="wa-list" id="doneWa"></div>
      <button class="btn ghost" data-close>Tutup</button>
      <a class="hint" href="pesanan-saya.html">Lacak status pesananku</a>
      <a class="hint" href="kontak.html" data-close>Ada kendala? Hubungi contact person</a>
    </div>
  </div>

  <!-- DETAIL PRODUK -->
  <div class="modal" id="productModal">
    <div class="m-box pd-box">
      <button type="button" class="pd-x" data-close aria-label="Tutup">✕</button>
      <div class="thumb" id="pdImg"></div>
      <div class="pd-top"><h3 id="pdName"></h3><b id="pdPrice"></b></div>
      <div class="pd-scroll">
        <div class="pd-sec"><h4>Deskripsi</h4><ul class="pd-list" id="pdDesc"></ul></div>
        <div class="pd-sec pd-spec-box" id="pdSpecBox"><h4>Spesifikasi</h4><ul class="pd-list" id="pdSpec"></ul></div>
        <div class="pd-sec" id="pdPackBox"><h4>Isi Paket</h4><ul class="pd-list" id="pdPack"></ul></div>
      </div>
      <button class="btn" type="button" id="pdAdd">+ Tambah ke Keranjang</button>
    </div>
  </div>

  <!-- PROFIL -->
  <div class="modal" id="profileModal">
    <div class="m-box center">
      <div class="avatar" id="pvAv"></div>
      <h3 id="pvName"></h3>
      <span class="role-badge" id="pvRole"></span>
      <ul class="pv-list">
        <li><span>ID</span><b id="pvId"></b></li>
        <li><span id="pvCLabel">Email</span><b id="pvContact"></b></li>
        <li><span>Bergabung</span><b id="pvJoin"></b></li>
      </ul>
      <button class="btn ghost" id="pvLogout">Keluar</button>
      <button class="btn" data-close>Tutup</button>
    </div>
  </div>

  <div id="toast" role="status"></div>`;

  document.body.insertAdjacentHTML('afterbegin', header);
  const main = document.querySelector('main');
  if (main) main.insertAdjacentHTML('afterend', footer);
  document.body.insertAdjacentHTML('beforeend', shared);
})();


/* ===== BACKSOUND SANTAI (loop). Browser/HP memblokir suara otomatis, jadi mulai saat pengunjung pertama kali mengetuk layar ===== */
(function () {
  const src = (typeof DONUTOPIA !== 'undefined' && DONUTOPIA.musik) || 'audio/backsound.mp3';
  const KEY = 'donutopia_music', TK = 'donutopia_music_t';
  const EV = ['click', 'touchend', 'pointerup', 'keydown'];     // HP hanya menganggap ketukan selesai (touchend/click) sebagai izin memutar suara
  const a = new Audio(); a.src = src; a.loop = true; a.volume = .25; a.preload = 'metadata';
  const btn = document.createElement('button');
  btn.id = 'musicBtn'; btn.type = 'button'; document.body.appendChild(btn);   // selalu tampil (HP tidak memuat lagu sebelum diputar)
  let want = localStorage.getItem(KEY) !== 'off', saved = 0;

  const paint = () => {
    const on = want && !a.paused;
    btn.textContent = on ? '🔊' : '🔇'; btn.classList.toggle('on', on);
    btn.title = on ? 'Matikan musik' : 'Nyalakan musik'; btn.setAttribute('aria-label', btn.title);
  };
  const missing = err => { if (err && err.name === 'NotSupportedError') btn.hidden = true; };   // file mp3 belum ada
  paint();
  a.addEventListener('loadedmetadata', () => {                 // lanjut dari posisi terakhir saat pindah halaman
    const t = parseFloat(localStorage.getItem(TK));
    if (t > 0 && t < a.duration) a.currentTime = t;
  });
  a.addEventListener('error', () => { if (a.error && a.error.code === 4) btn.hidden = true; });
  a.addEventListener('play', paint); a.addEventListener('pause', paint);
  a.addEventListener('timeupdate', () => {
    const n = Date.now(); if (n - saved > 2000) { saved = n; localStorage.setItem(TK, a.currentTime.toFixed(1)); }
  });
  addEventListener('pagehide', () => localStorage.setItem(TK, a.currentTime.toFixed(1)));

  const kick = e => {
    if (!want || (e.target && e.target.closest && e.target.closest('#musicBtn'))) return;
    a.play().then(() => EV.forEach(v => removeEventListener(v, kick, true))).catch(missing);
  };
  EV.forEach(v => addEventListener(v, kick, { passive: true, capture: true }));
  if (want) a.play().catch(() => {});                          // di desktop kadang langsung diizinkan

  btn.onclick = () => {
    if (a.paused) { want = true; a.play().catch(missing); } else { want = false; a.pause(); }
    localStorage.setItem(KEY, want ? 'on' : 'off'); paint();
  };
})();
