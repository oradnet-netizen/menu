(() => {
  const $ = id => document.getElementById(id), { esc, pic, hydrate } = U;
  let M = null, cart = Store.ls.get('cart') || [], form = Store.ls.get('form') || { how: 'delivery', name: '', phone: '', addr: '', note: '' };
  let sent = null, tried = false, pick = null;
  const money = n => Number(n).toLocaleString('en') + ' ' + M.settings.currency;
  const svg = i => `<svg><use href="#${i}"/></svg>`;
  const live = () => M.products.filter(p => p.on && M.cats.some(c => c.id === p.cat));
  const offers = () => M.offers.filter(o => o.on);
  const shownCats = () => M.cats.filter(c => live().some(p => p.cat === c.id));

  /* ---------- السلة: منخزّن المعرّفات بس، والأسعار دايماً من القائمة الحالية ---------- */
  const same = (a, b) => a.p === b.p && a.s === b.s && a.n === b.n && a.x.join() === b.x.join();
  function line(c) {
    if (c.p.startsWith('o:')) {
      const o = offers().find(o => 'o:' + o.id === c.p);
      return o && { name: o.title, sub: o.text, img: o.img, unit: o.price, note: c.n };
    }
    const p = live().find(p => p.id === c.p); if (!p) return null;
    const s = p.sizes.find(s => s.id === c.s); if (p.sizes.length && !s) return null;
    const x = p.extras.filter(e => c.x.includes(e.id));
    return { name: p.name, sub: [s && 'الحجم: ' + s.name, x.length && 'إضافات: ' + x.map(e => e.name).join('، ')].filter(Boolean).join(' · '), img: p.img, unit: (s ? s.price : p.price) + x.reduce((a, e) => a + e.price, 0), note: c.n };
  }
  const count = () => cart.reduce((a, c) => a + c.q, 0);
  const subtotal = () => cart.reduce((a, c) => a + line(c).unit * c.q, 0);
  const fee = () => form.how === 'delivery' ? M.settings.fee || 0 : 0;
  function change(c, d) {
    const f = cart.find(e => same(e, c));
    if (f) f.q += d; else if (d > 0) cart.push({ ...c, q: d });
    cart = cart.filter(e => e.q > 0); sync();
  }
  function sync() {
    Store.ls.set('cart', cart);
    const n = count();
    document.querySelectorAll('[data-n]').forEach(e => e.textContent = n);
    $('bar').hidden = !n; if (n) $('barSum').textContent = money(subtotal());
    document.querySelectorAll('.buy').forEach(paintBuy);
  }
  const plain = p => ({ p, s: '', x: [], n: '' });
  function paintBuy(b) {
    const id = b.dataset.p, p = !id.startsWith('o:') && live().find(p => p.id === id);
    if (p && (p.sizes.length || p.extras.length)) {
      const n = cart.filter(c => c.p === id).reduce((a, c) => a + c.q, 0);
      b.innerHTML = `<button class="add" data-open="${esc(id)}">${p.sizes.length ? 'اختر الحجم' : 'اختر وأضف'}${n ? ` (${n})` : ''}</button>`; return;
    }
    const q = cart.find(c => same(c, plain(id)))?.q;
    b.innerHTML = q ? stepper(q, `data-id="${esc(id)}"`) : `<button class="add" data-id="${esc(id)}" data-d="1">${svg('cart')}أضف للسلة</button>`;
  }
  const stepper = (q, a) => `<div class="st"><button ${a} data-d="1" aria-label="زيادة">+</button><b>${q}</b><button ${a} data-d="-1" aria-label="إنقاص">−</button></div>`;

  /* ---------- الصفحات ---------- */
  const card = p => {
    const min = p.sizes.length ? Math.min(...p.sizes.map(s => s.price)) : p.price;
    return `<article class="card"><button class="im" data-open="${esc(p.id)}" aria-label="تفاصيل ${esc(p.name)}">${pic(p.img, p.name)}</button><div class="in"><h3>${esc(p.name)}</h3>${p.desc ? `<p>${esc(p.desc)}</p>` : ''}<div class="pr">${p.sizes.length ? '<small>من</small> ' : ''}${money(min)}</div><div class="buy" data-p="${esc(p.id)}"></div></div></article>`;
  };
  const head = (t, icon, link) => `<div class="hd">${icon}<h2>${esc(t)}</h2><i></i>${link ? `<a class="all" href="${link}">عرض الكل</a>` : ''}</div>`;
  const FIRE = '<svg viewBox="0 0 24 24"><path d="M12 1c1 5 7 7 7 14a7 7 0 0 1-14 0c0-3 2-5 3-7 1 1 2 2 2 4 2-3 3-6 2-11z" fill="#F0641E"/><path d="M12 12c1 2 3 3 3 6a3 3 0 0 1-6 0c0-2 2-3 3-6z" fill="#FFCB45"/></svg>';
  const STAR = '<svg viewBox="0 0 24 24"><path d="M12 1.500l3.200 6.900 7.500.9-5.500 5.200 1.400 7.500L12 18.300 5.400 22l1.400-7.500L1.300 9.300l7.500-.9z" fill="#F6B02E"/></svg>';

  const BY = '<p class="by">تصميم وبرمجة: نسيم سمارت لينك</p>';
  const V = {
    home() {
      const top = live().filter(p => p.popular), off = offers();
      return `<div class="hero"><div class="ph" role="img" aria-label="فطيرة جبنة سايحة"></div><div class="w tx"><h1>أهلاً وسهلاً بكم<span>في ${esc(M.settings.name)}</span></h1><div class="brush">اطلب الآن واستمتع بأشهى الفطائر</div><a class="btn" href="#menu">${svg('cart')}ابدأ الطلب</a></div><svg class="curve" viewBox="0 0 400 20" preserveAspectRatio="none"><path d="M0 20V14Q210 24 400 0V20z"/></svg></div>
      <div class="w"><div class="cats">${shownCats().map(c => `<a class="cat" href="#menu-${esc(c.id)}"><span class="im">${pic(c.img)}</span><span>${esc(c.name)}</span></a>`).join('')}</div>
      ${top.length ? head('الأكثر طلباً', FIRE, '#menu') + `<div class="grid">${top.map(card).join('')}</div>` : ''}
      ${off.length ? head('عروضنا المميزة', STAR) + off.map(o => `<div class="offer"><div class="o">${pic(o.img, o.title)}</div><div class="t"><h3>${esc(o.title)}</h3>${o.text ? `<p>${esc(o.text)}</p>` : ''}<div class="brush">${money(o.price)}</div><div class="buy" data-p="o:${esc(o.id)}"></div></div></div>`).join('') : ''}${BY}</div>`;
    },
    menu(cat) {
      const cs = shownCats(), on = cs.some(c => c.id === cat) ? cat : '';
      return `<div class="w"><div class="chips"><a href="#menu"${on ? '' : ' aria-current="true"'}>الكل</a>${cs.map(c => `<a href="#menu-${esc(c.id)}"${on === c.id ? ' aria-current="true"' : ''}>${esc(c.name)}</a>`).join('')}</div>
      ${cs.filter(c => !on || c.id === on).map(c => head(c.name, '') + `<div class="grid">${live().filter(p => p.cat === c.id).map(card).join('')}</div>`).join('') || `<div class="empty">${U.hat}القائمة فاضية هلق</div>`}</div>`;
    },
    orders() {
      const h = Store.ls.get('orders') || [];
      return `<div class="w page"><h2>طلباتي</h2>${h.length ? h.map((o, i) => `<div class="box"><p class="hint">${esc(new Date(o.t).toLocaleString('ar-SY-u-nu-latn', { dateStyle: 'medium', timeStyle: 'short' }))} · ${o.how === 'delivery' ? 'توصيل' : 'استلام من المطعم'}</p>${o.lines.map(l => `<div class="row"><span>${esc(l.name)} × ${l.q}</span><b>${money(l.sum)}</b></div>`).join('')}${o.total > sumOf(o) ? `<div class="row"><span>أجرة التوصيل</span><b>${money(o.total - sumOf(o))}</b></div>` : ''}<div class="row"><b>الإجمالي وقتها</b><b>${money(o.total)}</b></div><button class="btn light" data-again="${i}">اطلب نفس الطلب</button></div>`).join('') + '<p class="hint" style="margin-top:12px">الطلب بيوصل للمطعم بس إذا بعتته بواتساب. القائمة محفوظة على هالجهاز بس.</p>' : `<div class="empty">${U.hat}ما عندك طلبات لسا<a class="btn" href="#menu">شوف القائمة</a></div>`}</div>`;
    },
    info() {
      const s = M.settings, wiki = [...live(), ...shownCats(), ...offers()].some(o => o.img.includes('wikimedia'));
      return `<div class="w page"><h2>معلوماتنا</h2><div class="chef"><img src="img/chef.jpg" alt="صاحب ${esc(s.name)}"><div><h3>أهلاً فيك عند ${esc(s.name)}</h3><p>طازجة • شهية • جودة</p><p>نصلكم أينما كنتم</p></div></div><div class="box">${[['العنوان', s.address], ['أوقات الدوام', s.hours], ['الهاتف', s.phone]].filter(r => r[1]).map(r => `<div class="row"><span>${r[0]}</span><b dir="auto">${esc(r[1])}</b></div>`).join('')}
      <div class="links"><a class="btn wa" data-wa target="_blank" rel="noopener">${svg('wa')}راسلنا على واتساب</a>${s.phone ? `<a class="btn light" href="tel:${esc(s.phone.replace(/[^\d+]/g, ''))}">اتصل بالمطعم</a>` : ''}</div></div>
      ${BY.replace('</p>', wiki ? ' · <a href="photos.html">مصادر الصور</a></p>' : '</p>')}</div>`;
    }
  };
  const sumOf = o => o.lines.reduce((a, l) => a + l.sum, 0);
  let lastRoute = '';
  function route() {
    if (!M) return;
    let h = 'home', arg = ''; try { h = decodeURIComponent(location.hash.slice(1)) || 'home'; } catch { }
    if (h.startsWith('menu-')) { arg = h.slice(5); h = 'menu'; }
    if (!V[h]) h = 'home';
    $('view').innerHTML = V[h](arg);
    document.querySelectorAll('nav a').forEach(a => a.hash === '#' + h ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    document.querySelectorAll('[data-wa]').forEach(a => a.href = 'https://wa.me/' + U.wa(M.settings.whatsapp));
    if (lastRoute !== h + arg) scrollTo(0, 0);
    lastRoute = h + arg;
    document.querySelector('.chips [aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'center' });
    hydrate($('view')); sync();
  }
  function shell() {
    const s = M.settings;
    $('hName').textContent = document.title = s.name; $('hSlogan').textContent = s.slogan; $('hHat').innerHTML = U.hat;
    $('closed').hidden = s.open;
  }

  /* ---------- النوافذ (زر الرجوع بالموبايل بيسكّرها) ---------- */
  function open(d) { if (!d.open) { history.pushState({ dlg: 1 }, ''); d.showModal(); document.body.style.overflow = 'hidden'; } }
  const shut = () => { document.querySelectorAll('dialog[open]').forEach(d => d.close()); document.body.style.overflow = ''; };
  const close = () => history.state?.dlg ? history.back() : shut();
  addEventListener('popstate', () => { if (!history.state?.dlg) shut(); });
  document.querySelectorAll('dialog').forEach(d => {
    d.addEventListener('cancel', e => { e.preventDefault(); close(); });
    d.addEventListener('click', e => { if (e.target === d) close(); });
  });

  function openItem(id) {
    const p = live().find(p => p.id === id); if (!p) return;
    pick = { p: id, s: p.sizes[0]?.id || '', x: [], n: '', q: 1 };
    $('item').innerHTML = `<div class="big">${pic(p.img, p.name)}</div><button class="x fx" data-close aria-label="إغلاق">${svg('x')}</button>
    <div class="db"><h2 class="ti">${esc(p.name)}</h2>${p.desc ? `<p>${esc(p.desc)}</p>` : ''}
    ${p.sizes.length ? `<p class="lbl">اختار الحجم</p>${p.sizes.map((s, i) => `<label class="opt"><input type="radio" name="size" value="${esc(s.id)}"${i ? '' : ' checked'}>${esc(s.name)}<b>${money(s.price)}</b></label>`).join('')}` : ''}
    ${p.extras.length ? `<p class="lbl">إضافات (إذا بتحب)</p>${p.extras.map(x => `<label class="opt"><input type="checkbox" name="extra" value="${esc(x.id)}">${esc(x.name)}<b>${x.price ? '+' + money(x.price) : 'مجاناً'}</b></label>`).join('')}` : ''}
    <label class="f"><span>ملاحظة على هالصنف</span><input id="inote" maxlength="120" placeholder="مثلاً: محمّصة زيادة"></label></div>
    <div class="df foot"><div id="pq"></div><button class="btn" data-put></button></div>`;
    hydrate($('item')); paintPick(); open($('item')); $('item').scrollTop = 0;
  }
  function paintPick() {
    $('pq').innerHTML = stepper(pick.q, 'data-pq');
    $('item').querySelector('[data-put]').textContent = 'أضف · ' + money(line(pick).unit * pick.q);
  }

  /* ---------- نافذة السلة ---------- */
  function basket() {
    const b = $('basket'), top = b.scrollTop, s = M.settings;
    const hd = `<div class="dh"><h2>${sent ? 'طلبك جاهز بواتساب' : 'سلة الطلبات'}</h2><button class="x" data-close aria-label="إغلاق">${svg('x')}</button></div>`;
    if (sent) {
      b.innerHTML = hd + `<div class="db"><p style="font-size:18px;font-weight:800">إذا ضغطت إرسال بواتساب، طلبك وصل للمطعم. صحة وهنا!</p><p>حفظنا نسخة منه بـ«طلباتي».</p><div class="links"><button class="btn" data-close>تمام</button><a class="btn wa" target="_blank" rel="noopener" href="${esc(sent.link)}">${svg('wa')}ما بعتته؟ افتح واتساب مرة تانية</a><button class="btn light" data-back>ارجع عدّل الطلب</button></div></div>`; return;
    }
    if (!cart.length) { b.innerHTML = hd + `<div class="db empty">${U.hat}السلة فاضية<button class="btn" data-go="#menu">شوف القائمة</button></div>`; return; }
    const del = form.how === 'delivery';
    b.innerHTML = hd + `<div class="db">${cart.map((c, i) => { const l = line(c); return `<div class="li"><div class="im">${pic(l.img)}</div><div><h3>${esc(l.name)}</h3>${l.sub ? `<p>${esc(l.sub)}</p>` : ''}${l.note ? `<p>ملاحظة: ${esc(l.note)}</p>` : ''}<p>${money(l.unit)} للقطعة</p></div><div class="lr">${stepper(c.q, `data-i="${i}"`)}<button class="del" data-rm="${i}">حذف</button><b class="t">${money(l.unit * c.q)}</b></div></div>`; }).join('')}
      <p class="lbl">كيف بدك تستلم الطلب؟</p><div class="seg"><button data-how="delivery" aria-pressed="${del}">توصيل لعندي</button><button data-how="pickup" aria-pressed="${!del}">بستلم من المطعم</button></div>
      <label class="f"><span>الاسم</span><input data-f="name" maxlength="60" autocomplete="name" value="${esc(form.name)}">${tried && !form.name.trim() ? '<p class="err">اكتب اسمك لنعرف الطلب لمين</p>' : ''}</label>
      ${del ? `<label class="f"><span>عنوان التوصيل</span><textarea data-f="addr" maxlength="250" autocomplete="street-address" placeholder="الحي، الشارع، البناية، علامة قريبة">${esc(form.addr)}</textarea>${tried && !form.addr.trim() ? '<p class="err">اكتب العنوان لنقدر نوصّلك</p>' : ''}</label>` : ''}
      <label class="f"><span>رقم للتواصل (إذا غير رقم الواتساب)</span><input data-f="phone" type="tel" inputmode="tel" maxlength="20" dir="ltr" style="text-align:right" value="${esc(form.phone)}"></label>
      <label class="f"><span>ملاحظات الطلب</span><textarea data-f="note" maxlength="300" placeholder="أي شي بدك ياه ننتبهله">${esc(form.note)}</textarea></label></div>
      <div class="df">${del ? `<div class="row" style="border:0;padding:0 0 4px"><span>أجرة التوصيل</span><b>${s.fee ? money(s.fee) : 'بيحددها المطعم'}</b></div>` : ''}<div class="tot"><span>الإجمالي</span><span>${money(subtotal() + fee())}</span></div>
      <button class="btn wa" data-send${s.open ? '' : ' disabled'}>${svg('wa')}${s.open ? 'أرسل الطلب عبر واتساب' : 'المطعم مسكّر هلق'}</button></div>`;
    b.scrollTop = top; hydrate(b);
  }
  function message() {
    const del = form.how === 'delivery', L = '────────────', o = [`*طلب جديد - ${M.settings.name}*`, `*الاستلام:* ${del ? 'توصيل' : 'من المطعم'}`, `*الاسم:* ${form.name.trim()}`];
    if (del) o.push(`*العنوان:* ${form.addr.trim()}`);
    if (form.phone.trim()) o.push(`*رقم التواصل:* ${form.phone.trim()}`);
    o.push(L);
    cart.forEach((c, i) => { const l = line(c); o.push(`*${i + 1}. ${l.name}*`); if (l.sub) o.push(l.sub); if (l.note) o.push(`ملاحظة: ${l.note}`); o.push(`الكمية ${c.q} × ${money(l.unit)} = ${money(l.unit * c.q)}`); });
    o.push(L);
    if (del) o.push(`أجرة التوصيل: ${M.settings.fee ? money(M.settings.fee) : 'بيحددها المطعم'}`);
    o.push(`*الإجمالي: ${money(subtotal() + fee())}*`);
    if (form.note.trim()) o.push(`*ملاحظات:* ${form.note.trim()}`);
    return o.join('\n');
  }
  const waLink = () => `https://wa.me/${U.wa(M.settings.whatsapp)}?text=${encodeURIComponent(message())}`;
  window.AghaMessage = () => message(); // للفحص

  async function send() {
    tried = true;
    if (!form.name.trim() || (form.how === 'delivery' && !form.addr.trim())) {
      basket(); const e = $('basket').querySelector('.err'); e.scrollIntoView({ block: 'center' }); e.parentNode.querySelector('input,textarea').focus({ preventScroll: true }); return;
    }
    const link = waLink(), h = Store.ls.get('orders') || [];
    h.unshift({ t: Date.now(), how: form.how, total: subtotal() + fee(), cart, lines: cart.map(c => { const l = line(c); return { name: l.name, q: c.q, sum: l.unit * c.q }; }) });
    Store.ls.set('orders', h.slice(0, 20));
    // منفضّي السلة فوراً: الزبون بيرجع من واتساب وما بينتبه لزر تأكيد
    sent = { link, cart, note: form.note };
    cart = []; tried = false; form.note = ''; Store.ls.set('form', form);
    window.open(link, '_blank', 'noopener');
    sync(); basket(); $('basket').scrollTop = 0;
    if (location.hash === '#orders') route();
  }
  // الزبون رجع ليعدّل: منرجّع السلة ومنشيل النسخة من «طلباتي»
  function unsend() {
    cart = sent.cart.filter(line); form.note = sent.note; sent = null; Store.ls.set('form', form);
    Store.ls.set('orders', (Store.ls.get('orders') || []).slice(1));
    sync(); basket(); if (location.hash === '#orders') route();
  }
  function go(hash) { shut(); history.replaceState(null, '', hash); route(); }
  let tt; function toast(t) { $('toast').textContent = t; $('toast').classList.add('on'); clearTimeout(tt); tt = setTimeout(() => $('toast').classList.remove('on'), 1900); }

  document.addEventListener('click', e => {
    const t = e.target.closest('button,a'); if (!t || !M) return; const d = t.dataset;
    if ('cart' in d) { if (!$('basket').open) { sent = null; basket(); open($('basket')); $('basket').scrollTop = 0; wake(); } }
    else if ('close' in d) close();
    else if (d.open) openItem(d.open);
    else if (d.id) { change(plain(d.id), +d.d); if (d.d > 0) toast('انضاف للسلة'); }
    else if ('pq' in d) { pick.q = Math.max(1, pick.q + +d.d); paintPick(); }
    else if ('put' in d) { const { q, ...c } = pick; c.n = $('inote').value.trim(); change(c, q); close(); toast('انضاف للسلة'); }
    else if (d.i) { change(cart[d.i], +d.d); basket(); }
    else if (d.rm) { cart.splice(+d.rm, 1); sync(); basket(); }
    else if (d.how) { form.how = d.how; Store.ls.set('form', form); basket(); }
    else if ('send' in d) send();
    else if ('back' in d) unsend();
    else if (d.go) go(d.go);
    else if (d.again) { const o = Store.ls.get('orders')[d.again]; const ok = o.cart.filter(line); ok.forEach(({ q, ...c }) => change(c, q)); toast(ok.length === o.cart.length ? 'رجّعنا الطلب للسلة' : 'في أصناف ما عادت متوفرة'); }
  });
  $('basket').addEventListener('input', e => { const f = e.target.dataset.f; if (f) { form[f] = e.target.value; Store.ls.set('form', form); } });
  $('item').addEventListener('change', e => {
    if (e.target.name === 'size') pick.s = e.target.value;
    if (e.target.name === 'extra') pick.x = [...$('item').querySelectorAll('[name=extra]:checked')].map(i => i.value);
    paintPick();
  });
  addEventListener('hashchange', route);

  function use(m) { M = m; const n = cart.length; cart = cart.filter(line); if (cart.length < n) toast('شلنا من السلة أصناف ما عادت متوفرة'); shell(); route(); }
  let loadedAt = 0, loading = false;
  async function refresh() {
    const m = await Store.load(); loadedAt = Date.now(); prune(m);
    if (JSON.stringify(m) === JSON.stringify(M)) return;
    const before = M && cart.length ? subtotal() + fee() : null;
    use(m);
    if (before !== null && cart.length && subtotal() + fee() !== before) toast('تحدّثت الأسعار');
    if ($('basket').open) basket();
    if ($('item').open) { close(); toast('تحدّثت القائمة، اختار الصنف من جديد'); }
  }
  // الصفحة ضلت مفتوحة ورجعلها الزبون: منجيب الأسعار من جديد
  async function wake() {
    if (document.hidden || !M || loading || Date.now() - loadedAt < 3 * 60000) return;
    loading = true; try { await refresh(); } catch { } finally { loading = false; }
  }
  document.addEventListener('visibilitychange', wake); addEventListener('focus', wake); addEventListener('pageshow', wake);
  function prune(m) {
    if (!Store.cloud) return;
    const used = JSON.stringify(m);
    try { Object.keys(localStorage).filter(k => k.startsWith('agha.img.') && !used.includes('db:' + k.slice(9))).forEach(k => localStorage.removeItem(k)); } catch { }
  }
  async function start() {
    const c = Store.cached(); if (c) use(c);
    else $('view').innerHTML = `<div class="empty">${U.hat}عم نحضّر القائمة…</div>`;
    try { await refresh(); }
    catch { if (!M) { $('view').innerHTML = `<div class="empty">${U.hat}ما قدرنا نحمّل القائمة. تأكد من النت.<button class="btn" id="retry">جرّب مرة تانية</button></div>`; $('retry').onclick = start; } }
  }
  start();
})();
