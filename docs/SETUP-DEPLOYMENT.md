# Setup & deployment — Bechedaw.com

## 1. প্রয়োজনীয় account ও software
- Node.js 22+ ও npm, Git, MongoDB Atlas.
- Stripe account (test mode for evaluation; supported merchant account needed for real charges).
- Google AI Studio Gemini API key.
- Vercel frontend and Render server accounts.

## 2. Local setup
ZIP extract করে terminal খুলুন। Monorepo নয়: two separate repositories.

Server:
```bash
cd server
npm ci
cp .env.example .env
```
Windows PowerShell: `Copy-Item .env.example .env`.

### Server .env
```dotenv
PORT=5000
MONGODB_URI=mongodb+srv://USERNAME:PASSWORD@YOUR_CLUSTER.mongodb.net/
MONGODB_DB=bechedaw
CLIENT_URL=http://localhost:3000
BETTER_AUTH_SECRET=GENERATE_RANDOM_32_PLUS_CHARACTER_SECRET
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
GEMINI_API_KEY=...
GEMINI_MODEL=gemini-2.5-flash
SEED_ADMIN_EMAIL=admin@bechedaw.demo
SEED_ADMIN_PASSWORD=AdminDemo123!
SEED_SELLER_EMAIL=seller@bechedaw.demo
SEED_SELLER_PASSWORD=SellerDemo123!
SEED_BUYER_EMAIL=buyer@bechedaw.demo
SEED_BUYER_PASSWORD=BuyerDemo123!
```
Generate a secret: `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`.
Use an Atlas database user with access to this database, percent-encode special password characters in the URI. Add the necessary IP access (prefer restricted addresses). Do not commit .env. Checkout requires MongoDB transactions, so use Atlas or a local replica set, not a standalone MongoDB server.

```bash
npm run seed
npm run dev
```
Seed is idempotent by account email, category name and demo listing title. Seed does not reset existing passwords, transactions or moderated listings; use a separate demo DB for fresh data. Do not keep demo default credentials on real production data. If changing default demo credentials, seed a new dedicated database.

In another terminal:
```bash
cd client
npm ci
cp .env.example .env.local
npm run dev
```
Windows: `Copy-Item .env.example .env.local`.

Set `SERVER_URL=http://localhost:5000` in client .env.local. Open http://localhost:3000 (do not use 127.0.0.1 when CLIENT_URL is localhost). The Next.js rewrite forwards /api requests to Express. The Better Auth public URL is the frontend origin; the JWT issuer uses that same origin. The browser keeps the secure session cookie on the frontend origin and obtains short-lived JWTs for authenticated API calls. All secrets stay server-side.

## 3. Stripe
- Dashboard Developers → API keys → copy test secret key to server .env.
- For local webhooks install Stripe CLI and run:
```bash
stripe login
stripe listen --forward-to localhost:5000/api/payments/webhook
```
Set the CLI output `whsec_...` in local STRIPE_WEBHOOK_SECRET and restart server.
- Test checkout: card 4242 4242 4242 4242, future expiry, arbitrary 3-digit CVC and test address. Only in Stripe test mode.
- Payment success page verifies the actual Checkout session against the database; webhook also verifies and settles the order. Cancellation is handled from Orders. Expired Stripe sessions release listing reservations when the webhook is received. Configure webhook delivery and monitor failure logs; Stripe retries failed webhook deliveries.
- BDT amount in the listing is converted to minor units. Never use the frontend total as the amount to charge.
- Full refund is admin-only, performed via Stripe, with DB payment and order updates after confirmation. If a refund is still pending, retry it once Stripe marks it succeeded. Refunded goods remain archived/sold to avoid accidentally reselling goods not returned.
- Stripe live processing requires a Stripe-eligible merchant account and enabled payment capabilities. Bangladesh-based users may need an eligible legal merchant arrangement or integrate SSLCommerz instead; no unsupported account workaround is supplied.

