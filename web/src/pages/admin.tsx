import {useCallback, useEffect, useState} from 'react';
import type {FormEvent, ReactNode} from 'react';
import {Link} from 'react-router-dom';
import {Bell, Boxes, ClipboardList, LayoutDashboard, LogOut, Moon, Pencil, Plus, Star, Sun, Trash2, Wrench} from 'lucide-react';
import {useShop} from '@/lib/store';
import {adminToken, api, ApiError} from '@/lib/api';
import {CATS, DEMO_ADMIN_PASSWORD, PAY} from '@/lib/data';
import {fmtNum} from '@/lib/i18n';
import type {Order, Product, ServiceRequest} from '@/lib/types';
import {Button} from '@/components/ui/button';
import {Input} from '@/components/ui/input';
import {Label} from '@/components/ui/label';
import {Textarea} from '@/components/ui/textarea';
import {Badge} from '@/components/ui/badge';
import {Dialog, DialogContent, DialogHeader, DialogTitle} from '@/components/ui/dialog';
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from '@/components/ui/select';
import {Tabs, TabsList, TabsTrigger, TabsContent} from '@/components/ui/tabs';
import {ProductImg} from '@/components/product-img';
import {cn} from '@/lib/utils';

const BASE = import.meta.env.BASE_URL;
type Overview = {products: Product[]; orders: Order[]; requests: ServiceRequest[]};
const KINDS = ['laptop', 'desktop', 'printer', 'mouse', 'keyboard', 'headset', 'ssd'];

export default function Admin() {
  const s = useShop();
  const [authed, setAuthed] = useState(!!adminToken.get());
  useEffect(() => { document.title = s.ad('title') + ' | ' + s.L('الأسواني', 'Al-Aswani'); }, [s]);
  return (
    <div className="min-h-screen bg-background text-foreground">
      {authed ? <Dashboard onOut={() => { adminToken.set(''); setAuthed(false); }} /> : <Login onIn={() => setAuthed(true)} />}
      <div className={'toast' + (s.toastMsg ? ' show' : '')} role="status">{s.toastMsg}</div>
    </div>
  );
}

function Login({onIn}: {onIn: () => void}) {
  const s = useShop();
  const [pw, setPw] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault(); setBusy(true);
    try {
      const r = await api<{token: string}>('/api/admin/login', {method: 'POST', body: {password: pw}});
      adminToken.set(r.token); onIn();
    } catch (x) { s.toast(x instanceof ApiError && x.status === 401 ? s.ad('bad') : s.L('تعذر الوصول للخادم', 'Could not reach the server')); setBusy(false); }
  };
  return (
    <div className="mx-auto mt-[10vh] max-w-sm px-4">
      <form onSubmit={submit} className="rounded-xl border bg-card p-6 text-center shadow-sm">
        <img className="lm-l mx-auto mb-3" src={BASE + 'img/logo-mark.svg'} width={64} height={64} alt="" />
        <img className="lm-d mx-auto mb-3" src={BASE + 'img/logo-mark-dark.svg'} width={64} height={64} alt="" />
        <h1 className="mb-4 text-xl font-bold">{s.ad('title')}</h1>
        <div className="mb-4 grid gap-2 text-start"><Label htmlFor="pw">{s.ad('pass')}</Label><Input id="pw" type="password" autoComplete="current-password" value={pw} onChange={(e) => setPw(e.target.value)} required className="h-11" /></div>
        <Button className="h-11 w-full" disabled={busy}>{s.ad('login')}</Button>
        <p className="mt-4 text-sm text-muted-foreground">{s.L('نسخة تجريبية. كلمة المرور التجريبية:', 'Sample site. Demo password:')} <code dir="ltr" className="rounded bg-muted px-1.5 py-0.5">{DEMO_ADMIN_PASSWORD}</code></p>
        <p className="mt-1 text-xs text-muted-foreground">{s.L('تتحقق منها واجهة الـ API على الخادم، وليس المتصفح.', 'Checked by the API on the server, not in the browser.')}</p>
        <Link to="/" className="mt-4 inline-block text-sm text-primary underline">{s.L('العودة للمتجر', 'Back to the shop')}</Link>
      </form>
    </div>
  );
}

