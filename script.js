/* Logika bersama semua halaman: navigasi, gambar produk, filter, keranjang, checkout, akun, animasi */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

/* ===== NAVIGASI ===== */
const nav = $('#nav'), menu = $('#menu');
$('#burger').onclick = () => menu.classList.toggle('open');
$$('#menu a').forEach(a => a.addEventListener('click', () => menu.classList.remove('open')));
addEventListener('scroll', () => nav.classList.toggle('scrolled', scrollY > 20));

/* ===== GAMBAR PRODUK (kotak 1:1): coba .jpg .jpeg .png .webp, jika tidak ada tampil emoji ===== */
$$('.thumb[data-img]').forEach(t => {
  const exts = ['jpg', 'jpeg', 'png', 'webp'], img = new Image();
  let i = 0; img.alt = t.dataset.alt || '';
  img.onload = () => t.appendChild(img);
  img.onerror = () => { if (++i < exts.length) img.src = `${t.dataset.img}.${exts[i]}`; };
  img.src = `${t.dataset.img}.${exts[0]}`;
});

/* ===== FILTER KATEGORI ===== */
$$('.filters').forEach(box => {
  const grid = $('#' + box.dataset.target);
  $$('.chip', box).forEach(chip => chip.onclick = () => {
    $$('.chip', box).forEach(c => c.classList.remove('active'));
    chip.classList.add('active');
    $$('.card', grid).forEach(card => {
      const show = chip.dataset.f === 'all' || card.dataset.cat === chip.dataset.f;
      card.classList.toggle('hide', !show);
      if (show) { card.classList.remove('pop'); void card.offsetWidth; card.classList.add('pop'); }
    });
  });
});

/* ===== NOTIFIKASI ===== */
const toast = $('#toast');
function say(msg) {
  toast.textContent = msg; toast.classList.add('show');
  clearTimeout(say.t); say.t = setTimeout(() => toast.classList.remove('show'), 2400);
}

/* ===== CONTACT PERSON ===== */
const AVATAR = {                                           // ilustrasi cowo & cewe (dipakai jika foto asli belum ada)
  cowo: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" fill="#cfe6ff"/><path d="M12 124C12 94 34 86 60 86s48 8 48 38z" fill="#3b82f6"/><path d="M47 86l13 15 13-15z" fill="#f1c9a5"/><rect x="51" y="68" width="18" height="22" rx="7" fill="#f1c9a5"/><circle cx="35" cy="54" r="5.5" fill="#f1c9a5"/><circle cx="85" cy="54" r="5.5" fill="#f1c9a5"/><ellipse cx="60" cy="52" rx="25" ry="28" fill="#f8d9bd"/><path d="M34 50C30 26 46 17 62 17c18 0 31 10 24 33-4-8-10-14-20-16-12 4-24 4-32 16z" fill="#2f2118"/><circle cx="50" cy="56" r="3" fill="#2b2b2b"/><circle cx="70" cy="56" r="3" fill="#2b2b2b"/><circle cx="51" cy="55" r="1" fill="#fff"/><circle cx="71" cy="55" r="1" fill="#fff"/><path d="M44 48q6-3 12 0M64 48q6-3 12 0" stroke="#2f2118" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M51 67q9 8 18 0" stroke="#b4553f" stroke-width="2.6" fill="none" stroke-linecap="round"/><circle cx="42" cy="64" r="4.5" fill="#ff9aa2" opacity=".45"/><circle cx="78" cy="64" r="4.5" fill="#ff9aa2" opacity=".45"/></svg>',
  cewe: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" fill="#ffd9ec"/><path d="M28 58C24 18 48 9 60 9s36 9 32 49c2 22-2 38-6 48H34c-4-10-8-26-6-48z" fill="#4a2a28"/><path d="M12 124C12 94 34 86 60 86s48 8 48 38z" fill="#ec4899"/><rect x="51" y="68" width="18" height="22" rx="7" fill="#f1c9a5"/><ellipse cx="60" cy="52" rx="24" ry="27" fill="#f8d9bd"/><path d="M34 52C32 26 46 19 60 19s28 7 26 33c-6-10-14-18-26-19-12 1-20 9-26 19z" fill="#4a2a28"/><circle cx="50" cy="56" r="3" fill="#2b2b2b"/><circle cx="70" cy="56" r="3" fill="#2b2b2b"/><circle cx="51" cy="55" r="1" fill="#fff"/><circle cx="71" cy="55" r="1" fill="#fff"/><path d="M45 52l-3-2M47 51l-1-3M75 52l3-2M73 51l1-3" stroke="#2b2b2b" stroke-width="1.6" stroke-linecap="round"/><path d="M52 67q8 7 16 0" stroke="#c0455f" stroke-width="2.6" fill="none" stroke-linecap="round"/><circle cx="42" cy="64" r="4.5" fill="#ff8fa3" opacity=".5"/><circle cx="78" cy="64" r="4.5" fill="#ff8fa3" opacity=".5"/><path d="M80 24l-8 6 3 7 5-4 5 4 3-7z" fill="#ec4899"/><circle cx="80" cy="30" r="2.6" fill="#fbcfe8"/></svg>'
};
if ($('#cpList')) $('#cpList').innerHTML = DONUTOPIA.kontak.map(c => `
  <div class="cp">
    <div class="av" role="img" aria-label="${c.nama}" data-foto="${c.foto || ''}">${AVATAR[c.avatar] || '👤'}</div>
    <h3>${c.nama}</h3><b>${c.tampil}</b>
    <div class="cp-btn">
      <a class="btn" href="https://wa.me/${c.wa}" target="_blank" rel="noopener">WhatsApp</a>
      <a class="btn ghost" href="tel:+${c.wa}">Telepon</a>
    </div>
  </div>`).join('');