## 4. Gemini
Create a key at https://aistudio.google.com/apikey. Set GEMINI_API_KEY exclusively in server environment. Configure GEMINI_MODEL to an available structured JSON-capable model in your account. API errors are shown in the assistant UI. The Gemini model extracts search filters or identifies an FAQ topic; database search determines real products and prices, and FAQ replies use application-defined text. This prevents model-generated listing claims. Assistant sends only public category names and the user's chat messages to Gemini. Do not type private identifiers or sensitive details into chat.

## 5. Push to GitHub
Create two empty GitHub repositories, without generated README to avoid merge conflicts. Follow docs/COMMIT-MESSAGES.md. The ZIP has no Git history so you can make your own commits. Push the client and server to separate repositories.

## 6. Deploy backend on Render
1. New Web Service → connect server repository.
2. Language/Runtime Node; build command `npm ci && npm run build`; start `npm start`; health route `/health`.
3. Add MONGODB_URI, MONGODB_DB, CLIENT_URL, BETTER_AUTH_SECRET, STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET, GEMINI_API_KEY, GEMINI_MODEL, seed credentials as environment variables. Render sets PORT automatically.
4. Reserve the frontend project name first in Vercel so you know its production URL, or use an initial CLIENT_URL placeholder and update it after Vercel deployment. For example, final CLIENT_URL = `https://bechedaw-client.vercel.app` (no /api, no trailing slash).
5. Deploy Render. Verify `https://YOUR-SERVER.onrender.com/health` returns ok. Update Atlas network access only as needed.
6. Add Stripe webhook endpoint pointing to `https://YOUR-SERVER.onrender.com/api/payments/webhook` and subscribe to:
   - checkout.session.completed
   - checkout.session.async_payment_succeeded
   - checkout.session.expired
   Copy the endpoint's production/test Signing Secret into STRIPE_WEBHOOK_SECRET and redeploy. Do not reuse the local CLI secret on Render.

To seed on production, use Render shell (if available) with `node dist/seed.js`, or temporarily configure your local server .env to the same Atlas database and run `npm run seed`. Ensure you intend to create demo rows in that database. Restore your local env afterwards. Seed assets use relative paths so they work on both local and deployed frontend.

## 7. Deploy frontend on Vercel
1. Import the client repository, Next.js preset, root directory repository root.
2. Add `SERVER_URL=https://YOUR-SERVER.onrender.com`. It is server-only; do not add /api or a trailing slash.
3. Deploy. Copy final Vercel frontend URL. Update Render CLIENT_URL to exactly that origin, then redeploy Render if changed. Clear stale cookies or sign in again after changing origin/secret.
4. Test homepage, route refresh, sign in/out, authenticated dashboard refresh, checkout, payment callback, seller approvals, listing approvals and AI.
5. Live link must not show Vercel deployment protection to evaluator. Check from incognito. Keep the frontend and backend awake during evaluation if hosting plan cold-starts.

If you see origin not permitted, check that Render CLIENT_URL matches your exact browser frontend origin including https, no trailing slash. A preview Vercel URL is a different origin; the setup is intentionally for a fixed production origin. For previews configure a separate server or update CLIENT_URL deliberately.

If auth requests fail after refresh, verify the Next rewrite server origin, Better Auth URL/secret, browser cookie storage and HTTPS. Use frontend /api/auth/ok and backend /health for diagnosis. Do not copy cookies or tokens into logs.

## 8. What to submit
- Admin Email: actual seeded admin email
- Admin Password: actual seeded admin password
- Live Site Link: final Vercel URL
- GitHub Repository (Server): actual GitHub server URL
- GitHub Repository (Client): actual GitHub client URL

Update both repository README files with the real links and demo credentials for all three roles.

## Official references
- Better Auth JWT: https://better-auth.com/docs/plugins/jwt
- Better Auth / Express: https://better-auth.com/docs/integrations/express
- Better Auth MongoDB: https://better-auth.com/docs/adapters/mongo
- Better Auth database fields: https://better-auth.com/docs/concepts/database
- Stripe Checkout: https://docs.stripe.com/payments/checkout
- Stripe webhook signatures: https://docs.stripe.com/webhooks/signature
- Gemini API: https://ai.google.dev/gemini-api/docs
- Vercel environment variables: https://vercel.com/docs/environment-variables
