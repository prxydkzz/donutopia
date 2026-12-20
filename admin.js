const $ = (s, el = document) => el.querySelector(s);
const rupiah = n => 'Rp ' + (Number(n) || 0).toLocaleString('id-ID');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const LABEL = { baru: 'Baru masuk', produksi: 'Diproduksi', siap: 'Siap', antar: 'Dalam pengantaran', selesai: 'Selesai', batal: 'Dibatalkan' };
const payName = k => ((DONUTOPIA.bayar || {})[k] || {}).nama || '-';
let orders = [], view = 'admin', filter = 'all', first = true, started = false;

function say(m) { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(say.t); say.t = setTimeout(() => t.classList.remove('show'), 3000); }
function beep() {
  try {
    const a = new (window.AudioContext || window.webkitAudioContext)(), o = a.createOscillator(), g = a.createGain();
    o.connect(g); g.connect(a.destination); o.frequency.value = 880;
    g.gain.setValueAtTime(.2, a.currentTime); g.gain.exponentialRampToValueAtTime(.001, a.currentTime + .6);
    o.start(); o.stop(a.currentTime + .6);
  } catch (e) {}
}

/* ----- akses: hanya akun dengan peran admin ----- */
$('#modeInfo').textContent = DB.mode === 'firebase' ? '🟢 Terhubung ke Firebase (data online)' : '🟡 Mode lokal – Firebase belum diisi (akun & data hanya di browser ini)';
function showLogin() { $('#login').hidden = false; $('#app').hidden = true; }
DB.onAuth(u => {
  if (!u) showLogin();
  else if (u.role !== 'admin') location.replace('index.html');   // pelanggan ditolak
  else start();
});
$('#loginForm').onsubmit = async e => {
  e.preventDefault(); $('#loginErr').textContent = '';
  try { await DB.login($('#email').value.trim(), $('#pin').value); }
  catch { $('#loginErr').textContent = 'Email atau kata sandi salah'; }
};
$('#logout').onclick = async () => { await DB.logout(); location.href = 'index.html'; };

function start() {
  if (started) return; started = true;
  $('#login').hidden = true; $('#app').hidden = false;
  DB.subscribe(list => {
    if (!first) {
      const known = new Set(orders.map(o => o.id)), fresh = list.filter(o => !known.has(o.id));
      if (fresh.length) { say('🔔 Pesanan baru: ' + fresh.map(o => o.id).join(', ')); beep(); }
    }
    orders = list; first = false; render();
  }, err => { console.error(err); say('Gagal membaca data. Pastikan aturan Firestore sudah dipasang.'); });
}

/* ----- tab & filter ----- */
$('#tabs').onclick = e => {
  const b = e.target.closest('.chip'); if (!b) return;
  view = b.dataset.v;
  document.querySelectorAll('#tabs .chip').forEach(c => c.classList.toggle('active', c === b));
  render();
};
$('#filters').onclick = e => { const b = e.target.closest('.chip'); if (b) { filter = b.dataset.f; render(); } };

/* ----- aksi ----- */
const setStatus = (id, status, extra = {}) => DB.update(id, { status, [status + 'At']: new Date().toISOString(), ...extra })
  .catch(err => { console.error(err); say('Gagal mengubah status'); });
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const id = b.dataset.id, act = b.dataset.act, o = orders.find(x => x.id === id); if (!o) return;
  if (act === 'produksi') { setStatus(id, 'produksi'); say('Pesanan masuk ke antrian Produksi'); }
  else if (act === 'batal') { if (confirm('Batalkan pesanan ' + id + '?')) setStatus(id, 'batal'); }
  else if (act === 'selesai') {                       // COD: barang diterima = uang diterima -> otomatis lunas
    const cod = o.payMethod === 'cod' && o.payment !== 'lunas';
    setStatus(id, 'selesai', cod ? { payment: 'lunas', paidAt: new Date().toISOString() } : {});
    if (cod) say('Pembayaran COD tercatat lunas');
  }
  else setStatus(id, act);
});

