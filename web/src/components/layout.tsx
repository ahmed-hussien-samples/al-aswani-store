import {useEffect, useRef, useState} from 'react';
import type {FormEvent} from 'react';
import {Link, NavLink, Outlet, useLocation, useNavigate} from 'react-router-dom';
import {useShop} from '@/lib/store';
import {SHOP} from '@/lib/data';
import {Cart, Moon, Search, Shop, Sun, Svg, ico} from './icons';

const BASE = import.meta.env.BASE_URL;
const NAV: [string, string][] = [['/', 'home'], ['/shop', 'shop'], ['/services', 'services'], ['/support', 'support'], ['/track', 'track'], ['/warranty', 'warranty'], ['/faq', 'faq'], ['/contact', 'contact']];

function useReveal() {
  const loc = useLocation();
  const io = useRef<IntersectionObserver | null>(null);
  useEffect(() => {
    if (!io.current) io.current = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.current?.unobserve(e.target); } }), {rootMargin: '0px 0px -6% 0px'});
  });
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      document.querySelectorAll('main .reveal:not(.in)').forEach((e) => {
        const sib = [...(e.parentElement?.children ?? [])].filter((x) => x.classList.contains('reveal'));
        (e as HTMLElement).style.setProperty('--d', Math.min(sib.indexOf(e), 5) * 0.06 + 's');
        io.current?.observe(e);
      });
    });
    return () => cancelAnimationFrame(id);
  });
  useEffect(() => { window.scrollTo(0, 0); document.getElementById('main')?.focus({preventScroll: true}); }, [loc.pathname]);
}

