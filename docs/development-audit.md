# Development audit — 2026-12-16

Scope: repository tree and targeted review of storefront catalog, global search, checkout controller, cart and order confirmation. Not a full security audit. Cloudflare Worker source is not present in this repository tree.

## Findings
- P1: Global search in js/script.js (loadInventory, around line 635) downloads static HTML and parses product cards. js/catalog.js instead loads products asynchronously from the API. Replace static scraping with validated API results and direct SKU links.
- P1: Checkout controller is sandbox-only. Keep it that way until reservation, duplicate payment, expiry and recovery tests pass against the deployed backend.
- P1: Cart shipping estimates are not carrier quotes. Do not present them as confirmed rates or trust browser totals.
- P2: Catalog fetch has no explicit timeout; add bounded request handling and distinguish unavailable inventory from an empty catalog.
- P2: No automated test workflow was visible in the repository tree. Add isolated tests before deployment.

## Acceptance gates
- Step 17: verify authorization, idempotency, stock concurrency, webhook replay and recovery in sandbox.
- Step 18: confirm origin/carrier support, measure products and packaging, validate addresses server-side, persist expiring quotes and bind them to checkout. No label purchases.
- Step 19: notifications and tracking require verified order ownership and backend events.
- Step 20: API-based search, filters, responsive and accessibility checks.
- Step 21: test automation, security review, backups and operational policies.
- Step 22: real inventory and explicit launch approval.

Development branch only. No production deployment, live payments, secrets or customer data in commits.
