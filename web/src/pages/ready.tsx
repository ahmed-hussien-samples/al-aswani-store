import type {ReactNode} from 'react';
import {useShop} from '@/lib/store';
import {Skel} from '@/components/product-card';

export function Ready({children}: {children: ReactNode}) {
  const s = useShop();
  if (s.status === 'error') {
    return (
      <div className="empty-s">
        <h2>{s.L('تعذر تحميل البيانات', 'Could not load the data')}</h2>
        <p>{s.L('الخادم التجريبي قد يكون بطيئًا في أول طلب. جرّب مرة أخرى.', 'The demo server can be slow on the first request. Try again.')}</p>
        <button className="btn" onClick={s.reload}>{s.L('إعادة المحاولة', 'Retry')}</button>
      </div>
    );
  }
  if (s.status === 'loading') {
    return (<><div className="sk-b" style={{height: 300, borderRadius: 24, marginTop: 16}} /><Skel n={4} /></>);
  }
  return <>{children}</>;
}

export function useSeo(title: string, desc?: string) {
  const s = useShop();
  document.title = `${title} | ${s.L('الأسواني', 'Al-Aswani')}`;
  if (desc) document.querySelector('meta[name=description]')?.setAttribute('content', desc);
}
