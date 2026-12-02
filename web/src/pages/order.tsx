import {useEffect, useState} from 'react';
import type {FormEvent} from 'react';
import {Link, useNavigate, useParams, useSearchParams} from 'react-router-dom';
import {useShop} from '@/lib/store';
import {PAY, SHOP} from '@/lib/data';
import {api, ApiError} from '@/lib/api';
import type {Order} from '@/lib/types';
import {Print} from '@/components/icons';
import {payInfo} from './cart';
import {useSeo} from './ready';

const BASE = import.meta.env.BASE_URL;
const STEPS = ['new', 'confirmed', 'shipped', 'delivered'];

function ConfirmBox({o, onDone}: {o: Order; onDone: (o: Order) => void}) {
  const s = useShop();
  const {t} = s;
  const [busy, setBusy] = useState(false);
  if (o.pay === 'cod') return <p className="note">{t('payCod')}</p>;
  if (o.payStatus === 'confirmed') return <p className="ok-note">✓ {t('payOk')}</p>;
  if (o.payConfirm) return <p className="note">{t('payReview')}</p>;
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); const f = e.currentTarget; if (!f.reportValidity()) return;
    const v = (n: string) => (f.elements.namedItem(n) as HTMLInputElement).value.trim();
    setBusy(true);
    try {
      const r = await api<{order: Order}>(`/api/orders/${o.id}/payment`, {method: 'POST', body: {phone: o.phone, from: v('from'), ref: v('ref'), amt: Number(v('amt'))}});
      s.toast(t('saved')); onDone(r.order);
    } catch { s.toast(s.L('تعذر الحفظ', 'Could not save')); setBusy(false); }
  };
  return (
    <form className="payc" onSubmit={submit}><h3>{t('confirmPay')}</h3><div className="muted">{payInfo(s, o.pay, false)}</div>
      <label className="f"><span>{t('payFrom')}</span><input name="from" type="tel" required /></label>
      <label className="f"><span>{t('payRef')}</span><input name="ref" required /></label>
      <label className="f"><span>{t('payAmt')}</span><input name="amt" type="number" required defaultValue={o.total} /></label>
      <button className="btn block" disabled={busy}>{t('sendConfirm')}</button></form>
  );
}

