(function(){
const $ = (s, r=document) => r.querySelector(s), $$ = (s, r=document) => [...r.querySelectorAll(s)];
const qp = new URLSearchParams(location.search);
let lang = qp.get('lang') || DB.get('lang', 'ar');
let theme = qp.get('theme') || DB.get('theme', matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
let cart = DB.get('cart', []), wish = DB.get('wish', []), cmp = DB.get('cmp', []), couponCode = DB.get('coupon', '');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const F = { cat:'', brands:[], max:0, ram:'', storage:'', stock:false, sort:'best', q:'' };
const t = k => (TR[k] || [k,k])[lang === 'ar' ? 0 : 1];
const L = (ar, en) => lang === 'ar' ? ar : en;
const pname = p => lang === 'ar' ? p.ar : p.en;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money = n => `${EGP(n)} ${t('egp')}`;
const svg = (p, s=22, fill='none') => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="${fill}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${p}</svg>`;
const ico = {
  home:'<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>', shop:'<rect x="3" y="4" width="18" height="14" rx="2"/><path d="M8 21h8M12 18v3"/>',
  svc:'<path d="M14.7 6.3a4 4 0 0 0-5.400 5l-6 6 2.400 2.400 6-6a4 4 0 0 0 5-5.400L14.500 10 12 7.500z"/>', track:'<path d="M21 8l-9-5-9 5v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
  cart:'<circle cx="9" cy="20" r="1.500"/><circle cx="18" cy="20" r="1.500"/><path d="M2 3h3l2.700 12.400a2 2 0 0 0 2 1.600h7.700a2 2 0 0 0 2-1.500L21 7H6"/>',
  heart:'<path d="M20.800 4.600a5.500 5.500 0 0 0-7.800 0L12 5.700l-1-1.100a5.500 5.500 0 0 0-7.800 7.800l1 1.100L12 21.200l7.800-7.700 1-1.100a5.500 5.500 0 0 0 0-7.800z"/>',
  cmp:'<path d="M7 4v16M3 8l4-4 4 4M17 20V4M13 16l4 4 4-4"/>', x:'<path d="M18 6 6 18M6 6l12 12"/>', filter:'<path d="M3 5h18M6 12h12M10 19h4"/>', print:'<path d="M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
  truck:'<path d="M1 3h15v13H1zM16 8h4l3 3v5h-7z"/><circle cx="5.500" cy="18.500" r="2.500"/><circle cx="18.500" cy="18.500" r="2.500"/>', shield:'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>', search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.500-3.500"/>'
};
const NAV = [['/', 'home'], ['/shop', 'shop'], ['/services', 'services'], ['/support', 'support'], ['/track', 'track'], ['/warranty', 'warranty'], ['/faq', 'faq'], ['/contact', 'contact']];
const TABS = [['/', 'home', ico.home], ['/shop', 'shop', ico.shop], ['/services', 'services', ico.svc], ['/track', 'track', ico.track], ['/cart', 'cart', ico.cart]];
const VAL = { Mono:['أبيض وأسود','Mono'], Color:['ملون','Colour'], Yes:['نعم','Yes'], No:['لا','No'], Laser:['ليزر','Laser'], 'Ink tank':['خزان حبر','Ink tank'], Mouse:['ماوس','Mouse'], Keyboard:['كيبورد','Keyboard'], Headset:['سماعة','Headset'], SSD:['SSD','SSD'], Wireless:['لاسلكي','Wireless'], USB:['USB','USB'], SATA:['SATA','SATA'] };
const sval = (k, v) => k === 'ram' ? `${v} ${t('gb')}` : k === 'storage' ? (v >= 1000 ? v/1000 + ' TB' : `${v} ${t('gb')}`) : (VAL[v] ? VAL[v][lang==='ar'?0:1] : v);
const prod = id => DB.products().find(p => p.id === id);
const warrantyOf = p => p.warranty || WARRANTY_DEFAULT[p.cat] || 12;
const catName = k => CATS[k][lang==='ar'?'ar':'en'];
const save = () => { DB.set('cart', cart); DB.set('wish', wish); DB.set('cmp', cmp); DB.set('coupon', couponCode); };
const subtotalOf = () => cart.reduce((a,c) => a + (prod(c.id)?.price||0) * c.qty, 0);
function discountOf(sub){ const c = COUPONS[couponCode]; if(!c || sub < c.min) return 0; return Math.min(sub, c.type === 'pct' ? Math.round(sub * c.v / 100) : c.v); }
const feeFor = (net, mode) => (mode === 'pickup' || net === 0 || net >= FREE_SHIP) ? 0 : SHIP_FEE;
let credits = null;
const loadCredits = () => credits ? Promise.resolve(credits) : fetch(PHOTO_DIR + 'credits.json').then(r => r.json()).then(c => credits = c).catch(() => credits = {});

function applyChrome(){
  document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'; document.documentElement.dataset.theme = theme;
  $$('[data-i]').forEach(e => e.textContent = e.dataset.i === 'brandName' ? L(SHOP.nameAr, SHOP.nameEn) : t(e.dataset.i));
  $('#btnLang').textContent = t('lang'); $('#btnLang').setAttribute('aria-label', lang === 'ar' ? 'English' : 'العربية');
  $('#btnTheme').innerHTML = theme === 'dark' ? svg('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.900 4.900l1.400 1.400M17.700 17.700l1.400 1.400M2 12h2M20 12h2M4.900 19.100l1.400-1.400M17.700 6.300l1.400-1.400"/>') : svg('<path d="M21 12.800A9 9 0 1 1 11.200 3a7 7 0 0 0 9.800 9.800z"/>');
  $('#btnTheme').setAttribute('aria-label', theme === 'dark' ? L('الوضع الفاتح','Light mode') : L('الوضع الداكن','Dark mode'));
  $('#searchInput').placeholder = t('search'); $('#searchInput').setAttribute('aria-label', t('search'));
  $('#footAddr').textContent = L(SHOP.addrAr, SHOP.addrEn); $('#yr').textContent = new Date().getFullYear();
  $('#waFab').href = `https://wa.me/${SHOP.wa}?text=${encodeURIComponent(L('مرحبًا الأسواني، عندي استفسار', 'Hello Al-Aswani, I have a question'))}`;
  $('#waFab').setAttribute('aria-label', t('whatsapp')); $('#wishBtn').setAttribute('aria-label', t('wishlist')); $('.cart-btn').setAttribute('aria-label', t('cart'));
  $('.skip').textContent = t('skip');
  const cur = location.hash.replace('#','') || '/';
  const base = '/' + (cur.split('?')[0].split('/')[1] || '');
  $('#nav').innerHTML = NAV.map(([h,k]) => `<a href="#${h}" class="${base===h?'on':''}" ${base===h?'aria-current="page"':''}>${t(k)}</a>`).join('');
  $('#tabbar').innerHTML = TABS.map(([h,k,i]) => `<a href="#${h}" class="${base===h?'on':''}" ${base===h?'aria-current="page"':''}>${svg(i,22)}<span>${t(k)}</span>${k==='cart'?'<i class="count" id="cartCount2"></i>':''}</a>`).join('');
  const fl = ks => ks.map(k => { const n = NAV.find(x => x[1] === k); return `<a href="#${n[0]}">${t(k)}</a>`; }).join('');
  $('#footLinks').innerHTML = `<nav aria-label="${t('footShop')}"><h4>${t('footShop')}</h4>${fl(['shop','services','support'])}</nav><nav aria-label="${t('footHelp')}"><h4>${t('footHelp')}</h4>${fl(['track','warranty','faq','contact'])}</nav>`;
  $('#footSm').innerHTML = `<a href="#/credits">${t('credits')}</a><a href="admin.html">${t('admin')}</a>`;
  document.body.classList.toggle('on-product', base === '/product');
  updateCount();
}
function updateCount(){
  const n = cart.reduce((a,c) => a + c.qty, 0);
  $('#cartCount').textContent = n; $('#cartCount').hidden = !n;
  const c2 = $('#cartCount2'); if(c2){ c2.textContent = n; c2.hidden = !n; }
  $('#wishCount').textContent = wish.length; $('#wishCount').hidden = !wish.length;
  const bar = $('#cmpBar'); const onCmp = (location.hash || '').startsWith('#/compare');
  bar.hidden = !cmp.length || onCmp;
  bar.innerHTML = cmp.length ? `<span>${t('compare')} · <b>${cmp.length}</b>/3</span><a class="btn sm" href="#/compare">${t('cmpNow')}</a><button class="lnk-w" data-act="cmpClear">${t('clear')}</button>` : '';
}
function toast(msg){ const e = $('#toast'); e.textContent = msg; e.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('show'), 1800); }
const buzz = () => { try{ navigator.vibrate && navigator.vibrate(12); }catch(e){} };
function seo(title, desc){ document.title = `${title} | ${L(SHOP.nameAr, SHOP.nameEn)}`; if(desc) $('meta[name=description]').content = desc; }
function ld(id, obj){ let el = $('#' + id); if(!el){ el = document.createElement('script'); el.type = 'application/ld+json'; el.id = id; document.head.appendChild(el); } el.textContent = JSON.stringify(obj); }

/* ---------- components ---------- */
function card(p){
  const out = p.stock <= 0, w = wish.includes(p.id), c = cmp.includes(p.id);
  return `<article class="card prod reveal"><div class="pimg"><a href="#/product/${p.id}" tabindex="-1" aria-hidden="true">${imgTag(p, {alt: ''})}</a>${p.best ? `<span class="tag">${t('bestBadge')}</span>` : ''}${out ? `<span class="tag out">${t('out')}</span>` : ''}
    <div class="qa"><button class="qbtn ${w?'on':''}" data-act="wish" data-id="${p.id}" aria-pressed="${w}" aria-label="${w?t('inWish'):t('addWish')}">${svg(ico.heart,18,w?'currentColor':'none')}</button><button class="qbtn ${c?'on':''}" data-act="cmp" data-id="${p.id}" aria-pressed="${c}" aria-label="${t('addCmp')}">${svg(ico.cmp,18)}</button></div></div>
    <div class="pbody"><small class="muted">${esc(p.brand)} · ${catName(p.cat)}</small>
    <a href="#/product/${p.id}" class="pname">${esc(pname(p))}</a>
    <div class="prow"><b class="price">${money(p.price)}</b><button class="btn sm" data-act="add" data-id="${p.id}" ${out?'disabled':''}>${out ? t('out') : t('add')}</button></div></div></article>`;
}
const specRows = p => Object.entries(p.specs).filter(([k,v]) => v !== '-' && v !== '' && v != null).map(([k,v]) => [t(k), sval(k, v)]);
const field = (id, label, type='text', extra='') => `<label class="f"><span>${label}</span><input id="${id}" name="${id}" type="${type}" ${extra}></label>`;
const emptyState = (icon, title, text, cta) => `<div class="empty-s"><span class="eico">${svg(icon,40)}</span><h2>${title}</h2><p>${text}</p>${cta || ''}</div>`;
const skelCards = n => Array.from({length:n}, () => `<div class="card prod sk"><div class="sk-b" style="aspect-ratio:4/3"></div><div class="pbody"><i class="sk-b" style="height:12px;width:50%"></i><i class="sk-b" style="height:16px;width:90%"></i><i class="sk-b" style="height:38px;margin-top:8px"></i></div></div>`).join('');
const skel = name => name === 'product'
  ? `<div class="pd sk" style="margin-top:24px"><div class="sk-b" style="aspect-ratio:4/3;border-radius:16px"></div><div><i class="sk-b" style="height:14px;width:30%"></i><i class="sk-b" style="height:28px;width:80%;margin-top:12px"></i><i class="sk-b" style="height:34px;width:40%;margin-top:14px"></i><i class="sk-b" style="height:52px;margin-top:18px"></i><i class="sk-b" style="height:120px;margin-top:18px"></i></div></div>`
  : name === 'home' ? `<div class="sk-b" style="height:300px;border-radius:24px;margin-top:16px"></div><div class="grid sk" style="margin-top:28px">${skelCards(4)}</div>`
  : `<div class="sk-b" style="height:30px;width:40%;margin-top:22px"></div><div class="grid sk" style="margin-top:16px">${skelCards(6)}</div>`;

/* ---------- views ---------- */
const V = {};
V.home = () => {
  seo(L('لابتوب وكمبيوتر وطابعات وتسطيب ويندوز','Laptops, desktops, printers & Windows installation'), L('الأسواني: متجر كمبيوتر في مصر. لابتوبات وكمبيوترات وطابعات وإكسسوارات بضمان، وتسطيب ويندوز وألعاب.','Al-Aswani computer shop in Egypt: laptops, desktops, printers, accessories and Windows installation.'));
  const best = DB.products().filter(p => p.best).slice(0, 8);
  const rep = id => prod(id) || { id:'x', kind:'laptop', color:'#1d4ed8' };
  return `<section class="hero reveal"><div class="hero-t"><h1>${t('heroT')}</h1><p>${t('heroS')}</p>
    <div class="hero-cta"><a class="btn lg" href="#/shop">${t('shopNow')}</a><a class="btn lg ghost-w" href="#/services">${t('bookSvc')}</a></div></div>
    <div class="hero-art" aria-hidden="true">${imgTag(rep('p3'), {eager:true, sizes:'300px'})}<span class="h2">${imgTag(rep('p15'), {eager:true, sizes:'220px'})}</span></div></section>
  <section class="sec"><h2>${t('cats')}</h2><div class="cats">${Object.entries(CATS).map(([k,c]) => {
    const r = rep({laptops:'p3',desktops:'p8',printers:'p10',accessories:'p15'}[k]);
    return `<a class="cat reveal" href="#/shop?cat=${k}"><span class="pimg">${imgTag(r, {sizes:'(min-width:700px) 25vw, 50vw'})}</span><b>${catName(k)}</b></a>`; }).join('')}</div></section>
  <section class="sec"><div class="sec-h"><h2>${t('best')}</h2><a href="#/shop">${t('viewAll')}</a></div><div class="grid">${best.map(card).join('')}</div></section>
  <section class="sec svc-strip reveal"><div><h2>${t('svcT')}</h2><p>${t('svcS')}</p></div><a class="btn" href="#/services">${t('bookSvc')}</a></section>
  <section class="sec why">${[1,2,3].map(i => `<div class="why-i reveal"><span class="dot">${i}</span><b>${t('why'+i)}</b><p>${t('why'+i+'d')}</p></div>`).join('')}</section>
  <section class="sec cta reveal"><div><h2>${t('ctaT')}</h2><p>${t('ctaD')}</p></div><a class="btn wa" target="_blank" rel="noopener" href="https://wa.me/${SHOP.wa}">${t('whatsapp')}</a></section>`;
};
function filtered(){
  let l = DB.products();
  if(F.cat) l = l.filter(p => p.cat === F.cat);
  if(F.brands.length) l = l.filter(p => F.brands.includes(p.brand));
  if(F.max) l = l.filter(p => p.price <= F.max);
  if(F.ram) l = l.filter(p => p.specs.ram == F.ram);
  if(F.storage) l = l.filter(p => p.specs.storage == F.storage);
  if(F.stock) l = l.filter(p => p.stock > 0);
  if(F.q){ const q = F.q.toLowerCase(); l = l.filter(p => (p.ar + ' ' + p.en + ' ' + p.brand + ' ' + Object.values(p.specs).join(' ')).toLowerCase().includes(q)); }
  const s = { best:(a,b)=>(b.best-a.best)||(b.stock>0)-(a.stock>0), low:(a,b)=>a.price-b.price, high:(a,b)=>b.price-a.price }[F.sort];
  return l.sort(s);
}
V.shop = (_, params) => {
  if(params.has('cat')) F.cat = params.get('cat'); if(params.has('q')) F.q = params.get('q');
  seo(t('shop'), L('تصفح اللابتوبات والكمبيوترات والطابعات والإكسسوارات بالسعر والمواصفات.','Browse laptops, desktops, printers and accessories by price and specs.'));
  const all = DB.products(), pool = F.cat ? all.filter(p => p.cat === F.cat) : all;
  const brands = [...new Set(pool.map(p => p.brand))].sort(), maxP = Math.max(...pool.map(p => p.price));
  const showSpecs = ['laptops','desktops'].includes(F.cat);
  const rams = [...new Set(pool.map(p => p.specs.ram).filter(Boolean))].sort((a,b)=>a-b), sts = [...new Set(pool.map(p => p.specs.storage).filter(Boolean))].sort((a,b)=>a-b);
  const list = filtered();
  const opt = (v, cur, lab) => `<option value="${v}" ${String(cur)===String(v)?'selected':''}>${lab}</option>`;
  return `<h1 class="h1">${F.cat ? catName(F.cat) : t('shop')}${F.q ? ` <small class="muted">«${esc(F.q)}»</small>` : ''}</h1>
  <div class="chips" role="tablist">${[['',t('all')], ...Object.keys(CATS).map(k => [k, catName(k)])].map(([k,l]) => `<button class="chip ${F.cat===k?'on':''}" role="tab" aria-selected="${F.cat===k}" data-act="cat" data-v="${k}">${l}</button>`).join('')}</div>
  <div class="shop-bar"><button class="btn ghost" data-act="toggleF" aria-controls="filters">${svg(ico.filter,18)} ${t('filters')}</button><span class="muted" id="resCount" aria-live="polite">${list.length} ${t('results')}</span>
    <select id="fSort" aria-label="${t('sort')}">${opt('best',F.sort,t('sortBest'))}${opt('low',F.sort,t('sortLow'))}${opt('high',F.sort,t('sortHigh'))}</select></div>
  <div class="shop-l"><div class="sheet-ov" data-act="toggleF"></div><aside class="filters card" id="filters" aria-label="${t('filtersT')}"><div class="sheet-h"><b>${t('filtersT')}</b><button class="icon-btn" data-act="toggleF" aria-label="${t('close')}">${svg(ico.x,20)}</button></div><div class="sheet-b"><div class="fgroup"><b>${t('brand')}</b>${brands.map(b => `<label class="chk"><input type="checkbox" class="fb" value="${esc(b)}" ${F.brands.includes(b)?'checked':''}><span>${esc(b)}</span></label>`).join('')}</div>
    <div class="fgroup"><b>${t('price')}</b><input type="range" id="fMax" aria-label="${t('price')}" min="0" max="${maxP}" step="100" value="${F.max||maxP}"><div class="muted">${t('upTo')} <span id="fMaxV">${money(F.max||maxP)}</span></div></div>
    ${showSpecs ? `<div class="fgroup"><b>${t('ram')}</b><select id="fRam"><option value="">${t('anyv')}</option>${rams.map(r => opt(r,F.ram,r+' '+t('gb'))).join('')}</select></div><div class="fgroup"><b>${t('storage')}</b><select id="fSt"><option value="">${t('anyv')}</option>${sts.map(r => opt(r,F.storage,r>=1000?r/1000+' TB':r+' '+t('gb'))).join('')}</select></div>` : ''}
    <label class="chk"><input type="checkbox" id="fStock" ${F.stock?'checked':''}><span>${t('onlyStock')}</span></label><button class="btn ghost sm" data-act="resetF">${t('reset')}</button></div>
    <div class="sheet-f"><button class="btn lg block" data-act="toggleF" id="sheetShow">${t('showResults')} (${list.length})</button></div></aside>
  <div class="grid" id="shopGrid">${list.length ? list.map(card).join('') : emptyState(ico.search, t('none'), L('جرّب تغيير التصفية أو البحث بكلمة أخرى.','Try changing the filters or searching another word.'), `<button class="btn" data-act="resetF">${t('reset')}</button>`)}</div></div>`;
};
const recentIds = () => DB.get('recent', []);
V.product = ([id]) => {
  const p = prod(id); if(!p) return V.nf();
  seo(pname(p), `${pname(p)} - ${money(p.price)}`);
  DB.set('recent', [id, ...recentIds().filter(x => x !== id)].slice(0, 8));
  ld('ld-prod', { '@context':'https://schema.org', '@type':'Product', name:pname(p), brand:{'@type':'Brand',name:p.brand}, description:L(p.descAr||'',p.descEn||''), offers:{'@type':'Offer', priceCurrency:'EGP', price:p.price, availability: p.stock>0?'https://schema.org/InStock':'https://schema.org/OutOfStock'} });
  const rel = DB.products().filter(x => x.cat === p.cat && x.id !== p.id).slice(0, 4);
  const rec = recentIds().filter(x => x !== id).map(prod).filter(Boolean).slice(0, 4);
  const list = photoList(p), w = wish.includes(p.id), c = cmp.includes(p.id), out = p.stock <= 0, wm = warrantyOf(p);
  const specs = [[t('category'), catName(p.cat)], [t('brand'), p.brand], ...specRows(p), [t('warrantyL'), `${wm} ${t('months')}`], [t('sku'), p.id.toUpperCase()]];
  return `<nav class="crumbs" aria-label="breadcrumb"><a href="#/">${t('home')}</a><span>/</span><a href="#/shop?cat=${p.cat}">${catName(p.cat)}</a><span>/</span><b>${esc(pname(p))}</b></nav>
  <div class="pd"><div class="gal"><div class="gal-main" id="galMain" tabindex="0" aria-label="${esc(pname(p))}">${list.map((src,i) => `<button class="slide" data-act="zoom" data-idx="${i}" aria-label="${t('viewPhoto')} ${i+1}/${list.length}">${imgTag(p, {src, alt: i ? '' : pname(p), eager:i===0, sizes:'(min-width:700px) 50vw, 100vw'})}</button>`).join('')}${p.best?`<span class="tag">${t('bestBadge')}</span>`:''}</div>
    ${list.length > 1 ? `<div class="thumbs">${list.map((src,i) => `<button class="th ${i===0?'on':''}" data-act="thumb" data-idx="${i}" aria-label="${t('photoOf')} ${i+1}">${imgTag(p, {src, alt:'', small:true})}</button>`).join('')}</div>` : ''}
    <p class="gal-cap muted" id="galCap">${t('photoNote')}</p></div>
  <div class="pd-info"><small class="muted">${esc(p.brand)} · ${catName(p.cat)}</small><h1>${esc(pname(p))}</h1><div class="price big">${money(p.price)}</div>
  <div class="stock-row"><span class="stock ${out?'no':p.stock<=5?'low':'ok'}">${out ? t('out') : p.stock <= 5 ? `${t('stockLow')} · ${p.stock} ${t('left')}` : t('inStock')}</span><span class="wchip">${svg(ico.shield,16)} ${t('warrantyL')} ${wm} ${t('months')}</span></div>
  ${(p.descAr||p.descEn) ? `<p class="desc">${L(p.descAr, p.descEn)}</p>` : ''}
  <div class="buy-row" id="buyRow"><button class="btn lg grow" data-act="add" data-id="${p.id}" ${out?'disabled':''}>${out ? t('out') : t('add')}</button><button class="icon-btn lg-i ${w?'on':''}" data-act="wish" data-id="${p.id}" aria-pressed="${w}" aria-label="${w?t('inWish'):t('addWish')}">${svg(ico.heart,22,w?'currentColor':'none')}</button><button class="icon-btn lg-i ${c?'on':''}" data-act="cmp" data-id="${p.id}" aria-pressed="${c}" aria-label="${t('addCmp')}">${svg(ico.cmp,22)}</button></div>
  <a class="btn ghost block" target="_blank" rel="noopener" href="https://wa.me/${SHOP.wa}?text=${encodeURIComponent(pname(p))}">${t('askWa')}</a>
  <div class="info-boxes"><div class="ibox">${svg(ico.truck,22)}<div><b>${t('inBox')}</b><p>${t('delivNote')}</p><p>${t('payNote2')}</p></div></div><div class="ibox">${svg(ico.shield,22)}<div><b>${t('w3')}</b><p>${t('retNote')} <a href="#/warranty">${t('warranty')}</a></p></div></div></div>
  <h3>${t('specsAll')}</h3><table class="specs"><tbody>${specs.map(([k,v]) => `<tr><th scope="row">${k}</th><td><bdi>${esc(v)}</bdi></td></tr>`).join('')}</tbody></table></div></div>
  ${rel.length ? `<section class="sec"><h2>${t('related')}</h2><div class="grid">${rel.map(card).join('')}</div></section>` : ''}
  ${rec.length ? `<section class="sec"><h2>${t('recent')}</h2><div class="grid">${rec.map(card).join('')}</div></section>` : ''}
  <div class="sticky-buy" id="stickyBuy"><div><small class="muted">${esc(pname(p))}</small><b class="price">${money(p.price)}</b></div><button class="btn" data-act="add" data-id="${p.id}" ${out?'disabled':''}>${out ? t('out') : t('add')}</button></div>`;
};
V.cart = () => {
  seo(t('cart'));
  if(!cart.length) return `<h1 class="h1">${t('cart')}</h1>${emptyState(ico.cart, t('cartEmpty'), t('cartEmptyD'), `<a class="btn lg" href="#/shop">${t('shopNow')}</a>`)}`;
  const sub = subtotalOf(), disc = discountOf(sub), net = sub - disc, fee = feeFor(net, 'delivery');
  const left = Math.max(0, FREE_SHIP - net), pct = Math.min(100, Math.round(net / FREE_SHIP * 100));
  const cinfo = couponCode && COUPONS[couponCode];
  return `<h1 class="h1">${t('cart')}</h1><div class="cart-l"><div class="lines">${cart.map(c => { const p = prod(c.id); if(!p) return ''; return `<div class="line card"><a href="#/product/${p.id}" class="lim">${imgTag(p, {small:true, sizes:'84px'})}</a><div class="li"><a href="#/product/${p.id}"><b>${esc(pname(p))}</b></a><div class="muted">${money(p.price)}</div>
    <div class="qty"><button data-act="dec" data-id="${p.id}" aria-label="−">−</button><span aria-live="polite">${c.qty}</span><button data-act="inc" data-id="${p.id}" aria-label="+">+</button><button class="lnk" data-act="rm" data-id="${p.id}">${t('remove')}</button></div></div><b class="lt">${money(p.price*c.qty)}</b></div>`; }).join('')}</div>
  <aside class="sum card"><div class="ship"><p>${left ? `${t('freeShipLeft')}: <b>${money(left)}</b>` : `✓ ${t('freeShipOk')}`}</p><div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><i style="width:${pct}%"></i></div></div>
  <form id="cpForm" class="cp"><label class="f"><span>${t('coupon')}</span><div class="cp-row"><input id="cpIn" value="${esc(couponCode)}" autocomplete="off" dir="ltr" placeholder="ASWANI10"><button class="btn sm">${t('apply')}</button></div></label>${cinfo ? `<p class="ok-note">✓ ${t('couponOk')}: ${L(cinfo.ar, cinfo.en)}</p>` : ''}</form>
  <div class="row"><span>${t('subtotal')}</span><b>${money(sub)}</b></div>${disc ? `<div class="row ok-note"><span>${t('discount')}</span><b>− ${money(disc)}</b></div>` : ''}<div class="row"><span>${t('delivery')}</span><b>${fee?money(fee):t('free')}</b></div><div class="row tot"><span>${t('total')}</span><b>${money(net + fee)}</b></div><a class="btn lg block" href="#/checkout">${t('checkout')}</a></aside></div>`;
};
V.checkout = () => {
  seo(t('checkout'));
  if(!cart.length) return V.cart();
  return `<h1 class="h1">${t('checkout')}</h1><form id="coForm" class="co-l" novalidate><div class="card pad">
    ${field('name', t('name'), 'text', 'required autocomplete="name"')}${field('phone', t('phone'), 'tel', 'required inputmode="tel" pattern="01[0-9]{9}" placeholder="01XXXXXXXXX" autocomplete="tel"')}
    <div class="seg" role="radiogroup"><label><input type="radio" name="mode" value="delivery" checked><span>${t('deliv')}</span></label><label><input type="radio" name="mode" value="pickup"><span>${t('pickup')}</span></label></div>
    <div id="addrBox"><label class="f"><span>${t('gov')}</span><select id="gov">${GOVS.map(g => `<option value="${g[1]}">${L(g[0],g[1])}</option>`).join('')}</select></label>${field('addr', t('addr'), 'text', 'autocomplete="street-address"')}</div>
    <label class="f"><span>${t('notes')}</span><textarea id="notes" rows="2"></textarea></label></div>
  <div class="card pad"><h3>${t('payMethod')}</h3><p class="muted">${t('payNote')}</p><div class="pays">${Object.entries(PAY).map(([k,m],i) => `<label class="pay"><input type="radio" name="pay" value="${k}" ${i===0?'checked':''}><span>${L(m.ar,m.en)}</span></label>`).join('')}</div><div id="payInfo" class="payinfo"></div></div>
  <aside class="sum card" id="coSum"></aside></form>`;
};
function payInfoHtml(k){
  const m = PAY[k]; if(k === 'cod') return `<p>${t('codNote')}</p>`;
  return `<p>${t('sendTo')} <b>${L(m.ar,m.en)}</b></p><div class="acc"><span>${t('accNum')}</span><b dir="ltr" id="accNum">${m.num}</b><button type="button" class="btn sm ghost" data-act="copy" data-v="${m.num}">${L('نسخ','Copy')}</button></div>`;
}
function confirmForm(o){
  if(o.pay === 'cod') return `<p class="note">${t('payCod')}</p>`;
  if(o.payStatus === 'confirmed') return `<p class="ok-note">✓ ${t('payOk')}</p>`;
  if(o.payConfirm) return `<p class="note">${t('payReview')}</p>`;
  return `<form class="payc" data-oid="${o.id}"><h3>${t('confirmPay')}</h3><div class="muted">${payInfoHtml(o.pay).replace(/<button.*?<\/button>/,'')}</div>${field('pcFrom', t('payFrom'), 'tel', 'required')}${field('pcRef', t('payRef'), 'text', 'required')}${field('pcAmt', t('payAmt'), 'number', `required value="${o.total}"`)}<button class="btn block">${t('sendConfirm')}</button></form>`;
}
V.done = ([id]) => {
  const o = DB.orders().find(x => x.id === id); if(!o) return V.nf();
  seo(t('orderDone'));
  const msg = `${L('طلب جديد','New order')} ${o.id}\n${o.items.map(i => `${i.qty}× ${i.name}`).join('\n')}\n${t('total')}: ${money(o.total)}`;
  const pm = PAY[o.pay];
  return `<div class="done card pad no-print"><div class="check" aria-hidden="true">✓</div><h1>${t('orderDone')}</h1><p>${t('orderNo')}: <b class="ono">${o.id}</b></p><p class="muted">${t('keepNo')}</p><div class="confirm-box">${confirmForm(o)}</div>
  <div class="next"><b>${t('next1')}</b><ol><li>${t('n1')}</li><li>${t('n2')}</li><li>${t('n3')}</li></ol></div>
  <div class="hero-cta"><a class="btn wa" target="_blank" rel="noopener" href="https://wa.me/${SHOP.wa}?text=${encodeURIComponent(msg)}">${t('sendWa')}</a><a class="btn ghost" href="#/track?o=${o.id}&p=${o.phone}">${t('trackT')}</a></div></div>
  <section class="receipt card pad" aria-label="${t('receipt')}"><div class="rc-h"><div class="rc-brand"><img class="lm-l" src="img/logo-mark.svg" width="40" height="40" alt=""><img class="lm-d" src="img/logo-mark-dark.svg" width="40" height="40" alt=""><div><b>${L(SHOP.nameAr, SHOP.nameEn)}</b><small class="muted">${L(SHOP.addrAr, SHOP.addrEn)}</small></div></div><div class="rc-id"><b>${t('receipt')}</b><span class="ono">${o.id}</span></div></div>
  <dl class="rc-meta"><div><dt>${t('date')}</dt><dd>${new Date(o.ts).toLocaleString(lang==='ar'?'ar-EG':'en-GB')}</dd></div><div><dt>${t('customer')}</dt><dd>${esc(o.name)} · <bdi>${esc(o.phone)}</bdi></dd></div><div><dt>${t('delivery')}</dt><dd>${o.mode==='pickup'?t('pickup'):esc(o.gov + ' · ' + o.addr)}</dd></div><div><dt>${t('pay')}</dt><dd>${L(pm.ar,pm.en)}</dd></div></dl>
  <table class="rc-t"><thead><tr><th>${t('item')}</th><th>${t('qty')}</th><th>${t('unit')}</th><th>${t('total')}</th></tr></thead><tbody>${o.items.map(i => `<tr><td>${esc(i.name)}</td><td>${i.qty}</td><td>${money(i.price)}</td><td>${money(i.price*i.qty)}</td></tr>`).join('')}</tbody></table>
  <div class="rc-sum"><div class="row"><span>${t('subtotal')}</span><b>${money(o.sub)}</b></div>${o.discount ? `<div class="row"><span>${t('discount')} (${esc(o.coupon)})</span><b>− ${money(o.discount)}</b></div>` : ''}<div class="row"><span>${t('delivery')}</span><b>${o.fee ? money(o.fee) : t('free')}</b></div><div class="row tot"><span>${t('totalPaid')}</span><b>${money(o.total)}</b></div></div>
  <p class="muted rc-f">${t('thanks')} · ${SHOP.phone}</p><div class="no-print"><button class="btn ghost" data-act="print">${svg(ico.print,18)} ${t('print')}</button></div></section>`;
};
const STEPS = ['new','confirmed','shipped','delivered'];
V.track = (_, params) => {
  seo(t('trackT'));
  const oid = params.get('o') || '', ph = params.get('p') || '';
  let o = null; const searched = !!oid;
  if(oid){ const known = DB.orders().find(x => x.id.toLowerCase() === oid.toLowerCase().trim()); if(known && known.phone === ph.trim()) o = known; }
  const timeline = o ? (o.status === 'cancelled' ? `<p class="note bad">${t('st_cancelled')}</p>` : `<ol class="tl">${STEPS.map((s,i) => `<li class="${STEPS.indexOf(o.status) >= i ? 'on' : ''}"><i></i><span>${t('st_'+s)}</span></li>`).join('')}</ol>`) : '';
  return `<h1 class="h1">${t('trackT')}</h1><div class="card pad narrow"><form id="trForm">${field('tro', t('orderNo'), 'text', `required placeholder="AS-123456" value="${esc(oid)}"`)}${field('trp', t('phone'), 'tel', `required inputmode="tel" placeholder="01XXXXXXXXX" value="${esc(ph)}"`)}<button class="btn block">${t('trackBtn')}</button></form></div>
  ${o ? `<div class="card pad narrow res"><p>${t('orderNo')}: <b class="ono">${o.id}</b></p><p class="muted">${new Date(o.ts).toLocaleString(lang==='ar'?'ar-EG':'en-GB')} · ${money(o.total)}</p>${timeline}<ul class="items">${o.items.map(i => `<li>${i.qty}× ${esc(i.name)}</li>`).join('')}</ul><div class="confirm-box">${confirmForm(o)}</div><a class="btn ghost sm" href="#/done/${o.id}">${t('receipt')}</a></div>` : (searched ? `<div class="narrow"><p class="note bad">${t('notFound')}</p></div>` : `<p class="empty-s muted narrow">${t('trackEmpty')}</p>`)}`;
};
function svcForm(types, def){
  return `<form id="rqForm" class="card pad narrow"><h3>${t('reqT')}</h3>
  <label class="f"><span>${t('svcType')}</span><select id="rqType">${types.map(k => `<option value="${k}" ${k===def?'selected':''}>${t('t_'+k)}</option>`).join('')}</select></label>
  <label class="f" id="verBox"><span>${t('ver')}</span><select id="rqVer"><option>Windows 11</option><option>Windows 10</option><option>Windows 8.1</option><option>Windows 7</option></select></label>
  ${field('rqName', t('name'), 'text', 'required')}${field('rqPhone', t('phone'), 'tel', 'required inputmode="tel" pattern="01[0-9]{9}" placeholder="01XXXXXXXXX"')}${field('rqDev', t('device'), 'text', 'placeholder="Lenovo / HP / Dell..."')}
  <label class="f"><span>${t('details')}</span><textarea id="rqDet" rows="3" required></textarea></label>
  <label class="chk lic" id="licBox"><input type="checkbox" id="rqLic" required><span>${t('licNote')}</span></label><button class="btn lg block">${t('submit')}</button></form>`;
}
V.services = (_, params) => {
  seo(t('svcT'), L('تسطيب ويندوز 7 إلى 11 وتسطيب الألعاب وإعداد الجهاز بترخيصك الخاص.','Windows 7 to 11 and game installation, device setup, using your own licence.'));
  const svcs = [['win','winT','winD','M3 5l8-1v8H3zM13 3.500l8-1.500V12h-8zM3 13h8v8l-8-1zM13 13h8v9l-8-1.500z'], ['game','gameT','gameD','M6 11h4M8 9v4M15 12h.01M18 10h.01M17.300 5H6.700a4 4 0 0 0-3.900 3.200l-1.300 6A3 3 0 0 0 4.400 18c1 0 1.700-.5 2.300-1.300L8 15h8l1.300 1.700c.6.800 1.300 1.300 2.300 1.300a3 3 0 0 0 2.900-3.800l-1.300-6A4 4 0 0 0 17.300 5z'], ['setup','setupT','setupD','M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.400 15a1.700 1.700 0 0 0 .3 1.800l.1.100a2 2 0 1 1-2.800 2.800l-.1-.1a1.700 1.700 0 0 0-1.800-.3 1.700 1.700 0 0 0-1 1.500V21a2 2 0 1 1-4 0v-.1a1.700 1.700 0 0 0-1.100-1.500 1.700 1.700 0 0 0-1.800.3l-.1.1a2 2 0 1 1-2.800-2.800l.1-.1a1.700 1.700 0 0 0 .3-1.800 1.700 1.700 0 0 0-1.500-1H3a2 2 0 1 1 0-4h.1a1.700 1.700 0 0 0 1.500-1.100 1.700 1.700 0 0 0-.3-1.800l-.1-.1a2 2 0 1 1 2.800-2.800l.1.1a1.700 1.700 0 0 0 1.800.3H9a1.700 1.700 0 0 0 1-1.500V3a2 2 0 1 1 4 0v.1a1.700 1.700 0 0 0 1 1.500 1.700 1.700 0 0 0 1.800-.3l.1-.1a2 2 0 1 1 2.800 2.800l-.1.100a1.700 1.700 0 0 0-.3 1.800V9a1.700 1.700 0 0 0 1.500 1H21a2 2 0 1 1 0 4h-.1a1.700 1.700 0 0 0-1.500 1z']];
  return `<h1 class="h1">${t('svcT')}</h1><p class="lead">${t('svcS')}</p><div class="svcs">${svcs.map(s => `<div class="card pad svc reveal"><span class="sico">${svg(`<path d="${s[3]}"/>`,26)}</span><h3>${t(s[1])}</h3><p>${t(s[2])}</p></div>`).join('')}</div>
  <div class="policy reveal"><b>${t('policyT')}</b><p>${t('policy')}</p></div>${svcForm(['win','game','setup'], params.get('t') || 'win')}`;
};
V.support = () => { seo(t('supT')); return `<h1 class="h1">${t('supT')}</h1><p class="lead">${t('supS')}</p>${svcForm(['repair','support'], 'repair')}`; };
V.warranty = () => { seo(t('warT')); return `<h1 class="h1">${t('warT')}</h1><div class="svcs">${[1,2,3,4].map(i => `<div class="card pad reveal"><h3>${t('w'+i)}</h3><p>${t('w'+i+'d')}</p></div>`).join('')}</div><p class="muted">${t('warNote')}</p>`; };
V.faq = () => {
  seo(t('faqT'));
  ld('ld-faq', { '@context':'https://schema.org', '@type':'FAQPage', mainEntity:[1,2,3,4,5,6,7,8].map(i => ({ '@type':'Question', name:t('q'+i), acceptedAnswer:{ '@type':'Answer', text:t('a'+i) } })) });
  return `<h1 class="h1">${t('faqT')}</h1><div class="faq">${[1,2,3,4,5,6,7,8].map(i => `<details class="card"><summary>${t('q'+i)}</summary><p>${t('a'+i)}</p></details>`).join('')}</div><div class="cta card pad" style="margin-top:20px;display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap"><b>${t('needHelp')}</b><a class="btn wa" target="_blank" rel="noopener" href="https://wa.me/${SHOP.wa}">${t('whatsapp')}</a></div>`;
};
V.wishlist = () => {
  seo(t('wishlist'));
  const l = wish.map(prod).filter(Boolean);
  return `<h1 class="h1">${t('wishlist')}</h1>${l.length ? `<div class="grid">${l.map(card).join('')}</div>` : emptyState(ico.heart, t('wishEmpty'), t('wishEmptyD'), `<a class="btn lg" href="#/shop">${t('shopNow')}</a>`)}`;
};
V.compare = () => {
  seo(t('compare'));
  const l = cmp.map(prod).filter(Boolean);
  if(!l.length) return `<h1 class="h1">${t('compare')}</h1>${emptyState(ico.cmp, t('cmpEmpty'), t('cmpEmptyD'), `<a class="btn lg" href="#/shop">${t('shopNow')}</a>`)}`;
  const keys = [...new Set(l.flatMap(p => Object.keys(p.specs).filter(k => p.specs[k] !== '-')))];
  return `<h1 class="h1">${t('compare')}</h1><div class="cmp-wrap"><table class="cmp"><thead><tr><th></th>${l.map(p => `<td><a href="#/product/${p.id}" class="cmp-i">${imgTag(p,{small:true,sizes:'160px'})}<b>${esc(pname(p))}</b></a><button class="lnk" data-act="cmp" data-id="${p.id}">${t('remove')}</button></td>`).join('')}</tr></thead><tbody>
  <tr><th scope="row">${t('price')}</th>${l.map(p => `<td><b class="price">${money(p.price)}</b></td>`).join('')}</tr><tr><th scope="row">${t('brand')}</th>${l.map(p => `<td>${esc(p.brand)}</td>`).join('')}</tr>
  ${keys.map(k => `<tr><th scope="row">${t(k)}</th>${l.map(p => `<td>${p.specs[k] != null && p.specs[k] !== '-' ? esc(sval(k, p.specs[k])) : '—'}</td>`).join('')}</tr>`).join('')}
  <tr><th scope="row">${t('warrantyL')}</th>${l.map(p => `<td>${warrantyOf(p)} ${t('months')}</td>`).join('')}</tr><tr><th scope="row">${t('stock') || ''}</th>${l.map(p => `<td>${p.stock > 0 ? t('inStock') : t('out')}</td>`).join('')}</tr>
  <tr><th></th>${l.map(p => `<td><button class="btn sm" data-act="add" data-id="${p.id}" ${p.stock<=0?'disabled':''}>${t('add')}</button></td>`).join('')}</tr></tbody></table></div><button class="btn ghost sm" style="margin-top:12px" data-act="cmpClear">${t('clear')}</button>`;
};
V.contact = () => {
  seo(t('conT'));
  const b = 0.01, bbox = [SHOP.lng-b, SHOP.lat-b, SHOP.lng+b, SHOP.lat+b].join('%2C');
  return `<h1 class="h1">${t('conT')}</h1><div class="con-l"><div class="card pad"><div class="ci"><b>${t('address')}</b><p>${L(SHOP.addrAr, SHOP.addrEn)}</p></div><div class="ci"><b>${t('hours')}</b><p>${L(SHOP.hoursAr, SHOP.hoursEn)}</p></div><div class="ci"><b>${t('phone')}</b><p dir="ltr" class="ltr-s">${SHOP.phone}</p></div>
  <div class="hero-cta"><a class="btn" href="tel:${SHOP.phone}">${t('call')}</a><a class="btn wa" target="_blank" rel="noopener" href="https://wa.me/${SHOP.wa}">${t('whatsapp')}</a></div></div>
  <div class="card map"><iframe title="${t('openMap')}" src="https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${SHOP.lat}%2C${SHOP.lng}"></iframe><a class="btn sm ghost" target="_blank" rel="noopener" href="https://www.google.com/maps?q=${SHOP.lat},${SHOP.lng}">${t('openMap')}</a></div></div>`;
};
V.credits = () => {
  seo(t('credits'));
  loadCredits().then(c => { const box = $('#creditsBox'); if(!box) return;
    box.innerHTML = Object.entries(c).map(([id, arr]) => { const p = prod(id); return `<div class="card pad credit"><b>${esc(p ? pname(p) : id)}</b>${arr.map(x => `<p class="muted">${esc(x.file)} · ${esc(x.title)} · ${esc(x.author)} · <a target="_blank" rel="noopener" href="${esc(x.license_url || x.source)}">${esc(x.license)}</a> · <a target="_blank" rel="noopener" href="${esc(x.source)}">Wikimedia Commons</a></p>`).join('')}</div>`; }).join(''); });
  return `<h1 class="h1">${t('credits')}</h1><p class="lead">${t('creditsD')}</p><div class="list-c" id="creditsBox"></div>`;
};
V.nf = () => `<div class="nf">${svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.500-3.500M8.500 8.500l5 5M13.500 8.500l-5 5"/>',56)}<h1>404</h1><h2>${t('nfT')}</h2><p class="muted">${t('nfD')}</p><div class="hero-cta" style="justify-content:center"><a class="btn lg" href="#/shop">${t('shopNow')}</a><a class="btn lg ghost" href="#/">${t('home')}</a></div></div>`;

/* ---------- router ---------- */
let rt = 0;
function route(opts){
  opts = opts || {};
  document.documentElement.lang = lang;
  const raw = location.hash.replace(/^#/, '') || '/';
  const [path, qs] = raw.split('?'); const parts = path.split('/').filter(Boolean);
  const params = new URLSearchParams(qs || '');
  const name = parts[0] || 'home', args = parts.slice(1);
  const main = $('#main'), token = ++rt;
  const commit = () => {
    if(token !== rt) return;
    main.innerHTML = (V[name] || V.nf)(args, params);
    if(name === 'checkout') syncCheckout();
    if(!opts.keepScroll) window.scrollTo(0, 0);
    main.classList.remove('enter'); void main.offsetWidth; main.classList.add('enter');
    applyChrome(); observe(); syncRq(); afterRender(name, args);
    if(!opts.keepFocus){ main.setAttribute('tabindex', '-1'); main.focus({ preventScroll: true }); }
  };
  if(!opts.instant && !reduced && ['home','shop','product'].includes(name)){ main.innerHTML = skel(name); applyChrome(); setTimeout(commit, 220); } else commit();
}
let io;
function observe(){
  if(io) io.disconnect();
  io = new IntersectionObserver(es => es.forEach(e => { if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px' });
  $$('.reveal').forEach(e => { const sib = [...e.parentElement.children].filter(x => x.classList.contains('reveal')); e.style.setProperty('--d', (Math.min(sib.indexOf(e), 5) * 0.06) + 's'); io.observe(e); });
  $$('main img').forEach(i => { if(i.complete && i.naturalWidth) i.classList.add('ld'); });
}
function syncCheckout(){
  const f = $('#coForm'); if(!f) return;
  const sub = subtotalOf(), disc = discountOf(sub), net = sub - disc, mode = f.mode.value, pay = f.pay.value, fee = feeFor(net, mode);
  $('#addrBox').hidden = mode === 'pickup';
  $('#payInfo').innerHTML = payInfoHtml(pay);
  $('#coSum').innerHTML = `<div class="row"><span>${t('subtotal')}</span><b>${money(sub)}</b></div>${disc ? `<div class="row ok-note"><span>${t('discount')} (${esc(couponCode)})</span><b>− ${money(disc)}</b></div>` : ''}<div class="row"><span>${t('delivery')}</span><b>${fee ? money(fee) : t('free')}</b></div><div class="row tot"><span>${t('total')}</span><b>${money(net + fee)}</b></div><button class="btn lg block" type="submit">${t('placeOrder')}</button>`;
}
function syncRq(){ const s = $('#rqType'); if(!s) return; $('#verBox').hidden = s.value !== 'win'; $('#licBox').hidden = !['win','game'].includes(s.value); $('#rqLic').required = !$('#licBox').hidden; }
/* gallery hooks */
function afterRender(name, args){
  if(name !== 'product') return;
  const p = prod(args[0]); if(!p) return;
  const gm = $('#galMain'); if(!gm) return;
  const slides = $$('.slide', gm), ths = $$('.th');
  const setCap = i => loadCredits().then(c => { const x = (c[p.id] || [])[i]; const cap = $('#galCap'); if(!cap) return;
    cap.textContent = x ? `${t('photoOf')} ${i+1}/${slides.length}: ${x.title.replace(/\.(jpe?g|png)$/i,'')} · ${t('photoBy')} ${x.author.slice(0,40)} · ${x.license}. ${t('photoNote')}` : t('photoNote'); });
  setCap(0);
  const gio = new IntersectionObserver(es => es.forEach(e => { if(e.isIntersecting && e.intersectionRatio > .6){ const i = slides.indexOf(e.target); ths.forEach((b, k) => b.classList.toggle('on', k === i)); setCap(i); } }), { root: gm, threshold: [.6] });
  slides.forEach(s => gio.observe(s));
  const row = $('#buyRow'), sb = $('#stickyBuy');
  if(row && sb){ const bio = new IntersectionObserver(es => sb.classList.toggle('show', !es[0].isIntersecting && es[0].boundingClientRect.top < 0), { threshold: 0 }); bio.observe(row); }
}
/* lightbox */
function openLightbox(p, i){
  const list = photoList(p); let idx = i; const prevFocus = document.activeElement;
  const lb = document.createElement('div'); lb.className = 'lb'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', pname(p));
  const paint = () => { lb.innerHTML = `<button class="lb-x" data-lb="close" aria-label="${t('close')}">${svg(ico.x,24)}</button>${list.length > 1 ? `<button class="lb-n lb-prev" data-lb="prev" aria-label="${t('prev')}">‹</button><button class="lb-n lb-next" data-lb="next" aria-label="${t('next')}">›</button>` : ''}<div class="lb-img">${imgTag(p, {src:list[idx], alt:pname(p), eager:true})}</div><div class="lb-c" id="lbCap"></div>`;
    const cap = $('#lbCap', lb); loadCredits().then(c => { const x = (c[p.id] || [])[idx]; if(cap) cap.textContent = x ? `${x.title.replace(/\.(jpe?g|png)$/i,'')} · ${x.author.slice(0,40)} · ${x.license}` : ''; }); $('.lb-x', lb).focus(); };
  const go = d => { idx = (idx + d + list.length) % list.length; paint(); };
  const close = () => { lb.remove(); document.removeEventListener('keydown', key); prevFocus && prevFocus.focus && prevFocus.focus(); };
  const key = e => { if(e.key === 'Escape') close(); else if(e.key === 'ArrowRight') go(lang === 'ar' ? -1 : 1); else if(e.key === 'ArrowLeft') go(lang === 'ar' ? 1 : -1); };
  let sx = 0; lb.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - sx; if(Math.abs(dx) > 50 && list.length > 1) go(dx < 0 ? 1 : -1); });
  lb.addEventListener('click', e => { const a = e.target.closest('[data-lb]'); if(a){ a.dataset.lb === 'close' ? close() : go(a.dataset.lb === 'next' ? 1 : -1); } else if(e.target === lb || e.target.classList.contains('lb-img')) close(); });
  document.addEventListener('keydown', key); document.body.appendChild(lb); paint();
}

/* ---------- events ---------- */
function toggleWish(id){ const i = wish.indexOf(id); if(i >= 0){ wish.splice(i, 1); toast(t('removed')); } else { wish.push(id); toast(t('added2')); } buzz(); save(); updateCount(); }
function toggleCmp(id){ const i = cmp.indexOf(id); if(i >= 0){ cmp.splice(i, 1); toast(t('removed')); } else { if(cmp.length >= 3){ toast(t('cmpMax')); return; } cmp.push(id); toast(t('inCmp')); } buzz(); save(); updateCount(); }
function refreshToggles(id){ $$(`[data-act=wish][data-id="${id}"]`).forEach(b => { const on = wish.includes(id); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); const s = $('svg', b); if(s) s.setAttribute('fill', on ? 'currentColor' : 'none'); }); $$(`[data-act=cmp][data-id="${id}"]`).forEach(b => { const on = cmp.includes(id); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); }
document.addEventListener('click', e => {
  const a = e.target.closest('[data-act]'); if(!a) return;
  const act = a.dataset.act, id = a.dataset.id;
  if(act === 'add'){ const p = prod(id); const c = cart.find(x => x.id === id); if(c){ if(c.qty < p.stock) c.qty++; } else cart.push({ id, qty: 1 }); save(); updateCount(); buzz(); toast(t('added')); a.classList.remove('pulse'); void a.offsetWidth; a.classList.add('pulse'); const cb = $('.cart-btn'); cb.classList.remove('bump'); void cb.offsetWidth; cb.classList.add('bump'); if(location.hash.startsWith('#/compare')) return; }
  else if(act === 'inc'){ const c = cart.find(x => x.id === id), p = prod(id); if(c.qty < p.stock) c.qty++; save(); route({instant:true, keepScroll:true, keepFocus:true}); }
  else if(act === 'dec'){ const c = cart.find(x => x.id === id); c.qty--; if(c.qty <= 0) cart = cart.filter(x => x.id !== id); save(); route({instant:true, keepScroll:true, keepFocus:true}); }
  else if(act === 'rm'){ cart = cart.filter(x => x.id !== id); save(); route({instant:true, keepScroll:true, keepFocus:true}); }
  else if(act === 'wish'){ toggleWish(id); refreshToggles(id); if(location.hash.startsWith('#/wishlist')) route({instant:true, keepScroll:true, keepFocus:true}); }
  else if(act === 'cmp'){ toggleCmp(id); refreshToggles(id); if(location.hash.startsWith('#/compare')) route({instant:true, keepScroll:true, keepFocus:true}); }
  else if(act === 'cmpClear'){ cmp = []; save(); updateCount(); if(location.hash.startsWith('#/compare')) route({instant:true}); else $$('[data-act=cmp]').forEach(b => { b.classList.remove('on'); b.setAttribute('aria-pressed', 'false'); }); }
  else if(act === 'cat'){ F.cat = a.dataset.v; F.brands = []; F.ram = F.storage = ''; F.max = 0; route({instant:true, keepScroll:true, keepFocus:true}); }
  else if(act === 'toggleF'){ document.body.classList.toggle('sheet-open'); }
  else if(act === 'resetF'){ Object.assign(F, { brands:[], max:0, ram:'', storage:'', stock:false, q:'' }); document.body.classList.remove('sheet-open'); route({instant:true, keepScroll:true, keepFocus:true}); }
  else if(act === 'copy'){ navigator.clipboard?.writeText(a.dataset.v); toast(L('تم النسخ','Copied')); }
  else if(act === 'thumb'){ const s = $$('.slide')[+a.dataset.idx]; s && s.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', inline: 'start', block: 'nearest' }); }
  else if(act === 'zoom'){ const p = prod(location.hash.split('/')[2]?.split('?')[0]); p && openLightbox(p, +a.dataset.idx); }
  else if(act === 'print'){ window.print(); }
});
document.addEventListener('change', e => {
  const el = e.target;
  if(el.id === 'fSort'){ F.sort = el.value; rerenderGrid(); }
  else if(el.classList.contains('fb')){ F.brands = $$('.fb:checked').map(x => x.value); rerenderGrid(); }
  else if(el.id === 'fRam'){ F.ram = el.value; rerenderGrid(); } else if(el.id === 'fSt'){ F.storage = el.value; rerenderGrid(); }
  else if(el.id === 'fStock'){ F.stock = el.checked; rerenderGrid(); }
  else if(el.name === 'mode' || el.name === 'pay'){ syncCheckout(); }
  else if(el.id === 'rqType'){ syncRq(); }
});
document.addEventListener('input', e => { if(e.target.id === 'fMax'){ const max = +e.target.max; F.max = +e.target.value >= max ? 0 : +e.target.value; $('#fMaxV').textContent = money(+e.target.value); rerenderGrid(); } });
document.addEventListener('keydown', e => { if(e.key === 'Escape' && document.body.classList.contains('sheet-open')) document.body.classList.remove('sheet-open'); });
function rerenderGrid(){
  const g = $('#shopGrid'); if(!g) return; const list = filtered();
  g.innerHTML = list.length ? list.map(card).join('') : emptyState(ico.search, t('none'), L('جرّب تغيير التصفية أو البحث بكلمة أخرى.','Try changing the filters or searching another word.'), `<button class="btn" data-act="resetF">${t('reset')}</button>`);
  $('#resCount').textContent = `${list.length} ${t('results')}`; const sh = $('#sheetShow'); if(sh) sh.textContent = `${t('showResults')} (${list.length})`; observe();
}
document.addEventListener('submit', e => {
  const f = e.target;
  if(f.id === 'searchForm'){ e.preventDefault(); const qv = $('#searchInput').value.trim(); location.hash = '#/shop' + (qv ? '?q=' + encodeURIComponent(qv) : ''); return; }
  if(f.id === 'cpForm'){
    e.preventDefault(); const code = $('#cpIn').value.trim().toUpperCase(), c = COUPONS[code];
    if(!code){ couponCode = ''; save(); route({instant:true, keepScroll:true, keepFocus:true}); return; }
    if(!c){ toast(t('couponBad')); return; } if(subtotalOf() < c.min){ toast(t('couponMin')); return; }
    couponCode = code; save(); toast(t('couponOk')); route({instant:true, keepScroll:true, keepFocus:true}); return;
  }
  if(f.id === 'coForm'){
    e.preventDefault();
    if(!f.reportValidity()) return;
    if(f.mode.value === 'delivery' && !$('#addr').value.trim()){ $('#addr').focus(); toast(t('noteReq')); return; }
    const items = cart.map(c => { const p = prod(c.id); return { id:c.id, name:pname(p), qty:c.qty, price:p.price }; });
    const sub = items.reduce((a,i) => a + i.price * i.qty, 0), disc = discountOf(sub), fee = feeFor(sub - disc, f.mode.value);
    const o = { id:'AS-' + Math.floor(100000 + Math.random()*900000), ts:Date.now(), name:f.name.value.trim(), phone:f.phone.value.trim(), mode:f.mode.value, gov:$('#gov').value, addr:$('#addr')?.value.trim() || '', notes:$('#notes').value.trim(), pay:f.pay.value, payStatus:'pending', payConfirm:null, status:'new', items, sub, discount:disc, coupon:disc ? couponCode : '', fee, total:sub - disc + fee };
    const all = DB.orders(); all.unshift(o); DB.set('orders', all);
    const prods = DB.products(); items.forEach(i => { const p = prods.find(x => x.id === i.id); if(p) p.stock = Math.max(0, p.stock - i.qty); }); DB.set('products', prods);
    cart = []; couponCode = ''; save(); updateCount(); location.hash = '#/done/' + o.id; return;
  }
  if(f.id === 'trForm'){ e.preventDefault(); location.hash = '#/track?o=' + encodeURIComponent($('#tro').value.trim()) + '&p=' + encodeURIComponent($('#trp').value.trim()); return; }
  if(f.classList.contains('payc')){
    e.preventDefault(); const all = DB.orders(), o = all.find(x => x.id === f.dataset.oid);
    o.payConfirm = { from:$('#pcFrom').value.trim(), ref:$('#pcRef').value.trim(), amt:+$('#pcAmt').value, ts:Date.now() }; DB.set('orders', all);
    f.closest('.confirm-box').innerHTML = `<p class="note">${t('payReview')}</p>`; toast(t('saved')); return;
  }
  if(f.id === 'rqForm'){
    e.preventDefault(); if(!f.reportValidity()) return;
    const type = $('#rqType').value, all = DB.requests();
    const r = { id:'SR-' + Math.floor(1000 + Math.random()*9000), ts:Date.now(), type, name:$('#rqName').value.trim(), phone:$('#rqPhone').value.trim(), device:$('#rqDev').value.trim(), ver:type === 'win' ? $('#rqVer').value : '', details:$('#rqDet').value.trim(), status:'new' };
    all.unshift(r); DB.set('requests', all);
    f.outerHTML = `<div class="card pad narrow done"><div class="check" aria-hidden="true">✓</div><p>${t('reqDone')}</p><p>${t('reqNo')}: <b class="ono">${r.id}</b></p></div>`; return;
  }
});
$('#btnLang').onclick = () => { lang = lang === 'ar' ? 'en' : 'ar'; DB.set('lang', lang); route({instant:true, keepScroll:true, keepFocus:true}); };
$('#btnTheme').onclick = () => { theme = theme === 'dark' ? 'light' : 'dark'; DB.set('theme', theme); applyChrome(); };
window.addEventListener('hashchange', () => { document.body.classList.remove('sheet-open'); const h = location.hash; if(h.startsWith('#/shop')){ const pp = new URLSearchParams(h.split('?')[1] || ''); if(!pp.has('q')) F.q = ''; if(!pp.has('cat')) F.cat = ''; } route(); });
route();
})();

addEventListener('scroll', () => { const t = document.querySelector('.top'); if(t) t.classList.toggle('stuck', scrollY > 8); }, { passive: true });
