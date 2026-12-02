import {useState} from 'react';
import type {FormEvent} from 'react';
import {Link, useNavigate} from 'react-router-dom';
import {useShop} from '@/lib/store';
import {FREE_SHIP, PAY} from '@/lib/data';
import {api, ApiError} from '@/lib/api';
import type {CouponInfo, Order} from '@/lib/types';
import {EmptyState} from '@/components/product-card';
import {ProductImg} from '@/components/product-img';
import {Cart as CartIcon} from '@/components/icons';
import {Ready, useSeo} from './ready';
import GOVS from '@/lib/govs.json';

export function Cart() {
  useSeo(useShop().t('cart'));
  return <Ready><CartBody /></Ready>;
}

function CartBody() {
  const s = useShop();
  const {t} = s;
  const [code, setCode] = useState(s.coupon?.code ?? '');
  if (!s.cart.length) return (<><h1 className="h1">{t('cart')}</h1><EmptyState icon="M2 3h3l2.7 12.4a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 7H6" title={t('cartEmpty')} text={t('cartEmptyD')} cta={<Link className="btn lg" to="/shop">{t('shopNow')}</Link>} /></>);
  const net = s.subtotal - s.discount, fee = s.feeFor('delivery');
  const left = Math.max(0, FREE_SHIP - net), pct = Math.min(100, Math.round((net / FREE_SHIP) * 100));
  const apply = async (e: FormEvent) => {
    e.preventDefault();
    const c = code.trim().toUpperCase();
    if (!c) { s.setCoupon(null); return; }
    try {
      const r = await api<CouponInfo>('/api/coupons/check', {method: 'POST', body: {code: c, subtotal: s.subtotal}});
      s.setCoupon({code: r.code, type: r.type, v: r.v, min: r.min, ar: r.ar, en: r.en}); s.toast(t('couponOk'));
    } catch (err) { s.toast(err instanceof ApiError && err.code === 'min' ? t('couponMin') : t('couponBad')); }
  };
  return (
    <>
      <h1 className="h1">{t('cart')}</h1>
      <div className="cart-l">
        <div className="lines">{s.cart.map((c) => {
          const p = s.prod(c.id); if (!p) return null;
          return (
            <div key={c.id} className="line card">
              <Link to={`/product/${p.id}`} className="lim"><ProductImg p={p} small sizes="84px" /></Link>
              <div className="li"><Link to={`/product/${p.id}`}><b>{s.pname(p)}</b></Link><div className="muted">{s.money(p.price)}</div>
                <div className="qty"><button onClick={() => s.setQty(c.id, c.qty - 1)} aria-label="−">−</button><span aria-live="polite">{c.qty}</span><button onClick={() => s.setQty(c.id, c.qty + 1)} aria-label="+">+</button><button className="lnk" onClick={() => s.setQty(c.id, 0)}>{t('remove')}</button></div></div>
              <b className="lt">{s.money(p.price * c.qty)}</b>
            </div>
          );
        })}</div>
        <aside className="sum card">
          <div className="ship"><p>{left ? <>{t('freeShipLeft')}: <b>{s.money(left)}</b></> : <>✓ {t('freeShipOk')}</>}</p><div className="bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}><i style={{width: pct + '%'}} /></div></div>
          <form className="cp" onSubmit={apply}><label className="f"><span>{t('coupon')}</span><div className="cp-row"><input value={code} onChange={(e) => setCode(e.target.value)} autoComplete="off" dir="ltr" placeholder="ASWANI10" /><button className="btn sm">{t('apply')}</button></div></label>
            {s.coupon && s.discount > 0 && <p className="ok-note">✓ {t('couponOk')}: {s.L(s.coupon.ar, s.coupon.en)}</p>}</form>
          <div className="row"><span>{t('subtotal')}</span><b>{s.money(s.subtotal)}</b></div>
          {s.discount > 0 && <div className="row ok-note"><span>{t('discount')}</span><b>− {s.money(s.discount)}</b></div>}
          <div className="row"><span>{t('delivery')}</span><b>{fee ? s.money(fee) : t('free')}</b></div>
          <div className="row tot"><span>{t('total')}</span><b>{s.money(net + fee)}</b></div>
          <Link className="btn lg block" to="/checkout">{t('checkout')}</Link>
        </aside>
      </div>
    </>
  );
}

export function payInfo(s: ReturnType<typeof useShop>, k: string, copy = true) {
  const m = PAY[k];
  if (k === 'cod') return <p>{s.t('codNote')}</p>;
  return (<><p>{s.t('sendTo')} <b>{s.L(m.ar, m.en)}</b></p><div className="acc"><span>{s.t('accNum')}</span><b dir="ltr">{m.num}</b>
    {copy && <button type="button" className="btn sm ghost" onClick={() => { navigator.clipboard?.writeText(m.num); s.toast(s.L('تم النسخ', 'Copied')); }}>{s.L('نسخ', 'Copy')}</button>}</div></>);
}