export function Done() {
  const s = useShop();
  const {t, L} = s;
  const {id = ''} = useParams();
  const [sp] = useSearchParams();
  const [o, setO] = useState<Order | null>(() => { try { const x = JSON.parse(sessionStorage.getItem('as_last_order') ?? 'null') as Order | null; return x && x.id === id ? x : null; } catch { return null; } });
  const [missing, setMissing] = useState(false);
  useSeo(t('orderDone'));
  useEffect(() => {
    const p = sp.get('p') ?? o?.phone ?? '';
    api<{order: Order}>(`/api/orders/lookup?o=${encodeURIComponent(id)}&p=${encodeURIComponent(p)}`).then((r) => setO(r.order), () => { if (!o) setMissing(true); });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);
  if (!o) return missing ? <p className="note bad narrow" style={{marginTop: 24}}>{t('notFound')}</p> : <div className="sk-b" style={{height: 240, marginTop: 24}} />;
  const msg = `${L('طلب جديد', 'New order')} ${o.id}\n${o.items.map((i) => `${i.qty}× ${i.name}`).join('\n')}\n${t('total')}: ${s.money(o.total)}`;
  const pm = PAY[o.pay];
  return (
    <>
      <div className="done card pad no-print">
        <div className="check" aria-hidden="true">✓</div><h1>{t('orderDone')}</h1>
        <p>{t('orderNo')}: <b className="ono">{o.id}</b></p><p className="muted">{t('keepNo')}</p>
        <div className="confirm-box"><ConfirmBox o={o} onDone={setO} /></div>
        <div className="next"><b>{t('next1')}</b><ol><li>{t('n1')}</li><li>{t('n2')}</li><li>{t('n3')}</li></ol></div>
        <div className="hero-cta"><a className="btn wa" target="_blank" rel="noopener" href={`https://wa.me/${SHOP.wa}?text=${encodeURIComponent(msg)}`}>{t('sendWa')}</a><Link className="btn ghost" to={`/track?o=${o.id}&p=${o.phone}`}>{t('trackT')}</Link></div>
      </div>
      <section className="receipt card pad" aria-label={t('receipt')}>
        <div className="rc-h"><div className="rc-brand"><img className="lm-l" src={BASE + 'img/logo-mark.svg'} width={40} height={40} alt="" /><img className="lm-d" src={BASE + 'img/logo-mark-dark.svg'} width={40} height={40} alt="" /><div><b>{L(SHOP.nameAr, SHOP.nameEn)}</b><small className="muted">{L(SHOP.addrAr, SHOP.addrEn)}</small></div></div><div className="rc-id"><b>{t('receipt')}</b><span className="ono">{o.id}</span></div></div>
        <dl className="rc-meta">
          <div><dt>{t('date')}</dt><dd>{new Date(o.ts).toLocaleString(s.lang === 'ar' ? 'ar-EG' : 'en-GB')}</dd></div>
          <div><dt>{t('customer')}</dt><dd>{o.name} · <bdi>{o.phone}</bdi></dd></div>
          <div><dt>{t('delivery')}</dt><dd>{o.mode === 'pickup' ? t('pickup') : `${o.gov} · ${o.addr}`}</dd></div>
          <div><dt>{t('pay')}</dt><dd>{L(pm.ar, pm.en)}</dd></div>
        </dl>
        <table className="rc-t"><thead><tr><th>{t('item')}</th><th>{t('qty')}</th><th>{t('unit')}</th><th>{t('total')}</th></tr></thead>
          <tbody>{o.items.map((i) => <tr key={i.id}><td>{i.name}</td><td>{i.qty}</td><td>{s.money(i.price)}</td><td>{s.money(i.price * i.qty)}</td></tr>)}</tbody></table>
        <div className="rc-sum">
          <div className="row"><span>{t('subtotal')}</span><b>{s.money(o.sub)}</b></div>
          {o.discount > 0 && <div className="row"><span>{t('discount')} ({o.coupon})</span><b>− {s.money(o.discount)}</b></div>}
          <div className="row"><span>{t('delivery')}</span><b>{o.fee ? s.money(o.fee) : t('free')}</b></div>
          <div className="row tot"><span>{t('totalPaid')}</span><b>{s.money(o.total)}</b></div>
        </div>
        <p className="muted rc-f">{t('thanks')} · {L('إيصال تجريبي', 'Sample receipt')}</p>
        <div className="no-print"><button className="btn ghost" onClick={() => window.print()}><Print /> {t('print')}</button></div>
      </section>
    </>
  );
}

export function Track() {
  const s = useShop();
  const {t} = s;
  const [sp] = useSearchParams();
  const nav = useNavigate();
  const oid = sp.get('o') ?? '', ph = sp.get('p') ?? '';
  const [o, setO] = useState<Order | null>(null);
  const [state, setState] = useState<'idle' | 'loading' | 'found' | 'none' | 'error'>('idle');
  useSeo(t('trackT'));
  useEffect(() => {
    if (!oid) { setState('idle'); setO(null); return; }
    setState('loading');
    api<{order: Order}>(`/api/orders/lookup?o=${encodeURIComponent(oid)}&p=${encodeURIComponent(ph)}`).then((r) => { setO(r.order); setState('found'); }, (e) => { setO(null); setState(e instanceof ApiError && e.status === 404 ? 'none' : 'error'); });
  }, [oid, ph]);
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); const f = e.currentTarget;
    nav(`/track?o=${encodeURIComponent((f.elements.namedItem('tro') as HTMLInputElement).value.trim())}&p=${encodeURIComponent((f.elements.namedItem('trp') as HTMLInputElement).value.trim())}`);
  };
  return (
    <>
      <h1 className="h1">{t('trackT')}</h1>
      <div className="card pad narrow"><form onSubmit={submit}>
        <label className="f"><span>{t('orderNo')}</span><input name="tro" required placeholder="AS-123456" defaultValue={oid} /></label>
        <label className="f"><span>{t('phone')}</span><input name="trp" type="tel" required inputMode="tel" placeholder="01XXXXXXXXX" defaultValue={ph} /></label>
        <button className="btn block">{t('trackBtn')}</button></form></div>
      {state === 'found' && o && (
        <div className="card pad narrow res">
          <p>{t('orderNo')}: <b className="ono">{o.id}</b></p>
          <p className="muted">{new Date(o.ts).toLocaleString(s.lang === 'ar' ? 'ar-EG' : 'en-GB')} · {s.money(o.total)}</p>
          {o.status === 'cancelled' ? <p className="note bad">{t('st_cancelled')}</p> : (
            <ol className="tl">{STEPS.map((x, i) => <li key={x} className={STEPS.indexOf(o.status) >= i ? 'on' : ''}><i /><span>{t('st_' + x)}</span></li>)}</ol>)}
          <ul className="items">{o.items.map((i) => <li key={i.id}>{i.qty}× {i.name}</li>)}</ul>
          <div className="confirm-box"><ConfirmBox o={o} onDone={setO} /></div>
          <Link className="btn ghost sm" to={`/done/${o.id}?p=${encodeURIComponent(o.phone)}`}>{t('receipt')}</Link>
        </div>
      )}
      {state === 'none' && <div className="narrow"><p className="note bad">{t('notFound')}</p></div>}
      {state === 'error' && <div className="narrow"><p className="note bad">{s.L('تعذر الوصول للخادم.', 'Could not reach the server.')}</p></div>}
      {state === 'idle' && <p className="empty-s muted narrow">{t('trackEmpty')}</p>}
    </>
  );
}
