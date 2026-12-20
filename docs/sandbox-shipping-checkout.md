# Sandbox shipping checkout (review branch)
**Do not enable live sales or merge this branch until the gateway is deployed and the browser flow is verified.** No real shipping labels are created.

## Setup (Cloudflare)
1. Create a dedicated Worker called `lootstop-sandbox-gateway` and paste `workers/sandbox-checkout-gateway.js` into it. Do not expose any credentials in GitHub or client code.
2. For Worker compatibility dates before 2026-12-22, enable the `fetch_redirect_error` compatibility flag under Settings > Runtime. This preserves strict no-redirect behavior on certificate and authenticated API requests. See https://developers.cloudflare.com/workers/configuration/compatibility-flags/#reject-redirects-in-fetch.
3. Configure the following in Worker Settings:
   - Text `GATEWAY_MODE=SANDBOX`
   - Text `ACCESS_TEAM_DOMAIN`: the existing Cloudflare Zero Trust team URL (https://...cloudflareaccess.com).
   - Text `ACCESS_AUD`: application audience for a **new Access application scoped to lootstop.xyz/api/sandbox-checkout/**.
   - Text `ACCESS_ALLOWED_EMAIL`: the authorized tester email, exactly as in the Access JWT.
   - Secret `SHIPPING_SANDBOX_TOKEN`: existing Shipping Worker sandbox authentication token.
   - Secret `SANDBOX_CHECKOUT_TOKEN`: existing Checkout Worker sandbox authentication token.
4. Protect the exact API prefix with an Access application allowing only the authorized tester. Configure the Worker route `lootstop.xyz/api/sandbox-checkout/*` on the proxied zone. Do not route the entire domain to this Worker.
5. Test `https://lootstop.xyz/api/sandbox-checkout/session`. It should require Access authentication and return the Sandbox session authorized page for the allowed tester. An unauthenticated POST must never invoke Shipping or Checkout.
6. Only after that, review the branch and publish the storefront changes for sandbox testing (no live sales). The existing main branch is untouched.
7. From `cart.html?sandbox=true`, add in-stock test products, open test checkout, authorize with Access, enter a test address, select a USPS rate and continue to Stripe test payment.

## Behavior
- Existing Checkout and Shipping Workers remain sandbox-only; gateway forwards only whitelisted fields and routes, never private tokens to the browser.
- The server is authoritative for rate, tax, discounts, and total. The displayed USPS rate is an estimate, not the final charge.
- Quote invalidates when the cart or address changes, or when the quote expires.
- A durable request ID and digest protect uncertain checkout retries. If an earlier attempt exists, enter exactly the original test cart and address. Never delete a pending attempt unless its server reservation and payment status have been verified. A verified payment confirmation clears only the matching new attempt.
- The old V2 attempt key is deliberately not cleared, to prevent accidental duplicate checkout; resolve an existing V2 attempt through the existing reservation/payment verification workflow first.
- Sandbox page accepts all 50 states, DC and Puerto Rico; only USPS sandbox rates are displayed.
- No production payment path is enabled; live public authorization, anti-abuse, applicable tax rules, fulfillment and payment tests remain future work.

## Local validation
Gateway passed 17 mocked-upstream tests (real JWT signature verification, invalid/expired JWT, access restrictions, rate filtering, address scope, server-controlled pricing, sandbox-only checkout and retry). JavaScript parses. Browser test still required; the local Chromium installation was unavailable.
