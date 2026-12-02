import {createContext, useCallback, useContext, useEffect, useMemo, useRef, useState} from 'react';
import type {ReactNode} from 'react';
import {api} from './api';
import {FREE_SHIP, SHIP_FEE, WARRANTY_DEFAULT, CATS} from './data';
import {fmtNum, ta, tt} from './i18n';
import type {Lang} from './i18n';
import type {CouponInfo, Product} from './types';

type CartLine = {id: string; qty: number};
const ls = {
  get<T>(k: string, d: T): T { try { const v = localStorage.getItem('as_' + k); return v ? (JSON.parse(v) as T) : d; } catch { return d; } },
  set(k: string, v: unknown) { try { localStorage.setItem('as_' + k, JSON.stringify(v)); } catch { /* ignore */ } }
};

type Ctx = {
  lang: Lang; setLang: (l: Lang) => void; theme: 'light' | 'dark'; toggleTheme: () => void;
  t: (k: string) => string; ad: (k: string) => string; L: (ar: string, en: string) => string; money: (n: number) => string;
  pname: (p: Product) => string; catName: (k: string) => string; warrantyOf: (p: Product) => number;
  products: Product[]; status: 'loading' | 'ready' | 'error'; reload: () => void; prod: (id: string) => Product | undefined;
  cart: CartLine[]; addToCart: (id: string) => void; setQty: (id: string, qty: number) => void; clearCart: () => void;
  wish: string[]; toggleWish: (id: string) => void; cmp: string[]; toggleCmp: (id: string) => void; clearCmp: () => void;
  recent: string[]; pushRecent: (id: string) => void;
  coupon: CouponInfo | null; setCoupon: (c: CouponInfo | null) => void;
  subtotal: number; discount: number; feeFor: (mode: string) => number;
  toast: (msg: string) => void; toastMsg: string;
};
const C = createContext<Ctx>(null as unknown as Ctx);
export const useShop = () => useContext(C);

export function ShopProvider({children}: {children: ReactNode}) {
  const qp = new URLSearchParams(location.search);
  const [lang, setLangS] = useState<Lang>((qp.get('lang') as Lang) || ls.get<Lang>('lang', 'ar'));
  const [theme, setTheme] = useState<'light' | 'dark'>((qp.get('theme') as 'light' | 'dark') || ls.get('theme', matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
  const [products, setProducts] = useState<Product[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [cart, setCart] = useState<CartLine[]>(ls.get('cart', []));
  const [wish, setWish] = useState<string[]>(ls.get('wish', []));
  const [cmp, setCmp] = useState<string[]>(ls.get('cmp', []));
  const [recent, setRecent] = useState<string[]>(ls.get('recent', []));
  const [coupon, setCouponS] = useState<CouponInfo | null>(ls.get('coupon2', null));
  const [toastMsg, setToastMsg] = useState('');
  const tt0 = useRef<number>(0);

  useEffect(() => {
    document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.dataset.theme = theme; document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [lang, theme]);

  const reload = useCallback(() => {
    setStatus((s) => (s === 'ready' ? s : 'loading'));
    api<{products: Product[]}>('/api/shop').then((r) => { setProducts(r.products); setStatus('ready'); }, () => setStatus((s) => (s === 'ready' ? s : 'error')));
  }, []);
  useEffect(reload, [reload]);

  const t = useCallback((k: string) => tt(lang, k), [lang]);
  const ad = useCallback((k: string) => ta(lang, k), [lang]);
  const L = useCallback((ar: string, en: string) => (lang === 'ar' ? ar : en), [lang]);
  const money = useCallback((n: number) => `${fmtNum(lang, n)} ${tt(lang, 'egp')}`, [lang]);
  const pname = useCallback((p: Product) => (lang === 'ar' ? p.ar : p.en), [lang]);
  const catName = useCallback((k: string) => (CATS[k] ? CATS[k][lang] : k), [lang]);
  const warrantyOf = (p: Product) => p.warranty || WARRANTY_DEFAULT[p.cat] || 12;
  const prod = useCallback((id: string) => products.find((p) => p.id === id), [products]);

  const toast = useCallback((m: string) => {
    setToastMsg(m); clearTimeout(tt0.current); tt0.current = window.setTimeout(() => setToastMsg(''), 1800);
  }, []);
  const buzz = () => { try { navigator.vibrate?.(12); } catch { /* ignore */ } };

  const saveCart = (c: CartLine[]) => { setCart(c); ls.set('cart', c); };
  const addToCart = (id: string) => {
    const p = products.find((x) => x.id === id); if (!p) return;
    const c = cart.find((x) => x.id === id);
    saveCart(c ? cart.map((x) => (x.id === id ? {...x, qty: Math.min(p.stock, x.qty + 1)} : x)) : [...cart, {id, qty: 1}]);
    buzz(); toast(tt(lang, 'added'));
  };
  const setQty = (id: string, qty: number) => {
    const p = products.find((x) => x.id === id);
    saveCart(qty <= 0 ? cart.filter((x) => x.id !== id) : cart.map((x) => (x.id === id ? {...x, qty: Math.min(qty, p?.stock ?? qty)} : x)));
  };
  const clearCart = () => { saveCart([]); setCouponS(null); ls.set('coupon2', null); };
  const toggleWish = (id: string) => {
    const on = wish.includes(id); const n = on ? wish.filter((x) => x !== id) : [...wish, id];
    setWish(n); ls.set('wish', n); buzz(); toast(tt(lang, on ? 'removed' : 'added2'));
  };
  const toggleCmp = (id: string) => {
    if (cmp.includes(id)) { const n = cmp.filter((x) => x !== id); setCmp(n); ls.set('cmp', n); toast(tt(lang, 'removed')); return; }
    if (cmp.length >= 3) { toast(tt(lang, 'cmpMax')); return; }
    const n = [...cmp, id]; setCmp(n); ls.set('cmp', n); toast(tt(lang, 'inCmp'));
  };
  const clearCmp = () => { setCmp([]); ls.set('cmp', []); };
  const pushRecent = useCallback((id: string) => setRecent((r) => { const n = [id, ...r.filter((x) => x !== id)].slice(0, 8); ls.set('recent', n); return n; }), []);
  const setCoupon = (c: CouponInfo | null) => { setCouponS(c); ls.set('coupon2', c); };

  const subtotal = cart.reduce((a, c) => a + (products.find((p) => p.id === c.id)?.price ?? 0) * c.qty, 0);
  const discount = coupon && subtotal >= coupon.min ? Math.min(subtotal, coupon.type === 'pct' ? Math.round((subtotal * coupon.v) / 100) : coupon.v) : 0;
  const feeFor = (mode: string) => { const net = subtotal - discount; return mode === 'pickup' || net === 0 || net >= FREE_SHIP ? 0 : SHIP_FEE; };

  const value = useMemo<Ctx>(() => ({
    lang, setLang: (l) => { setLangS(l); ls.set('lang', l); }, theme, toggleTheme: () => { const n = theme === 'dark' ? 'light' : 'dark'; setTheme(n); ls.set('theme', n); },
    t, ad, L, money, pname, catName, warrantyOf, products, status, reload, prod, cart, addToCart, setQty, clearCart, wish, toggleWish, cmp, toggleCmp, clearCmp,
    recent, pushRecent, coupon, setCoupon, subtotal, discount, feeFor, toast, toastMsg
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [lang, theme, products, status, cart, wish, cmp, recent, coupon, toastMsg, subtotal, discount]);

  return <C.Provider value={value}>{children}</C.Provider>;
}
