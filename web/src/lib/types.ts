export type Product = {
  id: string; cat: string; kind: string; brand: string; ar: string; en: string; price: number; stock: number; best: boolean;
  color: string; warranty: number; imgs: number; photo?: string; descAr: string; descEn: string; specs: Record<string, string | number>;
};
export type OrderItem = {id: string; name: string; qty: number; price: number};
export type Order = {
  id: string; ts: number; name: string; phone: string; mode: 'delivery' | 'pickup'; gov: string; addr: string; notes: string; pay: string;
  payStatus: string; payConfirm: {from: string; ref: string; amt: number; ts: number} | null; status: string; items: OrderItem[];
  sub: number; discount: number; coupon: string; fee: number; total: number;
};
export type ServiceRequest = {id: string; ts: number; type: string; name: string; phone: string; device: string; ver: string; details: string; status: string};
export type CouponInfo = {code: string; type: 'pct' | 'fix'; v: number; min: number; ar: string; en: string};