const loadFotos = () => $$('.cp .av[data-foto]').forEach(av => {   // jika ada foto asli di folder, ganti ilustrasinya
  if (!av.dataset.foto || av.dataset.done) return; av.dataset.done = '1';
  tryImg(av.dataset.foto, av.getAttribute('aria-label'), img => { av.innerHTML = ''; av.appendChild(img); }, () => {});
});
loadFotos();

/* ===== TIM DI BALIK WEBSITE (halaman Tentang) ===== */
if ($('#timList')) {
  const pr = DONUTOPIA.proyek || {}, esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const who = [pr.prodi && 'mahasiswa ' + pr.prodi, pr.kelas && 'kelas ' + pr.kelas, pr.kampus].filter(Boolean).join(', ');
  $('#timIntro').textContent = 'DONUTOPIA adalah website UMKM yang dibuat sebagai tugas kuliah' + (pr.matkul ? ' mata kuliah ' + pr.matkul : '') +
    (who ? ' oleh kelompok ' + who : '') + (pr.tahun ? ' (' + pr.tahun + ')' : '') + '.' + (pr.dosen ? ' Dosen pengampu: ' + pr.dosen + '.' : '') +
    ' Kenali anggota tim di balik website ini.';
  const card = m => `
    <div class="cp member">
      <div class="av" role="img" aria-label="${esc(m.nama)}" data-foto="${esc(m.foto || '')}">${AVATAR[m.avatar] || '👤'}</div>
      <h3>${esc(m.nama)}</h3><span class="role">${esc(m.peran)}</span>${m.nim ? `<small>NIM ${esc(m.nim)}</small>` : ''}
    </div>`;
  const all = DONUTOPIA.anggota || [];
  $('#timList').innerHTML = ['cowo', 'cewe'].map(g => {           // baris 1: semua cowo, baris 2: semua cewe
    const rows = all.filter(m => (m.avatar === 'cewe' ? 'cewe' : 'cowo') === g);
    return rows.length ? `<div class="tim-row">${rows.map(card).join('')}</div>` : '';
  }).join('');
  loadFotos();
}

/* ===== KERANJANG KUNING ===== */
const rupiah = n => 'Rp ' + n.toLocaleString('id-ID');
const priceText = n => n ? rupiah(n) : 'Gratis';
let cart = JSON.parse(localStorage.getItem('donutopia_cart') || '[]');
const total = () => cart.reduce((t, i) => t + i.price * i.qty, 0);