/* ----- tampilan ----- */
function card(o) {
  const c = o.customer || {}, st = LABEL[o.status] ? o.status : 'baru';
  const items = (o.items || []).map(i => `<li>${esc(i.name)} × <b>${esc(i.qty)}</b><span class="tg">${i.type === 'donat' ? 'Donat' : 'ATK'}</span></li>`).join('');
  const btn = (a, t, cls = '') => `<button class="btn ${cls}" data-act="${a}" data-id="${esc(o.id)}">${t}</button>`;
  const cod = o.payMethod === 'cod' && o.payment !== 'lunas', paid = o.payment === 'lunas';
  const payB = o.payMethod && view === 'admin'
    ? `<span class="badge ${paid ? 'lunas' : 'menunggu'}">${paid ? '✅ Lunas' : '⏳ Menunggu bayar'} · ${esc(payName(o.payMethod))}</span>` : '';
  const refund = st === 'batal' && paid && view === 'admin'
    ? `<div class="o-meta">⚠ Sudah dibayar via ${esc(payName(o.payMethod))} – perlu dikembalikan (refund)</div>` : '';
  let act = '';
  if (view === 'produksi') act = btn('siap', '✔ Selesai diproduksi');
  else {
    if (st === 'baru') act = btn('produksi', 'Konfirmasi & kirim ke Produksi') + btn('batal', 'Batalkan', 'red');
    if (st === 'produksi') act = btn('siap', 'Tandai siap');
    if (st === 'siap') act = o.method === 'antar' ? btn('antar', '🛵 Kirim (dalam pengantaran)') : btn('selesai', 'Selesai (sudah diambil' + (cod ? ' & dibayar' : '') + ')');
    if (st === 'antar') act = btn('selesai', 'Selesai (sudah sampai' + (cod ? ' & dibayar' : '') + ')');
    act += `<a class="btn ghost" target="_blank" rel="noopener" href="https://wa.me/${esc(String(c.phone || '').replace(/\D/g, ''))}?text=${encodeURIComponent(`Halo ${c.name || ''}, pesanan ${o.id} di DONUTOPIA: ${LABEL[st]}`)}">Chat pelanggan</a>`;
  }
  return `<div class="o-card"><div class="o-head"><b>${esc(o.id)} · ${esc(c.name)}</b><span class="o-badges"><span class="badge ${st}">${LABEL[st]}</span>${payB}</span></div>
    <div class="o-meta">${new Date(o.createdAt).toLocaleString('id-ID')} · ${o.method === 'antar' ? 'Diantar: ' + esc(o.address) : 'Ambil di toko'} · Waktu: ${esc(String(o.when || '').replace('T', ' '))}</div>
    <ul class="o-items">${items}</ul>
    ${o.note ? `<div class="o-meta">📝 ${esc(o.note)}</div>` : ''}
    <div class="o-meta"><b>Total ${rupiah(o.total)}</b></div>${refund}<div class="o-act">${act}</div></div>`;
}
function render() {
  const n = s => orders.filter(o => o.status === s).length;
  const sum = f => orders.filter(o => o.status !== 'batal' && f(o)).reduce((t, o) => t + (Number(o.total) || 0), 0);
  $('#stats').innerHTML = ['baru', 'produksi', 'siap', 'antar', 'selesai'].map(s => `<div class="stat"><b>${n(s)}</b><span>${LABEL[s]}</span></div>`).join('') +
    `<div class="stat"><b>${rupiah(sum(o => o.payment === 'lunas'))}</b><span>Omzet (lunas)</span></div>` +
    `<div class="stat"><b>${rupiah(sum(o => o.payMethod && o.payment !== 'lunas'))}</b><span>Menunggu bayar (COD)</span></div>`;
  $('#filters').hidden = view === 'produksi';
  $('#filters').innerHTML = ['all', 'baru', 'produksi', 'siap', 'antar', 'selesai', 'batal'].map(f =>
    `<button class="chip ${f === filter ? 'active' : ''}" data-f="${f}">${f === 'all' ? 'Semua' : LABEL[f]}</button>`).join('');
  document.body.classList.toggle('kitchen', view === 'produksi');
  const rows = view === 'produksi' ? orders.filter(o => o.status === 'produksi').reverse() : orders.filter(o => filter === 'all' || o.status === filter);
  $('#list').innerHTML = rows.length ? rows.map(card).join('') : '<p class="empty">Belum ada pesanan di sini.</p>';
}
