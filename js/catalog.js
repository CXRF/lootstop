// ==========================================
// LOOTSTOP - DYNAMIC PRODUCT CATALOG
// Version 1.2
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

    try {

        const response = await fetch(LOOTSTOP_API, {
            cache: "no-store"
        });

        if (!response.ok) {

            throw new Error("Unable to load products.");

        }

        const data = await response.json();

        if (!data.success || !Array.isArray(data.products)) {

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

        products.forEach(product => {

            catalog.appendChild(createProductCard(product));

        });

    } catch (error) {

        console.error("LootStop Catalog Error:", error);

        catalog.textContent =
            "Unable to load products. Please try again later.";

    }

});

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
                imageURL.hostname === "images.lootstop.xyz"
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
