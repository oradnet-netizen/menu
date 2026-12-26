// طبقة الحفظ: Firebase (عن طريق REST، بدون مكتبات) أو وضع تجريبي على نفس الجهاز.
window.Store = (() => {
  const C = window.AGHA_FIREBASE || {}, cloud = !!(C.projectId && C.apiKey);
  const base = `https://firestore.googleapis.com/v1/projects/${C.projectId}/databases/(default)/documents`;
  const clone = o => JSON.parse(JSON.stringify(o));
  const ls = {
    get(k) { try { return JSON.parse(localStorage.getItem('agha.' + k)); } catch { return null; } },
    set(k, v) { try { localStorage.setItem('agha.' + k, JSON.stringify(v)); return true; } catch { return false; } },
    del(k) { try { localStorage.removeItem('agha.' + k); } catch { } }
  };
  let version = null, session = null;

  async function call(url, opt = {}) {
    const ac = new AbortController(), t = setTimeout(() => ac.abort(), 20000);
    try {
      const r = await fetch(url, { ...opt, signal: ac.signal });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw Object.assign(new Error(j.error?.message || 'HTTP ' + r.status), { status: r.status, code: j.error?.status });
      return j;
    } finally { clearTimeout(t); }
  }
  const json = (method, body, headers = {}) => ({ method, headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body) });

  // بترمي خطأ إذا ما قدرت توصل، لحتى ما ينعرض سعر قديم على أنه جديد
  async function load() {
    if (!cloud) return ls.get('menu') || clone(window.AGHA_DEFAULT);
    try {
      const d = await call(`${base}/menu/main?key=${C.apiKey}`);
      version = d.updateTime;
      const m = JSON.parse(d.fields.data.stringValue);
      ls.set('cache', m);
      return m;
    } catch (e) {
      if (e.status === 404) { version = null; return clone(window.AGHA_DEFAULT); }
      throw e;
    }
  }

  async function token() {
    if (session && session.exp > Date.now()) return session.id;
    const refresh = ls.get('admin');
    if (!refresh) throw Object.assign(new Error('login'), { login: true });
    try {
      const r = await call(`https://securetoken.googleapis.com/v1/token?key=${C.apiKey}`, json('POST', { grant_type: 'refresh_token', refresh_token: refresh }));
      ls.set('admin', r.refresh_token);
      session = { id: r.id_token, exp: Date.now() + (r.expires_in - 120) * 1000 };
      return session.id;
    } catch (e) {
      if (e.status === 400) { ls.del('admin'); e.login = true; }
      throw e;
    }
  }
  async function login(email, password) {
    const r = await call(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${C.apiKey}`, json('POST', { email, password, returnSecureToken: true }));
    ls.set('admin', r.refreshToken);
    session = { id: r.idToken, exp: Date.now() + (r.expiresIn - 120) * 1000 };
  }
  function logout() { session = null; ls.del('admin'); }

  async function save(menu) {
    if (!cloud) { if (!ls.set('menu', menu)) throw new Error('full'); return; }
    const guard = version ? 'currentDocument.updateTime=' + encodeURIComponent(version) : 'currentDocument.exists=false';
    const d = await call(`${base}/menu/main?key=${C.apiKey}&${guard}`,
      json('PATCH', { fields: { data: { stringValue: JSON.stringify(menu) } } }, { Authorization: 'Bearer ' + await token() }));
    version = d.updateTime;
  }

  async function saveImage(dataUrl) {
    const id = 'i' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    if (cloud) await call(`${base}/images/${id}?key=${C.apiKey}`, json('PATCH', { fields: { d: { stringValue: dataUrl } } }, { Authorization: 'Bearer ' + await token() }));
    else if (!ls.set('img.' + id, dataUrl)) throw new Error('full');
    if (cloud) ls.set('img.' + id, dataUrl);
    return 'db:' + id;
  }
  const pending = {};
  function image(id) {
    const c = ls.get('img.' + id);
    if (c) return Promise.resolve(c);
    if (!cloud) return Promise.resolve('');
    return pending[id] ||= call(`${base}/images/${encodeURIComponent(id)}?key=${C.apiKey}`)
      .then(d => { const v = d.fields.d.stringValue; ls.set('img.' + id, v); return v; })
      .catch(() => { delete pending[id]; return ''; });
  }
  return { cloud, load, save, login, logout, saveImage, image, ls, cached: () => cloud ? ls.get('cache') : null, hasLogin: () => !cloud || !!ls.get('admin') };
})();

// أدوات مشتركة بين واجهة الزبون والإدارة
window.U = {
  esc: s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]),
  num: v => { const n = parseFloat(String(v ?? '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/٫/g, '.').replace(/[,٬\s]/g, '')); return Number.isFinite(n) && n >= 0 ? n : NaN; },
  // 0945.. أو 00963.. أو +963.. كلهم بيصيروا 963945..
  wa: v => { let d = String(v ?? '').replace(/[٠-٩]/g, x => '٠١٢٣٤٥٦٧٨٩'.indexOf(x)).replace(/\D/g, ''); if (d.startsWith('00')) d = d.slice(2); else if (d.startsWith('0')) d = '963' + d.slice(1); return d; },
  hat: '<svg class="hat" viewBox="0 0 54 54" aria-hidden="true"><path d="M22 34V24a8 8 0 0 1 1-15.5 10 10 0 0 1 18-1.500 8 8 0 0 1 3 15.500L43 34M22 30c6 2 14 2 21 0M22 34c6 2 14 2 21 0"/><path d="M8 20c2 14 8 24 22 27"/><path d="M8 20c-3-3-2-7 0-9 2 3 3 6 0 9zM9 28c-5-1-6-5-6-8 4 1 7 4 6 8zM13 36c-5 0-8-3-9-6 4 0 8 2 9 6zM19 43c-5 1-9-1-11-4 4-1 9 0 11 4zM11 27c0-4 2-6 5-7 1 3-1 6-5 7zM15 35c0-4 2-6 4-7 2 3 0 6-4 7z" fill="currentColor" stroke="none"/></svg>',
  pic(img, alt = '') {
    const none = `<span class="noimg">${U.hat}</span>`;
    if (!img) return none;
    const src = img.startsWith('db:') ? `data-db="${U.esc(img.slice(3))}"` : `src="${U.esc(img)}"`;
    return `<img ${src} alt="${U.esc(alt)}" decoding="async">`;
  },
  hydrate(root = document) {
    root.querySelectorAll('img[data-db]').forEach(async el => {
      const v = await Store.image(el.dataset.db); el.removeAttribute('data-db');
      if (v) el.src = v; else el.outerHTML = `<span class="noimg">${U.hat}</span>`;
    });
  }
};
// صورة ما فتحت: منعرض شعار المطعم بدل المربع المكسور
document.addEventListener('error', e => { if (e.target.tagName === 'IMG') e.target.outerHTML = `<span class="noimg">${U.hat}</span>`; }, true);
