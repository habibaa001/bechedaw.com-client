# Acceptance checklist

Use a dedicated seeded demo database. Run automated tests/builds before deployment and then manually verify the production URLs.

- [ ] Home, categories and paginated browse (16 seeded listings, page size 8), product details, loading/empty and error states.
- [ ] Search title and description; category, price range, condition, location; all four sort options; results come from Express/MongoDB, not client-side filtering.
- [ ] Register buyer with profile image, duplicate email fails, invalid password fails; sign in/out and refresh. Try signup request with role=admin; role is server-owned.
- [ ] Register pending seller; cannot create listings or call seller APIs. Submit seller application document. Admin sees and can approve/reject.
- [ ] Register buyer, apply to become seller; admin approval changes role and status; rejection keeps buyer role. Refresh dashboard after decision.
- [ ] Approved seller creates listing; listing pending and not public, admin approves, public listing visible. Edit resets approval. Feature/unfeature. Archive preserves existing orders.
- [ ] Admin can filter accounts, ban/unban, promote, filter sellers, download private application document. Suspended seller listings disappear from public browse.
- [ ] Admin category create/edit/deactivate; category deletion is rejected while listings reference it.
- [ ] Add/remove wishlist. Seller lowers price; wishlist watcher receives price change notification (listing awaits approval).
- [ ] Buyer checks out with shipping details, using Stripe test card. Verify one paid payment record with unique payment intent, order confirmed and listing sold.
- [ ] Two buyers try the same listing: only one reservation. Retry verification/webhook; no duplicate sale/payment. Cancel/expire unpaid checkout, listing available again.
- [ ] Seller marks paid confirmed order shipped; buyer confirms delivery; buyer leaves one review. Duplicate review is rejected. Admin removal hides review but preserves unique order record.
- [ ] Test PDF receipt, refund request, admin full Stripe refund, payment/order status reflected.
- [ ] Buyer, seller and admin analytics use MongoDB aggregation; chart labels/values update on actual data.
- [ ] AI: ask “used iPhone under 30,000 BDT in Dhaka”, follow-up filters, FAQ, nonexistent product, API key missing. Returned cards must be actual visible listings.
- [ ] Unauthorized role/API access: buyer cannot call admin, pending seller cannot call seller route, two different buyers cannot access each other's orders, seller can't edit someone else's listing.
- [ ] Refresh private dashboard and deep order route; signed-in session stays active.
- [ ] Verify mobile nav, sidebar, scrolling tables, product card sizes, form error messages and loading state.
- [ ] Verify final deployed URL in incognito, verify final Stripe webhook URL and production secret, correct exact client origin, all three demo accounts.
