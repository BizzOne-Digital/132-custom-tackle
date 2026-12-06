# 132 Custom Tackle — eCommerce Platform

Next.js 16 (App Router) · TypeScript · Tailwind CSS v4 · MongoDB Atlas / Mongoose · Zod · Motion · Stripe (optional, test mode) · Nodemailer (optional)

## Quick start

```bash
npm install
cp .env.example .env.local        # fill MONGODB_URI, AUTH_SECRET, ADMIN_EMAIL, ADMIN_INITIAL_PASSWORD
npx tsx --env-file=.env.local scripts/seed.ts            # draft data (unpublished, unapproved, stock 0)
npx tsx --env-file=.env.local scripts/seed.ts --demo     # STAGING ONLY: publishes demo catalog with sample stock
npx tsx --env-file=.env.local scripts/create-admin.ts    # creates admin from env (min 12-char password)
npm run dev                                              # http://localhost:3000 · admin at /admin
```

After creating the admin, delete `ADMIN_INITIAL_PASSWORD` from the environment and change the password at **/admin/account**.

## Vercel environment variables

| Variable | Required | Notes |
|---|---|---|
| `MONGODB_URI` | Yes | Atlas connection string. Allow Vercel IPs (or 0.0.0.0/0 with a strong DB user). |
| `AUTH_SECRET` | Yes | 32+ random chars. `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
| `NEXT_PUBLIC_SITE_URL` | Yes | Production URL, e.g. `https://132customtackle.com` (canonical URLs, sitemap, Stripe redirects). |
| `ADMIN_EMAIL` / `ADMIN_INITIAL_PASSWORD` | Bootstrap only | Used by `create-admin` script. Remove the password afterwards. |
| `STRIPE_SECRET_KEY` | Optional | Use `sk_test_…`. Live keys are **refused** unless `ALLOW_LIVE_PAYMENTS=true` (client approval required). |
| `STRIPE_WEBHOOK_SECRET` | With Stripe | Webhook endpoint: `https://<site>/api/webhooks/stripe`. Events: `checkout.session.completed`, `checkout.session.expired`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`. |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Optional | Not required for hosted Checkout; reserved for future embedded UI. |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `FROM_EMAIL`, `ADMIN_NOTIFICATION_EMAIL` | Optional | Without them, everything still saves; email status is recorded as `unavailable`. |
| `CRON_SECRET` | Optional | Protects `/api/cron/expire-orders` (scheduled daily in `vercel.json`; also runs on every checkout). |

Never put secrets in `NEXT_PUBLIC_*` variables.

## How it works (key decisions)

- **Pricing & stock are server-authoritative.** `/api/quote` and `/api/checkout` re-resolve every cart line against the DB (`src/services/quote.ts`). Client prices are display-only.
- **Jig builder availability** = compatibility rule (per weight) ∩ hook model's approved sizes ∩ approved, active, in-stock variant. 6/0 and 7/0 are off until enabled on a hook model. Variants are created only for combinations the admin ticks in **Admin → Jig Builder** (`/api/admin/builder` validates each against the rules).
- **Swing and Swim jigs use separate configuration logic** (swim = head color + skirt pattern with its own inventory; the hook chart doesn't apply).
- **Private data** (color SKU, supplier, supplier color #, production SKU) uses `select: false` in Mongoose and only explicit public projections are queried. These fields appear only in admin and the printable production order. Verified by `scripts/e2e-test.mjs`.
- **Inventory**: atomic conditional decrements at order creation, rolled back on failure; released exactly once on cancel, refund, Stripe session expiry or reservation timeout.
- **Payments**: provider abstraction (`src/lib/payments`). With Stripe configured: hosted Checkout + signature-verified, idempotent webhooks (unique `PaymentEvent.eventId`), amount check against the order total. Without Stripe: orders are created as *Pending Payment* and the admin marks them paid. The success redirect is never treated as proof of payment.
- **Checkout is OFF by default** (Admin → Settings → Features & Checkout) and also blocked until an active shipping method exists.
- **Guest orders** are viewed via an unguessable token (`/order-confirmation/[number]?t=…`) or Track Order (order # + email, rate limited).
- **Images are stored in MongoDB** (`StoredUpload`), never on disk. Admin uploads go to `POST /api/upload` and are served from `GET /api/uploads/[folder]/[filename]` with immutable caching. Files over ~4 MB are compressed client-side to WebP so they fit Vercel's 4.5 MB request limit (8 MB is the app-level max). Public form photos go to a separate rate-limited endpoint, are stored privately, and are visible only to admins until published. Replaced images are deleted only when nothing else references them. Admin → Account has an orphan cleanup tool.
- **Caching**: public catalog and content use `unstable_cache` with tags. Every admin save calls `revalidateTag`, so changes go live without a redeploy. Checkout, orders and admin are always dynamic.
- **Security**: bcrypt passwords, HMAC-hashed session tokens in HTTP-only SameSite cookies with expiry and revocation, rate-limited login and forms (MongoDB-backed, works across serverless instances), same-origin check on admin mutations, honeypot + fill-time spam checks, Zod validation everywhere, magic-byte image validation.

## Testing

```bash
npm run build && npm start               # with a seeded --demo database
node scripts/e2e-test.mjs                # set BASE_URL (default http://localhost:3132)
```
60 checks: all pages, private-field leak checks, pricing, invalid and incompatible combinations, discounts, checkout, idempotency, inventory reserve and release, token-protected confirmation, track order, forms and spam, CSRF, upload validation, path traversal. The script mutates data, so run it against a disposable database only.

## Temporary assets (replace before launch)

- Lifestyle and harbor photos are temporary Unsplash images (`src/config/images.ts`, hero default in `src/config/site.ts`). Replace them in **Admin → Settings → Homepage** and the gallery modules.
- Product visuals use SVG illustrations (`JigArt`), labelled as illustrations, until real product photos are uploaded to each product.
- Privacy and Terms pages are drafts that need legal review.

## Launch checklist

Live version at **/admin/launch** (auto-checks what the system can verify). Outstanding client approvals: final product photography · full assortment · exact prices (`priceApproved` per product) · stock levels · approved hook model combinations · complete color library + private color SKUs · skirt patterns · shipping rates/destinations · tax · returns policy · payment provider · SMTP · optional Baitworks pages · **final page-allowance classification (dynamic product, cart, checkout, confirmation, track-order and admin routes) to be confirmed by BizzOne**.
