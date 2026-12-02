/* Al-Aswani store: shared data + helpers (storefront and admin) */
const SHOP = {
  nameAr: 'الأسواني', nameEn: 'Al-Aswani',
  phone: '01000000000', wa: '201000000000', // PLACEHOLDER numbers: replace before launch
  email: 'info@example.com',
  addrAr: 'الإسكندرية، مصر (عدّل العنوان من الإعدادات)', addrEn: 'Alexandria, Egypt (edit address in settings)',
  lat: 31.2001, lng: 29.9187,
  hoursAr: 'يوميًا ١٠ ص – ١٠ م (الجمعة ٤ م – ١٠ م)', hoursEn: 'Daily 10 AM – 10 PM (Fri 4 PM – 10 PM)',
  adminPass: 'aswani2026' // demo gate only, see README
};
const PAY = {
  cod:      { ar: 'الدفع عند الاستلام / من الفرع', en: 'Cash on delivery / pickup', num: '' },
  vodafone: { ar: 'فودافون كاش', en: 'Vodafone Cash', num: '01000000001' },
  etisalat: { ar: 'اتصالات كاش', en: 'Etisalat Cash', num: '01100000002' },
  we:       { ar: 'WE Pay', en: 'WE Pay', num: '01500000003' },
  orange:   { ar: 'أورانج كاش', en: 'Orange Cash', num: '01200000004' },
  instapay: { ar: 'إنستاباي', en: 'InstaPay', num: 'aswani@instapay' }
};
const CATS = {
  laptops:     { ar: 'لابتوب', en: 'Laptops' },
  desktops:    { ar: 'كمبيوتر مكتبي', en: 'Desktops' },
  printers:    { ar: 'طابعات', en: 'Printers' },
  accessories: { ar: 'إكسسوارات', en: 'Accessories' }
};
const SEED = [
  {id:'p1',imgs:3, warranty:24, descAr:'شاشة 15.6 بوصة، مناسب للدراسة والعمل المكتبي، خفيف وسريع الإقلاع.', descEn:'15.6" screen, great for study and office work, quick to boot.',  cat:'laptops', kind:'laptop', brand:'Lenovo', ar:'لينوفو آيديا باد 3 – كور i5', en:'Lenovo IdeaPad 3 – Core i5', price:21500, stock:8, best:true, color:'#64748b', specs:{cpu:'Core i5-1235U', ram:8, storage:512, screen:'15.6"'}},
  {id:'p2',imgs:2, warranty:12, descAr:'لابتوب اقتصادي للمهام اليومية والإنترنت والمستندات.', descEn:'Budget laptop for everyday tasks, browsing and documents.',  cat:'laptops', kind:'laptop', brand:'HP', ar:'إتش بي 250 G9 – كور i3', en:'HP 250 G9 – Core i3', price:15900, stock:12, best:false, color:'#475569', specs:{cpu:'Core i3-1215U', ram:8, storage:256, screen:'15.6"'}},
  {id:'p3',imgs:3, warranty:24, descAr:'رايزن 5 مع 16 جيجا رام للأعمال والمونتاج الخفيف وتعدد المهام.', descEn:'Ryzen 5 with 16 GB RAM for work, light editing and multitasking.',  cat:'laptops', kind:'laptop', brand:'Dell', ar:'ديل انسبايرون 15 – رايزن 5', en:'Dell Inspiron 15 – Ryzen 5', price:24800, stock:5, best:true, color:'#0f766e', specs:{cpu:'Ryzen 5 7530U', ram:16, storage:512, screen:'15.6"'}},
  {id:'p4',imgs:2, warranty:24, descAr:'لابتوب ألعاب بمعالج i7 وتبريد قوي للألعاب والتصميم.', descEn:'Gaming laptop with an i7 and strong cooling for games and design.',  cat:'laptops', kind:'laptop', brand:'ASUS', ar:'أسوس تاف جيمنج F15', en:'ASUS TUF Gaming F15', price:38900, stock:3, best:true, color:'#b45309', specs:{cpu:'Core i7-12700H', ram:16, storage:512, screen:'15.6"'}},
  {id:'p5',imgs:2, warranty:12, descAr:'لابتوب متوازن للاستخدام اليومي بتخزين SSD سريع.', descEn:'Balanced everyday laptop with fast SSD storage.',  cat:'laptops', kind:'laptop', brand:'Acer', ar:'أيسر أسباير 5', en:'Acer Aspire 5', price:19700, stock:0, best:false, color:'#1e40af', specs:{cpu:'Core i5-1235U', ram:8, storage:512, screen:'15.6"'}},
  {id:'p6',imgs:3, warranty:12, descAr:'كمبيوتر مكتبي صغير الحجم يوفر مساحة ومناسب للمكاتب.', descEn:'Compact desktop that saves desk space, good for offices.',  cat:'desktops', kind:'desktop', brand:'HP', ar:'إتش بي برو ميني – كور i5', en:'HP ProDesk Mini – Core i5', price:14200, stock:6, best:false, color:'#334155', specs:{cpu:'Core i5-10500T', ram:8, storage:256, screen:'-'}},
  {id:'p7',imgs:2, warranty:24, descAr:'تجميعة ألعاب بكارت RTX 3060 لتشغيل الألعاب الحديثة بسلاسة.', descEn:'Gaming build with an RTX 3060 for smooth modern gaming.',  cat:'desktops', kind:'desktop', brand:'Custom', ar:'تجميعة ألعاب – رايزن 5 + RTX 3060', en:'Gaming Build – Ryzen 5 + RTX 3060', price:32500, stock:2, best:true, color:'#7c3aed', specs:{cpu:'Ryzen 5 5600', ram:16, storage:1000, screen:'-'}},
  {id:'p8',imgs:2, warranty:12, descAr:'كمبيوتر مكتبي موثوق للأعمال والمحاسبة والمحلات.', descEn:'Reliable desktop for business, accounting and shops.',  cat:'desktops', kind:'desktop', brand:'Dell', ar:'ديل أوبتيبلكس – كور i3', en:'Dell OptiPlex – Core i3', price:9800, stock:9, best:false, color:'#0e7490', specs:{cpu:'Core i3-9100', ram:8, storage:256, screen:'-'}},
  {id:'p9',imgs:2, warranty:12, descAr:'طابعة ليزر أبيض وأسود سريعة وموفرة في الحبر.', descEn:'Fast, low-cost black and white laser printer.',  cat:'printers', kind:'printer', brand:'HP', ar:'إتش بي ليزر 107a', en:'HP Laser 107a', price:5400, stock:10, best:true, color:'#0369a1', specs:{type:'Laser', color:'Mono', wifi:'No'}},
  {id:'p10',imgs:2, warranty:12, descAr:'طابعة بخزان حبر مدمج لطباعة ملونة بتكلفة أقل.', descEn:'Ink-tank printer for lower-cost colour printing.',  cat:'printers', kind:'printer', brand:'Canon', ar:'كانون بيكسما G3420 (خزان حبر)', en:'Canon PIXMA G3420 (ink tank)', price:7900, stock:7, best:false, color:'#b91c1c', specs:{type:'Ink tank', color:'Color', wifi:'Yes'}},
  {id:'p11',imgs:2, warranty:12, descAr:'طابعة بخزان حبر وواي فاي للطباعة من الموبايل.', descEn:'Wi-Fi ink-tank printer, print from your phone.',  cat:'printers', kind:'printer', brand:'Epson', ar:'إبسون L3250 واي فاي', en:'Epson L3250 Wi-Fi', price:8600, stock:4, best:false, color:'#15803d', specs:{type:'Ink tank', color:'Color', wifi:'Yes'}},
  {id:'p12',imgs:2, warranty:6, descAr:'ماوس لاسلكي مريح بعمر بطارية طويل.', descEn:'Comfortable wireless mouse with long battery life.',  cat:'accessories', kind:'mouse', brand:'Logitech', ar:'ماوس لوجيتك لاسلكي M171', en:'Logitech M171 Wireless Mouse', price:390, stock:40, best:true, color:'#0f172a', specs:{type:'Mouse', conn:'Wireless'}},
  {id:'p13',imgs:3, warranty:6, descAr:'كيبورد ميكانيكال بإضاءة للألعاب والكتابة.', descEn:'Backlit mechanical keyboard for gaming and typing.',  cat:'accessories', kind:'keyboard', brand:'Redragon', ar:'كيبورد ميكانيكال ريدراجون', en:'Redragon Mechanical Keyboard', price:1250, stock:15, best:false, color:'#be123c', specs:{type:'Keyboard', conn:'USB'}},
  {id:'p14',imgs:2, warranty:6, descAr:'سماعة بميكروفون للألعاب والمكالمات والدراسة عن بعد.', descEn:'Headset with mic for gaming, calls and online study.',  cat:'accessories', kind:'headset', brand:'HyperX', ar:'سماعة هايبر إكس كلاود ستينجر', en:'HyperX Cloud Stinger Headset', price:1650, stock:11, best:false, color:'#dc2626', specs:{type:'Headset', conn:'3.5mm'}},
  {id:'p15',imgs:2, warranty:36, descAr:'هارد SSD يسرّع الجهاز والإقلاع بشكل ملحوظ.', descEn:'SSD that noticeably speeds up boot and loading.',  cat:'accessories', kind:'ssd', brand:'Kingston', ar:'هارد SSD كينجستون 480 جيجا', en:'Kingston 480GB SSD', price:1150, stock:25, best:true, color:'#1d4ed8', specs:{type:'SSD', conn:'SATA'}},
  {id:'p16',imgs:2, warranty:12, descAr:'ماوس ألعاب دقيق بحساسية قابلة للتعديل.', descEn:'Precise gaming mouse with adjustable DPI.',  cat:'accessories', kind:'mouse', brand:'Logitech', ar:'ماوس جيمنج لوجيتك G102', en:'Logitech G102 Gaming Mouse', price:690, stock:0, best:false, color:'#7e22ce', specs:{type:'Mouse', conn:'USB'}}
];
const DB = {
  get(k, d){ try{ const v = localStorage.getItem('as_'+k); return v ? JSON.parse(v) : d; }catch(e){ return d; } },
  set(k, v){ localStorage.setItem('as_'+k, JSON.stringify(v)); },
  products(){ let p = this.get('products'); if(!p){ p = SEED; this.set('products', p); } return p; },
  orders(){ return this.get('orders', []); },
  requests(){ return this.get('requests', []); }
};
/* Flat, solid-colour product illustrations (generated, license-free) */
function productImg(kind, c){
  const bg = '#e2e8f0', w = '#ffffff', d = '#0f172a';
  const art = {
    laptop: `<rect x="62" y="48" width="176" height="112" rx="10" fill="${d}"/><rect x="70" y="56" width="160" height="96" rx="4" fill="${c}"/><rect x="92" y="78" width="70" height="8" rx="4" fill="${w}" opacity=".9"/><rect x="92" y="94" width="110" height="6" rx="3" fill="${w}" opacity=".6"/><path d="M34 168h232l-14 18a10 10 0 0 1-8 4H56a10 10 0 0 1-8-4z" fill="#94a3b8"/><rect x="128" y="168" width="44" height="6" rx="3" fill="#64748b"/>`,
    desktop: `<rect x="40" y="40" width="104" height="124" rx="10" fill="${d}"/><circle cx="92" cy="76" r="18" fill="${c}"/><rect x="62" y="112" width="60" height="8" rx="4" fill="#475569"/><rect x="62" y="128" width="60" height="8" rx="4" fill="#475569"/><rect x="164" y="60" width="112" height="76" rx="8" fill="${d}"/><rect x="170" y="66" width="100" height="64" rx="3" fill="${c}"/><rect x="212" y="136" width="16" height="22" fill="#64748b"/><rect x="192" y="156" width="56" height="8" rx="4" fill="#94a3b8"/>`,
    printer: `<rect x="92" y="34" width="116" height="56" rx="4" fill="${w}"/><rect x="104" y="46" width="60" height="6" rx="3" fill="#94a3b8"/><rect x="104" y="60" width="80" height="6" rx="3" fill="#cbd5e1"/><rect x="50" y="86" width="200" height="74" rx="14" fill="${c}"/><rect x="76" y="132" width="148" height="46" rx="4" fill="${w}"/><rect x="88" y="144" width="90" height="6" rx="3" fill="#94a3b8"/><circle cx="222" cy="106" r="6" fill="${w}"/>`,
    mouse: `<rect x="108" y="40" width="84" height="124" rx="42" fill="${c}"/><rect x="148" y="52" width="4" height="40" fill="${w}" opacity=".7"/><rect x="143" y="66" width="14" height="22" rx="7" fill="${w}"/>`,
    keyboard: `<rect x="34" y="70" width="232" height="80" rx="12" fill="${d}"/>` + [0,1,2].map(r=>[...Array(10)].map((_,i)=>`<rect x="${46+i*21.5}" y="${82+r*21}" width="17" height="16" rx="3" fill="${r==1&&i==4?c:'#475569'}"/>`).join('')).join(''),
    headset: `<path d="M80 120V96a70 70 0 0 1 140 0v24" fill="none" stroke="${d}" stroke-width="14" stroke-linecap="round"/><rect x="64" y="112" width="34" height="54" rx="14" fill="${c}"/><rect x="202" y="112" width="34" height="54" rx="14" fill="${c}"/>`,
    ssd: `<rect x="70" y="50" width="160" height="104" rx="12" fill="${d}"/><rect x="84" y="64" width="132" height="50" rx="6" fill="${c}"/><rect x="96" y="76" width="50" height="8" rx="4" fill="${w}"/><rect x="96" y="92" width="80" height="6" rx="3" fill="${w}" opacity=".7"/><rect x="84" y="126" width="40" height="8" rx="4" fill="#64748b"/>`
  }[kind] || '';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 220"><rect width="300" height="220" fill="${bg}"/>${art}</svg>`;
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}
const EGP = n => new Intl.NumberFormat(document.documentElement.lang==='ar'?'ar-EG':'en-US').format(n);