function renderCart() {
  localStorage.setItem('donutopia_cart', JSON.stringify(cart));
  $('#cartCount').textContent = cart.reduce((t, i) => t + i.qty, 0);
  $('#cartTotal').textContent = rupiah(total());
  $('#cartItems').innerHTML = cart.length ? cart.map((i, k) => `
    <div class="ci"><div><b>${i.name}</b><small>${priceText(i.price)} · ${i.type === 'donat' ? 'Donat' : 'ATK'}</small></div>
      <div class="qty"><button data-k="${k}" data-d="-1">−</button><span>${i.qty}</span><button data-k="${k}" data-d="1">+</button></div>
    </div>`).join('') : '<p class="empty">Keranjang masih kosong.<br>Pilih donat atau alat tulis dulu ya 🍩</p>';
}
function addToCart(name, price, type, qty = 1) {
  const found = cart.find(i => i.name === name);
  found ? found.qty += qty : cart.push({ name, price, type, qty });
  renderCart();
  const c = $('#cartBtn'); c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump');
}
$('#cartItems').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  const i = cart[+b.dataset.k]; i.qty += +b.dataset.d;
  if (i.qty <= 0) cart.splice(+b.dataset.k, 1);
  renderCart();
};
$$('.add').forEach(btn => btn.onclick = () => {
  const card = btn.closest('.card'), name = card.querySelector('h3').textContent;
  const price = parseInt(card.querySelector('.row b').textContent.replace(/\D/g, ''));
  addToCart(name, price, btn.closest('section').id);          // 'donat' atau 'atk'
  say(name + ' masuk keranjang 🛒');
});

// tombol "Pesan Sekarang" pada Paket Sekolah Manis: buka pilihan Donat / Alat Tulis
if ($('#promoOrder')) $('#promoOrder').onclick = () => openUI($('#promoModal'));

/* ===== BUKA / TUTUP PANEL ===== */
const openUI = el => { $('#overlay').classList.add('show'); el.classList.add('open'); };
const closeUI = () => { $('#overlay').classList.remove('show'); $$('.drawer,.modal').forEach(e => e.classList.remove('open')); };
$('#cartBtn').onclick = () => openUI($('#drawer'));
$('#overlay').onclick = closeUI;
$$('[data-close]').forEach(b => b.addEventListener('click', closeUI));

/* ===== POP-UP DETAIL PRODUK: klik kartu -> gambar & deskripsi membesar; klik area luar / Esc -> tutup ===== */
const pdModal = $('#productModal');
const fillList = (ul, text, labels) => {                 // "poin 1|poin 2|poin 3" -> daftar turun ke bawah
  ul.innerHTML = '';                                      // labels: teks sebelum ": " ditebalkan (Nama Produk: ...)
  text.split('|').map(t => t.trim()).filter(Boolean).forEach(t => {
    const li = document.createElement('li'), i = t.indexOf(': ');
    if (labels && i > 0) { const b = document.createElement('b'); b.textContent = t.slice(0, i + 1); li.append(b, ' ' + t.slice(i + 2)); }
    else li.textContent = t;
    ul.appendChild(li);
  });
};
function openProduct(card) {
  const img = $('.thumb img', card), ph = $('.thumb .ph', card), box = $('#pdImg'), spec = $('.spec', card);
  box.innerHTML = '';
  if (img) { const big = new Image(); big.src = img.src; big.alt = img.alt; box.appendChild(big); }
  else { const s = document.createElement('span'); s.className = 'ph'; s.textContent = ph ? ph.textContent : '🍩'; box.appendChild(s); }
  $('#pdName').textContent = $('h3', card).textContent;
  $('#pdPrice').textContent = $('.row b', card).textContent;
  fillList($('#pdDesc'), card.dataset.detail || $('p', card).textContent);
  const specText = card.dataset.spec || (spec ? spec.textContent.replace(/·/g, '|') : ''), packText = card.dataset.pack || '';
  fillList($('#pdSpec'), specText, true); $('#pdSpecBox').hidden = !specText;       // data-spec menggantikan baris spesifikasi singkat di kartu
  fillList($('#pdPack'), packText, true); $('#pdPackBox').hidden = !packText;
  $('#pdAdd').onclick = () => { $('.add', card).click(); closeUI(); };
  openUI(pdModal);
}
$$('.grid .card').filter(c => $('.add', c)).forEach(card => {
  card.classList.add('clickable'); card.tabIndex = 0; card.setAttribute('role', 'button');
  card.addEventListener('click', e => { if (!e.target.closest('.add')) openProduct(card); });   // tombol + Tambah tetap langsung ke keranjang
  card.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target === card) openProduct(card); });
});
pdModal.addEventListener('click', e => { if (e.target === pdModal) closeUI(); });               // klik area luar kotak = tutup
addEventListener('keydown', e => { if (e.key === 'Escape' && pdModal.classList.contains('open')) closeUI(); });

