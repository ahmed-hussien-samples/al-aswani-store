import {Link} from 'react-router-dom';
import {useShop} from '@/lib/store';
import {Svg} from '@/components/icons';

export default function NotFound() {
  const {t} = useShop();
  return (
    <div className="nf"><Svg size={56}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5M8.5 8.5l5 5M13.5 8.5l-5 5" /></Svg><h1>404</h1><h2>{t('nfT')}</h2><p className="muted">{t('nfD')}</p>
      <div className="hero-cta" style={{justifyContent: 'center'}}><Link className="btn lg" to="/shop">{t('shopNow')}</Link><Link className="btn lg ghost" to="/">{t('home')}</Link></div></div>
  );
}
