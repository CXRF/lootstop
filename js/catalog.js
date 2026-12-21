// ==========================================
// LOOTSTOP - DYNAMIC PRODUCT CATALOG
// Version 7.0
// ==========================================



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

        const inventory = await window.LootStopBrowse.load();

        const products = inventory.filter(product => {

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

            const box = document.createElement("div");
            box.className = "ls-empty";
            const note = document.createElement("p");
            note.textContent = window.LootStopBrowse.test
                ? "No test items in this category."
                : "No listings here yet. Tell us what you’re looking for.";
            box.append(note);
            if (!window.LootStopBrowse.test) {
                const title = document.querySelector("h1")?.textContent.trim() || [platform, category].join(" ");
                box.append(window.LootStopInquiry.link("Request an item", () => title + " — "));
            }
            catalog.append(box);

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
        `&from=${encodeURIComponent(currentPage)}` + (window.LootStopBrowse.test ? "&sandbox=true" : "");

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
