import {Link} from 'react-router-dom';
import {useShop} from '@/lib/store';
import {SHOP} from '@/lib/data';
import {EmptyState, ProductCard} from '@/components/product-card';
import {ProductImg} from '@/components/product-img';
import {ico} from '@/components/icons';
import {Ready, useSeo} from './ready';
import {useCredits} from './product';

export function Warranty() {
  const {t} = useShop();
  useSeo(t('warT'));
  return <><h1 className="h1">{t('warT')}</h1><div className="svcs">{[1, 2, 3, 4].map((i) => <div key={i} className="card pad reveal"><h3>{t('w' + i)}</h3><p>{t('w' + i + 'd')}</p></div>)}</div><p className="muted">{useShop().L('هذه شروط عامة لموقع تجريبي.', 'General terms for a sample site.')}</p></>;
}

export function Faq() {
  const {t} = useShop();
  useSeo(t('faqT'));
  return (
    <>
      <h1 className="h1">{t('faqT')}</h1>
      <div className="faq">{[1, 2, 3, 4, 5, 6, 7, 8].map((i) => <details key={i} className="card"><summary>{t('q' + i)}</summary><p>{t('a' + i)}</p></details>)}</div>
      <div className="cta card pad" style={{marginTop: 20, display: 'flex', gap: 12, alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap'}}><b>{t('needHelp')}</b><a className="btn wa" target="_blank" rel="noopener" href={`https://wa.me/${SHOP.wa}`}>{t('whatsapp')}</a></div>
    </>
  );
}

export function Wishlist() {
  const s = useShop();
  useSeo(s.t('wishlist'));
  return <Ready><WishBody /></Ready>;
}
function WishBody() {
  const s = useShop();
  const l = s.wish.map(s.prod).filter(Boolean) as NonNullable<ReturnType<typeof s.prod>>[];
  return <><h1 className="h1">{s.t('wishlist')}</h1>{l.length ? <div className="pgrid">{l.map((p) => <ProductCard key={p.id} p={p} />)}</div> : <EmptyState icon={ico.heart} title={s.t('wishEmpty')} text={s.t('wishEmptyD')} cta={<Link className="btn lg" to="/shop">{s.t('shopNow')}</Link>} />}</>;
}

export function Compare() {
  const s = useShop();
  useSeo(s.t('compare'));
  return <Ready><CompareBody /></Ready>;
}
function CompareBody() {
  const s = useShop();
  const {t} = s;
  const l = s.cmp.map(s.prod).filter(Boolean) as NonNullable<ReturnType<typeof s.prod>>[];
  if (!l.length) return <><h1 className="h1">{t('compare')}</h1><EmptyState icon={ico.cmp} title={t('cmpEmpty')} text={t('cmpEmptyD')} cta={<Link className="btn lg" to="/shop">{t('shopNow')}</Link>} /></>;
  const keys = [...new Set(l.flatMap((p) => Object.keys(p.specs).filter((k) => p.specs[k] !== '-')))];
  const sv = (k: string, v: string | number) => k === 'ram' ? `${v} ${t('gb')}` : k === 'storage' ? (Number(v) >= 1000 ? Number(v) / 1000 + ' TB' : `${v} ${t('gb')}`) : String(v);
  return (
    <>
      <h1 className="h1">{t('compare')}</h1>
      <div className="cmp-wrap"><table className="cmp"><thead><tr><th />{l.map((p) => <td key={p.id}><Link to={`/product/${p.id}`} className="cmp-i"><ProductImg p={p} small sizes="160px" /><b>{s.pname(p)}</b></Link><button className="lnk" onClick={() => s.toggleCmp(p.id)}>{t('remove')}</button></td>)}</tr></thead>
        <tbody>
          <tr><th scope="row">{t('price')}</th>{l.map((p) => <td key={p.id}><b className="price">{s.money(p.price)}</b></td>)}</tr>
          <tr><th scope="row">{t('brand')}</th>{l.map((p) => <td key={p.id}>{p.brand}</td>)}</tr>
          {keys.map((k) => <tr key={k}><th scope="row">{t(k)}</th>{l.map((p) => <td key={p.id}>{p.specs[k] != null && p.specs[k] !== '-' ? sv(k, p.specs[k]) : '—'}</td>)}</tr>)}
          <tr><th scope="row">{t('warrantyL')}</th>{l.map((p) => <td key={p.id}>{s.warrantyOf(p)} {t('months')}</td>)}</tr>
          <tr><th scope="row">{t('stock')}</th>{l.map((p) => <td key={p.id}>{p.stock > 0 ? t('inStock') : t('out')}</td>)}</tr>
          <tr><th />{l.map((p) => <td key={p.id}><button className="btn sm" onClick={() => s.addToCart(p.id)} disabled={p.stock <= 0}>{t('add')}</button></td>)}</tr>
        </tbody></table></div>
      <button className="btn ghost sm" style={{marginTop: 12}} onClick={s.clearCmp}>{t('clear')}</button>
    </>
  );
}

export function Contact() {
  const s = useShop();
  const {t, L} = s;
  useSeo(t('conT'));
  const b = 0.01, bbox = [SHOP.lng - b, SHOP.lat - b, SHOP.lng + b, SHOP.lat + b].join('%2C');
  return (
    <>
      <h1 className="h1">{t('conT')}</h1>
      <div className="con-l">
        <div className="card pad">
          <div className="ci"><b>{t('address')}</b><p>{L(SHOP.addrAr, SHOP.addrEn)}</p></div>
          <div className="ci"><b>{t('hours')}</b><p>{L(SHOP.hoursAr, SHOP.hoursEn)}</p></div>
          <div className="ci"><b>{t('phone')}</b><p dir="ltr" className="ltr-s">{SHOP.phone}</p></div>
          <p className="muted">{L('بيانات الاتصال أرقام تجريبية.', 'Contact details are placeholders.')}</p>
          <div className="hero-cta"><a className="btn" href={`tel:${SHOP.phone}`}>{t('call')}</a><a className="btn wa" target="_blank" rel="noopener" href={`https://wa.me/${SHOP.wa}`}>{t('whatsapp')}</a></div>
        </div>
        <div className="card map"><iframe title={t('openMap')} src={`https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${SHOP.lat}%2C${SHOP.lng}`} /><a className="btn sm ghost" target="_blank" rel="noopener" href={`https://www.google.com/maps?q=${SHOP.lat},${SHOP.lng}`}>{t('openMap')}</a></div>
      </div>
    </>
  );
}

export function Credits() {
  const s = useShop();
  useSeo(s.t('credits'));
  return <Ready><CreditsBody /></Ready>;
}
function CreditsBody() {
  const s = useShop();
  const c = useCredits();
  return (
    <>
      <h1 className="h1">{s.t('credits')}</h1><p className="lead">{s.t('creditsD')}</p>
      <div className="list-c">{Object.entries(c).map(([id, arr]) => { const p = s.prod(id); return (
        <div key={id} className="card pad credit"><b>{p ? s.pname(p) : id}</b>
          {arr.map((x) => <p key={x.file} className="muted">{x.file} · {x.title} · {x.author} · <a target="_blank" rel="noopener" href={x.license_url || x.source}>{x.license}</a> · <a target="_blank" rel="noopener" href={x.source}>Wikimedia Commons</a></p>)}</div>
      ); })}</div>
    </>
  );
}
