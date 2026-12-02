import {useEffect, useRef, useState} from 'react';
import {Link, useParams} from 'react-router-dom';
import {useShop} from '@/lib/store';
import {SHOP, PHOTO_DIR} from '@/lib/data';
import {fmtNum} from '@/lib/i18n';
import {ProductCard} from '@/components/product-card';
import {ProductImg, photoList} from '@/components/product-img';
import {Truck, Svg, ico} from '@/components/icons';
import {Dialog, DialogContent, DialogTitle} from '@/components/ui/dialog';
import {Ready, useSeo} from './ready';
import NotFound from './not-found';

type Credit = {file: string; title: string; author: string; license: string; license_url?: string; source: string};
let creditsCache: Record<string, Credit[]> | null = null;
export function useCredits() {
  const [c, setC] = useState<Record<string, Credit[]>>(creditsCache ?? {});
  useEffect(() => {
    if (creditsCache) return;
    fetch(import.meta.env.BASE_URL + PHOTO_DIR + 'credits.json').then((r) => r.json()).then((j) => { creditsCache = j; setC(j); }).catch(() => { creditsCache = {}; });
  }, []);
  return c;
}

export default function Product() {
  return <Ready><Body /></Ready>;
}

function Body() {
  const s = useShop();
  const {id = ''} = useParams();
  const p = s.prod(id);
  const {t, L, pushRecent} = s;
  useSeo(p ? s.pname(p) : '404', p ? `${s.pname(p)} - ${s.money(p.price)}` : undefined);
  useEffect(() => { if (p) pushRecent(p.id); }, [p?.id, pushRecent]);
  const credits = useCredits();
  const [idx, setIdx] = useState(0);
  const [zoom, setZoom] = useState<number | null>(null);
  const [sticky, setSticky] = useState(false);
  const row = useRef<HTMLDivElement>(null);
  const gal = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!row.current) return;
    const io = new IntersectionObserver((es) => setSticky(!es[0].isIntersecting && es[0].boundingClientRect.top < 0));
    io.observe(row.current); return () => io.disconnect();
  }, [p?.id]);
  useEffect(() => {
    const g = gal.current; if (!g) return;
    const slides = [...g.querySelectorAll('.slide')];
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting && e.intersectionRatio > 0.6) setIdx(slides.indexOf(e.target)); }), {root: g, threshold: [0.6]});
    slides.forEach((x) => io.observe(x)); return () => io.disconnect();
  }, [p?.id]);
  if (!p) return <NotFound />;

  const list = photoList(p), w = s.wish.includes(p.id), c = s.cmp.includes(p.id), out = p.stock <= 0, wm = s.warrantyOf(p);
  const rel = s.products.filter((x) => x.cat === p.cat && x.id !== p.id).slice(0, 4);
  const rec = s.recent.filter((x) => x !== p.id).map(s.prod).filter(Boolean).slice(0, 4) as typeof rel;
  const sval = (k: string, v: string | number) => k === 'ram' ? `${v} ${t('gb')}` : k === 'storage' ? (Number(v) >= 1000 ? Number(v) / 1000 + ' TB' : `${v} ${t('gb')}`) : String(v);
  const specs: [string, string][] = [[t('category'), s.catName(p.cat)], [t('brand'), p.brand],
    ...Object.entries(p.specs).filter(([, v]) => v !== '-' && v !== '' && v != null).map(([k, v]): [string, string] => [t(k), sval(k, v)]),
    [t('warrantyL'), `${wm} ${t('months')}`], [t('sku'), p.id.toUpperCase()]];
  const cr = credits[p.id]?.[idx];
  const cap = cr ? `${t('photoOf')} ${idx + 1}/${list.length}: ${cr.title.replace(/\.(jpe?g|png)$/i, '')} · ${t('photoBy')} ${cr.author.slice(0, 40)} · ${cr.license}. ${t('photoNote')}` : t('photoNote');
  const goto = (i: number) => { const el = gal.current?.querySelectorAll('.slide')[i] as HTMLElement | undefined; el?.scrollIntoView({behavior: 'smooth', inline: 'start', block: 'nearest'}); };

  return (
    <>
      <nav className="crumbs" aria-label="breadcrumb"><Link to="/">{t('home')}</Link><span>/</span><Link to={`/shop?cat=${p.cat}`}>{s.catName(p.cat)}</Link><span>/</span><b>{s.pname(p)}</b></nav>
      <div className="pd">
        <div className="gal">
          <div className="gal-main" ref={gal} tabIndex={0} aria-label={s.pname(p)}>
            {list.map((src, i) => (
              <button key={src} className="slide" onClick={() => setZoom(i)} aria-label={`${t('viewPhoto')} ${i + 1}/${list.length}`}><ProductImg p={p} src={src} alt={i ? '' : s.pname(p)} eager={i === 0} sizes="(min-width:700px) 50vw, 100vw" /></button>
            ))}
            {p.best && <span className="tag">{t('bestBadge')}</span>}
          </div>
          {list.length > 1 && <div className="thumbs">{list.map((src, i) => <button key={src} className={'th' + (i === idx ? ' on' : '')} onClick={() => goto(i)} aria-label={`${t('photoOf')} ${i + 1}`}><ProductImg p={p} src={src.replace(/\.jpg$/, '.jpg')} /></button>)}</div>}
          <p className="gal-cap muted">{cap}</p>
        </div>
        <div className="pd-info">
          <small className="muted">{p.brand} · {s.catName(p.cat)}</small>
          <h1>{s.pname(p)}</h1>
          <div className="price big">{s.money(p.price)}</div>
          <div className="stock-row">
            <span className={'stock ' + (out ? 'no' : p.stock <= 5 ? 'low' : 'ok')}>{out ? t('out') : p.stock <= 5 ? `${t('stockLow')} · ${fmtNum(s.lang, p.stock)} ${t('left')}` : t('inStock')}</span>
            <span className="wchip"><Svg d={ico.shield} size={16} /> {t('warrantyL')} {wm} {t('months')}</span>
          </div>
          {(p.descAr || p.descEn) && <p className="desc">{L(p.descAr, p.descEn)}</p>}
          <div className="buy-row" ref={row}>
            <button className="btn lg grow" onClick={() => s.addToCart(p.id)} disabled={out}>{out ? t('out') : t('add')}</button>
            <button className={'icon-btn lg-i' + (w ? ' on' : '')} onClick={() => s.toggleWish(p.id)} aria-pressed={w} aria-label={w ? t('inWish') : t('addWish')}><Svg d={ico.heart} fill={w ? 'currentColor' : 'none'} /></button>
            <button className={'icon-btn lg-i' + (c ? ' on' : '')} onClick={() => s.toggleCmp(p.id)} aria-pressed={c} aria-label={t('addCmp')}><Svg d={ico.cmp} /></button>
          </div>
          <a className="btn ghost block" target="_blank" rel="noopener" href={`https://wa.me/${SHOP.wa}?text=${encodeURIComponent(s.pname(p))}`}>{t('askWa')}</a>
          <div className="info-boxes">
            <div className="ibox"><Truck /><div><b>{t('inBox')}</b><p>{t('delivNote')}</p><p>{t('payNote2')}</p></div></div>
            <div className="ibox"><Svg d={ico.shield} /><div><b>{t('w3')}</b><p>{t('retNote')} <Link to="/warranty">{t('warranty')}</Link></p></div></div>
          </div>
          <h3>{t('specsAll')}</h3>
          <table className="specs"><tbody>{specs.map(([k, v]) => <tr key={k}><th scope="row">{k}</th><td><bdi>{v}</bdi></td></tr>)}</tbody></table>
        </div>
      </div>
      {rel.length > 0 && <section className="sec"><h2>{t('related')}</h2><div className="pgrid">{rel.map((x) => <ProductCard key={x.id} p={x} />)}</div></section>}
      {rec.length > 0 && <section className="sec"><h2>{t('recent')}</h2><div className="pgrid">{rec.map((x) => <ProductCard key={x.id} p={x} />)}</div></section>}
      <div className={'sticky-buy' + (sticky ? ' show' : '')}><div><small className="muted">{s.pname(p)}</small><b className="price">{s.money(p.price)}</b></div><button className="btn" onClick={() => s.addToCart(p.id)} disabled={out}>{out ? t('out') : t('add')}</button></div>
      <Lightbox p={p} idx={zoom} setIdx={setZoom} list={list} credits={credits[p.id]} />
    </>
  );
}