/* ===== PEMBAYARAN (di form checkout) ===== */
const PAY = DONUTOPIA.bayar;
$('#cPay').insertAdjacentHTML('beforeend', Object.entries(PAY).map(([k, v]) => `<option value="${k}">${v.nama}</option>`).join(''));
function tryImg(base, alt, ok, fail) {                     // coba .png .jpg .jpeg .webp
  const exts = ['png', 'jpg', 'jpeg', 'webp'], img = new Image(); let i = 0; img.alt = alt;
  img.onload = () => ok(img);
  img.onerror = () => { if (++i < exts.length) img.src = `${base}.${exts[i]}`; else fail(); };
  img.src = `${base}.${exts[0]}`;
}
function showPay() {
  const k = $('#cPay').value, p = PAY[k], ew = !!(p && p.ewallet);
  $('#payInfo').hidden = !ew; $('#payCod').hidden = k !== 'cod';
  if (!ew) return;
  $('#payTitle').textContent = 'Bayar via ' + p.nama;
  $('#payNum').textContent = p.nomor; $('#payName').textContent = 'a.n. ' + p.atasNama;
  $('#payAmt').textContent = rupiah(total());
}
$('#cPay').onchange = showPay;
$('#payCopy').onclick = async () => {
  const n = (PAY[$('#cPay').value] || {}).nomor; if (!n) return;
  try { await navigator.clipboard.writeText(n); say('Nomor disalin 📋'); } catch (e) { say('Nomor: ' + n); }
};
const payText = o => {
  const p = PAY[o.payMethod]; if (!p) return '-';
  return o.payment === 'lunas' ? p.nama + ' (LUNAS)' : 'COD – bayar saat diterima (total pesanan ' + rupiah(o.total) + ')';
};

/* ===== CHECKOUT ===== */
$('#checkoutBtn').onclick = () => {
  if (!cart.length) return say('Keranjang masih kosong');
  $('#coTotal').textContent = rupiah(total()); showPay();
  const t = new Date(Date.now() + 36e5 - new Date().getTimezoneOffset() * 6e4);
  $('#cTime').min = $('#cTime').value = t.toISOString().slice(0, 16);
  if (currentUser && currentUser.phone && !$('#cPhone').value) $('#cPhone').value = '0' + currentUser.phone.slice(2);
  closeUI(); $('#overlay').classList.add('show'); $('#checkoutModal').classList.add('open');
};
$('#cType').onchange = e => { $('#cAddr').hidden = e.target.value !== 'antar'; $('#cAddr').required = e.target.value === 'antar'; };
const normPhone = p => { p = p.replace(/\D/g, ''); return p.startsWith('0') ? '62' + p.slice(1) : p; };

// pesan WhatsApp untuk tiap tim produksi (donat -> Raizal, ATK -> Zahra) berisi item milik tim itu saja
const TEAM_LABEL = { donat: 'DONAT', atk: 'ALAT TULIS (ATK)' };
const teamMsg = (o, type) => {
  const lines = o.items.filter(i => i.type === type).map((i, n) => `${n + 1}. ${i.name} x${i.qty}`).join('\n');
  return `*PESANAN ${TEAM_LABEL[type]} BARU – DONUTOPIA*\nNo: ${o.id}\nPelanggan: ${o.customer.name}\nWA: ${o.customer.phone}\n` +
    `Metode: ${o.method === 'antar' ? 'Diantar – ' + o.address : 'Ambil di toko'}\nWaktu: ${o.when.replace('T', ' ')}\nPembayaran: ${payText(o)}\n\n${lines}` +
    (o.note ? `\n\nCatatan: ${o.note}` : '');
};

