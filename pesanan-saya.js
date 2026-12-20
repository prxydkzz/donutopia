/* Halaman "Pesanan Saya": status pesanan, pengantaran, dan pembayaran milik pelanggan yang sedang masuk.
   Memakai $, rupiah, say dari script.js */
(function () {
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const STEPS = {
    ambil: [['baru', 'Pesanan masuk'], ['produksi', 'Diproduksi'], ['siap', 'Siap diambil'], ['selesai', 'Selesai']],
    antar: [['baru', 'Pesanan masuk'], ['produksi', 'Diproduksi'], ['siap', 'Siap dikirim'], ['antar', 'Dalam pengantaran'], ['selesai', 'Sampai tujuan']]
  };
  const list = $('#myList');

  function card(o) {
    const steps = STEPS[o.method === 'antar' ? 'antar' : 'ambil'];
    const idx = steps.findIndex(s => s[0] === o.status), cancelled = o.status === 'batal';
    const track = cancelled
      ? '<p class="o-meta cancel">❌ Pesanan ini dibatalkan.</p>'
      : `<ol class="track">${steps.map((s, k) => `<li class="${k < idx ? 'done' : k === idx ? 'done now' : ''}">${s[1]}</li>`).join('')}</ol>`;

    const p = (DONUTOPIA.bayar || {})[o.payMethod], paid = o.payment === 'lunas';
    const badge = p ? `<span class="badge ${paid ? 'lunas' : 'menunggu'}">${paid ? '✅ Lunas' : '⏳ Menunggu pembayaran'} · ${esc(p.nama)}</span>` : '';
    let note = '';
    if (p && !paid && !cancelled) note = `<div class="o-meta">💵 Siapkan ${rupiah(Number(o.total) || 0)} tunai saat pesanan ${o.method === 'antar' ? 'diterima' : 'diambil'}.</div>`;
    if (p && paid && cancelled) note = '<div class="o-meta">Pembayaranmu sudah tercatat. Hubungi contact person untuk pengembalian dana.</div>';

    const items = (o.items || []).map(i => `<li>${esc(i.name)} × <b>${esc(i.qty)}</b></li>`).join('');
    return `<div class="o-card ${cancelled ? 'batal' : ''}">
      <div class="o-head"><b>${esc(o.id)}</b><span class="o-badges">${badge}</span></div>
      <div class="o-meta">${new Date(o.createdAt).toLocaleString('id-ID')} · ${o.method === 'antar' ? 'Diantar: ' + esc(o.address) : 'Ambil di toko'}</div>
      ${track}
      <ul class="o-items">${items}</ul>
      <div class="o-meta"><b>Total ${rupiah(Number(o.total) || 0)}</b></div>${note}</div>`;
  }

  const render = rows => {
    list.innerHTML = rows.length ? rows.map(card).join('')
      : '<p class="empty">Kamu belum punya pesanan.<br><br><a class="btn" href="menu-donat.html">Mulai Pesan</a></p>';
  };

  let unsub = null;
  DB.onAuth(u => {
    if (unsub) { unsub(); unsub = null; }
    if (!u) { list.innerHTML = ''; return; }
    unsub = DB.mine(u.uid, render, err => { console.error(err); say('Gagal memuat pesanan.'); });
  });
})();