function Lightbox({p, idx, setIdx, list, credits}: {p: ReturnType<typeof useShop>['products'][0]; idx: number | null; setIdx: (n: number | null) => void; list: string[]; credits?: Credit[]}) {
  const s = useShop();
  const sx = useRef(0);
  const go = (d: number) => setIdx(((idx ?? 0) + d + list.length) % list.length);
  const x = idx !== null ? credits?.[idx] : undefined;
  return (
    <Dialog open={idx !== null} onOpenChange={(o) => !o && setIdx(null)}>
      <DialogContent className="!max-w-none !w-screen !h-[100dvh] !rounded-none !border-0 !bg-black !p-0 !translate-x-0 !translate-y-0 !start-0 !top-0 !gap-0 flex flex-col"
        onKeyDown={(e) => { if (e.key === 'ArrowRight') go(s.lang === 'ar' ? -1 : 1); if (e.key === 'ArrowLeft') go(s.lang === 'ar' ? 1 : -1); }}
        onTouchStart={(e) => { sx.current = e.touches[0].clientX; }}
        onTouchEnd={(e) => { const dx = e.changedTouches[0].clientX - sx.current; if (Math.abs(dx) > 50 && list.length > 1) go(dx < 0 ? 1 : -1); }}>
        <DialogTitle className="sr-only">{s.pname(p)}</DialogTitle>
        <div className="lb-img flex-1">{idx !== null && <ProductImg p={p} src={list[idx]} alt={s.pname(p)} eager />}</div>
        {list.length > 1 && (<>
          <button className="lb-n lb-prev" onClick={() => go(-1)} aria-label={s.t('prev')}>‹</button>
          <button className="lb-n lb-next" onClick={() => go(1)} aria-label={s.t('next')}>›</button>
        </>)}
        <div className="lb-c">{x ? `${x.title.replace(/\.(jpe?g|png)$/i, '')} · ${x.author.slice(0, 40)} · ${x.license}` : ''}</div>
      </DialogContent>
    </Dialog>
  );
}