/* Product photos: one folder (PHOTO_DIR). For product id p3 put p3.jpg (800x600), optional p3-sm.jpg (400x300) and extra gallery shots p3-2.jpg, p3-3.jpg.
   Set "imgs" (count) on the product, or "photos" (array/comma list of paths or URLs) in the admin form. Missing files fall back to a generated illustration. */
const PHOTO_DIR = 'img/products/';
function photoList(p){
  if(p.photos && p.photos.length) return p.photos;
  if(p.photo) return [p.photo];
  const n = p.imgs || 1; return Array.from({length:n}, (_, i) => PHOTO_DIR + p.id + (i ? '-' + (i+1) : '') + '.jpg');
}
function photoSrc(p, small){ const l = photoList(p); return small && !p.photo && !(p.photos && p.photos.length) ? PHOTO_DIR + p.id + '-sm.jpg' : l[0]; }
function imgTag(p, o){
  o = o || {}; const fb = productImg(p.kind, p.color);
  const hasSm = !p.photo && !(p.photos && p.photos.length);
  const src = o.src || (o.small ? photoSrc(p, true) : photoSrc(p));
  const srcset = (hasSm && !o.src) ? ` srcset="${photoSrc(p, true)} 400w, ${photoSrc(p)} 800w" sizes="${o.sizes || '(min-width:980px) 25vw, 50vw'}"` : '';
  return `<img class="pi" ${o.eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" src="${src}"${srcset} alt="${(o.alt||'').replace(/"/g,'&quot;')}" width="800" height="600" onload="this.classList.add('ld')" onerror="this.onerror=null;this.removeAttribute('srcset');this.src='${fb}'">`;
}
const COUPONS = { ASWANI10:{ type:'pct', v:10, min:0, ar:'خصم 10%', en:'10% off' }, WELCOME100:{ type:'fix', v:100, min:1000, ar:'خصم 100 ج.م للطلبات فوق 1000', en:'100 EGP off orders over 1000' } };
const FREE_SHIP = 15000, SHIP_FEE = 60;
const WARRANTY_DEFAULT = { laptops:12, desktops:12, printers:12, accessories:6 };
