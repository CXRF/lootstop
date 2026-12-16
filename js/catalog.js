// ==========================================
// LOOTSTOP - DYNAMIC PRODUCT CATALOG
// Version 1.3
// ==========================================

const LOOTSTOP_API = "https://api.lootstop.xyz/products";

// ==========================================
// LOAD PRODUCTS
// ==========================================

document.addEventListener("DOMContentLoaded", async () => {

    const catalog = document.getElementById("dynamic-catalog");

    if (!catalog) return;

    const category = catalog.dataset.category || "";
    const platform = catalog.dataset.platform || "";

    // MULTIPLE PLATFORM SUPPORT

    const platforms = (catalog.dataset.platforms || "")
        .split(",")
        .map(value => value.trim())
        .filter(Boolean);

    catalog.textContent = "Loading products...";

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    try {

        const response = await fetch(LOOTSTOP_API, {
            cache: "no-store", signal: controller.signal
        });

        if (!response.ok) {

            throw new Error("Unable to load products.");

        }

        const data = await response.json();

        if (data.success !== true || !Array.isArray(data.products) || !data.products.every(p => p && typeof p.sku === "string" && /^[A-Z0-9-]{1,100}$/.test(p.sku) && typeof p.name === "string" && Number.isSafeInteger(p.price) && p.price >= 0)) {

            throw new Error("Invalid catalog response.");

        }

        // PRODUCT FILTERING

        const products = data.products.filter(product => {

            const categoryMatch =
                !category ||
                product.category === category;

            const platformMatch =
                !platform ||
                product.platform === platform;

            const multiplePlatformsMatch =
                platforms.length === 0 ||
                platforms.includes(product.platform);

            return categoryMatch &&
                   platformMatch &&
                   multiplePlatformsMatch;

        });

        catalog.replaceChildren();

        if (products.length === 0) {

            catalog.textContent =
                "No products available at this time. Check back soon!";

            return;

        }

        mountCatalogFilters(catalog, products);

    } catch (error) {

        console.error("LootStop Catalog Error:", error);

        catalog.textContent =
            "Unable to load products. Please try again later.";

    } finally {
        clearTimeout(timeout);
    }

});

// Filters operate on the current category/platform only.
function mountCatalogFilters(catalog, products) {
    const panel = document.createElement("section");
    panel.className = "catalog-filters";
    panel.setAttribute("aria-label", "Product filters");

    function control(labelText, options) {
        const label = document.createElement("label");
        label.textContent = labelText;
        const select = document.createElement("select");
        for (const [value, title] of options) {
            const option = document.createElement("option");
            option.value = value;
            option.textContent = title;
            select.append(option);
        }
        label.append(select);
        panel.append(label);
        return select;
    }

    const values = key => [...new Set(products.map(p => p[key])
        .filter(v => typeof v === "string" && v.trim()))].sort();
    const condition = control("Condition", [["", "All conditions"], ...values("condition").map(v => [v,v])]);
    const platform = control("Platform", [["", "All platforms"], ...values("platform").map(v => [v,v])]);
    const stock = control("Availability", [["", "All products"], ["available", "In stock"]]);
    const sort = control("Sort by", [["default", "Default"], ["low", "Price: low to high"], ["high", "Price: high to low"], ["name", "Name: A–Z"]]);
    const reset = document.createElement("button");
    reset.type = "button";
    reset.textContent = "Reset filters";
    panel.append(reset);
    const status = document.createElement("p");
    status.className = "catalog-filter-status";
    status.setAttribute("role", "status");
    panel.append(status);
    catalog.before(panel);

    function render() {
        const filtered = products.filter(p =>
            (!condition.value || p.condition === condition.value) &&
            (!platform.value || p.platform === platform.value) &&
            (!stock.value || p.in_stock === true || p.in_stock === 1));
        if (sort.value === "low") filtered.sort((a,b) => a.price-b.price);
        if (sort.value === "high") filtered.sort((a,b) => b.price-a.price);
        if (sort.value === "name") filtered.sort((a,b) => a.name.localeCompare(b.name));
        catalog.replaceChildren(...filtered.map(createProductCard));
        status.textContent = filtered.length + " of " + products.length + " products";
        if (!filtered.length) catalog.textContent = "No products match these filters.";
    }
    panel.addEventListener("change", render);
    reset.addEventListener("click", () => {
        for (const select of [condition, platform, stock, sort]) select.selectedIndex = 0;
        render();
    });
    render();
}

// ==========================================
// CREATE PRODUCT CARD
// ==========================================

function createProductCard(product) {

    const card = document.createElement("div");

    card.className = "product-card";

    // PRODUCT DETAILS URL

    const currentPage =
        window.location.pathname.split("/").pop() ||
        "products.html";

    const productURL =
        `product.html?sku=${encodeURIComponent(product.sku)}` +
        `&from=${encodeURIComponent(currentPage)}`;

    // PRODUCT IMAGE

    if (product.image) {

        try {

            const imageURL = new URL(product.image);

            if (
                imageURL.protocol === "https:" &&
                imageURL.hostname === "images.lootstop.xyz" &&
                !imageURL.username && !imageURL.password && !imageURL.port
            ) {

                const imageLink = document.createElement("a");

                imageLink.href = productURL;

                imageLink.setAttribute(
                    "aria-label",
                    `View ${product.name}`
                );

                const image = document.createElement("img");

                image.src = imageURL.href;
                image.alt = product.name;
                image.className = "product-image";
                image.loading = "lazy";

                image.onerror = () => {

                    imageLink.remove();

                };

                imageLink.appendChild(image);

                card.appendChild(imageLink);

            }

        } catch (error) {

            console.warn("Invalid product image URL.");

        }

    }

    // PRODUCT NAME

    const name = document.createElement("h3");

    const nameLink = document.createElement("a");

    nameLink.href = productURL;

    nameLink.textContent = product.name;

    nameLink.style.color = "inherit";

    nameLink.style.textDecoration = "none";

    name.appendChild(nameLink);

    card.appendChild(name);

    // PRODUCT CONDITION

    const condition = document.createElement("p");

    condition.textContent =
        "Condition: " + product.condition;

    card.appendChild(condition);

    // PRODUCT PRICE

    const price = document.createElement("h4");

    price.textContent = new Intl.NumberFormat("en-US", {

        style: "currency",
        currency: "USD"

    }).format(product.price / 100);

    card.appendChild(price);

    // STOCK AVAILABILITY

    const stock = document.createElement("p");

    if (product.in_stock) {

        stock.textContent = "IN STOCK";
        stock.style.color = "#22C55E";

    } else {

        stock.textContent = "OUT OF STOCK";
        stock.style.color = "#EF4444";

    }

    card.appendChild(stock);

    // PRODUCT DESCRIPTION

    if (product.description) {

        const description = document.createElement("p");

        description.textContent = product.description;

        card.appendChild(description);

    }

    // ==========================================
    // VIEW PRODUCT BUTTON
    // ==========================================

    const viewButton = document.createElement("a");

    viewButton.href = productURL;

    viewButton.textContent = "VIEW PRODUCT";

    viewButton.className = "view-product-button";

    viewButton.setAttribute(
        "aria-label",
        `View details for ${product.name}`
    );

    card.appendChild(viewButton);

    return card;

}