export default function Layout() {
  const s = useShop();
  const {t, L, lang, theme} = s;
  const loc = useLocation();
  const nav = useNavigate();
  const [q, setQ] = useState('');
  const [stuck, setStuck] = useState(false);
  useReveal();
  useEffect(() => {
    const on = () => setStuck(scrollY > 8);
    addEventListener('scroll', on, {passive: true}); return () => removeEventListener('scroll', on);
  }, []);
  const base = '/' + (loc.pathname.split('/')[1] || '');
  useEffect(() => { document.body.classList.toggle('on-product', base === '/product'); document.body.classList.remove('sheet-open'); }, [base]);
  useEffect(() => { document.title = `${t('tagline')} | ${L(SHOP.nameAr, SHOP.nameEn)}`; }, [lang, t, L]);

  const n = s.cart.reduce((a, c) => a + c.qty, 0);
  const submit = (e: FormEvent) => { e.preventDefault(); nav('/shop' + (q.trim() ? '?q=' + encodeURIComponent(q.trim()) : '')); };
  const tabs: [string, string, string | null][] = [['/', 'home', ico.home], ['/shop', 'shop', null], ['/services', 'services', ico.svc], ['/track', 'track', ico.track], ['/cart', 'cart', null]];
  const link = (k: string) => NAV.find((x) => x[1] === k)!;
  const onCmp = loc.pathname.startsWith('/compare');

  return (
    <>
      <a className="skip" href="#main">{t('skip')}</a>
      <header className={'top' + (stuck ? ' stuck' : '')}>
        <div className="top-row wrap">
          <Link to="/" className="brand" aria-label={L(SHOP.nameAr, SHOP.nameEn)}>
            <img className="lm-l" src={BASE + 'img/logo-mark.svg'} alt="" width={40} height={40} />
            <img className="lm-d" src={BASE + 'img/logo-mark-dark.svg'} alt="" width={40} height={40} />
            <span className="brand-t"><b>{L(SHOP.nameAr, SHOP.nameEn)}</b><small>{t('tagline')}</small></span>
          </Link>
          <nav className="nav" id="nav">
            {NAV.map(([h, k]) => <NavLink key={h} to={h} end={h === '/'} className={() => (base === h ? 'on' : '')} aria-current={base === h ? 'page' : undefined}>{t(k)}</NavLink>)}
          </nav>
          <div className="tools">
            <button className="icon-btn" onClick={() => s.setLang(lang === 'ar' ? 'en' : 'ar')} aria-label={lang === 'ar' ? 'English' : 'العربية'}>{t('lang')}</button>
            <button className="icon-btn" onClick={s.toggleTheme} aria-label={theme === 'dark' ? L('الوضع الفاتح', 'Light mode') : L('الوضع الداكن', 'Dark mode')}>{theme === 'dark' ? <Sun /> : <Moon />}</button>
            <Link className="icon-btn wish-btn" to="/wishlist" aria-label={t('wishlist')}><Svg d={ico.heart} />{s.wish.length > 0 && <span className="count">{s.wish.length}</span>}</Link>
            <Link className="icon-btn cart-btn" to="/cart" aria-label={t('cart')}><Cart />{n > 0 && <span className="count">{n}</span>}</Link>
          </div>
        </div>
        <form className="searchbar wrap" role="search" onSubmit={submit}>
          <Search size={20} />
          <input type="search" autoComplete="off" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('search')} aria-label={t('search')} />
          <button className="btn sm">{t('q')}</button>
        </form>
      </header>
      <main id="main" className="wrap enter" tabIndex={-1} key={loc.pathname}><Outlet /></main>
      <footer className="foot">
        <div className="wrap foot-in">
          <div className="foot-b"><b>{L(SHOP.nameAr, SHOP.nameEn)}</b><p>{L(SHOP.addrAr, SHOP.addrEn)}</p><p className="muted">{L('موقع تجريبي: بيانات المنتجات والطلبات للعرض فقط.', 'Sample site: product and order data is for demonstration only.')}</p></div>
          <div className="foot-cols">
            <nav aria-label={t('footShop')}><h4>{t('footShop')}</h4>{['shop', 'services', 'support'].map((k) => <Link key={k} to={link(k)[0]}>{t(k)}</Link>)}</nav>
            <nav aria-label={t('footHelp')}><h4>{t('footHelp')}</h4>{['track', 'warranty', 'faq', 'contact'].map((k) => <Link key={k} to={link(k)[0]}>{t(k)}</Link>)}</nav>
          </div>
        </div>
        <div className="wrap foot-meta">
          <span>© {new Date().getFullYear()} {L(SHOP.nameAr, SHOP.nameEn)} · {t('footer')}</span>
          <span className="foot-sm"><Link to="/credits">{t('credits')}</Link><Link to="/admin">{t('admin')}</Link></span>
        </div>
      </footer>
      <nav className="tabbar" aria-label="Main">
        {tabs.map(([h, k, d]) => (
          <Link key={h} to={h} className={base === h ? 'on' : ''} aria-current={base === h ? 'page' : undefined}>
            {k === 'shop' ? <Shop /> : k === 'cart' ? <Cart /> : <Svg d={d!} />}<span>{t(k)}</span>
            {k === 'cart' && n > 0 && <i className="count">{n}</i>}
          </Link>
        ))}
      </nav>
      <a className="wa-fab" target="_blank" rel="noopener" aria-label={t('whatsapp')} href={`https://wa.me/${SHOP.wa}?text=${encodeURIComponent(L('مرحبًا الأسواني، عندي استفسار', 'Hello Al-Aswani, I have a question'))}`}>
        <svg viewBox="0 0 24 24" width="28" height="28" fill="#fff"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.5l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2c0 1.300.9 2.500 1 2.700.1.2 1.800 2.800 4.400 3.900 1.600.7 2.300.8 3.100.6.500-.1 1.500-.6 1.700-1.200.2-.6.2-1.100.2-1.200-.1-.1-.3-.2-.5-.3z" /></svg>
      </a>
      <div className={'toast' + (s.toastMsg ? ' show' : '')} role="status" aria-live="polite">{s.toastMsg}</div>
      {s.cmp.length > 0 && !onCmp && (
        <div className="cmp-bar"><span>{t('compare')} · <b>{s.cmp.length}</b>/3</span><Link className="btn sm" to="/compare">{t('cmpNow')}</Link><button className="lnk-w" onClick={s.clearCmp}>{t('clear')}</button></div>
      )}
    </>
  );
}
