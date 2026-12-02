import {useState} from 'react';
import type {FormEvent} from 'react';
import {useSearchParams} from 'react-router-dom';
import {useShop} from '@/lib/store';
import {api} from '@/lib/api';
import {Svg} from '@/components/icons';
import {useSeo} from './ready';

const SVCS: [string, string, string, string][] = [
  ['win', 'winT', 'winD', 'M3 5l8-1v8H3zM13 3.5l8-1.5V12h-8zM3 13h8v8l-8-1zM13 13h8v9l-8-1.5z'],
  ['game', 'gameT', 'gameD', 'M6 11h4M8 9v4M15 12h.01M18 10h.01M17.3 5H6.7a4 4 0 0 0-3.9 3.2l-1.3 6A3 3 0 0 0 4.4 18c1 0 1.7-.5 2.3-1.3L8 15h8l1.3 1.7c.6.8 1.3 1.3 2.3 1.3a3 3 0 0 0 2.9-3.8l-1.3-6A4 4 0 0 0 17.3 5z'],
  ['setup', 'setupT', 'setupD', 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z']
];

function RequestForm({types, def}: {types: string[]; def: string}) {
  const s = useShop();
  const {t} = s;
  const [type, setType] = useState(def);
  const [done, setDone] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const lic = ['win', 'game'].includes(type);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); const f = e.currentTarget; if (!f.reportValidity()) return;
    const v = (n: string) => ((f.elements.namedItem(n) as HTMLInputElement | null)?.value ?? '').trim();
    setBusy(true);
    try {
      const r = await api<{id: string}>('/api/requests', {method: 'POST', body: {type, name: v('name'), phone: v('phone'), device: v('device'), ver: type === 'win' ? v('ver') : '', details: v('details')}});
      setDone(r.id);
    } catch { s.toast(s.L('تعذر إرسال الطلب. حاول مرة أخرى.', 'Could not send the request. Try again.')); setBusy(false); }
  };
  if (done) return <div className="card pad narrow done"><div className="check" aria-hidden="true">✓</div><p>{t('reqDone')}</p><p>{t('reqNo')}: <b className="ono">{done}</b></p></div>;
  return (
    <form className="card pad narrow" onSubmit={submit} noValidate><h3>{t('reqT')}</h3>
      <label className="f"><span>{t('svcType')}</span><select value={type} onChange={(e) => setType(e.target.value)}>{types.map((k) => <option key={k} value={k}>{t('t_' + k)}</option>)}</select></label>
      {type === 'win' && <label className="f"><span>{t('ver')}</span><select name="ver"><option>Windows 11</option><option>Windows 10</option><option>Windows 8.1</option><option>Windows 7</option></select></label>}
      <label className="f"><span>{t('name')}</span><input name="name" required minLength={2} /></label>
      <label className="f"><span>{t('phone')}</span><input name="phone" type="tel" required inputMode="tel" pattern="01[0-9]{9}" placeholder="01XXXXXXXXX" /></label>
      <label className="f"><span>{t('device')}</span><input name="device" placeholder="Lenovo / HP / Dell..." /></label>
      <label className="f"><span>{t('details')}</span><textarea name="details" rows={3} required minLength={3} /></label>
      {lic && <label className="chk lic"><input type="checkbox" required /><span>{t('licNote')}</span></label>}
      <button className="btn lg block" disabled={busy}>{t('submit')}</button>
    </form>
  );
}

export function Services() {
  const s = useShop();
  const {t} = s;
  const [sp] = useSearchParams();
  useSeo(t('svcT'), s.L('تسطيب ويندوز 7 إلى 11 وتسطيب الألعاب وإعداد الجهاز بترخيصك الخاص.', 'Windows 7 to 11 and game installation, device setup, using your own licence.'));
  return (
    <>
      <h1 className="h1">{t('svcT')}</h1><p className="lead">{t('svcS')}</p>
      <div className="svcs">{SVCS.map(([k, a, b, d]) => <div key={k} className="card pad svc reveal"><span className="sico"><Svg d={d} size={26} /></span><h3>{t(a)}</h3><p>{t(b)}</p></div>)}</div>
      <div className="policy reveal"><b>{t('policyT')}</b><p>{t('policy')}</p></div>
      <RequestForm types={['win', 'game', 'setup']} def={sp.get('t') ?? 'win'} />
    </>
  );
}

export function Support() {
  const s = useShop();
  useSeo(s.t('supT'));
  return <><h1 className="h1">{s.t('supT')}</h1><p className="lead">{s.t('supS')}</p><RequestForm types={['repair', 'support']} def="repair" /></>;
}
