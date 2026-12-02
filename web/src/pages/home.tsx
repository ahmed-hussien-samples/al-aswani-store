import {Link} from 'react-router-dom';
import {useShop} from '@/lib/store';
import {CATS, SHOP} from '@/lib/data';
import {ProductCard} from '@/components/product-card';
import {ProductImg} from '@/components/product-img';
import type {Product} from '@/lib/types';
import {Ready, useSeo} from './ready';

export default function Home() {
  const s = useShop();
  useSeo(s.L('لابتوب وكمبيوتر وطابعات وتسطيب ويندوز', 'Laptops, desktops, printers & Windows installation'), s.L('الأسواني: متجر كمبيوتر تجريبي. لابتوبات وكمبيوترات وطابعات وإكسسوارات وخدمة تسطيب.', 'Al-Aswani sample computer shop: laptops, desktops, printers, accessories and installation services.'));
  return <Ready><HomeBody /></Ready>;
}

function HomeBody() {
  const s = useShop();
  const {t} = s;
  const best = s.products.filter((p) => p.best).slice(0, 8);
  const rep = (id: string): Product => s.prod(id) ?? s.products[0];
  const catRep: Record<string, string> = {laptops: 'p3', desktops: 'p8', printers: 'p10', accessories: 'p15'};
  return (
    <>
      <section className="hero reveal">
        <div className="hero-t"><h1>{t('heroT')}</h1><p>{t('heroS')}</p>
          <div className="hero-cta"><Link className="btn lg" to="/shop">{t('shopNow')}</Link><Link className="btn lg ghost-w" to="/services">{t('bookSvc')}</Link></div></div>
        <div className="hero-art" aria-hidden="true"><ProductImg p={rep('p3')} eager sizes="300px" /><span className="h2"><ProductImg p={rep('p15')} eager sizes="220px" /></span></div>
      </section>
      <section className="sec"><h2>{t('cats')}</h2>
        <div className="cats">{Object.keys(CATS).map((k) => (
          <Link key={k} className="cat reveal" to={`/shop?cat=${k}`}><span className="pimg"><ProductImg p={rep(catRep[k])} sizes="(min-width:700px) 25vw, 50vw" /></span><b>{s.catName(k)}</b></Link>
        ))}</div>
      </section>
      <section className="sec"><div className="sec-h"><h2>{t('best')}</h2><Link to="/shop">{t('viewAll')}</Link></div><div className="pgrid">{best.map((p) => <ProductCard key={p.id} p={p} />)}</div></section>
      <section className="sec svc-strip reveal"><div><h2>{t('svcT')}</h2><p>{t('svcS')}</p></div><Link className="btn" to="/services">{t('bookSvc')}</Link></section>
      <section className="sec why">{[1, 2, 3].map((i) => <div key={i} className="why-i reveal"><span className="dot">{i}</span><b>{t('why' + i)}</b><p>{t('why' + i + 'd')}</p></div>)}</section>
      <section className="sec cta reveal"><div><h2>{t('ctaT')}</h2><p>{t('ctaD')}</p></div><a className="btn wa" target="_blank" rel="noopener" href={`https://wa.me/${SHOP.wa}`}>{t('whatsapp')}</a></section>
    </>
  );
}
