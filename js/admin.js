(function(){
const $ = (s, r=document) => r.querySelector(s), $$ = (s, r=document) => [...r.querySelectorAll(s)];
const qp = new URLSearchParams(location.search);
let lang = qp.get('lang') || DB.get('lang', 'ar'), theme = qp.get('theme') || DB.get('theme', 'light'), tab = qp.get('tab') || 'dash';
let authed = sessionStorage.getItem('as_admin') === '1';
const AR = lang => lang === 'ar';
const D = {
 title:['لوحة الإدارة','Admin dashboard'], pass:['كلمة المرور','Password'], login:['دخول','Sign in'], bad:['كلمة مرور خاطئة','Wrong password'], out:['خروج','Sign out'],
 dash:['الرئيسية','Overview'], prods:['المنتجات','Products'], orders:['الطلبات','Orders'], reqs:['الخدمات','Services'],
 sOrders:['طلبات جديدة','New orders'], sRev:['إيرادات (غير ملغاة)','Revenue (not cancelled)'], sLow:['مخزون منخفض','Low stock'], sReq:['طلبات خدمة جديدة','New service requests'],
 add:['إضافة منتج','Add product'], edit:['تعديل','Edit'], del:['حذف','Delete'], save:['حفظ','Save'], cancel:['إلغاء','Cancel'], stock:['المخزون','Stock'], best:['الأكثر مبيعًا','Best seller'],
 nameAr:['الاسم بالعربي','Name (Arabic)'], nameEn:['الاسم بالإنجليزي','Name (English)'], price:['السعر (ج.م)','Price (EGP)'], brand:['الماركة','Brand'], cat:['القسم','Category'], kind:['شكل الصورة','Image style'], colour:['لون الصورة','Image colour'],
 cpu:['المعالج','Processor'], ram:['الرام (جيجا)','RAM (GB)'], storage:['التخزين (جيجا)','Storage (GB)'], screen:['الشاشة','Screen'], noOrders:['لا توجد طلبات بعد.','No orders yet.'], noReqs:['لا توجد طلبات خدمة بعد.','No service requests yet.'],
 pay:['الدفع','Payment'], payConf:['تأكيد الدفع من العميل','Customer payment confirmation'], approve:['اعتماد الدفع','Approve payment'], paid:['تم الدفع','Paid'], pending:['بانتظار الدفع','Awaiting payment'], review:['بانتظار المراجعة','To review'], codp:['عند الاستلام','On receipt'],
 st_new:['جديد','New'], st_confirmed:['مؤكد','Confirmed'], st_shipped:['خرج للتوصيل','Shipped'], st_delivered:['تم التسليم','Delivered'], st_cancelled:['ملغي','Cancelled'],
 rq_new:['جديد','New'], rq_progress:['قيد التنفيذ','In progress'], rq_done:['تم','Done'], lowS:['منخفض','Low'], outS:['نفد','Out'],
 t_win:['تسطيب ويندوز','Windows install'], t_game:['تسطيب ألعاب','Game install'], t_setup:['إعداد جهاز','Device setup'], t_repair:['صيانة','Repair'], t_support:['دعم فني','Tech support'],
 photo:['رابط/مسار الصورة (اختياري)','Photo path/URL (optional)'], warr:['الضمان (شهور)','Warranty (months)'], imgsN:['عدد صور المعرض (p-2, p-3...)','Gallery photo count (-2, -3...)'], dAr:['وصف عربي','Arabic description'], dEn:['وصف إنجليزي','English description'], demo:['البيانات محفوظة في هذا المتصفح (نسخة تجريبية بدون خادم).','Data is stored in this browser (demo without a server).'], reset:['استرجاع بيانات المنتجات الأصلية','Restore sample products'], export:['تصدير الطلبات CSV','Export orders CSV'],
 mode:['الاستلام','Fulfilment'], deliv:['توصيل','Delivery'], pickup:['من الفرع','Pickup'], confirmDel:['حذف هذا المنتج؟','Delete this product?'], saved:['تم الحفظ','Saved'], egp:['ج.م','EGP']
};
const t = k => (D[k] || TRK(k))[AR(lang) ? 0 : 1];
const TRK = k => [k,k];
const L = (a, e) => AR(lang) ? a : e;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money = n => `${EGP(n)} ${t('egp')}`;
const fmt = ts => new Date(ts).toLocaleString(AR(lang) ? 'ar-EG' : 'en-GB', { dateStyle:'medium', timeStyle:'short' });
const toast = m => { const e = $('#toast'); e.textContent = m; e.classList.add('show'); clearTimeout(toast.x); toast.x = setTimeout(() => e.classList.remove('show'), 1600); };
const svg = p => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const IC = { dash:'<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>', prods:'<rect x="3" y="4" width="18" height="14" rx="2"/><path d="M8 21h8M12 18v3"/>', orders:'<path d="M21 8l-9-5-9 5v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>', reqs:'<path d="M14.700 6.300a4 4 0 0 0-5.400 5l-6 6 2.400 2.400 6-6a4 4 0 0 0 5-5.400L14.500 10 12 7.500z"/>' };
const nm = p => AR(lang) ? p.ar : p.en;

function render(){
  document.documentElement.lang = lang; document.documentElement.dir = AR(lang) ? 'rtl' : 'ltr'; document.documentElement.dataset.theme = theme;
  document.title = t('title') + ' | ' + L('الأسواني', 'Al-Aswani');
  if(!authed){ $('#app').innerHTML = `<div class="login"><form class="card" id="lf"><img class="lm-l" src="img/logo-mark.svg" width="72" height="72" alt=""><img class="lm-d" src="img/logo-mark-dark.svg" width="72" height="72" alt=""><h1>${t('title')}</h1><label class="f"><span>${t('pass')}</span><input type="password" id="pw" autocomplete="current-password" required></label><button class="btn lg block">${t('login')}</button><p class="muted" style="margin-top:14px">${t('demo')}</p></form></div>`;
    $('#lf').onsubmit = e => { e.preventDefault(); if($('#pw').value === SHOP.adminPass){ authed = true; sessionStorage.setItem('as_admin','1'); render(); } else toast(t('bad')); }; return; }
  const orders = DB.orders(), reqs = DB.requests(), prods = DB.products();
  const nNew = orders.filter(o => o.status === 'new').length, nReq = reqs.filter(r => r.status === 'new').length;
  const tabs = [['dash'], ['prods'], ['orders', nNew], ['reqs', nReq]];
  $('#app').innerHTML = `<header class="a-top"><div class="top-row wrap"><a class="brand" href="index.html"><img class="lm-l" src="img/logo-mark.svg" width="38" height="38" alt=""><img class="lm-d" src="img/logo-mark-dark.svg" width="38" height="38" alt=""><span class="brand-t"><b>${L('الأسواني','Al-Aswani')}</b><small>${t('title')}</small></span></a>
    <nav class="a-tabs">${tabs.map(([k,n]) => `<button class="${tab===k?'on':''}" data-tab="${k}">${svg(IC[k])}<span>${t(k)}</span>${n ? `<i class="count">${n}</i>` : ''}</button>`).join('')}</nav>
    <div class="tools"><button class="icon-btn" id="bl">${L('EN','عربي')}</button><button class="icon-btn" id="bt">${theme === 'dark' ? '☀' : '☾'}</button><button class="icon-btn" id="bo">${t('out')}</button></div></div></header>
    <main class="wrap" id="v">${VIEWS[tab]({ orders, reqs, prods })}</main>`;
}
const stockPill = p => p.stock <= 0 ? `<span class="pill bad">${t('outS')}</span>` : p.stock <= 3 ? `<span class="pill warn">${t('lowS')}</span>` : '';
const VIEWS = {
 dash: ({ orders, reqs, prods }) => {
  const rev = orders.filter(o => o.status !== 'cancelled').reduce((a,o) => a + o.total, 0), low = prods.filter(p => p.stock <= 3).length;
  return `<div class="stats"><div class="card stat"><b>${orders.filter(o=>o.status==='new').length}</b><span>${t('sOrders')}</span></div><div class="card stat"><b>${money(rev)}</b><span>${t('sRev')}</span></div><div class="card stat warn"><b>${low}</b><span>${t('sLow')}</span></div><div class="card stat"><b>${reqs.filter(r=>r.status==='new').length}</b><span>${t('sReq')}</span></div></div>
  <h2>${t('sLow')}</h2><div class="list">${prods.filter(p => p.stock <= 3).map(prodRow).join('') || ''}</div>
  <div class="acts" style="margin:20px 0"><button class="btn ghost sm" data-a="export">${t('export')}</button><button class="btn ghost sm" data-a="reset">${t('reset')}</button></div><p class="muted">${t('demo')}</p>`; },
 prods: ({ prods }) => `<div class="a-head"><h1>${t('prods')} (${prods.length})</h1><button class="btn" data-a="new">+ ${t('add')}</button></div><div class="list">${prods.map(prodRow).join('')}</div>`,
 orders: ({ orders }) => `<div class="a-head"><h1>${t('orders')} (${orders.length})</h1></div><div class="list">${orders.map(orderRow).join('') || `<p class="empty card">${t('noOrders')}</p>`}</div>`,
 reqs: ({ reqs }) => `<div class="a-head"><h1>${t('reqs')} (${reqs.length})</h1></div><div class="list">${reqs.map(reqRow).join('') || `<p class="empty card">${t('noReqs')}</p>`}</div>`
};
function prodRow(p){
  return `<div class="card item"><div class="pimg-s">${imgTag(p, {small:true})}<div><b>${esc(nm(p))}</b><div class="muted">${esc(p.brand)} · ${money(p.price)} ${stockPill(p)}</div></div></div>
  <div class="acts"><div class="stk"><button data-a="stk" data-id="${p.id}" data-d="-1" aria-label="-">−</button><b>${p.stock}</b><button data-a="stk" data-id="${p.id}" data-d="1" aria-label="+">+</button></div>
  <button class="star ${p.best?'on':''}" data-a="best" data-id="${p.id}" title="${t('best')}" aria-label="${t('best')}">★</button><span style="flex:1"></span><button class="btn ghost sm" data-a="edit" data-id="${p.id}">${t('edit')}</button><button class="btn ghost sm" style="color:var(--bad)" data-a="del" data-id="${p.id}">${t('del')}</button></div></div>`;
}
function payState(o){ if(o.pay === 'cod') return `<span class="pill">${t('codp')}</span>`; if(o.payStatus === 'confirmed') return `<span class="pill ok">${t('paid')}</span>`; return o.payConfirm ? `<span class="pill warn">${t('review')}</span>` : `<span class="pill bad">${t('pending')}</span>`; }
function orderRow(o){
  const cls = { new:'warn', confirmed:'', shipped:'', delivered:'ok', cancelled:'bad' }[o.status];
  return `<div class="card item"><div class="r1"><div><b>${o.id}</b> <span class="pill ${cls}">${t('st_'+o.status)}</span><div class="muted">${fmt(o.ts)}</div></div><b>${money(o.total)}</b></div>
  <div class="det"><span><b>${esc(o.name)}</b> · <span dir="ltr">${esc(o.phone)}</span></span><span>${t('mode')}: ${o.mode==='pickup'?t('pickup'):t('deliv')}${o.addr ? ' · ' + esc(o.gov) + ' · ' + esc(o.addr) : ''}</span><span>${o.items.map(i => `${i.qty}× ${esc(i.name)}`).join('، ')}</span>
  <span>${t('pay')}: ${esc(PAY[o.pay][AR(lang)?'ar':'en'])} ${payState(o)}</span>${o.payConfirm ? `<span>${t('payConf')}: <b><bdi>${esc(o.payConfirm.from)}</bdi> · <bdi>${esc(o.payConfirm.ref)}</bdi> · ${money(o.payConfirm.amt)}</b></span>` : ''}${o.discount ? `<span>${AR(lang)?'خصم':'Discount'} (${esc(o.coupon)}): − ${money(o.discount)}</span>` : ''}${o.notes ? `<span>${esc(o.notes)}</span>` : ''}</div>
  <div class="acts"><select data-a="ost" data-id="${o.id}">${['new','confirmed','shipped','delivered','cancelled'].map(s => `<option value="${s}" ${o.status===s?'selected':''}>${t('st_'+s)}</option>`).join('')}</select><a class="btn ghost sm" target="_blank" rel="noopener" href="https://wa.me/20${esc(o.phone.replace(/^0/,''))}?text=${encodeURIComponent((AR(lang)?'بخصوص طلبك ':'About your order ')+o.id)}">WhatsApp</a>${o.pay !== 'cod' && o.payStatus !== 'confirmed' ? `<button class="btn sm" data-a="appr" data-id="${o.id}">${t('approve')}</button>` : ''}</div></div>`;
}
function reqRow(r){
  return `<div class="card item"><div class="r1"><div><b>${r.id}</b> <span class="pill">${t('t_'+r.type)}</span><div class="muted">${fmt(r.ts)}</div></div></div>
  <div class="det"><span><b>${esc(r.name)}</b> · <span dir="ltr">${esc(r.phone)}</span></span>${r.device ? `<span>${esc(r.device)}${r.ver ? ' · ' + esc(r.ver) : ''}</span>` : ''}<span>${esc(r.details)}</span></div>
  <div class="acts"><select data-a="rst" data-id="${r.id}">${['new','progress','done'].map(s => `<option value="${s}" ${r.status===s?'selected':''}>${t('rq_'+s)}</option>`).join('')}</select><a class="btn ghost sm" href="tel:${esc(r.phone)}">☎</a></div></div>`;
}
function openForm(id){
  const p = id ? DB.products().find(x => x.id === id) : { cat:'laptops', kind:'laptop', brand:'', ar:'', en:'', price:'', stock:1, best:false, color:'#1d4ed8', specs:{ cpu:'', ram:8, storage:256, screen:'15.6"' } };
  const o = (v, cur, l) => `<option value="${v}" ${v===cur?'selected':''}>${l}</option>`;
  const kinds = ['laptop','desktop','printer','mouse','keyboard','headset','ssd'];
  const m = document.createElement('div'); m.className = 'modal';
  m.innerHTML = `<form class="sheet" id="pf"><h2>${id ? t('edit') : t('add')}</h2>
  <div class="g2"><label class="f"><span>${t('nameAr')}</span><input name="ar" required value="${esc(p.ar)}"></label><label class="f"><span>${t('nameEn')}</span><input name="en" required value="${esc(p.en)}" dir="ltr"></label>
  <label class="f"><span>${t('cat')}</span><select name="cat">${Object.entries(CATS).map(([k,c]) => o(k,p.cat,c[AR(lang)?'ar':'en'])).join('')}</select></label><label class="f"><span>${t('brand')}</span><input name="brand" required value="${esc(p.brand)}"></label>
  <label class="f"><span>${t('price')}</span><input name="price" type="number" min="0" required value="${p.price}"></label><label class="f"><span>${t('stock')}</span><input name="stock" type="number" min="0" required value="${p.stock}"></label>
  <label class="f"><span>${t('kind')}</span><select name="kind">${kinds.map(k => o(k,p.kind,k)).join('')}</select></label><label class="f"><span>${t('colour')}</span><input name="color" type="color" value="${p.color}" style="padding:4px"></label>
  <label class="f"><span>${t('cpu')}</span><input name="cpu" value="${esc(p.specs.cpu||'')}" dir="ltr"></label><label class="f"><span>${t('screen')}</span><input name="screen" value="${esc(p.specs.screen||'')}" dir="ltr"></label>
  <label class="f"><span>${t('ram')}</span><input name="ram" type="number" min="0" value="${p.specs.ram||''}"></label><label class="f"><span>${t('storage')}</span><input name="storage" type="number" min="0" value="${p.specs.storage||''}"></label></div>
  <label class="f"><span>${t('photo')}</span><input name="photo" value="${esc(p.photo||'')}" dir="ltr" placeholder="img/products/${id||'new-id'}.jpg"></label><label class="f"><span>${t('warr')}</span><input name="warranty" type="number" min="0" value="${p.warranty||12}"></label><label class="f"><span>${t('imgsN')}</span><input name="imgs" type="number" min="1" max="8" value="${p.imgs||1}"></label><label class="f"><span>${t('dAr')}</span><textarea name="descAr" rows="2">${esc(p.descAr||'')}</textarea></label><label class="f"><span>${t('dEn')}</span><textarea name="descEn" rows="2" dir="ltr">${esc(p.descEn||'')}</textarea></label><label class="chk"><input type="checkbox" name="best" ${p.best?'checked':''}><span>${t('best')}</span></label>
  <div class="acts" style="margin-top:16px"><button class="btn">${t('save')}</button><button type="button" class="btn ghost" data-a="close">${t('cancel')}</button></div></form>`;
  document.body.appendChild(m);
  m.onclick = e => { if(e.target === m) m.remove(); };
  $('#pf').onsubmit = e => {
    e.preventDefault(); const f = e.target, all = DB.products();
    const specs = ['laptops','desktops'].includes(f.cat.value) ? { cpu:f.cpu.value, ram:+f.ram.value, storage:+f.storage.value, screen:f.cat.value === 'desktops' ? '-' : f.screen.value } : (p.specs && !['laptops','desktops'].includes(p.cat) ? p.specs : {});
    const rec = { id: id || 'p' + Date.now().toString(36), cat:f.cat.value, kind:f.kind.value, brand:f.brand.value.trim(), ar:f.ar.value.trim(), en:f.en.value.trim(), price:+f.price.value, stock:+f.stock.value, best:f.best.checked, color:f.color.value, specs, warranty:+f.warranty.value||12, imgs:+f.imgs.value||1, descAr:f.descAr.value.trim(), descEn:f.descEn.value.trim() };
    if(f.photo.value.trim()) rec.photo = f.photo.value.trim();
    if(id) all[all.findIndex(x => x.id === id)] = rec; else all.unshift(rec);
    DB.set('products', all); m.remove(); toast(t('saved')); render();
  };
}
document.addEventListener('click', e => {
  const tb = e.target.closest('[data-tab]'); if(tb){ tab = tb.dataset.tab; render(); return; }
  if(e.target.id === 'bl'){ lang = AR(lang) ? 'en' : 'ar'; DB.set('lang', lang); render(); return; }
  if(e.target.id === 'bt'){ theme = theme === 'dark' ? 'light' : 'dark'; DB.set('theme', theme); render(); return; }
  if(e.target.id === 'bo'){ sessionStorage.removeItem('as_admin'); authed = false; render(); return; }
  const a = e.target.closest('[data-a]'); if(!a || a.tagName === 'SELECT') return; const act = a.dataset.a, id = a.dataset.id;
  if(act === 'close') $('.modal')?.remove();
  else if(act === 'new') openForm(); else if(act === 'edit') openForm(id);
  else if(act === 'stk'){ const all = DB.products(), p = all.find(x => x.id === id); p.stock = Math.max(0, p.stock + +a.dataset.d); DB.set('products', all); render(); }
  else if(act === 'best'){ const all = DB.products(), p = all.find(x => x.id === id); p.best = !p.best; DB.set('products', all); render(); }
  else if(act === 'del'){ if(confirm(t('confirmDel'))){ DB.set('products', DB.products().filter(x => x.id !== id)); render(); } }
  else if(act === 'appr'){ const all = DB.orders(), o = all.find(x => x.id === id); o.payStatus = 'confirmed'; if(o.status === 'new') o.status = 'confirmed'; DB.set('orders', all); render(); }
  else if(act === 'reset'){ DB.set('products', SEED); render(); toast(t('saved')); }
  else if(act === 'export'){
    const rows = [['id','date','name','phone','mode','gov','address','payment','pay_status','status','total']].concat(DB.orders().map(o => [o.id, new Date(o.ts).toISOString(), o.name, o.phone, o.mode, o.gov, o.addr, o.pay, o.payStatus, o.status, o.total]));
    const csv = '\ufeff' + rows.map(r => r.map(c => `"${String(c).replace(/"/g,'""')}"`).join(',')).join('\n');
    const l = document.createElement('a'); l.href = URL.createObjectURL(new Blob([csv], { type:'text/csv' })); l.download = 'orders.csv'; l.click();
  }
});
document.addEventListener('change', e => {
  const a = e.target.dataset?.a;
  if(a === 'ost'){ const all = DB.orders(), o = all.find(x => x.id === e.target.dataset.id), nv = e.target.value;
    const prods = DB.products(); const adj = d => o.items.forEach(i => { const p = prods.find(x => x.id === i.id); if(p) p.stock = Math.max(0, p.stock + d * i.qty); });
    if(nv === 'cancelled' && o.status !== 'cancelled') adj(1); else if(o.status === 'cancelled' && nv !== 'cancelled') adj(-1);
    o.status = nv; DB.set('orders', all); DB.set('products', prods); render(); }
  if(a === 'rst'){ const all = DB.requests(); all.find(x => x.id === e.target.dataset.id).status = e.target.value; DB.set('requests', all); render(); }
});
render();
})();