function Dashboard({onOut}: {onOut: () => void}) {
  const s = useShop();
  const {ad, L} = s;
  const [d, setD] = useState<Overview | null>(null);
  const [err, setErr] = useState(false);
  const [tab, setTab] = useState('dash');
  const [edit, setEdit] = useState<Product | 'new' | null>(null);
  const [del, setDel] = useState<Product | null>(null);

  const load = useCallback(() => {
    api<Overview>('/api/admin/overview', {admin: true}).then(setD, (e) => { if (e instanceof ApiError && e.status === 401) onOut(); else setErr(true); });
  }, [onOut]);
  useEffect(load, [load]);
  const act = async (fn: () => Promise<unknown>, msg?: string) => {
    try { await fn(); if (msg) s.toast(msg); load(); s.reload(); } catch (e) { if (e instanceof ApiError && e.status === 401) onOut(); else s.toast(L('تعذر الحفظ', 'Could not save')); }
  };

  if (err) return <div className="p-10 text-center"><p>{L('تعذر تحميل البيانات.', 'Could not load data.')}</p><Button className="mt-3" onClick={() => { setErr(false); load(); }}>{L('إعادة المحاولة', 'Retry')}</Button></div>;
  if (!d) return <div className="p-10 text-center text-muted-foreground" aria-busy="true">{L('جارٍ التحميل...', 'Loading...')}</div>;

  const nNew = d.orders.filter((o) => o.status === 'new').length, nReq = d.requests.filter((r) => r.status === 'new').length;
  const rev = d.orders.filter((o) => o.status !== 'cancelled').reduce((a, o) => a + o.total, 0);
  const low = d.products.filter((p) => p.stock <= 3);
  const fmt = (ts: number) => new Date(ts).toLocaleString(s.lang === 'ar' ? 'ar-EG' : 'en-GB', {dateStyle: 'medium', timeStyle: 'short'});

  const exportCsv = () => {
    const rows = [['id', 'date', 'name', 'phone', 'mode', 'gov', 'address', 'payment', 'pay_status', 'status', 'total']].concat(d.orders.map((o) => [o.id, new Date(o.ts).toISOString(), o.name, o.phone, o.mode, o.gov, o.addr, o.pay, o.payStatus, o.status, String(o.total)]));
    const csv = '\ufeff' + rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], {type: 'text/csv'})); a.download = 'orders.csv'; a.click();
  };

  const tabs: [string, ReactNode, number][] = [['dash', <LayoutDashboard key="a" className="size-4" />, 0], ['prods', <Boxes key="b" className="size-4" />, 0], ['orders', <ClipboardList key="c" className="size-4" />, nNew], ['reqs', <Wrench key="d" className="size-4" />, nReq]];

  return (
    <>
      <header className="sticky top-0 z-30 border-b bg-card">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4">
          <Link to="/" className="flex items-center gap-2">
            <img className="lm-l" src={BASE + 'img/logo-mark.svg'} width={36} height={36} alt="" /><img className="lm-d" src={BASE + 'img/logo-mark-dark.svg'} width={36} height={36} alt="" />
            <span className="leading-tight"><b className="block text-base">{L('الأسواني', 'Al-Aswani')}</b><small className="text-xs text-muted-foreground">{ad('title')}</small></span>
          </Link>
          <div className="ms-auto flex items-center gap-1.5">
            <Button variant="outline" size="sm" onClick={() => s.setLang(s.lang === 'ar' ? 'en' : 'ar')}>{s.lang === 'ar' ? 'EN' : 'عربي'}</Button>
            <Button variant="outline" size="icon" onClick={s.toggleTheme} aria-label="theme">{s.theme === 'dark' ? <Sun className="size-4" /> : <Moon className="size-4" />}</Button>
            <Button variant="outline" size="sm" onClick={onOut}><LogOut className="size-4" /><span className="hidden sm:inline">{ad('out')}</span></Button>
          </div>
        </div>
      </header>
      <Tabs value={tab} onValueChange={setTab} className="mx-auto max-w-6xl px-4 pb-28 pt-4">
        <TabsList className="fixed inset-x-0 bottom-0 z-40 grid h-16 grid-cols-4 rounded-none border-t bg-card p-1 md:static md:inline-flex md:h-10 md:rounded-md md:border-0 md:bg-muted">
          {tabs.map(([k, i, n]) => (
            <TabsTrigger key={k} value={k} className="flex-col gap-0.5 text-xs md:flex-row md:gap-2 md:text-sm">
              <span className="relative">{i}{n > 0 && <span className="absolute -end-2 -top-2 grid size-4 place-items-center rounded-full bg-destructive text-[10px] text-destructive-foreground">{n}</span>}</span>{ad(k)}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="dash">
          <div className="my-4 grid grid-cols-2 gap-3 md:grid-cols-4">
            <Stat n={String(nNew)} label={ad('sOrders')} /><Stat n={s.money(rev)} label={ad('sRev')} /><Stat n={String(low.length)} label={ad('sLow')} warn /><Stat n={String(nReq)} label={ad('sReq')} />
          </div>
          <h2 className="mb-2 text-lg font-bold">{ad('sLow')}</h2>
          <div className="grid gap-3 md:grid-cols-2">{low.map((p) => <ProdRow key={p.id} p={p} act={act} onEdit={() => setEdit(p)} onDel={() => setDel(p)} />)}</div>
          <div className="my-5 flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={exportCsv}>{ad('export')}</Button>
            <Button variant="outline" size="sm" onClick={() => act(() => api('/api/admin/products-reset', {method: 'POST', admin: true}), ad('saved'))}>{ad('reset')}</Button>
          </div>
          <p className="text-sm text-muted-foreground">{L('بياناتك محفوظة في قاعدة بيانات Neon داخل مساحة عمل خاصة بمتصفحك. لا يراها زوار آخرون.', 'Your data lives in a Neon database, inside a workspace private to your browser. Other visitors do not see it.')}</p>
        </TabsContent>

        <TabsContent value="prods">
          <div className="my-4 flex items-center justify-between gap-2"><h1 className="text-xl font-bold">{ad('prods')} ({d.products.length})</h1><Button onClick={() => setEdit('new')}><Plus className="size-4" />{ad('add')}</Button></div>
          <div className="grid gap-3 md:grid-cols-2">{d.products.map((p) => <ProdRow key={p.id} p={p} act={act} onEdit={() => setEdit(p)} onDel={() => setDel(p)} />)}</div>
        </TabsContent>

        <TabsContent value="orders">
          <h1 className="my-4 text-xl font-bold">{ad('orders')} ({d.orders.length})</h1>
          <div className="grid gap-3 md:grid-cols-2">
            {d.orders.length === 0 && <p className="rounded-xl border bg-card p-8 text-center text-muted-foreground md:col-span-2">{ad('noOrders')}</p>}
            {d.orders.map((o) => (
              <div key={o.id} className="grid gap-3 rounded-xl border bg-card p-4">
                <div className="flex items-start justify-between gap-2">
                  <div><b>{o.id}</b> <StatusBadge status={o.status} label={ad('st_' + o.status)} /><div className="text-sm text-muted-foreground">{fmt(o.ts)}</div></div><b>{s.money(o.total)}</b>
                </div>
                <div className="grid gap-0.5 text-sm text-muted-foreground">
                  <span><b className="text-foreground">{o.name}</b> · <bdi>{o.phone}</bdi></span>
                  <span>{ad('mode')}: {o.mode === 'pickup' ? ad('pickup') : ad('deliv')}{o.addr ? ` · ${o.gov} · ${o.addr}` : ''}</span>
                  <span>{o.items.map((i) => `${i.qty}× ${i.name}`).join('، ')}</span>
                  <span>{ad('pay')}: {PAY[o.pay]?.[s.lang]} <PayBadge o={o} ad={ad} /></span>
                  {o.payConfirm && <span>{ad('payConf')}: <b className="text-foreground"><bdi>{o.payConfirm.from}</bdi> · <bdi>{o.payConfirm.ref}</bdi> · {s.money(o.payConfirm.amt)}</b></span>}
                  {o.discount > 0 && <span>{L('خصم', 'Discount')} ({o.coupon}): − {s.money(o.discount)}</span>}
                  {o.notes && <span>{o.notes}</span>}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <StatusSelect value={o.status} options={['new', 'confirmed', 'shipped', 'delivered', 'cancelled']} label={(v) => ad('st_' + v)} onChange={(v) => act(() => api(`/api/admin/orders/${o.id}`, {method: 'PATCH', body: {status: v}, admin: true}))} />
                  <Button asChild variant="outline" size="sm"><a target="_blank" rel="noopener" href={`https://wa.me/20${o.phone.replace(/^0/, '')}?text=${encodeURIComponent((s.lang === 'ar' ? 'بخصوص طلبك ' : 'About your order ') + o.id)}`}>WhatsApp</a></Button>
                  {o.pay !== 'cod' && o.payStatus !== 'confirmed' && <Button size="sm" onClick={() => act(() => api(`/api/admin/orders/${o.id}`, {method: 'PATCH', body: {approvePayment: true}, admin: true}))}>{ad('approve')}</Button>}
                </div>
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="reqs">
          <h1 className="my-4 text-xl font-bold">{ad('reqs')} ({d.requests.length})</h1>
          <div className="grid gap-3 md:grid-cols-2">
            {d.requests.length === 0 && <p className="rounded-xl border bg-card p-8 text-center text-muted-foreground md:col-span-2">{ad('noReqs')}</p>}
            {d.requests.map((r) => (
              <div key={r.id} className="grid gap-3 rounded-xl border bg-card p-4">
                <div><b>{r.id}</b> <Badge variant="secondary">{ad('t_' + r.type)}</Badge><div className="text-sm text-muted-foreground">{fmt(r.ts)}</div></div>
                <div className="grid gap-0.5 text-sm text-muted-foreground"><span><b className="text-foreground">{r.name}</b> · <bdi>{r.phone}</bdi></span>{r.device && <span>{r.device}{r.ver ? ` · ${r.ver}` : ''}</span>}<span>{r.details}</span></div>
                <div className="flex items-center gap-2">
                  <StatusSelect value={r.status} options={['new', 'progress', 'done']} label={(v) => ad('rq_' + v)} onChange={(v) => act(() => api(`/api/admin/requests/${r.id}`, {method: 'PATCH', body: {status: v}, admin: true}))} />
                  <Button asChild variant="outline" size="sm"><a href={`tel:${r.phone}`}>☎</a></Button>
                </div>
              </div>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      <ProductDialog target={edit} onClose={() => setEdit(null)} onSave={async (id, body) => { await act(() => (id ? api(`/api/admin/products/${id}`, {method: 'PUT', body, admin: true}) : api('/api/admin/products', {method: 'POST', body, admin: true})), ad('saved')); setEdit(null); }} />
      <Dialog open={!!del} onOpenChange={(o) => !o && setDel(null)}>
        <DialogContent className="max-w-sm"><DialogHeader><DialogTitle>{ad('confirmDel')}</DialogTitle></DialogHeader>
          <p className="text-sm text-muted-foreground">{del && s.pname(del)}</p>
          <div className="flex justify-end gap-2"><Button variant="outline" onClick={() => setDel(null)}>{ad('cancel')}</Button><Button variant="destructive" onClick={() => { const id = del!.id; setDel(null); act(() => api(`/api/admin/products/${id}`, {method: 'DELETE', admin: true})); }}>{ad('del')}</Button></div>
        </DialogContent>
      </Dialog>
      <span hidden><Bell /></span>
    </>
  );
}

const Stat = ({n, label, warn}: {n: string; label: string; warn?: boolean}) => (
  <div className="rounded-xl border bg-card p-4"><b className={cn('block text-2xl font-extrabold', warn && 'text-destructive')}>{n}</b><span className="text-sm text-muted-foreground">{label}</span></div>
);

function StatusBadge({status, label}: {status: string; label: string}) {
  const cls = status === 'delivered' ? 'bg-emerald-600 text-white' : status === 'cancelled' ? 'bg-destructive text-destructive-foreground' : status === 'new' ? 'bg-amber-400 text-amber-950' : 'bg-accent text-accent-foreground';
  return <span className={cn('inline-block rounded-full px-2.5 py-0.5 text-xs font-bold', cls)}>{label}</span>;
}
function PayBadge({o, ad}: {o: Order; ad: (k: string) => string}) {
  if (o.pay === 'cod') return <Badge variant="secondary">{ad('codp')}</Badge>;
  if (o.payStatus === 'confirmed') return <span className="rounded-full bg-emerald-600 px-2.5 py-0.5 text-xs font-bold text-white">{ad('paid')}</span>;
  return o.payConfirm ? <span className="rounded-full bg-amber-400 px-2.5 py-0.5 text-xs font-bold text-amber-950">{ad('review')}</span> : <span className="rounded-full bg-destructive px-2.5 py-0.5 text-xs font-bold text-destructive-foreground">{ad('pending')}</span>;
}
function StatusSelect({value, options, label, onChange}: {value: string; options: string[]; label: (v: string) => string; onChange: (v: string) => void}) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="h-9 w-40"><SelectValue /></SelectTrigger>
      <SelectContent>{options.map((o) => <SelectItem key={o} value={o}>{label(o)}</SelectItem>)}</SelectContent>
    </Select>
  );
}

function ProdRow({p, act, onEdit, onDel}: {p: Product; act: (fn: () => Promise<unknown>, msg?: string) => Promise<void>; onEdit: () => void; onDel: () => void}) {
  const s = useShop();
  const patch = (body: object) => act(() => api(`/api/admin/products/${p.id}`, {method: 'PATCH', body, admin: true}));
  return (
    <div className="grid gap-3 rounded-xl border bg-card p-3">
      <div className="grid grid-cols-[72px_1fr] items-center gap-3">
        <div className="overflow-hidden rounded-lg bg-muted"><ProductImg p={p} small /></div>
        <div><b>{s.pname(p)}</b><div className="text-sm text-muted-foreground">{p.brand} · {s.money(p.price)} {p.stock <= 0 ? <span className="rounded-full bg-destructive px-2 py-0.5 text-xs font-bold text-destructive-foreground">{s.ad('outS')}</span> : p.stock <= 3 ? <span className="rounded-full bg-amber-400 px-2 py-0.5 text-xs font-bold text-amber-950">{s.ad('lowS')}</span> : null}</div></div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1.5">
          <Button variant="outline" size="icon" className="size-9" onClick={() => patch({stockDelta: -1})} aria-label="-">−</Button>
          <b className="min-w-8 text-center">{fmtNum(s.lang, p.stock)}</b>
          <Button variant="outline" size="icon" className="size-9" onClick={() => patch({stockDelta: 1})} aria-label="+">+</Button>
        </div>
        <Button variant="ghost" size="icon" className="size-9" onClick={() => patch({best: !p.best})} aria-label={s.ad('best')} aria-pressed={p.best}><Star className={cn('size-5', p.best ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground')} /></Button>
        <span className="flex-1" />
        <Button variant="outline" size="sm" onClick={onEdit}><Pencil className="size-4" />{s.ad('edit')}</Button>
        <Button variant="outline" size="sm" className="text-destructive" onClick={onDel}><Trash2 className="size-4" />{s.ad('del')}</Button>
      </div>
    </div>
  );
}

function Field({label, children}: {label: string; children: ReactNode}) {
  return <div className="grid gap-1.5"><Label>{label}</Label>{children}</div>;
}

function ProductDialog({target, onClose, onSave}: {target: Product | 'new' | null; onClose: () => void; onSave: (id: string | null, body: object) => Promise<void>}) {
  const s = useShop();
  const {ad} = s;
  const p: Product | null = target && target !== 'new' ? target : null;
  const [cat, setCat] = useState('laptops');
  const [kind, setKind] = useState('laptop');
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (target) { setCat(p?.cat ?? 'laptops'); setKind(p?.kind ?? 'laptop'); setBusy(false); } }, [target]); // eslint-disable-line react-hooks/exhaustive-deps
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); const f = e.currentTarget;
    const v = (n: string) => ((f.elements.namedItem(n) as HTMLInputElement | null)?.value ?? '').trim();
    const specs = ['laptops', 'desktops'].includes(cat) ? {cpu: v('cpu'), ram: Number(v('ram')) || 0, storage: Number(v('storage')) || 0, screen: cat === 'desktops' ? '-' : v('screen')} : (p && p.cat === cat ? p.specs : {});
    setBusy(true);
    await onSave(p?.id ?? null, {cat, kind, brand: v('brand'), ar: v('ar'), en: v('en'), price: Number(v('price')), stock: Number(v('stock')), best: (f.elements.namedItem('best') as HTMLInputElement).checked,
      color: v('color') || '#64748b', warranty: Number(v('warranty')) || 12, imgs: Number(v('imgs')) || 1, photo: v('photo'), descAr: v('descAr'), descEn: v('descEn'), specs});
    setBusy(false);
  };
  const sp = (k: string) => String(p?.specs?.[k] ?? '');
  return (
    <Dialog open={!!target} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[92vh] max-w-2xl overflow-y-auto">
        <DialogHeader><DialogTitle>{p ? ad('edit') : ad('add')}</DialogTitle></DialogHeader>
        {target && (
          <form onSubmit={submit} className="grid gap-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label={ad('nameAr')}><Input name="ar" required defaultValue={p?.ar} /></Field>
              <Field label={ad('nameEn')}><Input name="en" required dir="ltr" defaultValue={p?.en} /></Field>
              <Field label={ad('cat')}><Select value={cat} onValueChange={setCat}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{Object.entries(CATS).map(([k, c]) => <SelectItem key={k} value={k}>{c[s.lang]}</SelectItem>)}</SelectContent></Select></Field>
              <Field label={ad('brand')}><Input name="brand" required defaultValue={p?.brand} /></Field>
              <Field label={ad('price')}><Input name="price" type="number" min={0} required defaultValue={p?.price} /></Field>
              <Field label={ad('stock')}><Input name="stock" type="number" min={0} required defaultValue={p?.stock ?? 1} /></Field>
              <Field label={ad('kind')}><Select value={kind} onValueChange={setKind}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{KINDS.map((k) => <SelectItem key={k} value={k}>{k}</SelectItem>)}</SelectContent></Select></Field>
              <Field label={ad('colour')}><Input name="color" type="color" defaultValue={p?.color ?? '#1d4ed8'} className="h-9 p-1" /></Field>
              {['laptops', 'desktops'].includes(cat) && (<>
                <Field label={ad('cpu')}><Input name="cpu" dir="ltr" defaultValue={sp('cpu')} /></Field>
                {cat === 'laptops' && <Field label={ad('screen')}><Input name="screen" dir="ltr" defaultValue={sp('screen') === '-' ? '' : sp('screen')} /></Field>}
                <Field label={ad('ram')}><Input name="ram" type="number" min={0} defaultValue={sp('ram')} /></Field>
                <Field label={ad('storage')}><Input name="storage" type="number" min={0} defaultValue={sp('storage')} /></Field>
              </>)}
            </div>
            <Field label={ad('photo')}><Input name="photo" dir="ltr" defaultValue={p?.photo ?? ''} placeholder={`https://...`} /></Field>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label={ad('warr')}><Input name="warranty" type="number" min={0} defaultValue={p?.warranty ?? 12} /></Field>
              <Field label={ad('imgsN')}><Input name="imgs" type="number" min={1} max={8} defaultValue={p?.imgs ?? 1} /></Field>
            </div>
            <Field label={ad('dAr')}><Textarea name="descAr" rows={2} defaultValue={p?.descAr} /></Field>
            <Field label={ad('dEn')}><Textarea name="descEn" rows={2} dir="ltr" defaultValue={p?.descEn} /></Field>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="best" defaultChecked={p?.best} className="size-4" />{ad('best')}</label>
            <div className="flex gap-2"><Button disabled={busy}>{ad('save')}</Button><Button type="button" variant="outline" onClick={onClose}>{ad('cancel')}</Button></div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