export function Checkout() {
  useSeo(useShop().t('checkout'));
  return <Ready><CheckoutBody /></Ready>;
}

function CheckoutBody() {
  const s = useShop();
  const {t, L} = s;
  const nav = useNavigate();
  const [mode, setMode] = useState<'delivery' | 'pickup'>('delivery');
  const [pay, setPay] = useState('cod');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  if (!s.cart.length) return <EmptyState icon="M2 3h3l2.7 12.4" title={t('cartEmpty')} text={t('cartEmptyD')} cta={<Link className="btn lg" to="/shop">{t('shopNow')}</Link>} />;
  const fee = s.feeFor(mode), net = s.subtotal - s.discount;
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = e.currentTarget;
    if (!f.reportValidity()) return;
    const v = (n: string) => ((f.elements.namedItem(n) as HTMLInputElement | null)?.value ?? '').trim();
    setBusy(true); setErr('');
    try {
      const r = await api<{order: Order}>('/api/orders', {method: 'POST', body: {
        name: v('name'), phone: v('phone'), mode, gov: v('gov'), addr: v('addr'), notes: v('notes'), pay, coupon: s.discount ? s.coupon?.code ?? '' : '', lang: s.lang,
        items: s.cart.map((c) => ({id: c.id, qty: c.qty}))
      }});
      s.clearCart(); s.reload();
      sessionStorage.setItem('as_last_order', JSON.stringify(r.order));
      nav(`/done/${r.order.id}?p=${encodeURIComponent(r.order.phone)}`);
    } catch (x) {
      const code = x instanceof ApiError ? x.code : 'network';
      setErr(code === 'out-of-stock' ? L('أحد المنتجات لم يعد متوفرًا بالكمية المطلوبة. راجع السلة.', 'An item is no longer available in that quantity. Check your cart.') : code === 'network' ? L('تعذر الوصول للخادم. حاول مرة أخرى.', 'Could not reach the server. Try again.') : L('تعذر إتمام الطلب. راجع البيانات.', 'Could not place the order. Check the details.'));
      s.reload(); setBusy(false);
    }
  };
  return (
    <>
      <h1 className="h1">{t('checkout')}</h1>
      <form className="co-l" noValidate onSubmit={submit}>
        <div className="card pad">
          <label className="f"><span>{t('name')}</span><input name="name" required minLength={2} autoComplete="name" /></label>
          <label className="f"><span>{t('phone')}</span><input name="phone" type="tel" required inputMode="tel" pattern="01[0-9]{9}" placeholder="01XXXXXXXXX" autoComplete="tel" /></label>
          <div className="seg" role="radiogroup">
            <label><input type="radio" name="mode" checked={mode === 'delivery'} onChange={() => setMode('delivery')} /><span>{t('deliv')}</span></label>
            <label><input type="radio" name="mode" checked={mode === 'pickup'} onChange={() => setMode('pickup')} /><span>{t('pickup')}</span></label>
          </div>
          <div hidden={mode === 'pickup'}>
            <label className="f"><span>{t('gov')}</span><select name="gov">{(GOVS as string[][]).map((g) => <option key={g[1]} value={g[1]}>{L(g[0], g[1])}</option>)}</select></label>
            <label className="f"><span>{t('addr')}</span><input name="addr" required={mode === 'delivery'} autoComplete="street-address" /></label>
          </div>
          <label className="f"><span>{t('notes')}</span><textarea name="notes" rows={2} /></label>
        </div>
        <div className="card pad">
          <h3>{t('payMethod')}</h3><p className="muted">{t('payNote')}</p>
          <div className="pays">{Object.entries(PAY).map(([k, m]) => <label key={k} className="pay"><input type="radio" name="pay" checked={pay === k} onChange={() => setPay(k)} /><span>{L(m.ar, m.en)}</span></label>)}</div>
          <div className="payinfo">{payInfo(s, pay)}</div>
        </div>
        <aside className="sum card">
          <div className="row"><span>{t('subtotal')}</span><b>{s.money(s.subtotal)}</b></div>
          {s.discount > 0 && <div className="row ok-note"><span>{t('discount')} ({s.coupon?.code})</span><b>− {s.money(s.discount)}</b></div>}
          <div className="row"><span>{t('delivery')}</span><b>{fee ? s.money(fee) : t('free')}</b></div>
          <div className="row tot"><span>{t('total')}</span><b>{s.money(net + fee)}</b></div>
          {err && <p className="note bad" role="alert">{err}</p>}
          <button className="btn lg block" type="submit" disabled={busy}>{busy ? L('جارٍ الإرسال...', 'Sending...') : t('placeOrder')}</button>
          <p className="muted" style={{fontSize: '.85rem', margin: 0}}>{L('طلب تجريبي: لا يتم دفع أو شحن أي شيء فعلي.', 'Sample order: nothing is actually paid or shipped.')}</p>
        </aside>
      </form>
      <span hidden><CartIcon /></span>
    </>
  );
}
