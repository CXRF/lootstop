// ==========================================
// LOOTSTOP - DYNAMIC PRODUCT DETAILS
// Version 1.0
// ==========================================

const PRODUCT_API = "https://api.lootstop.xyz/product";

// ==========================================
// INITIALIZE PRODUCT PAGE
// ==========================================

document.addEventListener("DOMContentLoaded", async () => {

    const status = document.getElementById("product-status");
    const details = document.getElementById("product-details");

    if (!status || !details) return;

    const params = new URLSearchParams(window.location.search);
    const sku = (params.get("sku") || "").trim().toUpperCase();

    // Validate SKU

    if (sku.startsWith("LS-TEST-") !== window.LootStopBrowse.test || !/^[A-Z0-9_-]{1,100}$/.test(sku)) {

        status.textContent = "Invalid or missing product SKU.";
        return;

    }

    try {

        status.textContent = "Loading product...";

        const response = await fetch(
            `${PRODUCT_API}?sku=${encodeURIComponent(sku)}` + (window.LootStopBrowse.test ? "&sandbox=true" : ""),
            { cache: "no-store" }
        );

        if (response.status === 404) {

            status.textContent = "Product not found or no longer available.";
            return;

        }

        if (!response.ok) {

            throw new Error("Unable to retrieve product.");

        }

        const data = await response.json();

        if (!data.success || !window.LootStopBrowse.valid(data.product) || data.product.sku !== sku) {

            throw new Error("Invalid product response.");

        }

        displayProduct(data.product);

        status.hidden = true;
        details.hidden = false;

    } catch (error) {

        console.error("LOOTSTOP PRODUCT ERROR:", error);

        status.textContent =
            "Unable to load product. Please try again later.";

    }

});

// ==========================================
// DISPLAY PRODUCT INFORMATION
// ==========================================

function displayProduct(product) {

    document.title = `${product.name} | LootStop`;

    document.getElementById("product-name").textContent =
        product.name;

    document.getElementById("product-sku").textContent =
        product.sku;

    document.getElementById("product-category").textContent =
        product.category;

    document.getElementById("product-platform").textContent =
        product.platform || "N/A";

    document.getElementById("product-condition").textContent =
        product.condition || "N/A";

    document.getElementById("product-description").textContent =
        product.description || "No description available.";

    // Product Price

    document.getElementById("product-price").textContent =
        new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: "USD"
        }).format(product.price / 100);

    // Product Image

    const image = document.getElementById("product-image");

    const placeholder = document.getElementById(
        "product-image-placeholder"
    );

    image.hidden = true;
    placeholder.hidden = false;

    if (product.image) {

        try {

            const imageURL = new URL(product.image);

            if (
                imageURL.protocol === "https:" &&
                imageURL.hostname === "images.lootstop.xyz"
            ) {

                image.alt = product.name;

                image.onload = () => {

                    image.hidden = false;
                    placeholder.hidden = true;

                };

                image.onerror = () => {

                    image.hidden = true;
                    placeholder.hidden = false;

                };

                image.src = imageURL.href;

            }

        } catch (error) {

            console.warn("Invalid product image URL.");

        }

    }

    // Inventory Availability

    if (!window.LootStopBrowse.test) {
        document.getElementById("cart-message").after(window.LootStopInquiry.link(
            "Ask about this item", () => product.name + " (" + product.sku + ")"
        ));
    }
    const stock = document.getElementById("product-stock");

    const quantity = document.getElementById("product-quantity");

    const addToCart = document.getElementById("add-to-cart");

    const cartMessage = document.getElementById("cart-message");

    const available = Number.isSafeInteger(product.available)
        ? Math.max(0, product.available)
        : 0;

   // LOOTSTOP - Shopping Cart Integration

        // ==========================================
// LOOTSTOP - PRODUCT PURCHASE RESTRICTIONS
// ==========================================

addToCart.disabled = true;

addToCart.textContent = "CHECKING STORE...";

async function checkPurchaseAvailability() {

    addToCart.disabled = true;

    try {

        if (!window.LootStopSettings) {

            await new Promise((resolve, reject) => {

                const script = document.createElement("script");

                script.src = "js/settings.js?v=1";

                script.onload = resolve;

                script.onerror = reject;

                document.head.appendChild(script);

            });

        }

        const settings =
            await window.LootStopSettings.getSettings(true);

        if (settings.maintenance_mode) {

            addToCart.textContent = "UNDER MAINTENANCE";

            return;

        }

        if (settings.store_status !== "open") {

            addToCart.textContent = "STORE CLOSED";

            return;

        }

        if (available < 1 || !product.in_stock) {

            addToCart.textContent = "OUT OF STOCK";

            return;

        }

        if (!window.LootStopCart) {

            throw new Error("Cart unavailable.");

        }

        addToCart.textContent = "ADD TO CART";

        addToCart.disabled = false;

    } catch (error) {

        addToCart.disabled = true;

        addToCart.textContent = "TEMPORARILY UNAVAILABLE";

    }

}

    checkPurchaseAvailability();

    if (available > 0 && product.in_stock) {

        stock.textContent = `IN STOCK — ${available} available`;

        stock.style.color = "#22C55E";

        quantity.min = 1;
        quantity.max = available;
        quantity.value = 1;
        quantity.disabled = false;

        addToCart.textContent = "ADD TO CART";

        cartMessage.textContent = "";

    } else {

        stock.textContent = "OUT OF STOCK";

        stock.style.color = "#EF4444";

        quantity.min = 0;
        quantity.max = 0;
        quantity.value = 0;
        quantity.disabled = true;

        addToCart.textContent = "OUT OF STOCK";

    }

    // Quantity Validation

    function validateQuantity() {

        if (quantity.disabled) return;

        let value = Number(quantity.value);

        if (!Number.isSafeInteger(value) || value < 1) {

            value = 1;

        }

        if (value > available) {

            value = available;

        }

        quantity.value = value;

    }

    quantity.addEventListener("change", validateQuantity);
    quantity.addEventListener("blur", validateQuantity);

    // ==========================================
// LOOTSTOP - ADD PRODUCT TO SHOPPING CART
// ==========================================

addToCart.addEventListener("click", async () => {

    if (addToCart.disabled) return;

    validateQuantity();

    const selectedQuantity = Number(quantity.value);

    addToCart.disabled = true;

    addToCart.textContent = "ADDING...";

    cartMessage.textContent = "";

    try {

        await window.LootStopCart.addItem(
            product.sku,
            selectedQuantity
        );

        cartMessage.textContent =
            `${selectedQuantity} item(s) added to your cart!`;

        cartMessage.style.color = "#22C55E";

        addToCart.textContent = "ADDED TO CART";

    } catch (error) {

        console.error("LOOTSTOP CART ERROR:", error);

        cartMessage.textContent =
            error.message || "Unable to add product to cart.";

        cartMessage.style.color = "#EF4444";

    }finally {

    setTimeout(() => {

        checkPurchaseAvailability();

    }, 1000);

}

});

    // Back to Catalog

    configureBackButton();

}

// ==========================================
// SAFE BACK TO CATALOG NAVIGATION
// ==========================================

function configureBackButton() {

    const backButton = document.getElementById("back-to-catalog");

    if (!backButton) return;

    const params = new URLSearchParams(window.location.search);

    const source = params.get("from");

    if (!source) return;

    // Only allow local HTML pages

    if (/^[a-zA-Z0-9-]+\.html$/.test(source)) {

        backButton.href = source + (window.LootStopBrowse.test ? "?sandbox=true" : "");

    }

}
