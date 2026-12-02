import seedData from './seed.json';

export type Sql = any;

export const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS as_workspaces (
     id uuid PRIMARY KEY,
     created_at timestamptz NOT NULL DEFAULT now(),
     last_seen timestamptz NOT NULL DEFAULT now()
   )`,
  `CREATE TABLE IF NOT EXISTS as_products (
     ws uuid NOT NULL REFERENCES as_workspaces(id) ON DELETE CASCADE,
     id text NOT NULL,
     pos int NOT NULL DEFAULT 0,
     cat text NOT NULL, kind text NOT NULL, brand text NOT NULL,
     name_ar text NOT NULL, name_en text NOT NULL,
     price int NOT NULL, stock int NOT NULL, best boolean NOT NULL DEFAULT false,
     color text NOT NULL DEFAULT '#64748b', warranty int NOT NULL DEFAULT 12, imgs int NOT NULL DEFAULT 1,
     photo text, desc_ar text, desc_en text, specs jsonb NOT NULL DEFAULT '{}'::jsonb,
     PRIMARY KEY (ws, id)
   )`,
  `CREATE TABLE IF NOT EXISTS as_coupons (
     ws uuid NOT NULL REFERENCES as_workspaces(id) ON DELETE CASCADE,
     code text NOT NULL, type text NOT NULL, v int NOT NULL, min int NOT NULL DEFAULT 0, ar text, en text,
     PRIMARY KEY (ws, code)
   )`,
  `CREATE TABLE IF NOT EXISTS as_orders (
     ws uuid NOT NULL REFERENCES as_workspaces(id) ON DELETE CASCADE,
     id text NOT NULL,
     created_at timestamptz NOT NULL DEFAULT now(),
     name text NOT NULL, phone text NOT NULL, mode text NOT NULL, gov text, addr text, notes text,
     pay text NOT NULL, pay_status text NOT NULL DEFAULT 'pending', pay_confirm jsonb,
     status text NOT NULL DEFAULT 'new',
     items jsonb NOT NULL, sub int NOT NULL, discount int NOT NULL DEFAULT 0, coupon text, fee int NOT NULL DEFAULT 0, total int NOT NULL,
     PRIMARY KEY (ws, id)
   )`,
  `CREATE TABLE IF NOT EXISTS as_requests (
     ws uuid NOT NULL REFERENCES as_workspaces(id) ON DELETE CASCADE,
     id text NOT NULL,
     created_at timestamptz NOT NULL DEFAULT now(),
     type text NOT NULL, name text NOT NULL, phone text NOT NULL, device text, ver text, details text NOT NULL,
     status text NOT NULL DEFAULT 'new',
     PRIMARY KEY (ws, id)
   )`
];

export async function migrate(sql: Sql) {
  for (const q of SCHEMA) await sql.query(q);
}

const P = (s: Sql, ws: string, p: any, pos: number) => s`INSERT INTO as_products
  (ws, id, pos, cat, kind, brand, name_ar, name_en, price, stock, best, color, warranty, imgs, photo, desc_ar, desc_en, specs)
  VALUES (${ws}, ${p.id}, ${pos}, ${p.cat}, ${p.kind}, ${p.brand}, ${p.ar}, ${p.en}, ${p.price}, ${p.stock}, ${!!p.best}, ${p.color ?? '#64748b'},
  ${p.warranty ?? 12}, ${p.imgs ?? 1}, ${p.photo ?? null}, ${p.descAr ?? ''}, ${p.descEn ?? ''}, ${JSON.stringify(p.specs ?? {})}::jsonb)
  ON CONFLICT (ws, id) DO UPDATE SET pos = EXCLUDED.pos, cat = EXCLUDED.cat, kind = EXCLUDED.kind, brand = EXCLUDED.brand,
  name_ar = EXCLUDED.name_ar, name_en = EXCLUDED.name_en, price = EXCLUDED.price, stock = EXCLUDED.stock, best = EXCLUDED.best,
  color = EXCLUDED.color, warranty = EXCLUDED.warranty, imgs = EXCLUDED.imgs, photo = EXCLUDED.photo,
  desc_ar = EXCLUDED.desc_ar, desc_en = EXCLUDED.desc_en, specs = EXCLUDED.specs`;

export function seedQueries(s: Sql, ws: string) {
  const q: any[] = [];
  (seedData.products as any[]).forEach((p, i) => q.push(P(s, ws, p, i)));
  for (const [code, c] of Object.entries(seedData.coupons as Record<string, any>)) {
    q.push(s`INSERT INTO as_coupons (ws, code, type, v, min, ar, en) VALUES (${ws}, ${code}, ${c.type}, ${c.v}, ${c.min}, ${c.ar}, ${c.en}) ON CONFLICT DO NOTHING`);
  }
  return q;
}

export async function ensureWorkspace(s: Sql, ws: string) {
  const rows = await s`UPDATE as_workspaces SET last_seen = now() WHERE id = ${ws} RETURNING id`;
  if (rows.length === 0) {
    await s.transaction([s`INSERT INTO as_workspaces (id) VALUES (${ws}) ON CONFLICT (id) DO NOTHING`, ...seedQueries(s, ws)]);
  }
}

export async function restoreProducts(s: Sql, ws: string) {
  const q = [s`DELETE FROM as_products WHERE ws = ${ws}`, ...(seedData.products as any[]).map((p, i) => P(s, ws, p, i))];
  await s.transaction(q);
}

export const productRow = (r: any) => ({
  id: r.id, cat: r.cat, kind: r.kind, brand: r.brand, ar: r.name_ar, en: r.name_en, price: r.price, stock: r.stock, best: r.best,
  color: r.color, warranty: r.warranty, imgs: r.imgs, ...(r.photo ? {photo: r.photo} : {}), descAr: r.desc_ar ?? '', descEn: r.desc_en ?? '', specs: r.specs ?? {}
});

export const orderRow = (r: any) => ({
  id: r.id, ts: new Date(r.created_at).getTime(), name: r.name, phone: r.phone, mode: r.mode, gov: r.gov ?? '', addr: r.addr ?? '', notes: r.notes ?? '',
  pay: r.pay, payStatus: r.pay_status, payConfirm: r.pay_confirm ?? null, status: r.status, items: r.items, sub: r.sub, discount: r.discount,
  coupon: r.coupon ?? '', fee: r.fee, total: r.total
});

export const requestRow = (r: any) => ({
  id: r.id, ts: new Date(r.created_at).getTime(), type: r.type, name: r.name, phone: r.phone, device: r.device ?? '', ver: r.ver ?? '', details: r.details, status: r.status
});
