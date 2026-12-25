# Bechedaw.com — Community Buy & Sell Marketplace

A full-stack, role-based marketplace for pre-owned goods in Bangladesh. This archive contains two independent Git-ready repositories: `client/` (Next.js App Router) and `server/` (Express + MongoDB + Better Auth).

## Purpose
Give useful products a second life through a centralized, verified, searchable marketplace. Buyers can discover and purchase pre-owned products; verified sellers can list and ship items; administrators moderate accounts, applications, listings and orders.

## Live site and repositories
Replace these placeholders after deploying and pushing your own repositories:
- Live URL: `https://YOUR-FRONTEND.vercel.app`
- Server URL: `https://YOUR-SERVER.onrender.com`
- Client GitHub: `https://github.com/YOUR_USERNAME/bechedaw-client`
- Server GitHub: `https://github.com/YOUR_USERNAME/bechedaw-server`

**This source bundle is not a deployed site.** Real MongoDB, Stripe, Better Auth and Gemini credentials are required to operate fully.

## Features
- Responsive homepage with featured products, categories, steps, benefits, dynamic reviews and CTA.
- Category browsing, search, backend price/condition/location filters, sorting and pagination.
- Product details, gallery, verified seller information, ratings and favorites.
- Better Auth email/password registration, protected server-owned roles, JWT signed with JWKS, persistent cookie sessions and role/resource authorization. Google login is optional and not enabled.
- Seller registration and upgrade applications, private document upload, admin approval/rejection and notifications.
- Buyer, seller and admin dashboards, profile settings, orders, reviews, analytics via MongoDB aggregation.
- Moderated listings, soft archival, category CRUD, payment and review uniqueness, user suspensions and seller promotion.
- Stripe Checkout, webhook signature validation, server-derived totals, one-item reservation, payment records and full refunds.
- Gemini-powered conversational product search and platform FAQ, grounded in currently available public listings.
- In-app notifications, wishlist price-drop notifications, downloadable PDF receipts, featured listings.
- Form validation, responsive tables, loading and error states, toasts, confirmations, custom 404 and unauthorized page.
- Local photo assets; no reliance on remote image links for seeded listings.

## Demo accounts (after running database seed)
| Role | Email | Password |
|---|---|---|
| Admin | admin@bechedaw.demo | AdminDemo123! |
| Seller (approved) | seller@bechedaw.demo | SellerDemo123! |
| Buyer | buyer@bechedaw.demo | BuyerDemo123! |

These are defaults for a demo database, not credentials for an existing deployed account. Override `SEED_*` secrets before a public deployment. Use a separate demo database and restricted credentials. Keep the live test credentials in the assignment README only if you intend the evaluator to use them.

## Start locally
1. Install Node.js 22+ and npm; create a MongoDB Atlas database (replica-set transactions are needed for checkout and applications).
2. Copy `server/.env.example` to `server/.env` and configure it. Copy `client/.env.example` to `client/.env.local`.
3. In `server/`: `npm ci`, then `npm run seed`, then `npm run dev`.
4. In `client/` (another terminal): `npm ci`, then `npm run dev`.
5. Open http://localhost:3000. Seed includes 16 approved listings, six categories and demo accounts.

Detailed instructions: [docs/SETUP-DEPLOYMENT.md](docs/SETUP-DEPLOYMENT.md). Git staging and commit messages: [docs/COMMIT-MESSAGES.md](docs/COMMIT-MESSAGES.md).

## Technology
**Client:** Next.js App Router, React, TypeScript, Tailwind CSS 4, DaisyUI, Framer Motion, Lucide React, Recharts, Sonner, Better Auth client.

**Server:** Express 5, MongoDB native driver, Better Auth MongoDB adapter + JWT, JOSE, Zod, Stripe, Google GenAI, PDFKit, cors, Helmet, express-rate-limit, dotenv.

## Validation
- Client: `npm run typecheck`, `npm run lint`, `npm run build`
- Server: `npm run typecheck`, `npm test`, `npm run build`
- End-to-end manual checklist: [docs/TEST-CHECKLIST.md](docs/TEST-CHECKLIST.md)

## Data design decisions
The brief labels eight collections but lists only seven (number 7 is omitted). We use the seven named business collections plus `notifications` as the eighth. Better Auth also manages its own sessions, accounts, verification and JWKS collections; passwords are hashed by Better Auth in its credential accounts, not duplicated into users. Listings and historical order snapshots are preserved on archive. Reviews are soft-removed by admin to retain the order's one-review uniqueness guarantee.

The buyer, not the seller, confirms final receipt after seller shipment. This follows the order/review workflow and prevents sellers from unilaterally marking goods delivered to trigger reviews.

Payment is implemented using Stripe Checkout in BDT in test mode when a test key is used. A merchant account eligible for Stripe and properly enabled for the currency is needed for live transactions. No production payment or Gemini credential is bundled.

Contact opens an email draft (the support address is a sample); the newsletter is UI-only. Social links point to platform homepages until you provide your real profiles. The project includes two distinction features: wishlist price-drop notifications and PDF receipts; no real-time messaging or outgoing email provider is configured.

## Photo assets
Photos in `public/media` were sourced from Unsplash photo CDN; see `PHOTO-CREDITS.md`. They are example imagery for demo listings, not evidence of actual items for sale. Replace with actual seller photographs for a real marketplace.

### Client repository
Set `SERVER_URL` in `.env.local` to the server origin (no trailing /api). Development: `npm ci && npm run dev`. Production: `npm ci && npm run build && npm start`. The Express server is maintained in a separate repository.

See [verification record](docs/VERIFICATION.md) for actual local and mocked-gateway checks and remaining live tests.
