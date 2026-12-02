# Al-Aswani store (sample project)

A sample computer-store project by Ahmed Hussien (Cairo). Products, orders and the admin data are demo data, not a real business.

- `web/`: React + Vite + TypeScript + Tailwind + shadcn/ui, Arabic/English with RTL, dark/light. Deployed on GitHub Pages.
- `api/`: Hono on Cloudflare Workers with Neon Postgres. Orders, stock, coupons, service requests, server-verified admin.

Each browser gets its own demo workspace (seeded on first visit). Admin demo password is shown on the admin login page.

Live: https://ahmed-hussien-samples.github.io/al-aswani-store/

Run: `cd web && npm i && npm run dev`. API secrets: DATABASE_URL, ADMIN_KEY, ADMIN_PASSWORD.