$('#checkoutForm').onsubmit = async e => {
  e.preventDefault();
  const form = e.target, btn = form.querySelector('button[type=submit]');
  const types = ['donat', 'atk'].filter(t => cart.some(i => i.type === t));   // tim yang harus diberi tahu
  const order = {
    id: 'DN-' + Math.floor(100000 + Math.random() * 900000),
    createdAt: new Date().toISOString(),
    status: 'baru',
    uid: currentUser ? currentUser.uid : '',
    customer: { name: $('#cName').value.trim(), phone: normPhone($('#cPhone').value) },
    method: $('#cType').value, address: $('#cAddr').value.trim(),
    when: $('#cTime').value, note: $('#cNote').value.trim(),
    teams: types,
    payMethod: $('#cPay').value, payment: $('#cPay').value === 'cod' ? 'menunggu' : 'lunas',   // e-wallet langsung lunas
    items: cart.map(i => ({ name: i.name, price: i.price, type: i.type, qty: i.qty })), total: total()
  };
  if (order.payment === 'lunas') order.paidAt = order.createdAt;
  btn.disabled = true; btn.textContent = 'Memproses…';
  const wins = types.map(() => window.open('', '_blank'));       // dibuka saat klik agar tidak diblokir browser
  try {
    await DB.add(order);                                          // 1) simpan pesanan ke sistem
    const urls = types.map(t => `https://wa.me/${DONUTOPIA.tim[t].wa}?text=${encodeURIComponent(teamMsg(order, t))}`);
    wins.forEach((w, k) => { if (w) w.location = urls[k]; });     // 2) buka WhatsApp tim produksi
    $('#doneWa').innerHTML = types.map((t, k) =>
      `<a class="btn wa" href="${urls[k]}" target="_blank" rel="noopener">💬 Kirim ke ${DONUTOPIA.tim[t].nama} (Tim ${t === 'donat' ? 'Donat' : 'ATK'})</a>`).join('');
    cart = []; renderCart(); form.reset(); $('#cAddr').hidden = true; showPay();
    $('#checkoutModal').classList.remove('open');
    $('#doneId').textContent = order.id;
    $('#donePay').textContent = order.payment === 'lunas'
      ? `✅ Pembayaran via ${PAY[order.payMethod].nama} tercatat lunas.`
      : `💵 Siapkan uang tunai ${rupiah(order.total)} saat pesanan ${order.method === 'antar' ? 'diterima' : 'diambil'}.`;
    $('#doneModal').classList.add('open');
  } catch (err) {
    wins.forEach(w => w && w.close());
    console.error(err); say('Pesanan gagal diproses. Periksa koneksi lalu coba lagi.');
  }
  btn.disabled = false; btn.textContent = 'Buat Pesanan';
};
renderCart();

/* ===== FORM PERTANYAAN (halaman Kontak) ===== */
if ($('#sendBtn')) $('#sendBtn').onclick = () => {
  const n = $('#fName').value.trim(), m = $('#fMsg').value.trim();
  if (!n || !m) return say('Isi nama dan pesan dulu ya');
  window.open(`https://wa.me/${DONUTOPIA.kontak[0].wa}?text=${encodeURIComponent('Halo DONUTOPIA, saya ' + n + '. ' + m)}`, '_blank');
  say('Membuka WhatsApp…');
  $('#fName').value = $('#fMsg').value = '';
};

/* ===== ANIMASI MUNCUL + ANGKA STATISTIK ===== */
function initReveal() {
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in'); io.unobserve(e.target);
    $$('[data-n]', e.target).forEach(counter);
  }), { threshold: .15 });
  $$('.title, .filters, .grid, .tiles, .promo, .steps, .faq, .about, .contact, .cp-grid').forEach(el => { el.classList.add('reveal'); io.observe(el); });
}
function counter(el) {
  const end = +el.dataset.n; let s = null;
  (function step(ts) {
    s = s || ts; const p = Math.min((ts - s) / 1400, 1);
    el.textContent = Math.round(end * p).toLocaleString('id-ID') + (p === 1 ? '+' : '');
    if (p < 1) requestAnimationFrame(step);
  })(performance.now());
}

