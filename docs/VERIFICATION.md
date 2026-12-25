# Verification record

The source was validated before delivery.

## Build and static checks
- Next.js client: TypeScript type check passed, ESLint passed, optimized production build passed. Build reported 15 application routes, including dynamic listing/category/checkout and dashboard catch-all routes.
- Express server: TypeScript type check and compilation passed.
- Backend automated validation tests: 4 passed (password requirements, valid ObjectId, regex search escaping, image/document validation).
- Source scan: no explicit TypeScript `any` type in application source.
- Demo photo files locally present (15 JPEGs).

## Local integration checks
Ran Next.js production server and Express API against a temporary local MongoDB replica set. Passed:
- Database seed: three demo roles, six categories, sixteen listings.
- Next.js API proxy, backend pagination, cookie forwarding and JWT token issuance/verification.
- Login for each demo role and role/resource authorization; buyer denied admin and seller APIs.
- User, seller and admin MongoDB aggregation dashboards.
- New seller registration, pending status and blocked seller API, transactional admin approval, approved seller access.
- Listing creation as pending, non-public before moderation, approval and public details, other seller denied access, wishlist add/read.
- Missing Gemini API key handled with a meaningful error response.
- Homepage and deep dashboard HTTP route.

## Payment workflow smoke test (mock gateway; real MongoDB)
Used a simulated Stripe Checkout response and Stripe SDK-generated signed webhook, not real charges. Passed:
- Database-sourced price despite tampered frontend amount.
- Repeated checkout reuses a session; second buyer cannot reserve the same product; wrong account cannot access the order.
- Invalid webhook signature rejected; valid webhook accepted; duplicate webhook and callback do not duplicate settlement.
- Verified paid status, confirmed order and sold inventory.
- Buyer cannot confirm delivery before shipment; seller ships, buyer confirms delivery.
- Review submitted once; duplicate fails; moderated review cannot be recreated.
- PDF receipt download, refund request and mock-confirmed refund.
- Cancellation expires checkout and releases reservation.

## Still requires the project's owner
- Configure live MongoDB Atlas, Stripe test/live merchant keys and webhook, Gemini API key/model.
- Deploy server and client, test real Stripe checkout and webhook delivery and actual Gemini responses using your own credentials.
- Confirm UI on target devices in a browser and verify production route refresh, origin/cookies and evaluator access with the live deployed URLs.
- Supply the real URLs, GitHub repositories, contact/social links and actual test credentials in the README. No deployment or GitHub push was performed.
