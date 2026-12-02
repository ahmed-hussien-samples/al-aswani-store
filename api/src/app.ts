import {Hono} from 'hono';
import {cors} from 'hono/cors';
import {z} from 'zod';
import {neon} from '@neondatabase/serverless';
import {ensureWorkspace, migrate, orderRow, productRow, requestRow, restoreProducts} from './db';
import type {Env} from './types';

const FREE_SHIP = 15000, SHIP_FEE = 60;
const uuid = z.string().uuid();
const phone = z.string().trim().regex(/^01[0-9]{9}$/);
const txt = (n: number) => z.string().trim().max(n);

const productBody = z.object({
  cat: z.enum(['laptops', 'desktops', 'printers', 'accessories']),
  kind: z.enum(['laptop', 'desktop', 'printer', 'mouse', 'keyboard', 'headset', 'ssd']),
  brand: txt(60).min(1), ar: txt(160).min(1), en: txt(160).min(1),
  price: z.coerce.number().int().min(0).max(10_000_000),
  stock: z.coerce.number().int().min(0).max(100000),
  best: z.boolean().optional().default(false),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/).default('#64748b'),
  warranty: z.coerce.number().int().min(0).max(120).default(12),
  imgs: z.coerce.number().int().min(1).max(8).default(1),
  photo: txt(300).optional().or(z.literal('')),
  descAr: txt(600).optional().default(''), descEn: txt(600).optional().default(''),
  specs: z.record(z.string(), z.union([z.string().max(60), z.number()])).default({})
});

const orderBody = z.object({
  name: txt(100).min(2), phone,
  mode: z.enum(['delivery', 'pickup']),
  gov: txt(60).optional().default(''), addr: txt(300).optional().default(''), notes: txt(500).optional().default(''),
  pay: z.enum(['cod', 'vodafone', 'etisalat', 'we', 'orange', 'instapay']),
  coupon: txt(30).optional().default(''),
  lang: z.enum(['ar', 'en']).optional().default('ar'),
  items: z.array(z.object({id: z.string().min(1).max(40), qty: z.coerce.number().int().min(1).max(20)})).min(1).max(30)
});

const requestBody = z.object({
  type: z.enum(['win', 'game', 'setup', 'repair', 'support']),
  name: txt(100).min(2), phone, device: txt(100).optional().default(''), ver: txt(40).optional().default(''),
  details: txt(1000).min(3)
});

async function hmac(key: string, msg: string) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(key), {name: 'HMAC', hash: 'SHA-256'}, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(msg));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
function same(a: string, b: string) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

type Vars = {sql: any; ws: string};

