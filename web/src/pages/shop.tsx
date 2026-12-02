import {useEffect, useMemo, useState} from 'react';
import {useSearchParams} from 'react-router-dom';
import {useShop} from '@/lib/store';
import {CATS} from '@/lib/data';
import {EmptyState, ProductCard} from '@/components/product-card';
import {Search, Svg, ico} from '@/components/icons';
import {Ready, useSeo} from './ready';

export default function Shop() {
  const s = useShop();
  useSeo(s.t('shop'), s.L('تصفح اللابتوبات والكمبيوترات والطابعات والإكسسوارات بالسعر والمواصفات.', 'Browse laptops, desktops, printers and accessories by price and specs.'));
  return <Ready><ShopBody /></Ready>;
}

function ShopBody() {
  const s = useShop();
  const {t} = s;
  const [sp, setSp] = useSearchParams();
  const cat = sp.get('cat') ?? '', q = sp.get('q') ?? '';
  const [brands, setBrands] = useState<string[]>([]);
  const [max, setMax] = useState(0);
  const [ram, setRam] = useState(''), [storage, setStorage] = useState('');
  const [stock, setStock] = useState(false);
  const [sort, setSort] = useState('best');
  const [open, setOpen] = useState(false);
  useEffect(() => { document.body.classList.toggle('sheet-open', open); return () => document.body.classList.remove('sheet-open'); }, [open]);
  useEffect(() => { setBrands([]); setRam(''); setStorage(''); setMax(0); }, [cat]);

  const pool = useMemo(() => (cat ? s.products.filter((p) => p.cat === cat) : s.products), [s.products, cat]);
  const allBrands = [...new Set(pool.map((p) => p.brand))].sort();
  const maxP = Math.max(100, ...pool.map((p) => p.price));
  const showSpecs = ['laptops', 'desktops'].includes(cat);
  const rams = [...new Set(pool.map((p) => Number(p.specs.ram)).filter(Boolean))].sort((a, b) => a - b);
  const sts = [...new Set(pool.map((p) => Number(p.specs.storage)).filter(Boolean))].sort((a, b) => a - b);

  const list = useMemo(() => {
    let l = pool;
    if (brands.length) l = l.filter((p) => brands.includes(p.brand));
    if (max) l = l.filter((p) => p.price <= max);
    if (ram) l = l.filter((p) => String(p.specs.ram) === ram);
    if (storage) l = l.filter((p) => String(p.specs.storage) === storage);
    if (stock) l = l.filter((p) => p.stock > 0);
    if (q) { const k = q.toLowerCase(); l = l.filter((p) => `${p.ar} ${p.en} ${p.brand} ${Object.values(p.specs).join(' ')}`.toLowerCase().includes(k)); }
    const cmpf: Record<string, (a: typeof l[0], b: typeof l[0]) => number> = {
      best: (a, b) => Number(b.best) - Number(a.best) || Number(b.stock > 0) - Number(a.stock > 0), low: (a, b) => a.price - b.price, high: (a, b) => b.price - a.price
    };
    return [...l].sort(cmpf[sort]);
  }, [pool, brands, max, ram, storage, stock, q, sort]);

  const setCat = (k: string) => { const n = new URLSearchParams(sp); k ? n.set('cat', k) : n.delete('cat'); setSp(n); };
  const reset = () => { setBrands([]); setMax(0); setRam(''); setStorage(''); setStock(false); setOpen(false); if (q) { const n = new URLSearchParams(sp); n.delete('q'); setSp(n); } };
  const fmtSt = (r: number) => (r >= 1000 ? r / 1000 + ' TB' : r + ' ' + t('gb'));

  return (
    <>
      <h1 className="h1">{cat ? s.catName(cat) : t('shop')}{q && <small className="muted"> «{q}»</small>}</h1>
      <div className="chips" role="tablist">
        {[['', t('all')], ...Object.keys(CATS).map((k): [string, string] => [k, s.catName(k)])].map(([k, l]) => (
          <button key={k} className={'chip' + (cat === k ? ' on' : '')} role="tab" aria-selected={cat === k} onClick={() => setCat(k)}>{l}</button>
        ))}
      </div>
      <div className="shop-bar">
        <button className="btn ghost" onClick={() => setOpen(true)} aria-controls="filters"><Svg d={ico.filter} size={18} /> {t('filters')}</button>
        <span className="muted" aria-live="polite">{list.length} {t('results')}</span>
        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label={t('sort')}>
          <option value="best">{t('sortBest')}</option><option value="low">{t('sortLow')}</option><option value="high">{t('sortHigh')}</option>
        </select>
      </div>
      <div className="shop-l">
        <div className="sheet-ov" onClick={() => setOpen(false)} />
        <aside className="filters card" id="filters" aria-label={t('filtersT')}>
          <div className="sheet-h"><b>{t('filtersT')}</b><button className="icon-btn" onClick={() => setOpen(false)} aria-label={t('close')}><Svg d={ico.x} size={20} /></button></div>
          <div className="sheet-b">
            <div className="fgroup"><b>{t('brand')}</b>{allBrands.map((b) => (
              <label key={b} className="chk"><input type="checkbox" className="fb" checked={brands.includes(b)} onChange={(e) => setBrands(e.target.checked ? [...brands, b] : brands.filter((x) => x !== b))} /><span>{b}</span></label>
            ))}</div>
            <div className="fgroup"><b>{t('price')}</b>
              <input type="range" aria-label={t('price')} min={0} max={maxP} step={100} value={max || maxP} onChange={(e) => setMax(+e.target.value >= maxP ? 0 : +e.target.value)} />
              <div className="muted">{t('upTo')} <span>{s.money(max || maxP)}</span></div></div>
            {showSpecs && (<>
              <div className="fgroup"><b>{t('ram')}</b><select value={ram} onChange={(e) => setRam(e.target.value)}><option value="">{t('anyv')}</option>{rams.map((r) => <option key={r} value={r}>{r} {t('gb')}</option>)}</select></div>
              <div className="fgroup"><b>{t('storage')}</b><select value={storage} onChange={(e) => setStorage(e.target.value)}><option value="">{t('anyv')}</option>{sts.map((r) => <option key={r} value={r}>{fmtSt(r)}</option>)}</select></div>
            </>)}
            <label className="chk"><input type="checkbox" checked={stock} onChange={(e) => setStock(e.target.checked)} /><span>{t('onlyStock')}</span></label>
            <button className="btn ghost sm" onClick={reset}>{t('reset')}</button>
          </div>
          <div className="sheet-f"><button className="btn lg block" onClick={() => setOpen(false)}>{t('showResults')} ({list.length})</button></div>
        </aside>
        <div className="pgrid">
          {list.length ? list.map((p) => <ProductCard key={p.id} p={p} />) : <EmptyState icon="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-3.5-3.5" title={t('none')} text={s.L('جرّب تغيير التصفية أو البحث بكلمة أخرى.', 'Try changing the filters or searching another word.')} cta={<button className="btn" onClick={reset}>{t('reset')}</button>} />}
        </div>
      </div>
      <span hidden><Search /></span>
    </>
  );
}