/* ===== AKUN: masuk / daftar (email atau nomor telepon) + profil customer ===== */
let currentUser = null, authMode = 'login';
const errMsg = (e, mode) => {
  const c = String((e && (e.code || e.message)) || '');
  if (/badid/.test(c)) return 'Masukkan email atau nomor telepon yang valid.';
  if (/exists|already/.test(c)) return 'Email / nomor ini sudah terdaftar. Silakan masuk.';
  if (/weak/.test(c)) return 'Kata sandi minimal 6 karakter.';
  if (/network/.test(c)) return 'Koneksi bermasalah. Coba lagi.';
  return mode === 'register' ? 'Gagal membuat akun. Periksa data lalu coba lagi.' : 'Email / nomor atau kata sandi salah.';
};
const fmtDate = iso => iso ? new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : '-';

function applyAuth(u) {
  currentUser = u;
  document.body.classList.toggle('locked', !u);
  $('#auth').hidden = !!u;
  $('#adminLink').hidden = !(u && u.role === 'admin');        // menu admin hanya untuk admin
  $('#logoutBtn').hidden = !u;
  $('#myOrdersLink').hidden = !u;
  $('#profileBtn').hidden = !u;
  if (!u) { closeUI(); scrollTo(0, 0); return; }
  const ini = (u.name || '?').trim().charAt(0).toUpperCase(), admin = u.role === 'admin';
  $('#pAv').textContent = $('#pvAv').textContent = ini;
  $('#pName').textContent = (u.name || '').split(' ')[0];
  $('#pvName').textContent = u.name;
  $('#pvRole').textContent = admin ? 'Admin DONUTOPIA' : 'Customer DONUTOPIA';
  $('#pvId').textContent = (admin ? 'ADM-' : 'CUST-') + String(u.uid).slice(-6).toUpperCase();
  $('#pvCLabel').textContent = u.phone ? 'No. Telepon' : 'Email';
  $('#pvContact').textContent = u.phone ? '+' + u.phone : u.email;
  $('#pvJoin').textContent = fmtDate(u.joined);
  $('#cName').value = u.name || '';
}
$('#profileBtn').onclick = () => openUI($('#profileModal'));
$('#pvLogout').onclick = () => { closeUI(); DB.logout(); };
$('#logoutBtn').onclick = e => { e.preventDefault(); menu.classList.remove('open'); DB.logout(); };

$$('.auth-tabs .chip').forEach(b => b.onclick = () => {
  authMode = b.dataset.m;
  $$('.auth-tabs .chip').forEach(c => c.classList.toggle('active', c === b));
  $('#aName').hidden = authMode !== 'register'; $('#aName').required = authMode === 'register';
  $('#aBtn').textContent = authMode === 'login' ? 'Masuk' : 'Buat Akun';
  $('#aPass').autocomplete = authMode === 'login' ? 'current-password' : 'new-password';
  $('#aErr').textContent = '';
});
$('#authForm').onsubmit = async e => {
  e.preventDefault(); $('#aErr').textContent = '';
  const btn = $('#aBtn'), label = btn.textContent; btn.disabled = true; btn.textContent = 'Memproses…';
  try {
    const id = $('#aEmail').value, pass = $('#aPass').value, registering = authMode === 'register';
    registering ? await DB.register($('#aName').value.trim(), id, pass) : await DB.login(id, pass);
    e.target.reset();
    if (registering) { say('Akun dibuat. Selamat datang, Customer DONUTOPIA! 🍩'); setTimeout(() => openUI($('#profileModal')), 450); }
    else say('Berhasil masuk. Selamat berbelanja! 🍩');
  } catch (err) { $('#aErr').textContent = errMsg(err, authMode); }
  btn.disabled = false; btn.textContent = label;
};
DB.onAuth(applyAuth);

if (!document.body.classList.contains('is-loading')) initReveal();   // Beranda menunggu landing page selesai
