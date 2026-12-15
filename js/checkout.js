// ==========================================
// LOOTSTOP - STRIPE CHECKOUT CONTROLLER
// Version 1.0 - Sandbox
// ==========================================

(() => {

    "use strict";

    const CHECKOUT_API =
        "https://lootstop-checkout.lootstopstore.workers.dev/create-checkout";

    let checkoutInProgress = false;

    // ==========================================
    // CREATE CHECKOUT SESSION
    // ==========================================

    async function createCheckout() {

        if (checkoutInProgress) {

            throw new Error(
                "Checkout is already in progress."
            );

        }

        checkoutInProgress = true;

        const controller = new AbortController();

        const timeout = setTimeout(() => {

            controller.abort();

        }, 30000);

        try {

            // VALIDATE CART SYSTEM

            const cart = window.LootStopCart;

            if (!cart) {

                throw new Error(
                    "Shopping cart is unavailable."
                );

            }

            // GET CURRENT CART

            const items = cart.getCart();

            if (
                !Array.isArray(items) ||
                items.length === 0
            ) {

                throw new Error(
                    "Your shopping cart is empty."
                );

            }

            if (items.length > 50) {

                throw new Error(
                    "Your cart contains too many products."
                );

            }

            // VALIDATE CART ITEMS

            const checkoutItems = items.map(item => {

                if (
                    typeof item.sku !== "string" ||
                    !/^[A-Z0-9_-]{1,100}$/.test(item.sku) ||
                    !Number.isSafeInteger(item.quantity) ||
                    item.quantity < 1 ||
                    item.quantity > 10000
                ) {

                    throw new Error(
                        "Invalid shopping cart item."
                    );

                }

                return {

                    sku: item.sku,

                    quantity: item.quantity

                };

            });

            // ==========================================
            // VALIDATE STORE SETTINGS
            // ==========================================

            if (!window.LootStopSettings) {

                throw new Error(
                    "Store settings are unavailable."
                );

            }

            const settings =
                await window.LootStopSettings.getSettings(true);

            if (settings.maintenance_mode === true) {

                throw new Error(
                    "Our store is currently undergoing maintenance."
                );

            }

            if (settings.store_status !== "open") {

                throw new Error(
                    "Our store is currently closed."
                );

            }

            if (settings.shipping_enabled !== true) {

                throw new Error(
                    "Shipping is currently unavailable."
                );

            }

            // ==========================================
            // REQUEST STRIPE CHECKOUT SESSION
            // ==========================================

            const response = await fetch(

                CHECKOUT_API,

                {

                    method: "POST",

                    headers: {

                        "Content-Type": "application/json"

                    },

                    cache: "no-store",

                    signal: controller.signal,

                    body: JSON.stringify({

                        items: checkoutItems

                    })

                }

            );

            const data = await response.json();

            // VALIDATE SERVER RESPONSE

            if (
                !response.ok ||
                data.success !== true
            ) {

                throw new Error(

                    typeof data.error === "string"

                        ? data.error

                        : "Unable to create checkout session."

                );

            }

            // ==========================================
            // SANDBOX PROTECTION
            // ==========================================

            if (

                data.environment !== "sandbox" ||

                data.checkout_created !== true ||

                typeof data.session_id !== "string" ||

                !data.session_id.startsWith("cs_test_") ||

                data.currency !== "USD" ||

                !Number.isSafeInteger(data.total) ||

                data.total <= 0

            ) {

                throw new Error(
                    "Invalid sandbox checkout session."
                );

            }

            // ==========================================
            // VALIDATE STRIPE CHECKOUT URL
            // ==========================================

            const checkoutURL = new URL(
                data.checkout_url
            );

            if (

                checkoutURL.protocol !== "https:" ||

                checkoutURL.hostname !== "checkout.stripe.com" ||

                checkoutURL.username ||

                checkoutURL.password ||

                checkoutURL.port

            ) {

                throw new Error(
                    "Invalid Stripe checkout URL."
                );

            }

            // CHECK THAT CART HAS NOT CHANGED

            const currentItems = cart.getCart().map(item => ({

                sku: item.sku,

                quantity: item.quantity

            }));

            if (

                JSON.stringify(currentItems) !==
                JSON.stringify(checkoutItems)

            ) {

                throw new Error(
                    "Your cart has changed. Please review it again."
                );

            }

            // RETURN VERIFIED CHECKOUT INFORMATION

            return {

                sessionId: data.session_id,

                checkoutURL: checkoutURL.href,

                subtotal: data.subtotal,

                shipping: data.shipping,

                tax: data.tax,

                total: data.total,

                currency: data.currency,

                environment: data.environment

            };

        } catch (error) {

            if (error.name === "AbortError") {

                throw new Error(
                    "Checkout request timed out. Please try again."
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

        window.location.assign(
            session.checkoutURL
        );

    }

    // ==========================================
    // PUBLIC CHECKOUT CONTROLLER
    // ==========================================

    window.LootStopCheckout = Object.freeze({

        createCheckout,

        startCheckout,

        isProcessing: () => checkoutInProgress

    });

})();
