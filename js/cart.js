// ==========================================
// LOOTSTOP - SHOPPING CART CORE
// Version 2.0
// ==========================================

window.LootStopCart = (() => {

    "use strict";

    const sandbox = location.pathname.endsWith("/sandbox-checkout.html") ||
        new URLSearchParams(location.search).get("sandbox") === "true";
    const STORAGE_KEY = sandbox ? "lootstopCartTestV7" : "lootstopCartLiveV7";
    const belongs = sku => sku.startsWith("LS-TEST-") === sandbox;

    const PRODUCT_API =
        "https://api.lootstop.xyz/product";

    const MAX_QUANTITY = 10000;

    // ==========================================
    // LOAD SHOPPING CART
    // ==========================================

    function getCart() {

        const savedCart = JSON.parse(
            localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem("lootstopCartV2") ?? "[]"
        );

        if (!Array.isArray(savedCart)) {

            throw new Error("Invalid shopping cart.");

        }

        const items = new Map();

        savedCart.forEach(item => {

            if (
                item &&
                typeof item.sku === "string" && belongs(item.sku) &&
                /^[A-Z0-9_-]{1,100}$/.test(item.sku) &&
                Number.isSafeInteger(item.quantity) &&
                item.quantity > 0 &&
                item.quantity <= MAX_QUANTITY
            ) {

                const previous = items.get(item.sku) || 0;

                items.set(
                    item.sku,
                    Math.min(
                        previous + item.quantity,
                        MAX_QUANTITY
                    )
                );

            }

        });

        return Array.from(
            items,
            ([sku, quantity]) => ({
                sku,
                quantity
            })
        );

    }

    // ==========================================
    // SAVE SHOPPING CART
    // ==========================================

    function saveCart(cart) {

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(cart)
        );

        updateCartCount();

        window.dispatchEvent(
            new CustomEvent("lootstop:cart-updated")
        );

    }

    // ==========================================
    // FETCH CURRENT PRODUCT
    // ==========================================

    async function getProduct(sku) {

        if (
            typeof sku !== "string" || !belongs(sku) ||
            !/^[A-Z0-9_-]{1,100}$/.test(sku)
        ) {

            throw new Error("Invalid product SKU.");

        }

        const response = await fetch(
            `${PRODUCT_API}?sku=${encodeURIComponent(sku)}` + (sandbox ? "&sandbox=true" : ""),
            { cache: "no-store" }
        );

        if (response.status === 404) {

            throw new Error(
                "This product is no longer available."
            );

        }

        if (!response.ok) {

            throw new Error(
                "Unable to verify product availability."
            );

        }

        const data = await response.json();

        if (
            !data.success ||
            !data.product ||
            data.product.sku !== sku ||
            !Number.isSafeInteger(data.product.price) ||
            data.product.price <= 0 ||
            !Number.isSafeInteger(data.product.available) ||
            data.product.available < 0
        ) {

            throw new Error("Invalid product information.");

        }

        return data.product;

    }

    // ==========================================
    // ADD PRODUCT TO CART
    // ==========================================

    async function addItem(sku, quantity = 1) {

            // ==========================================
    // VERIFY STORE PURCHASE PERMISSIONS
    // ==========================================

    if (!window.LootStopSettings) {

        throw new Error(
            "Store services are temporarily unavailable."
        );

    }

    const settings =
        await window.LootStopSettings.getSettings(true);

    if (settings.maintenance_mode) {

        throw new Error(
            "Our store is currently undergoing maintenance."
        );

    }

    if (settings.store_status !== "open") {

        throw new Error(
            "Our store is currently closed."
        );

    }

        if (
            !Number.isSafeInteger(quantity) ||
            quantity < 1 ||
            quantity > MAX_QUANTITY
        ) {

            throw new Error("Invalid quantity.");

        }

        const product = await getProduct(sku);

        if (!product.in_stock || product.available < 1) {

            throw new Error("This product is out of stock.");

        }

        const cart = getCart();

        const existingItem = cart.find(
            item => item.sku === sku
        );

        const currentQuantity = existingItem
            ? existingItem.quantity
            : 0;

        const newQuantity =
            currentQuantity + quantity;

        if (
            newQuantity > product.available ||
            newQuantity > MAX_QUANTITY
        ) {

            throw new Error(
                `Only ${product.available} available. ` +
                `You already have ${currentQuantity} in your cart.`
            );

        }

        if (existingItem) {

            existingItem.quantity = newQuantity;

        } else {

            cart.push({
                sku,
                quantity
            });

        }

        saveCart(cart);

        return product;

    }

    // ==========================================
    // UPDATE PRODUCT QUANTITY
    // ==========================================

    async function updateQuantity(sku, quantity) {

        if (
            !Number.isSafeInteger(quantity) ||
            quantity < 1 ||
            quantity > MAX_QUANTITY
        ) {

            throw new Error("Invalid quantity.");

        }

        const product = await getProduct(sku);

        if (
            !product.in_stock ||
            quantity > product.available
        ) {

            throw new Error(
                `Only ${product.available} available.`
            );

        }

        const cart = getCart();

        const item = cart.find(
            item => item.sku === sku
        );

        if (!item) {

            throw new Error("Product not found in cart.");

        }

        item.quantity = quantity;

        saveCart(cart);

    }

    // ==========================================
    // REMOVE PRODUCT
    // ==========================================

    function removeItem(sku) {

        const cart = getCart().filter(
            item => item.sku !== sku
        );

        saveCart(cart);

    }

    // ==========================================
    // CLEAR SHOPPING CART
    // ==========================================

    function clearCart() {

        saveCart([]);

    }

    // ==========================================
    // CART COUNTER
    // ==========================================

    function getCount() {

        return getCart().reduce(
            (total, item) => total + item.quantity,
            0
        );

    }

    function updateCartCount() {

        let count;

        try {

            count = getCount();

        } catch (error) {

            console.warn("Unable to read shopping cart.");

            count = 0;

        }

        document.querySelectorAll(".cart-count")
            .forEach(counter => {

                counter.textContent = count;

            });

    }

    // ==========================================
    // FORMAT CURRENCY
    // ==========================================

    function formatPrice(cents) {

        return new Intl.NumberFormat("en-US", {

            style: "currency",
            currency: "USD"

        }).format(cents / 100);

    }

    // ==========================================
    // SYNCHRONIZE CART COUNTER
    // ==========================================

    document.addEventListener(
        "DOMContentLoaded",
        updateCartCount
    );

    window.addEventListener("storage", event => {

        if (
            event.key === STORAGE_KEY ||
            event.key === null
        ) {

            updateCartCount();

            window.dispatchEvent(
                new CustomEvent("lootstop:cart-updated")
            );

        }

    });

    window.addEventListener(
        "pageshow",
        updateCartCount
    );

    // ==========================================
    // PUBLIC CART FUNCTIONS
    // ==========================================

    return Object.freeze({

        getCart,
        getProduct,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        getCount,
        updateCartCount,
        formatPrice

    });

})();
