/* Lapisan data & akun: Firebase (online) atau localStorage (percobaan, jika Firebase belum diisi).
   Akun dibuat dengan EMAIL atau NOMOR TELEPON. */
const DB = (() => {
  const cfg = window.FIREBASE_CONFIG || {};
  const online = !!cfg.apiKey && !/^ISI/.test(cfg.apiKey) && typeof firebase !== 'undefined';
  const bad = c => { const e = new Error(c); e.code = c; return e; };
  const PH = 'donutopia.phone';

  // email -> {kind:'email'}, nomor telepon (08xx / 628xx / 8xx) -> {kind:'phone', value:'628xx'}
  const parseId = raw => {
    const v = String(raw || '').trim();
    if (v.includes('@')) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) throw bad('badid');
      return { kind: 'email', value: v.toLowerCase() };
    }
    let d = v.replace(/\D/g, '');
    if (d.startsWith('0')) d = '62' + d.slice(1); else if (d.startsWith('8')) d = '62' + d;
    if (!/^62\d{8,13}$/.test(d)) throw bad('badid');
    return { kind: 'phone', value: d };
  };

  /* ================= MODE FIREBASE ================= */
  if (online) {
    if (!firebase.apps.length) firebase.initializeApp(cfg);
    const fs = firebase.firestore(), au = firebase.auth(), col = () => fs.collection('orders');
    const cbs = new Set();
    const authEmail = p => p.kind === 'email' ? p.value : p.value + '@' + PH;   // nomor telepon dipetakan ke email internal
    const toUser = async u => {
      if (!u) return null;
      let admin = false;
      try { admin = (await fs.collection('admins').doc(u.uid).get()).exists; } catch (e) {}
      const isPhone = (u.email || '').endsWith('@' + PH), local = (u.email || '').split('@')[0];
      return { uid: u.uid, name: u.displayName || (isPhone ? '+' + local : u.email),
               email: isPhone ? '' : u.email, phone: isPhone ? local : '',
               role: admin ? 'admin' : 'pelanggan',
               joined: u.metadata && u.metadata.creationTime ? new Date(u.metadata.creationTime).toISOString() : '' };
    };
    au.onAuthStateChanged(async u => { const x = await toUser(u); cbs.forEach(f => f(x)); });
    return {
      mode: 'firebase',
      add: o => col().doc(o.id).set(o),
      update: (id, patch) => col().doc(id).update(patch),
      subscribe: (cb, onErr) => col().orderBy('createdAt', 'desc')
        .onSnapshot(s => cb(s.docs.map(d => d.data())), onErr || console.error),
      // pesanan milik satu pelanggan (halaman "Pesanan Saya")
      mine: (uid, cb, onErr) => col().where('uid', '==', uid)
        .onSnapshot(s => cb(s.docs.map(d => d.data()).sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))), onErr || console.error),
      register: async (name, id, pass) => {
        const c = await au.createUserWithEmailAndPassword(authEmail(parseId(id)), pass);
        await c.user.updateProfile({ displayName: name });
        const x = await toUser(au.currentUser); cbs.forEach(f => f(x));
      },
      login: async (id, pass) => { await au.signInWithEmailAndPassword(authEmail(parseId(id)), pass); },
      logout: () => au.signOut(),
      onAuth: cb => { cbs.add(cb); }
    };
  }

  /* ================= MODE LOKAL (percobaan) ================= */
  const KEY = DONUTOPIA.storeKey, UK = 'donutopia_users', SK = 'donutopia_session';
  const subs = new Set(), authSubs = new Set();
  const jget = (k, d) => JSON.parse(localStorage.getItem(k) || d);
  const orders = () => jget(KEY, '[]');
  const write = a => { localStorage.setItem(KEY, JSON.stringify(a)); subs.forEach(f => f(orders())); };
  const sha = async s => {
    if (window.crypto && crypto.subtle) {
      const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
      return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
    }
    let h = 5381; for (const c of s) h = ((h << 5) + h + c.charCodeAt(0)) | 0; return 'x' + h;
  };
  const pub = u => u ? { uid: u.uid, name: u.name, email: u.email || '', phone: u.phone || '', role: u.role, joined: u.joined || '' } : null;
  const current = () => { const id = localStorage.getItem(SK); return pub(jget(UK, '[]').find(u => u.uid === id)); };
  const emit = () => authSubs.forEach(f => f(current()));
  const ready = (async () => {                       // akun admin bawaan (percobaan)
    const us = jget(UK, '[]'), ae = DONUTOPIA.adminEmail.toLowerCase();
    if (!us.some(u => u.email === ae)) {
      us.push({ uid: 'admin', name: 'Admin', email: ae, hash: await sha(ae + ':' + DONUTOPIA.adminPass), role: 'admin', joined: new Date().toISOString() });
      localStorage.setItem(UK, JSON.stringify(us));
    }
  })();
  addEventListener('storage', e => { if (e.key === KEY) subs.forEach(f => f(orders())); if (e.key === SK) emit(); });
  const same = (u, p) => p.kind === 'email' ? u.email === p.value : u.phone === p.value;

  return {
    mode: 'local',
    add: async o => write([o, ...orders()]),
    update: async (id, p) => write(orders().map(o => o.id === id ? { ...o, ...p } : o)),
    subscribe: cb => { subs.add(cb); cb(orders()); return () => subs.delete(cb); },
    mine: (uid, cb) => { const f = l => cb(l.filter(o => o.uid === uid)); subs.add(f); f(orders()); return () => subs.delete(f); },
    register: async (name, id, pass) => {
      const p = parseId(id); await ready;
      const us = jget(UK, '[]'); if (us.some(u => same(u, p))) throw bad('exists');
      const u = { uid: 'u' + Date.now(), name, hash: await sha(p.value + ':' + pass), role: 'pelanggan', joined: new Date().toISOString() };
      p.kind === 'email' ? u.email = p.value : u.phone = p.value;
      us.push(u); localStorage.setItem(UK, JSON.stringify(us)); localStorage.setItem(SK, u.uid); emit();
    },
    login: async (id, pass) => {
      const p = parseId(id); await ready;
      const hash = await sha(p.value + ':' + pass), u = jget(UK, '[]').find(x => same(x, p) && x.hash === hash);
      if (!u) throw bad('bad'); localStorage.setItem(SK, u.uid); emit();
    },
    logout: async () => { localStorage.removeItem(SK); emit(); },
    onAuth: cb => { authSubs.add(cb); ready.then(() => cb(current())); }
  };
})();
