// ==========================================
// LOOTSTOP - DYNAMIC SHOPPING CART PAGE
// Version 1.0
// ==========================================

document.addEventListener("DOMContentLoaded", () => {

    const cartItems = document.getElementById("cart-items");

    if (!cartItems) return;

    const cart = window.LootStopCart;

    const loading = document.getElementById("cart-loading");
    const emptyCart = document.getElementById("empty-cart");
    const summaryCount = document.getElementById("summary-count");
    const subtotal = document.getElementById("cart-subtotal");
    const total = document.getElementById("cart-total");
    const clearButton = document.getElementById("clear-cart");
    const refreshButton = document.getElementById("refresh-cart");
    const checkoutButton = document.getElementById("checkout-button");
    const status = document.getElementById("cart-status");

    let requestLink;
    let renderVersion = 0;
    let busy = false;

    checkoutButton.disabled = true;

    if (!cart) {

        loading.textContent =
            "Unable to initialize your shopping cart.";

        return;

    }

    // ==========================================
    // STATUS MESSAGE
    // ==========================================

    function showStatus(message, error = false) {

        status.textContent = message;

        status.style.color = error
            ? "#EF4444"
            : "#22C55E";

    }

    // ==========================================
    // LOAD SHOPPING CART
    // ==========================================

    async function renderCart() {

        const version = ++renderVersion;

        busy = true;

        loading.hidden = false;

        loading.textContent =
            "Checking product availability...";

        emptyCart.hidden = true;

        clearButton.disabled = true;
        refreshButton.disabled = true;

        requestLink?.remove();
        cartItems.replaceChildren();

        summaryCount.textContent = "0";
        subtotal.textContent = "—";
        total.textContent = "—";

        try {

            const items = cart.getCart();

            const products = await Promise.all(

                items.map(async item => {

                    try {

                        const product =
                            await cart.getProduct(item.sku);

                        return {
                            item,
                            product
                        };

                    } catch (error) {

                        return {
                            item,
                            product: null
                        };

                    }

                })

            );

            if (version !== renderVersion) return;

            let subtotalCents = 0;
            let totalQuantity = 0;
            let invalidItems = 0;

            products.forEach(({ item, product }) => {

                totalQuantity += item.quantity;

                if (
                    !product ||
                    !product.in_stock ||
                    item.quantity > product.available
                ) {

                    invalidItems++;

                } else {

                    subtotalCents +=
                        product.price * item.quantity;

                }

                cartItems.appendChild(
                    createCartItem(item, product)
                );

            });

            summaryCount.textContent = totalQuantity;

            if (invalidItems > 0) {

                subtotal.textContent = "—";
                total.textContent = "—";

                showStatus(
                    "Some products require your attention.",
                    true
                );

            } else {

                subtotal.textContent =
                    cart.formatPrice(subtotalCents);

                total.textContent =
                    cart.formatPrice(subtotalCents);

            }

            emptyCart.hidden = items.length !== 0;

            clearButton.disabled = items.length === 0;

            if (!sandboxMode && items.length) {
                const lines = products.map(({item,product}) =>
                    item.quantity + " × " + (product?.name || "Item") + " (" + item.sku + ")");
                const detail = lines.join("\n");
                requestLink = window.LootStopInquiry.link("Ask about my cart", () =>
                    detail.length <= 2800 ? detail : "I have a large shopping list. How can I share it with you?");
                checkoutNote.after(requestLink);
            }
            cart.updateCartCount();

        } catch (error) {

            if (version !== renderVersion) return;

            console.error("LOOTSTOP CART ERROR:", error);

            showStatus(
                "Unable to load your shopping cart.",
                true
            );

        } finally {

            if (version === renderVersion) {

                loading.hidden = true;
                refreshButton.disabled = false;
                busy = false;

            }

        }

    }

    // ==========================================
    // CREATE CART PRODUCT
    // ==========================================

    function createCartItem(item, product) {

        const row = document.createElement("div");

        row.className = "cart-product";

        // PRODUCT IMAGE

        if (product && product.image) {

            try {

                const imageURL = new URL(product.image);

                if (
                    imageURL.protocol === "https:" &&
                    imageURL.hostname === "images.lootstop.xyz"
                ) {

                    const image = document.createElement("img");

                    image.alt = product.name;

                    image.loading = "lazy";

                    image.onerror = () => image.remove();

                    image.src = imageURL.href;

                    row.appendChild(image);

                }

            } catch (error) {

                console.warn("Invalid product image.");

            }

        }

        // PRODUCT INFORMATION

        const info = document.createElement("div");

        info.className = "cart-product-info";

        const name = document.createElement("h3");

        if (product) {

            const link = document.createElement("a");

            link.href =
                "product.html?sku=" +
                encodeURIComponent(item.sku) +
                "&from=cart.html" + (sandboxMode ? "&sandbox=true" : "");

            link.textContent = product.name;

            link.style.color = "inherit";

            link.style.textDecoration = "none";

            name.appendChild(link);

        } else {

            name.textContent = "Product unavailable";

        }

        const sku = document.createElement("p");

        sku.textContent = "SKU: " + item.sku;

        info.append(name, sku);

        // ==========================================
        // PRODUCT DETAILS
        // ==========================================

        if (product) {

            const platform = document.createElement("p");

            platform.textContent =
                "Platform: " + product.platform;

            const condition = document.createElement("p");

            condition.textContent =
                "Condition: " + product.condition;

            const unitPrice = document.createElement("p");

            unitPrice.textContent =
                "Unit Price: " +
                cart.formatPrice(product.price);

            info.append(
                platform,
                condition,
                unitPrice
            );

        }

        // ==========================================
        // STOCK STATUS
        // ==========================================

        const stock = document.createElement("p");

        const available = product &&
            product.in_stock
            ? product.available
            : 0;

        if (!product) {

            stock.textContent =
                "Unable to verify product availability.";

            stock.style.color = "#EF4444";

        } else if (available < 1) {

            stock.textContent = "OUT OF STOCK";

            stock.style.color = "#EF4444";

        } else if (item.quantity > available) {

            stock.textContent =
                `Only ${available} available. Update quantity.`;

            stock.style.color = "#EF4444";

        } else {

            stock.textContent =
                `IN STOCK — ${available} available`;

            stock.style.color = "#22C55E";

        }

        info.appendChild(stock);

        // ==========================================
// EDITABLE PRODUCT QUANTITY
// ==========================================

const quantityContainer = document.createElement("div");

quantityContainer.className = "cart-quantity-control";

const quantityLabel = document.createElement("label");

quantityLabel.textContent = "Quantity:";

quantityLabel.htmlFor = "quantity-" + item.sku;

const quantityInput = document.createElement("input");

quantityInput.type = "number";

quantityInput.id = "quantity-" + item.sku;

quantityInput.className = "cart-quantity-input";

quantityInput.min = "1";

quantityInput.max = String(Math.min(available, 10000));

quantityInput.step = "1";

quantityInput.value = item.quantity;

quantityInput.disabled = available < 1;

// UPDATE QUANTITY BUTTON

const updateButton = document.createElement("button");

updateButton.type = "button";

updateButton.className = "update-cart-item";

updateButton.textContent = "UPDATE";

updateButton.disabled = available < 1;

updateButton.addEventListener("click", async () => {

    if (busy) return;

    const newQuantity = Number(quantityInput.value);

    if (
        !Number.isSafeInteger(newQuantity) ||
        newQuantity < 1 ||
        newQuantity > Math.min(available, 10000)
    ) {

        showStatus(
            `Please select between 1 and ${Math.min(available, 10000)} units.`,
            true
        );

        return;

    }

    busy = true;

    updateButton.disabled = true;

    quantityInput.disabled = true;

    updateButton.textContent = "UPDATING...";

    try {

        await cart.updateQuantity(
            item.sku,
            newQuantity
        );

        showStatus(
            "Product quantity updated successfully."
        );

    } catch (error) {

        showStatus(
            error.message || "Unable to update quantity.",
            true
        );

        busy = false;

        updateButton.disabled = false;

        quantityInput.disabled = false;

        updateButton.textContent = "UPDATE";

    }

});

quantityContainer.append(
    quantityLabel,
    quantityInput,
    updateButton
);

info.appendChild(quantityContainer);
        // ==========================================
        // LINE SUBTOTAL
        // ==========================================

        const price = document.createElement("p");

        price.className = "cart-product-price";

        if (product && item.quantity <= available) {

            price.textContent = cart.formatPrice(
                product.price * item.quantity
            );

        } else {

            price.textContent = "Unavailable";

        }

        info.appendChild(price);

        row.appendChild(info);

        // ==========================================
        // REMOVE PRODUCT
        // ==========================================

        const removeButton =
            document.createElement("button");

        removeButton.type = "button";

        removeButton.className = "remove-cart-item";

        removeButton.textContent = "REMOVE";

        removeButton.setAttribute(
            "aria-label",
            "Remove " + (product ? product.name : item.sku)
        );

        removeButton.addEventListener("click", () => {

            if (busy) return;

            try {

                cart.removeItem(item.sku);

                showStatus("Product removed from cart.");

            } catch (error) {

                showStatus(
                    "Unable to remove product.",
                    true
                );

            }

        });

        row.appendChild(removeButton);

        return row;

    }

    // ==========================================
    // CLEAR SHOPPING CART
    // ==========================================

    clearButton.addEventListener("click", () => {

        if (busy) return;

        if (!window.confirm(
            (window.LootStopI18n?.t("Are you sure you want to clear your cart?") || "Are you sure you want to clear your cart?")
        )) {

            return;

        }

        try {

            cart.clearCart();

            showStatus("Your cart has been cleared.");

        } catch (error) {

            showStatus(
                "Unable to clear your cart.",
                true
            );

        }

    });

    // ==========================================
    // REFRESH SHOPPING CART
    // ==========================================

    refreshButton.addEventListener("click", () => {

        showStatus("");

        renderCart();

    });

    // ==========================================
    // AUTOMATIC CART SYNCHRONIZATION
    // ==========================================

    window.addEventListener(
        "lootstop:cart-updated",
        renderCart
    );

    // ==========================================
// LOOTSTOP - SANDBOX CHECKOUT BUTTON
// ==========================================

const checkoutStatus =
    document.getElementById("checkout-status");

const checkoutNote =
    document.getElementById("checkout-note");

const sandboxMode =
    new URLSearchParams(window.location.search)
        .get("sandbox") === "true";

let checkoutPending = false;

function updateCheckoutButton() {

    let validCart = false;

    try {

        validCart =
            cart.getCart().length > 0 && cart.getCount() <= 20 &&
            /^\$[\d,]+\.\d{2}$/.test(subtotal.textContent) &&
            /^\$[\d,]+\.\d{2}$/.test(total.textContent) &&
            Number(total.textContent.replace(/[$,]/g, "")) > 0;

    } catch {

        validCart = false;

    }

    checkoutButton.disabled =

        !sandboxMode ||

        busy ||

        checkoutPending ||

        !validCart;

}

if (sandboxMode) {

    checkoutButton.textContent = "TEST CHECKOUT";

    checkoutNote.textContent =
        "Test items only. Up to 20 units. Confirm your address and shipping rate on the next page.";

} else {

    checkoutButton.textContent = "CHECKOUT COMING SOON";

    checkoutNote.textContent =
        "Online checkout is coming soon. You can ask about your items without placing an order.";

}

checkoutButton.addEventListener("click", async () => {

    if (
        !sandboxMode ||
        busy ||
        checkoutPending ||
        checkoutButton.disabled
    ) {
        return;
    }

    checkoutPending = true;

    checkoutButton.disabled = true;

    window.location.assign("sandbox-checkout.html");
});

const checkoutObserver = new MutationObserver(() => {

    updateCheckoutButton();

});

checkoutObserver.observe(subtotal, {
    childList: true,
    characterData: true,
    subtree: true
});

checkoutObserver.observe(total, {
    childList: true,
    characterData: true,
    subtree: true
});

checkoutObserver.observe(loading, {
    attributes: true,
    attributeFilter: ["hidden"]
});

window.addEventListener("lootstop:cart-updated", () => {

    updateCheckoutButton();

});

window.addEventListener("pageshow", () => {

    checkoutPending = false;

    if (sandboxMode) {
        checkoutButton.textContent = "TEST CHECKOUT";
    }

    updateCheckoutButton();

});

updateCheckoutButton();

    // INITIAL LOAD

    renderCart();

});
