(() => {
  const $ = id => document.getElementById(id), { esc, pic, hydrate, num } = U;
  const copy = o => JSON.parse(JSON.stringify(o)), uid = k => k + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  let M = null, tab = 'products', q = '', D = null, busy = false; // D: العنصر المفتوح للتعديل
  const money = n => Number(n).toLocaleString('en') + ' ' + M.settings.currency;
  const LIST = { product: 'products', cat: 'cats', offer: 'offers' };

  let tt; function toast(t) { $('toast').textContent = t; $('toast').classList.add('on'); clearTimeout(tt); tt = setTimeout(() => $('toast').classList.remove('on'), 2600); }
  function explain(e) {
    if (e.login) return 'خلصت الجلسة، سجّل دخول من جديد';
    if (e.message === 'full') return 'ذاكرة الجهاز امتلت. صغّر الصور أو اربط Firebase';
    if (e.code === 'FAILED_PRECONDITION' || e.status === 409 || e.status === 412) return 'في تعديل انحفظ من جهاز تاني. حدّث الصفحة وعيد تعديلك';
    if (e.status === 403) return 'هالحساب ما عنده صلاحية تعديل';
    return 'ما انحفظ، تأكد من النت وجرّب مرة تانية';
  }
  // منعدّل على نسخة، وما منعتمدها إلا إذا الحفظ نجح
  async function commit(edit, ok = 'انحفظ') {
    if (busy) return false; busy = true;
    const next = copy(M); edit(next);
    try { await Store.save(next); M = next; toast(ok); return true; }
    catch (e) { toast(explain(e)); if (e.login) loginView(); return false; }
    finally { busy = false; }
  }

  /* ---------- الشاشات ---------- */
  function loginView() {
    $('out').hidden = true; if ($('dlg').open) $('dlg').close();
    $('view').innerHTML = `<form class="login" id="lf"><h2 style="font-size:26px;font-weight:900;color:var(--wine)">تسجيل الدخول</h2><label class="f"><span>الإيميل</span><input name="e" type="email" autocomplete="username" dir="ltr" required></label><label class="f"><span>كلمة السر</span><input name="p" type="password" autocomplete="current-password" dir="ltr" required></label><p class="err" id="le" hidden></p><button class="btn">دخول</button></form>`;
    $('lf').onsubmit = async ev => {
      ev.preventDefault(); const f = ev.target, b = f.querySelector('.btn'); b.disabled = true;
      try { await Store.login(f.e.value.trim(), f.p.value); await boot(); }
      catch (e) { $('le').hidden = false; $('le').textContent = e.status === 400 ? 'الإيميل أو كلمة السر غلط' : 'ما قدرنا نوصل، تأكد من النت'; b.disabled = false; }
    };
  }
  const TABS = { products: 'المنتجات', cats: 'التصنيفات', offers: 'العروض', settings: 'الإعدادات' };
  function render() {
    const y = scrollY;
    $('view').innerHTML = `<div class="tabs"><div class="seg">${Object.entries(TABS).map(([k, v]) => `<button data-tab="${k}" aria-pressed="${k === tab}">${v}</button>`).join('')}</div></div><div id="body"></div>`;
    $('body').innerHTML = S[tab](); hydrate($('view')); scrollTo(0, y);
    if (tab === 'products') $('q').oninput = e => { q = e.target.value; $('plist').innerHTML = plist(); hydrate($('plist')); };
    if (tab === 'settings') $('sf').onsubmit = saveSettings;
  }
  const row = (kind, o, title, sub, i, n) => `<div class="it${o.on === false ? ' off' : ''}"><div class="th">${pic(o.img)}</div><div><h3>${esc(title)}</h3><p>${sub}</p></div><button class="ed" data-edit="${kind}" data-id="${esc(o.id)}">تعديل</button>
    <div class="sw">${kind === 'cat' ? '<span class="hint">ترتيب الظهور</span>' : `<label class="chk"><input type="checkbox" data-on="${kind}" data-id="${esc(o.id)}"${o.on ? ' checked' : ''}>${kind === 'offer' ? 'العرض ظاهر' : o.on ? 'متوفر' : 'مخفي عن الزباين'}</label>`}${n > 1 ? `<div class="mv"><button data-mv="-1" data-kind="${kind}" data-id="${esc(o.id)}" aria-label="لفوق"${i ? '' : ' disabled'}>↑</button><button data-mv="1" data-kind="${kind}" data-id="${esc(o.id)}" aria-label="لتحت"${i < n - 1 ? '' : ' disabled'}>↓</button></div>` : ''}</div></div>`;
  const price = p => p.sizes.length ? p.sizes.map(s => `${esc(s.name)} ${money(s.price)}`).join(' · ') : money(p.price);
  function plist() {
    const t = q.trim();
    const out = [...M.cats, { id: null, name: 'بدون تصنيف (ما بتظهر للزباين)' }].map(c => {
      const all = M.products.filter(p => c.id ? p.cat === c.id : !M.cats.some(k => k.id === p.cat)), ps = all.filter(p => !t || p.name.includes(t));
      return ps.length ? `<h2 class="sec">${esc(c.name)}</h2>` + ps.map(p => row('product', p, p.name, price(p) + (p.popular ? ' · الأكثر طلباً' : ''), all.indexOf(p), t ? 0 : all.length)).join('') : '';
    }).join('');
    return out || '<p class="hint" style="padding:20px 0">ما في منتجات.</p>';
  }
  const S = {
    products: () => `<div class="tools"><label class="f"><input id="q" type="search" placeholder="دوّر على منتج" aria-label="بحث" value="${esc(q)}"></label><button class="btn" data-new="product">إضافة منتج</button></div><div id="plist">${plist()}</div>`,
    cats: () => `<div class="tools"><button class="btn" data-new="cat">إضافة تصنيف</button></div>` + M.cats.map((c, i) => row('cat', c, c.name, M.products.filter(p => p.cat === c.id).length + ' منتج', i, M.cats.length)).join(''),
    offers: () => `<div class="tools"><button class="btn" data-new="offer">إضافة عرض</button></div>` + (M.offers.map((o, i) => row('offer', o, o.title, esc(o.text) + ' · ' + money(o.price), i, M.offers.length)).join('') || '<p class="hint">ما في عروض.</p>'),
    settings: () => { const s = M.settings, f = (k, l, x = '', h = '') => `<label class="f"><span>${l}</span><input name="${k}" value="${esc(s[k])}" ${x}>${h ? `<small>${h}</small>` : ''}</label>`;
      return `<form id="sf" style="max-width:560px"><label class="chk"><input type="checkbox" name="open"${s.open ? ' checked' : ''}>المطعم مفتوح ويستقبل طلبات</label>
      ${f('name', 'اسم المطعم', 'required maxlength="40"')}${f('slogan', 'العبارة تحت الاسم', 'maxlength="50"')}
      ${f('whatsapp', 'رقم واتساب الطلبات', 'type="tel" dir="ltr" required', 'مثال: 0945277468. الطلبات كلها بتوصل على هالرقم')}
      ${f('phone', 'رقم الاتصال', 'type="tel" dir="ltr"')}${f('address', 'العنوان', 'maxlength="150"')}${f('hours', 'أوقات الدوام', 'maxlength="100" placeholder="مثلاً: كل يوم من 8 الصبح لـ 11 بالليل"')}
      ${f('fee', 'أجرة التوصيل', 'inputmode="decimal"', 'خليها 0 ليطلع للزبون «بيحددها المطعم»')}${f('currency', 'العملة', 'required maxlength="10"')}
      <p class="err" id="se" hidden></p><button class="btn" style="width:100%;margin-top:18px">حفظ الإعدادات</button></form>`; }
  };
  async function saveSettings(ev) {
    ev.preventDefault(); const f = ev.target, s = { open: f.open.checked }, bad = t => { $('se').hidden = false; $('se').textContent = t; };
    for (const k of ['name', 'slogan', 'whatsapp', 'phone', 'address', 'hours', 'currency']) s[k] = f[k].value.trim();
    s.fee = num(f.fee.value || 0);
    if (Number.isNaN(s.fee)) return bad('أجرة التوصيل لازم تكون رقم');
    if (!/^\d{10,15}$/.test(U.wa(s.whatsapp))) return bad('رقم الواتساب مو مظبوط، اكتبه متل 0945277468');
    $('se').hidden = true; await commit(m => Object.assign(m.settings, s));
  }

  /* ---------- نافذة التعديل ---------- */
  const BLANK = {
    product: () => ({ id: uid('p'), cat: M.cats[0]?.id || '', name: '', desc: '', price: '', sizes: [], extras: [], img: '', popular: false, on: true }),
    cat: () => ({ id: uid('c'), name: '', img: '' }),
    offer: () => ({ id: uid('o'), title: '', text: '', price: '', img: '', on: true })
  };
  const NAME = { product: 'منتج', cat: 'تصنيف', offer: 'عرض' };
  function edit(kind, id) {
    const o = id && M[LIST[kind]].find(x => x.id === id);
    D = { kind, isNew: !o, o: o ? copy(o) : BLANK[kind](), file: null, sure: false };
    form(); $('dlg').showModal(); $('dlg').scrollTop = 0;
  }
  const rows = (k, l) => D.o[k].map((r, i) => `<div class="rw"><input data-r="${k}" data-i="${i}" data-k="name" value="${esc(r.name)}" placeholder="${l}" aria-label="${l}" maxlength="40"><input data-r="${k}" data-i="${i}" data-k="price" value="${esc(r.price)}" placeholder="السعر" aria-label="السعر" inputmode="decimal"><button type="button" data-rx="${k}" data-i="${i}" aria-label="حذف">×</button></div>`).join('');
  function form() {
    const { kind, o, isNew } = D, y = $('dlg').scrollTop, t = kind === 'offer' ? 'title' : 'name', pr = l => `<label class="f"><span>${l}</span><input data-o="price" inputmode="decimal" value="${esc(o.price)}"></label>`;
    $('dlg').innerHTML = `<div class="dh"><h2>${isNew ? 'إضافة' : 'تعديل'} ${NAME[kind]}</h2><button class="x" data-shut aria-label="إغلاق"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><div class="db">
      <div class="prev">${pic(D.file || o.img)}</div><div class="two"><label class="btn light up">${o.img || D.file ? 'غيّر الصورة' : 'ارفع صورة'}<input type="file" accept="image/*" id="file"></label>${o.img || D.file ? '<button class="btn light" data-noimg>شيل الصورة</button>' : ''}</div>
      <label class="f"><span>${kind === 'offer' ? 'عنوان العرض' : 'الاسم'}</span><input data-o="${t}" maxlength="50" value="${esc(o[t])}"></label>
      ${kind === 'offer' ? `<label class="f"><span>شو بيشمل العرض</span><textarea data-o="text" maxlength="120">${esc(o.text)}</textarea></label>${pr('سعر العرض')}` : ''}
      ${kind === 'product' ? `<label class="f"><span>وصف مختصر</span><textarea data-o="desc" maxlength="120">${esc(o.desc)}</textarea></label>
      <label class="f"><span>التصنيف</span><select data-o="cat">${M.cats.map(c => `<option value="${esc(c.id)}"${c.id === o.cat ? ' selected' : ''}>${esc(c.name)}</option>`).join('')}</select></label>
      ${o.sizes.length ? '' : pr('السعر')}
      <div class="f"><span>الأحجام</span><small>${o.sizes.length ? 'السعر بيتحدد حسب الحجم.' : 'اتركها فاضية إذا المنتج حجم واحد.'}</small>${rows('sizes', 'اسم الحجم')}<button type="button" class="lk" data-ra="sizes">+ إضافة حجم</button></div>
      <div class="f"><span>الإضافات</span><small>مثلاً: جبنة زيادة</small>${rows('extras', 'اسم الإضافة')}<button type="button" class="lk" data-ra="extras">+ إضافة خيار</button></div>
      <label class="chk"><input type="checkbox" data-c="popular"${o.popular ? ' checked' : ''}>اعرضه بـ«الأكثر طلباً»</label>` : ''}
      ${kind !== 'cat' ? `<label class="chk"><input type="checkbox" data-c="on"${o.on ? ' checked' : ''}>${kind === 'offer' ? 'العرض ظاهر' : 'متوفر وظاهر للزباين'}</label>` : ''}</div>
      <div class="df"><p class="err" id="fe" hidden></p><button class="btn" data-save>حفظ</button>${isNew ? '' : `<button class="btn ${D.sure ? 'danger' : 'light'}" data-del>${D.sure ? 'أكيد؟ اضغط مرة تانية للحذف' : `حذف ال${NAME[kind]}`}</button>`}</div>`;
    hydrate($('dlg')); $('dlg').scrollTop = y;
  }
  function check() {
    const { kind, o } = D, t = kind === 'offer' ? 'title' : 'name';
    o[t] = o[t].trim(); if (!o[t]) return 'اكتب ' + (t === 'title' ? 'عنوان العرض' : 'الاسم');
    if (kind === 'cat') return '';
    if (kind === 'product') for (const k of ['sizes', 'extras']) {
      o[k] = o[k].filter(r => r.name.trim() || String(r.price).trim());
      for (const r of o[k]) { const n = num(r.price); if (!r.name.trim() || Number.isNaN(n)) return (k === 'sizes' ? 'كل حجم' : 'كل إضافة') + ' بدها اسم وسعر'; r.name = r.name.trim(); r.price = n; }
    }
    if (kind === 'product' && o.sizes.length) { o.price = o.sizes[0].price; return ''; }
    const n = num(o.price); if (!(n > 0)) return 'اكتب السعر بالأرقام'; o.price = n; return '';
  }
  async function save(btn) {
    const bad = check(); if (bad) { form(); $('fe').hidden = false; $('fe').textContent = bad; return; }
    const { kind, o, isNew } = D, L = LIST[kind]; btn.disabled = true; btn.textContent = 'عم ينحفظ…';
    try { if (D.file) { o.img = await Store.saveImage(D.file); D.file = null; } }
    catch (e) { toast(explain(e)); btn.disabled = false; btn.textContent = 'حفظ'; if (e.login) loginView(); return; }
    if (await commit(m => { const i = m[L].findIndex(x => x.id === o.id); if (i < 0) m[L].push(o); else m[L][i] = o; }, isNew ? 'انضاف' : 'انحفظ')) { $('dlg').close(); render(); }
    else { btn.disabled = false; btn.textContent = 'حفظ'; }
  }
  // منصغّر الصورة قبل الرفع لحتى تفتح بسرعة على نت ضعيف
  async function shrink(file) {
    const url = URL.createObjectURL(file);
    try {
      const im = new Image(); im.src = url; await im.decode();
      const k = Math.min(1, 900 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas');
      c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k);
      const x = c.getContext('2d'); x.fillStyle = '#FFF9F3'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height);
      let q = .82, d; do { d = c.toDataURL('image/jpeg', q); q -= .12; } while (d.length > 260000 && q > .3);
      return d;
    } finally { URL.revokeObjectURL(url); }
  }

  /* ---------- الأحداث ---------- */
  document.addEventListener('click', async e => {
    const t = e.target.closest('button'); if (!t) return; const d = t.dataset;
    if (t.id === 'out') { Store.logout(); loginView(); }
    else if (d.tab) { tab = d.tab; scrollTo(0, 0); render(); }
    else if (d.new) { if (d.new === 'product' && !M.cats.length) return toast('ضيف تصنيف أول'); edit(d.new); }
    else if (d.edit) edit(d.edit, d.id);
    else if ('shut' in d) $('dlg').close();
    else if (d.ra) { D.o[d.ra].push({ id: uid('r'), name: '', price: '' }); form(); $('dlg').querySelector(`[data-r="${d.ra}"][data-i="${D.o[d.ra].length - 1}"]`).focus(); }
    else if (d.rx) { D.o[d.rx].splice(d.i, 1); form(); }
    else if ('noimg' in d) { D.file = null; D.o.img = ''; form(); }
    else if ('save' in d) save(t);
    else if ('del' in d) {
      const { kind, o } = D;
      if (kind === 'cat' && M.products.some(p => p.cat === o.id)) { $('fe').hidden = false; $('fe').textContent = 'هالتصنيف فيه منتجات. انقلها لتصنيف تاني أول.'; return; }
      if (!D.sure) { D.sure = true; return form(); }
      if (await commit(m => { m[LIST[kind]] = m[LIST[kind]].filter(x => x.id !== o.id); }, 'انحذف')) { $('dlg').close(); render(); }
    }
    else if (d.mv) {
      if (await commit(m => {
        const a = m[LIST[d.kind]], me = a.find(x => x.id === d.id), peers = d.kind === 'product' ? a.filter(x => x.cat === me.cat) : a, other = peers[peers.indexOf(me) + +d.mv]; if (!other) return;
        const i = a.indexOf(me), j = a.indexOf(other); a[i] = other; a[j] = me;
      }, 'تغيّر الترتيب')) render();
    }
  });
  document.addEventListener('change', async e => {
    const t = e.target, d = t.dataset;
    if (d.on) { await commit(m => { m[LIST[d.on]].find(x => x.id === d.id).on = t.checked; }, t.checked ? 'صار ظاهر للزباين' : 'انخفى عن الزباين'); render(); }
    else if (d.c) D.o[d.c] = t.checked;
    else if (t.id === 'file' && t.files[0]) { try { D.file = await shrink(t.files[0]); form(); } catch { toast('ما قدرنا نفتح هالصورة، جرّب JPG أو PNG'); } }
  });
  $('dlg').addEventListener('input', e => { const t = e.target, d = t.dataset; if (d.o) D.o[d.o] = t.value; else if (d.r) D.o[d.r][d.i][d.k] = t.value; });

  async function boot() {
    $('demo').hidden = Store.cloud;
    if (!Store.hasLogin()) return loginView();
    $('view').innerHTML = '<p style="padding:40px 0;text-align:center">عم نحمّل…</p>';
    try { M = await Store.load(); $('out').hidden = !Store.cloud; render(); }
    catch (e) { $('view').innerHTML = `<p style="padding:40px 0;text-align:center">${e.status === 403 ? 'Firebase رافض القراءة: قواعد الحماية لسا مو منشورة. انشرها، استنى دقيقة، وحدّث الصفحة.' : 'ما قدرنا نحمّل القائمة. تأكد من النت وحدّث الصفحة.'}</p>`; }
  }
  boot();
})();
