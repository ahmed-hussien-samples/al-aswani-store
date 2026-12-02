# الأسواني | Al-Aswani Computers

Static, no-build store site. Arabic first (RTL) plus English, light/dark, mobile first.
Files: `index.html` (store), `admin.html` (dashboard), `js/`, `css/`, `img/` (logo, favicon).

## Run locally
`python3 -m http.server 8000` inside this folder, open http://localhost:8000

## Free hosting (not deployed yet)
Cloudflare Pages, Netlify or Vercel: create a project from this folder, no build command, output directory `/`.

## Before launch: edit these (js/data.js)
- `SHOP.phone`, `SHOP.wa` (WhatsApp, international format without +), address, lat/lng, hours: all PLACEHOLDERS.
- `PAY.*.num`: wallet numbers and InstaPay address are PLACEHOLDERS.
- Replace `https://example.com` in index.html, robots.txt, sitemap.xml with the real domain.
- Product list lives in `SEED` (also editable from the admin dashboard).

## Important limits of this version
Data (products, orders, service requests, cart) is stored in the browser (localStorage). So orders placed by
customers are NOT visible on the owner's phone/PC yet. Admin password gate (`SHOP.adminPass`) is a demo gate only
and is not real security. To go live with real orders, add a free backend (Cloudflare Pages Functions + D1,
or Supabase free tier) and replace the `DB` object in js/data.js and the admin password check with real auth.
Payments are manual: the customer transfers, then submits sender number + reference; the owner approves in admin.

## Service policy
Windows/game installation and setup only, with the customer's own licence. No cracked software, no activation workarounds.

## Product photos (swap in the shop's own)
All photos live in ONE folder: `img/products/`. For product id `p3` the site uses `p3.jpg` (800x600) and `p3-sm.jpg` (400x300, optional).
To use your own photo, overwrite those files (keep the names), or set a `photo` path/URL on the product (admin product form has a photo field).
New products without a photo show a generated illustration. Convert quickly: `convert in.jpg -resize 800x600^ -gravity center -extent 800x600 -quality 74 p3.jpg`.
Current photos are Wikimedia Commons images, listed in `CREDITS.md`, `img/products/credits.json` and the in-site page `#/credits`.
Delete the credits entries for photos you replace. Product pages tell customers the photo is illustrative.


## Version 3 additions
- Product gallery: set `imgs` (count) per product in `js/data.js` or in the admin form. Files are `p3.jpg`, `p3-2.jpg`, `p3-3.jpg` in `img/products/`. For other paths or URLs use the admin "photo" field or a `photos` array.
- Product pages: specs table, warranty months (`warranty`), descriptions (`descAr`/`descEn`), stock note, related and recently viewed items, sticky add-to-cart on mobile.
- Coupons: edit `COUPONS`, `FREE_SHIP` and `SHIP_FEE` in `js/data.js`. Samples: ASWANI10 (10%), WELCOME100 (100 EGP off over 1000).
- Wishlist and compare (up to 3), FAQ page, receipt with Print, 404 page, skeleton loading, accessibility fixes.
- Photo credits: `CREDITS.md`, `img/products/credits.json` and the in-site credits page (`#/credits`) all come from the same data. Update all three if you swap photos.

## Logo (v6)
Symbol: the Arabic article "ال" that starts the name. The alif is drawn as an amber Aswan obelisk and the lam as a blue rounded hook. Wordmark: الأسواني in Noto Kufi Arabic Bold (SIL OFL), converted to outlines, with AL-ASWANI COMPUTERS under it. Files in `img/`: `logo.svg` / `logo-on-dark.svg` (horizontal), `logo-mark.svg` / `logo-mark-dark.svg` (symbol only, swapped by theme), PNG versions, `og.png`, `favicon.svg` (switches with the browser theme). Two alternatives are in `img/alt-logos/` (S1 obelisk-A, S3 power obelisk). Colours: #1a56f0 (#7aa7ff on dark), #f59e0b, ink #0f172a.
