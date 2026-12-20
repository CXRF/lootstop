// ==========================================
// LOOTSTOP - STRIPE CHECKOUT CONTROLLER
// Version 2.0 - Sandbox
// ==========================================

(() => {

    "use strict";

    const CHECKOUT_API =
        "https://lootstop-checkout.lootstopstore.workers.dev/create-checkout";

    const ATTEMPT_KEY = "lootstopCheckoutAttemptV2";

    let checkoutInProgress = false;
    let sandboxToken = null;

    // ==========================================
    // SANDBOX AUTHENTICATION
    // ==========================================

    function setSandboxToken(token) {

        if (
            typeof token !== "string" ||
            !/^[a-f0-9]{64}$/i.test(token)
        ) {
            throw new Error("Invalid sandbox token.");
        }

        sandboxToken = token;

        return true;

    }

    // ==========================================
    // NORMALIZE CART ITEMS
    // ==========================================

    function normalizeItems(items) {

        if (!Array.isArray(items) || items.length === 0) {
            throw new Error("Your shopping cart is empty.");
        }

        if (items.length > 50) {
            throw new Error("Your cart contains too many products.");
        }

        const seenSKUs = new Set();

        return items.map(item => {

            if (
                !item ||
                typeof item.sku !== "string" ||
                !/^[A-Z0-9_-]{1,100}$/.test(item.sku) ||
                !Number.isSafeInteger(item.quantity) ||
                item.quantity < 1 ||
                item.quantity > 10000 ||
                seenSKUs.has(item.sku)
            ) {
                throw new Error("Invalid shopping cart item.");
            }

            if (!item.sku.startsWith("LS-TEST-")) {
                throw new Error("Sandbox only supports test products.");
            }

            seenSKUs.add(item.sku);

            return {
                sku: item.sku,
                quantity: item.quantity
            };

        }).sort((a, b) => a.sku.localeCompare(b.sku));

    }

    // ==========================================
    // PERSIST CHECKOUT ATTEMPT
    // ==========================================

    function getCheckoutAttempt(items) {

        const fingerprint = JSON.stringify(items);

        const saved = localStorage.getItem(ATTEMPT_KEY);

        if (saved) {

            const attempt = JSON.parse(saved);

            if (
                !attempt ||
                typeof attempt.requestId !== "string" ||
                !/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(
                    attempt.requestId
                )
            ) {
                throw new Error("Invalid saved checkout attempt.");
            }

            if (attempt.fingerprint !== fingerprint) {
                throw new Error(
                    "A previous checkout requires verification before starting another."
                );
            }

            return attempt;

        }

        const attempt = {
            requestId: crypto.randomUUID(),
            fingerprint,
            createdAt: new Date().toISOString()
        };

        localStorage.setItem(
            ATTEMPT_KEY,
            JSON.stringify(attempt)
        );

        return attempt;

    }

    // ==========================================
    // CREATE CHECKOUT SESSION
    // ==========================================

    async function createCheckout() {

        if (checkoutInProgress) {
            throw new Error("Checkout is already in progress.");
        }

        if (!sandboxToken) {
            throw new Error("Sandbox authentication is required.");
        }

        if (
            new URLSearchParams(window.location.search)
                .get("sandbox") !== "true"
        ) {
            throw new Error("Sandbox checkout is disabled.");
        }

        checkoutInProgress = true;

        const controller = new AbortController();

        const timeout = setTimeout(() => {
            controller.abort();
        }, 45000);

        try {

            // VALIDATE CART SYSTEM

            const cart = window.LootStopCart;

            if (!cart) {
                throw new Error("Shopping cart is unavailable.");
            }

            const checkoutItems = normalizeItems(
                cart.getCart()
            );

            // VALIDATE STORE SETTINGS

            if (!window.LootStopSettings) {
                throw new Error("Store settings are unavailable.");
            }

            const settings =
                await window.LootStopSettings.getSettings(true);

            if (settings.maintenance_mode === true) {
                throw new Error(
                    "Our store is currently undergoing maintenance."
                );
            }

            if (settings.store_status !== "open") {
                throw new Error("Our store is currently closed.");
            }

            if (settings.shipping_enabled !== true) {
                throw new Error("Shipping is currently unavailable.");
            }

            // CHECKOUT REQUEST

            async function requestCheckout() {

                const currentItems = normalizeItems(
                    cart.getCart()
                );

                if (
                    JSON.stringify(currentItems) !==
                    JSON.stringify(checkoutItems)
                ) {
                    throw new Error("Your cart has changed.");
                }

                const attempt = getCheckoutAttempt(checkoutItems);

                const response = await fetch(CHECKOUT_API, {

                    method: "POST",

                    headers: {
                        "Content-Type": "application/json",
                        "X-LootStop-Sandbox-Token": sandboxToken
                    },

                    cache: "no-store",

                    signal: controller.signal,

                    body: JSON.stringify({
                        request_id: attempt.requestId,
                        items: checkoutItems
                    })

                });

                const data = await response.json();

                if (!response.ok || data.success !== true) {

                    throw new Error(
                        typeof data.error === "string"
                            ? data.error
                            : "Unable to create checkout session."
                    );

                }

                // VALIDATE SANDBOX RESPONSE

                if (
                    data.environment !== "sandbox" ||
                    data.checkout_created !== true ||
                    typeof data.session_id !== "string" ||
                    !/^cs_test_[A-Za-z0-9_]{1,247}$/.test(data.session_id) ||
                    typeof data.reservation_id !== "string" ||
                    data.currency !== "USD" ||
                    !Number.isSafeInteger(data.total) ||
                    data.total <= 0
                ) {
                    throw new Error("Invalid sandbox checkout session.");
                }

                // VALIDATE CHECKOUT AMOUNTS

                for (const amount of [
                    data.subtotal,
                    data.shipping,
                    data.tax
                ]) {

                    if (!Number.isSafeInteger(amount) || amount < 0) {
                        throw new Error("Invalid checkout amount.");
                    }

                }

                if (
                    data.subtotal + data.shipping + data.tax !==
                    data.total
                ) {
                    throw new Error("Checkout total mismatch.");
                }

                // VALIDATE STRIPE URL

                const checkoutURL = new URL(data.checkout_url);

                if (
                    checkoutURL.protocol !== "https:" ||
                    checkoutURL.hostname !== "checkout.stripe.com" ||
                    checkoutURL.username ||
                    checkoutURL.password ||
                    checkoutURL.port
                ) {
                    throw new Error("Invalid Stripe checkout URL.");
                }

                // Associate the verified Stripe session with this local attempt.
                // Keep it even when the cart changes during the request.
                if (attempt.sessionId && attempt.sessionId !== data.session_id) {
                    throw new Error("Checkout session mismatch. Verify your previous checkout.");
                }

                localStorage.setItem(ATTEMPT_KEY, JSON.stringify({
                    ...attempt,
                    sessionId: data.session_id,
                    amount: data.total
                }));

                // VERIFY CART HAS NOT CHANGED

                if (
                    JSON.stringify(normalizeItems(cart.getCart())) !==
                    JSON.stringify(checkoutItems)
                ) {
                    throw new Error(
                        "Your cart has changed. Previous checkout requires verification."
                    );
                }

                return {
                    requestId: attempt.requestId,
                    reservationId: data.reservation_id,
                    sessionId: data.session_id,
                    checkoutURL: checkoutURL.href,
                    subtotal: data.subtotal,
                    shipping: data.shipping,
                    tax: data.tax,
                    total: data.total,
                    currency: data.currency,
                    environment: data.environment,
                    reusedSession: data.reused_session === true
                };

            }

            // PREVENT CONCURRENT CHECKOUTS ACROSS TABS

            if (!navigator.locks) {
                throw new Error(
                    "This browser does not support secure sandbox checkout."
                );
            }

            return await navigator.locks.request(
                "lootstop-sandbox-checkout",
                {
                    mode: "exclusive",
                    signal: controller.signal
                },
                requestCheckout
            );

        } catch (error) {

            if (error.name === "AbortError") {

                throw new Error(
                    "Checkout timed out. Retry the same cart without clearing your checkout attempt."
                );

            }

            throw error;

        } finally {

            clearTimeout(timeout);

            checkoutInProgress = false;

        }

    }

    // ==========================================
    // REDIRECT TO STRIPE
    // ==========================================

    async function startCheckout() {

        const session = await createCheckout();

        window.location.assign(session.checkoutURL);

    }

    // ==========================================
    // LOCAL CHECKOUT COMPLETION (only after server-verified payment)
    // Never discard an attempt belonging to a different session.
    // Preserve a cart that has changed since the purchase.
    // ==========================================

    async function completeVerifiedCheckout(sessionId, order) {

        if (
            typeof sessionId !== "string" ||
            !/^cs_test_[A-Za-z0-9_]{1,247}$/.test(sessionId) ||
            order?.paid !== true ||
            order.livemode !== false ||
            order.currency !== "usd" ||
            !Number.isSafeInteger(order.amount) ||
            order.amount <= 0 ||
            order.orderNumber !== "LS-" + sessionId.slice(-12).toUpperCase() ||
            !navigator.locks ||
            !window.LootStopCart
        ) {
            return false;
        }

        return navigator.locks.request(
            "lootstop-sandbox-checkout",
            { mode: "exclusive" },
            () => {
                const saved = localStorage.getItem(ATTEMPT_KEY);
                if (!saved) return false;

                let attempt;
                try { attempt = JSON.parse(saved); } catch { return false; }

                if (
                    attempt?.sessionId !== sessionId ||
                    attempt.amount !== order.amount ||
                    typeof attempt.fingerprint !== "string"
                ) {
                    return false;
                }

                const cart = window.LootStopCart;
                let matches = false;
                try {
                    matches = JSON.stringify(normalizeItems(cart.getCart())) ===
                        attempt.fingerprint;
                } catch {
                    // Empty, unavailable, or changed cart: leave it untouched.
                }

                if (matches) cart.clearCart();

                localStorage.removeItem(ATTEMPT_KEY);
                return true;
            }
        );

    }

    // ==========================================
    // PUBLIC CHECKOUT CONTROLLER
    // ==========================================

    window.LootStopCheckout = Object.freeze({

        createCheckout,

        startCheckout,

        setSandboxToken,

        completeVerifiedCheckout,

        isProcessing: () => checkoutInProgress

    });

})();
