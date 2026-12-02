import {Link} from 'react-router-dom';
import {useShop} from '@/lib/store';
import type {Product} from '@/lib/types';
import {ProductImg} from './product-img';
import {Svg, ico} from './icons';

export function ProductCard({p}: {p: Product}) {
  const s = useShop();
  const {t} = s;
  const out = p.stock <= 0, w = s.wish.includes(p.id), c = s.cmp.includes(p.id);
  return (
    <article className="card prod reveal">
      <div className="pimg">
        <Link to={`/product/${p.id}`} tabIndex={-1} aria-hidden="true"><ProductImg p={p} /></Link>
        {p.best && <span className="tag">{t('bestBadge')}</span>}
        {out && <span className="tag out">{t('out')}</span>}
        <div className="qa">
          <button className={'qbtn' + (w ? ' on' : '')} onClick={() => s.toggleWish(p.id)} aria-pressed={w} aria-label={w ? t('inWish') : t('addWish')}><Svg d={ico.heart} size={18} fill={w ? 'currentColor' : 'none'} /></button>
          <button className={'qbtn' + (c ? ' on' : '')} onClick={() => s.toggleCmp(p.id)} aria-pressed={c} aria-label={t('addCmp')}><Svg d={ico.cmp} size={18} /></button>
        </div>
      </div>
      <div className="pbody">
        <small className="muted">{p.brand} · {s.catName(p.cat)}</small>
        <Link to={`/product/${p.id}`} className="pname">{s.pname(p)}</Link>
        <div className="prow"><b className="price">{s.money(p.price)}</b><button className="btn sm" onClick={() => s.addToCart(p.id)} disabled={out}>{out ? t('out') : t('add')}</button></div>
      </div>
    </article>
  );
}

export const Skel = ({n = 6}: {n?: number}) => (
  <div className="pgrid sk" style={{marginTop: 16}}>
    {Array.from({length: n}, (_, i) => (
      <div key={i} className="card prod sk"><div className="sk-b" style={{aspectRatio: '4/3'}} /><div className="pbody"><i className="sk-b" style={{height: 12, width: '50%'}} /><i className="sk-b" style={{height: 16, width: '90%'}} /><i className="sk-b" style={{height: 38, marginTop: 8}} /></div></div>
    ))}
  </div>
);

export function EmptyState({icon, title, text, cta}: {icon: string; title: string; text: string; cta?: React.ReactNode}) {
  return <div className="empty-s"><span className="eico"><Svg d={icon} size={40} /></span><h2>{title}</h2><p>{text}</p>{cta}</div>;
}