export function createApp() {
  const app = new Hono<{Bindings: Env; Variables: Vars}>();

  app.use('*', async (c, next) => {
    const allowed = (c.env.ALLOWED_ORIGINS ?? '*').split(',').map((s) => s.trim());
    return cors({
      origin: (o) => (allowed.includes('*') || allowed.includes(o) ? o : ''),
      allowHeaders: ['Content-Type', 'X-Workspace', 'X-Admin-Token'],
      allowMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      maxAge: 86400
    })(c, next);
  });

  app.get('/api/health', async (c) => {
    const sql = neon(c.env.DATABASE_URL) as any;
    const r = await sql`SELECT 1 AS ok`;
    return c.json({ok: r[0].ok === 1, service: 'al-aswani-api'});
  });

  app.post('/api/migrate', async (c) => {
    if (!c.env.ADMIN_KEY || c.req.header('X-Admin') !== c.env.ADMIN_KEY) return c.json({error: 'forbidden'}, 403);
    await migrate(neon(c.env.DATABASE_URL));
    return c.json({ok: true});
  });

  app.use('/api/*', async (c, next) => {
    if (c.req.path === '/api/health' || c.req.path === '/api/migrate') return next();
    const parsed = uuid.safeParse(c.req.header('X-Workspace'));
    if (!parsed.success) return c.json({error: 'missing-workspace'}, 400);
    const sql = neon(c.env.DATABASE_URL) as any;
    await ensureWorkspace(sql, parsed.data);
    c.set('sql', sql);
    c.set('ws', parsed.data);
    return next();
  });

  /* ---------- storefront ---------- */
  app.get('/api/shop', async (c) => {
    const sql = c.get('sql'), ws = c.get('ws');
    const rows = await sql`SELECT * FROM as_products WHERE ws = ${ws} ORDER BY pos, id`;
    return c.json({products: rows.map(productRow)});
  });

  async function priceCart(sql: any, ws: string, items: {id: string; qty: number}[], code: string) {
    const ids = items.map((i) => i.id);
    const rows = await sql`SELECT * FROM as_products WHERE ws = ${ws} AND id = ANY(${ids})`;
    const byId = new Map<string, any>(rows.map((r: any) => [r.id, r]));
    const lines: {id: string; name_ar: string; name_en: string; qty: number; price: number}[] = [];
    for (const it of items) {
      const p = byId.get(it.id);
      if (!p) return {error: 'unknown-product'} as const;
      if (p.stock < it.qty) return {error: 'out-of-stock', id: it.id} as const;
      lines.push({id: p.id, name_ar: p.name_ar, name_en: p.name_en, qty: it.qty, price: p.price});
    }
    const sub = lines.reduce((a, l) => a + l.price * l.qty, 0);
    let discount = 0, couponCode = '', couponErr: string | null = null, couponInfo: any = null;
    if (code) {
      const cr = await sql`SELECT * FROM as_coupons WHERE ws = ${ws} AND code = ${code.toUpperCase()}`;
      if (!cr[0]) couponErr = 'invalid';
      else if (sub < cr[0].min) couponErr = 'min';
      else {
        const c0 = cr[0];
        discount = Math.min(sub, c0.type === 'pct' ? Math.round((sub * c0.v) / 100) : c0.v);
        couponCode = c0.code; couponInfo = {ar: c0.ar, en: c0.en};
      }
    }
    return {lines, sub, discount, couponCode, couponErr, couponInfo};
  }

  app.post('/api/coupons/check', async (c) => {
    const b = z.object({code: txt(30).min(1), subtotal: z.coerce.number().min(0)}).safeParse(await c.req.json().catch(() => ({})));
    if (!b.success) return c.json({error: 'invalid'}, 400);
    const sql = c.get('sql'), ws = c.get('ws');
    const cr = await sql`SELECT * FROM as_coupons WHERE ws = ${ws} AND code = ${b.data.code.toUpperCase()}`;
    const x = cr[0];
    if (!x) return c.json({error: 'invalid'}, 404);
    if (b.data.subtotal < x.min) return c.json({error: 'min'}, 422);
    const discount = Math.min(b.data.subtotal, x.type === 'pct' ? Math.round((b.data.subtotal * x.v) / 100) : x.v);
    return c.json({code: x.code, discount, type: x.type, v: x.v, min: x.min, ar: x.ar, en: x.en});
  });

  app.post('/api/orders', async (c) => {
    const b = orderBody.safeParse(await c.req.json().catch(() => ({})));
    if (!b.success) return c.json({error: 'invalid'}, 400);
    const d = b.data;
    if (d.mode === 'delivery' && !d.addr) return c.json({error: 'address-required'}, 400);
    const sql = c.get('sql'), ws = c.get('ws');
    // merge duplicate lines
    const merged = [...d.items.reduce((m, i) => m.set(i.id, (m.get(i.id) ?? 0) + i.qty), new Map<string, number>())].map(([id, qty]) => ({id, qty}));
    const pc = await priceCart(sql, ws, merged, d.coupon);
    if ('error' in pc) return c.json({error: pc.error}, 409);
    if (d.coupon && pc.couponErr) return c.json({error: 'coupon-' + pc.couponErr}, 422);
    const net = pc.sub - pc.discount;
    const fee = d.mode === 'pickup' || net === 0 || net >= FREE_SHIP ? 0 : SHIP_FEE;
    const total = net + fee;
    const id = 'AS-' + (100000 + Math.floor(Math.random() * 900000));
    const items = pc.lines.map((l) => ({id: l.id, name: d.lang === 'ar' ? l.name_ar : l.name_en, qty: l.qty, price: l.price}));
    const q: any[] = [
      sql`INSERT INTO as_orders (ws, id, name, phone, mode, gov, addr, notes, pay, items, sub, discount, coupon, fee, total)
          VALUES (${ws}, ${id}, ${d.name}, ${d.phone}, ${d.mode}, ${d.gov}, ${d.addr}, ${d.notes}, ${d.pay}, ${JSON.stringify(items)}::jsonb,
          ${pc.sub}, ${pc.discount}, ${pc.discount ? pc.couponCode : ''}, ${fee}, ${total})`
    ];
    for (const l of pc.lines) q.push(sql`UPDATE as_products SET stock = GREATEST(stock - ${l.qty}, 0) WHERE ws = ${ws} AND id = ${l.id}`);
    await sql.transaction(q);
    const row = await sql`SELECT * FROM as_orders WHERE ws = ${ws} AND id = ${id}`;
    return c.json({order: orderRow(row[0])}, 201);
  });

  app.get('/api/orders/lookup', async (c) => {
    const o = (c.req.query('o') ?? '').trim().toUpperCase(), p = (c.req.query('p') ?? '').trim();
    if (!o || !p) return c.json({error: 'not-found'}, 404);
    const sql = c.get('sql'), ws = c.get('ws');
    const r = await sql`SELECT * FROM as_orders WHERE ws = ${ws} AND id = ${o} AND phone = ${p}`;
    if (!r[0]) return c.json({error: 'not-found'}, 404);
    return c.json({order: orderRow(r[0])});
  });

  app.post('/api/orders/:id/payment', async (c) => {
    const b = z.object({phone, from: txt(60).min(3), ref: txt(60).min(2), amt: z.coerce.number().min(0).max(10_000_000)}).safeParse(await c.req.json().catch(() => ({})));
    if (!b.success) return c.json({error: 'invalid'}, 400);
    const sql = c.get('sql'), ws = c.get('ws');
    const conf = JSON.stringify({from: b.data.from, ref: b.data.ref, amt: b.data.amt, ts: Date.now()});
    const r = await sql`UPDATE as_orders SET pay_confirm = ${conf}::jsonb WHERE ws = ${ws} AND id = ${c.req.param('id')} AND phone = ${b.data.phone} AND pay <> 'cod' AND pay_status <> 'confirmed' RETURNING *`;
    if (!r[0]) return c.json({error: 'not-found'}, 404);
    return c.json({order: orderRow(r[0])});
  });

  app.post('/api/requests', async (c) => {
    const b = requestBody.safeParse(await c.req.json().catch(() => ({})));
    if (!b.success) return c.json({error: 'invalid'}, 400);
    const d = b.data, sql = c.get('sql'), ws = c.get('ws');
    const id = 'SR-' + (1000 + Math.floor(Math.random() * 9000));
    const ver = d.type === 'win' ? d.ver : '';
    await sql`INSERT INTO as_requests (ws, id, type, name, phone, device, ver, details) VALUES (${ws}, ${id}, ${d.type}, ${d.name}, ${d.phone}, ${d.device}, ${ver}, ${d.details})`;
    return c.json({id}, 201);
  });

  /* ---------- admin (server-verified) ---------- */
  app.post('/api/admin/login', async (c) => {
    const b = z.object({password: z.string().max(200)}).safeParse(await c.req.json().catch(() => ({})));
    const expect = c.env.ADMIN_PASSWORD, key = c.env.ADMIN_KEY;
    if (!b.success || !expect || !key || !same(b.data.password, expect)) return c.json({error: 'bad-password'}, 401);
    const exp = Date.now() + 12 * 3600_000;
    const body = `${c.get('ws')}.${exp}`;
    return c.json({token: `${body}.${await hmac(key, body)}`, expires: exp});
  });

  app.use('/api/admin/*', async (c, next) => {
    if (c.req.path === '/api/admin/login') return next();
    const t = (c.req.header('X-Admin-Token') ?? '').split('.');
    const key = c.env.ADMIN_KEY;
    if (t.length !== 3 || !key) return c.json({error: 'unauthorized'}, 401);
    const [w, exp, sig] = t;
    if (w !== c.get('ws') || Number(exp) < Date.now() || !same(sig, await hmac(key, `${w}.${exp}`))) return c.json({error: 'unauthorized'}, 401);
    return next();
  });

  app.get('/api/admin/overview', async (c) => {
    const sql = c.get('sql'), ws = c.get('ws');
    const [prods, orders, reqs] = (await sql.transaction([
      sql`SELECT * FROM as_products WHERE ws = ${ws} ORDER BY pos, id`,
      sql`SELECT * FROM as_orders WHERE ws = ${ws} ORDER BY created_at DESC LIMIT 200`,
      sql`SELECT * FROM as_requests WHERE ws = ${ws} ORDER BY created_at DESC LIMIT 200`
    ])) as any[][];
    return c.json({products: prods.map(productRow), orders: orders.map(orderRow), requests: reqs.map(requestRow)});
  });

  app.post('/api/admin/products', async (c) => {
    const b = productBody.safeParse(await c.req.json().catch(() => ({})));
    if (!b.success) return c.json({error: 'invalid'}, 400);
    const p = b.data, sql = c.get('sql'), ws = c.get('ws');
    const id = 'p' + Date.now().toString(36);
    await sql`INSERT INTO as_products (ws, id, pos, cat, kind, brand, name_ar, name_en, price, stock, best, color, warranty, imgs, photo, desc_ar, desc_en, specs)
      VALUES (${ws}, ${id}, (SELECT COALESCE(MIN(pos), 0) - 1 FROM as_products WHERE ws = ${ws}), ${p.cat}, ${p.kind}, ${p.brand}, ${p.ar}, ${p.en}, ${p.price}, ${p.stock}, ${p.best}, ${p.color},
      ${p.warranty}, ${p.imgs}, ${p.photo || null}, ${p.descAr}, ${p.descEn}, ${JSON.stringify(p.specs)}::jsonb)`;
    return c.json({id}, 201);
  });

  app.put('/api/admin/products/:id', async (c) => {
    const b = productBody.safeParse(await c.req.json().catch(() => ({})));
    if (!b.success) return c.json({error: 'invalid'}, 400);
    const p = b.data, sql = c.get('sql'), ws = c.get('ws');
    const r = await sql`UPDATE as_products SET cat = ${p.cat}, kind = ${p.kind}, brand = ${p.brand}, name_ar = ${p.ar}, name_en = ${p.en}, price = ${p.price}, stock = ${p.stock},
      best = ${p.best}, color = ${p.color}, warranty = ${p.warranty}, imgs = ${p.imgs}, photo = ${p.photo || null}, desc_ar = ${p.descAr}, desc_en = ${p.descEn}, specs = ${JSON.stringify(p.specs)}::jsonb
      WHERE ws = ${ws} AND id = ${c.req.param('id')} RETURNING id`;
    return r[0] ? c.json({ok: true}) : c.json({error: 'not-found'}, 404);
  });

  app.patch('/api/admin/products/:id', async (c) => {
    const b = z.object({stockDelta: z.number().int().min(-1000).max(1000).optional(), best: z.boolean().optional()}).safeParse(await c.req.json().catch(() => ({})));
    if (!b.success) return c.json({error: 'invalid'}, 400);
    const sql = c.get('sql'), ws = c.get('ws'), id = c.req.param('id');
    if (b.data.stockDelta !== undefined) await sql`UPDATE as_products SET stock = GREATEST(stock + ${b.data.stockDelta}, 0) WHERE ws = ${ws} AND id = ${id}`;
    if (b.data.best !== undefined) await sql`UPDATE as_products SET best = ${b.data.best} WHERE ws = ${ws} AND id = ${id}`;
    return c.json({ok: true});
  });

  app.delete('/api/admin/products/:id', async (c) => {
    await c.get('sql')`DELETE FROM as_products WHERE ws = ${c.get('ws')} AND id = ${c.req.param('id')}`;
    return c.json({ok: true});
  });

  app.post('/api/admin/products-reset', async (c) => {
    await restoreProducts(c.get('sql'), c.get('ws'));
    return c.json({ok: true});
  });

  app.patch('/api/admin/orders/:id', async (c) => {
    const b = z.object({status: z.enum(['new', 'confirmed', 'shipped', 'delivered', 'cancelled']).optional(), approvePayment: z.boolean().optional()}).safeParse(await c.req.json().catch(() => ({})));
    if (!b.success) return c.json({error: 'invalid'}, 400);
    const sql = c.get('sql'), ws = c.get('ws'), id = c.req.param('id');
    const cur = (await sql`SELECT * FROM as_orders WHERE ws = ${ws} AND id = ${id}`)[0];
    if (!cur) return c.json({error: 'not-found'}, 404);
    const q: any[] = [];
    let status = cur.status;
    if (b.data.status && b.data.status !== cur.status) {
      const items = cur.items as {id: string; qty: number}[];
      if (b.data.status === 'cancelled') for (const i of items) q.push(sql`UPDATE as_products SET stock = stock + ${i.qty} WHERE ws = ${ws} AND id = ${i.id}`);
      else if (cur.status === 'cancelled') for (const i of items) q.push(sql`UPDATE as_products SET stock = GREATEST(stock - ${i.qty}, 0) WHERE ws = ${ws} AND id = ${i.id}`);
      status = b.data.status;
    }
    let payStatus = cur.pay_status;
    if (b.data.approvePayment) { payStatus = 'confirmed'; if (status === 'new') status = 'confirmed'; }
    q.push(sql`UPDATE as_orders SET status = ${status}, pay_status = ${payStatus} WHERE ws = ${ws} AND id = ${id}`);
    await sql.transaction(q);
    return c.json({ok: true});
  });

  app.patch('/api/admin/requests/:id', async (c) => {
    const b = z.object({status: z.enum(['new', 'progress', 'done'])}).safeParse(await c.req.json().catch(() => ({})));
    if (!b.success) return c.json({error: 'invalid'}, 400);
    await c.get('sql')`UPDATE as_requests SET status = ${b.data.status} WHERE ws = ${c.get('ws')} AND id = ${c.req.param('id')}`;
    return c.json({ok: true});
  });

  app.onError((e, c) => {
    console.error(e);
    return c.json({error: 'server'}, 500);
  });
  return app;
}
