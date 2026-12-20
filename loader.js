/* Landing page: donat bergaris 0% -> 100% (hanya di Beranda, sekali per kunjungan) */
(function () {
  if (sessionStorage.getItem('dn_seen')) {          // sudah pernah dilihat: langsung ke menu utama
    $('#loader').remove(); document.body.classList.remove('is-loading'); initReveal(); return;
  }
/* ===== LANDING: donat bergaris 0 -> 100 ===== */

// bentuk lapisan glasir bergelombang
(function buildDonut() {
  let d = '';
  for (let i = 0; i <= 120; i++) {
    const a = (i / 120) * Math.PI * 2;
    const r = 62 + 5 * Math.sin(a * 10);
    d += (i ? 'L' : 'M') + (100 + r * Math.cos(a)).toFixed(2) + ' ' + (100 + r * Math.sin(a)).toFixed(2);
  }
  $('#icing').setAttribute('d', d + 'Z');
  // taburan (sprinkles)
  const g = $('#sprinkles');
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2 + 0.2, r = 44 + (i % 2) * 9;
    const x = 100 + r * Math.cos(a), y = 100 + r * Math.sin(a), t = a * 57.3 + 40;
    const l = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    l.setAttribute('x1', x - 4); l.setAttribute('x2', x + 4);
    l.setAttribute('y1', y); l.setAttribute('y2', y);
    l.setAttribute('pathLength', 100);
    l.setAttribute('transform', `rotate(${t} ${x} ${y})`);
    g.appendChild(l);
  }
})();

const lines = $$('#donut-line .ln, #sprinkles line');
const count = $('#count'), bar = $('#bar');
const DURATION = 3800;
let start = null;

function tick(ts) {
  if (!start) start = ts;
  const t = Math.min((ts - start) / DURATION, 1);
  const p = 1 - Math.pow(1 - t, 2);          // easing
  const val = Math.round(p * 100);
  count.textContent = val;
  bar.style.width = val + '%';
  lines.forEach(el => el.style.strokeDashoffset = 100 - val);
  if (t < 1) requestAnimationFrame(tick);
  else finish();
}
function finish() {
  sessionStorage.setItem('dn_seen', '1');
  $('#donut-line').classList.add('filled');
  setTimeout(() => {
    $('#loader').classList.add('done');
    document.body.classList.remove('is-loading');
    initReveal();
    setTimeout(() => $('#loader').remove(), 1000);
  }, 700);
}
requestAnimationFrame(tick);


})();
