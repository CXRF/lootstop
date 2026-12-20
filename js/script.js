
// LOOTSTOP - Main JavaScript File

document.addEventListener("DOMContentLoaded", function () {

    console.log("Welcome to LootStop!");

    // Scroll Animations

    if (!("IntersectionObserver" in window) ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        return;
    }

    const cards = document.querySelectorAll(
        ".product-card, .value-card, .gallery-card"
    );

    const observer = new IntersectionObserver(function (entries) {

        entries.forEach(function (entry) {

            if (entry.isIntersecting) {
                entry.target.classList.add("visible");
                observer.unobserve(entry.target);
            }

        });

    }, {
        threshold: 0.05
    });

    cards.forEach(function (card) {
        card.classList.add("scroll-reveal");
        observer.observe(card);

        card.addEventListener("focusin", function () {
            card.classList.add("visible");
        });
    });

});

// LOOTSTOP - Back and Home Buttons

document.addEventListener("DOMContentLoaded", function () {

    const currentPage =
        window.location.pathname.split("/").pop();

    // Do not add buttons to the Homepage

    if (currentPage === "" || currentPage === "index.html") {
        return;
    }

    const footer = document.querySelector("footer");

    if (!footer) {
        return;
    }

    // Parent pages

    const parentPages = {

        "products.html": "index.html",
        "contact.html": "index.html",

        "retro-video-games.html": "products.html",
        "modern-video-games.html": "products.html",
        "retro-consoles.html": "products.html",
        "modern-consoles.html": "products.html",
        "handhelds.html": "products.html",
        "headsets.html": "products.html",
        "controllers.html": "products.html",

        "playstation-1.html": "retro-video-games.html",
        "playstation-2.html": "retro-video-games.html",
        "playstation-3.html": "retro-video-games.html",
        "nintendo-nes.html": "retro-video-games.html",
        "super-nintendo.html": "retro-video-games.html",
        "nintendo-64.html": "retro-video-games.html",
        "nintendo-gamecube.html": "retro-video-games.html",
        "nintendo-wii.html": "retro-video-games.html",
        "atari-2600.html": "retro-video-games.html",
        "sega-genesis.html": "retro-video-games.html",
        "sega-dreamcast.html": "retro-video-games.html",
        "xbox-original.html": "retro-video-games.html",
        "xbox-360.html": "retro-video-games.html",

        "playstation-4.html": "modern-video-games.html",
        "playstation-5.html": "modern-video-games.html",
        "nintendo-switch.html": "modern-video-games.html",
        "nintendo-switch-2.html": "modern-video-games.html",
        "xbox-one.html": "modern-video-games.html",
        "xbox-series-x.html": "modern-video-games.html"
    };

    const backPage = parentPages[currentPage] || "products.html";

    const navigation = document.createElement("div");

    navigation.className = "page-navigation";

    if (backPage === "index.html") {

        navigation.innerHTML = `
            <a href="index.html"
               class="page-nav-button page-nav-home">
                ⌂ HOME
            </a>
        `;

    } else {

        navigation.innerHTML = `
            <a href="${backPage}" class="page-nav-button">
                ← BACK
            </a>

            <a href="index.html"
               class="page-nav-button page-nav-home">
                ⌂ HOME
            </a>
        `;
    }

    // Replace an existing Return Home section

    const oldNavigation =
        document.querySelector(".return-home-section");

    if (oldNavigation) {
        oldNavigation.replaceWith(navigation);
    } else {
        footer.before(navigation);
    }

});

// LOOTSTOP - Back to Top Button

document.addEventListener("DOMContentLoaded", function () {

    const topButton = document.createElement("button");

    topButton.className = "back-to-top";
    topButton.type = "button";
    topButton.innerHTML = "&#8593;";
    topButton.setAttribute("aria-label", "Back to top");
    topButton.title = "Back to Top";

    document.body.appendChild(topButton);

    function updateTopButton() {

        if (window.scrollY > 300) {
            topButton.classList.add("show");
        } else {
            topButton.classList.remove("show");
        }

    }

    window.addEventListener("scroll", updateTopButton);

    updateTopButton();

    topButton.addEventListener("click", function () {

        window.scrollTo({
            top: 0,
            behavior: window.matchMedia(
                "(prefers-reduced-motion: reduce)"
            ).matches ? "instant" : "smooth"
        });

    });

});


// LOOTSTOP - Homepage Slideshow

document.addEventListener("DOMContentLoaded", function () {

    const slideshow = document.querySelector(".loot-slideshow");

    if (!slideshow) {
        return;
    }

    const slides = slideshow.querySelectorAll(".loot-slide");
    const dots = document.querySelectorAll(".slide-dot");

    const prevButton = slideshow.querySelector(".slide-prev");
    const nextButton = slideshow.querySelector(".slide-next");
    const pauseButton = document.querySelector(".slide-pause");

    let currentSlide = 0;
    let timer;

    let paused = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    function showSlide(index) {

        currentSlide =
            (index + slides.length) % slides.length;

        slides.forEach(function (slide, i) {
            slide.classList.toggle("active", i === currentSlide);
        });

        dots.forEach(function (dot, i) {
            dot.classList.toggle("active", i === currentSlide);

            dot.setAttribute(
                "aria-pressed",
                i === currentSlide ? "true" : "false"
            );
        });

    }

    function startSlideshow() {

        clearInterval(timer);

        if (!paused) {
            timer = setInterval(function () {
                showSlide(currentSlide + 1);
            }, 5000);
        }

    }

    prevButton.addEventListener("click", function () {
        showSlide(currentSlide - 1);
        startSlideshow();
    });

    nextButton.addEventListener("click", function () {
        showSlide(currentSlide + 1);
        startSlideshow();
    });

    dots.forEach(function (dot, index) {

        dot.addEventListener("click", function () {
            showSlide(index);
            startSlideshow();
        });

    });

    pauseButton.addEventListener("click", function () {

        paused = !paused;

        pauseButton.textContent =
            paused ? "Play" : "Pause";

        startSlideshow();

    });

    slideshow.addEventListener("mouseenter", function () {
        clearInterval(timer);
    });

    slideshow.addEventListener("mouseleave", startSlideshow);

    slideshow.addEventListener("focusin", function () {
        clearInterval(timer);
    });

    slideshow.addEventListener("focusout", function (event) {
        if (!slideshow.contains(event.relatedTarget)) {
            startSlideshow();
        }
    });

    pauseButton.textContent = paused ? "Play" : "Pause";

    showSlide(0);
    startSlideshow();

});


// LOOTSTOP - Homepage Slideshow

document.addEventListener("DOMContentLoaded", function () {

    const slideshow = document.querySelector(".loot-slideshow");

    if (!slideshow) {
        return;
    }

    const slides = slideshow.querySelectorAll(".loot-slide");
    const dots = document.querySelectorAll(".slide-dot");

    const prevButton = slideshow.querySelector(".slide-prev");
    const nextButton = slideshow.querySelector(".slide-next");
    const pauseButton = document.querySelector(".slide-pause");

    let currentSlide = 0;
    let timer;

    let paused = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    function showSlide(index) {

        currentSlide =
            (index + slides.length) % slides.length;

        slides.forEach(function (slide, i) {
            slide.classList.toggle("active", i === currentSlide);
        });

        dots.forEach(function (dot, i) {
            dot.classList.toggle("active", i === currentSlide);

            dot.setAttribute(
                "aria-pressed",
                i === currentSlide ? "true" : "false"
            );
        });

    }

    function startSlideshow() {

        clearInterval(timer);

        if (!paused) {
            timer = setInterval(function () {
                showSlide(currentSlide + 1);
            }, 5000);
        }

    }

    prevButton.addEventListener("click", function () {
        showSlide(currentSlide - 1);
        startSlideshow();
    });

    nextButton.addEventListener("click", function () {
        showSlide(currentSlide + 1);
        startSlideshow();
    });

    dots.forEach(function (dot, index) {

        dot.addEventListener("click", function () {
            showSlide(index);
            startSlideshow();
        });

    });

    pauseButton.addEventListener("click", function () {

        paused = !paused;

        pauseButton.textContent =
            paused ? "Play" : "Pause";

        startSlideshow();

    });

    slideshow.addEventListener("mouseenter", function () {
        clearInterval(timer);
    });

    slideshow.addEventListener("mouseleave", startSlideshow);

    slideshow.addEventListener("focusin", function () {
        clearInterval(timer);
    });

    slideshow.addEventListener("focusout", function (event) {
        if (!slideshow.contains(event.relatedTarget)) {
            startSlideshow();
        }
    });

    pauseButton.textContent = paused ? "Play" : "Pause";

    showSlide(0);
    startSlideshow();

});


// LOOTSTOP - Live Product Search

document.addEventListener("DOMContentLoaded", function () {

    const cards = document.querySelectorAll(".product-card");
    const hero = document.querySelector(".products-hero");
    const sections = document.querySelectorAll(".product-section");

    if (!hero || cards.length === 0) {
        return;
    }

    // Create search bar

    const searchContainer = document.createElement("div");

    searchContainer.className = "live-search";

    searchContainer.innerHTML = `
        <input
            type="search"
            class="live-search-input"
            placeholder="Search products..."
            aria-label="Search products"
            autocomplete="off">

        <p class="live-search-count"
           aria-live="polite"></p>
    `;

    hero.after(searchContainer);

    const searchInput = searchContainer.querySelector(
        ".live-search-input"
    );

    const searchCount = searchContainer.querySelector(
        ".live-search-count"
    );

    // No results message

    const emptyMessage = document.createElement("p");

    emptyMessage.className = "live-search-empty";
    emptyMessage.textContent =
        "No products found. Try a different search.";

    emptyMessage.hidden = true;

    searchContainer.after(emptyMessage);

    searchCount.textContent =
        cards.length + " products found";

    // Filter products while typing

    searchInput.addEventListener("input", function () {

        const searchTerm =
            searchInput.value.toLowerCase().trim();

        let visibleProducts = 0;

        cards.forEach(function (card) {

            const productText =
                card.textContent.toLowerCase();

            const matches = searchTerm
                .split(/\s+/)
                .every(function (word) {
                    return productText.includes(word);
                });

            card.classList.toggle(
                "search-hidden", !matches
            );

            if (matches) {

                visibleProducts++;

                card.classList.add("visible");

            }

        });

        // Hide sections without matching products

        sections.forEach(function (section) {

            const sectionCards =
                section.querySelectorAll(".product-card");

            if (sectionCards.length === 0) {
                return;
            }

            const visibleCards = section.querySelectorAll(
                ".product-card:not(.search-hidden)"
            );

            section.classList.toggle(
                "search-hidden",
                visibleCards.length === 0
            );

        });

        // Update search results

        searchCount.textContent =
            visibleProducts + " products found";

        emptyMessage.hidden = visibleProducts !== 0;

    });

});


// LOOTSTOP - Global Product Search

document.addEventListener("DOMContentLoaded", function () {

    const currentPage =
        window.location.pathname.split("/").pop();

    const isHome =
        currentPage === "" || currentPage === "index.html";

    const isCategories =
        currentPage === "products.html";

    if (!isHome && !isCategories) {
        return;
    }

    const hero = document.querySelector(
        isHome ? ".hero" : ".products-hero"
    );

    if (!hero) {
        return;
    }

    // Remove local search from Categories

    const localSearch = document.querySelector(".live-search");
    const localEmpty = document.querySelector(".live-search-empty");

    if (localSearch) {
        localSearch.remove();
    }

    if (localEmpty) {
        localEmpty.remove();
    }

    // LootStop inventory pages

    const inventoryPages = [

        // Retro Video Games

        "playstation-1.html",
        "playstation-2.html",
        "playstation-3.html",
        "nintendo-nes.html",
        "super-nintendo.html",
        "nintendo-64.html",
        "nintendo-gamecube.html",
        "nintendo-wii.html",
        "atari-2600.html",
        "sega-genesis.html",
        "sega-dreamcast.html",
        "xbox-original.html",
        "xbox-360.html",

        // Modern Video Games

        "playstation-4.html",
        "playstation-5.html",
        "nintendo-switch.html",
        "nintendo-switch-2.html",
        "xbox-one.html",
        "xbox-series-x.html",

        // Consoles and Accessories

        "retro-consoles.html",
        "modern-consoles.html",
        "handhelds.html",
        "headsets.html",
        "controllers.html"

    ];

    // Create global search

    const search = document.createElement("section");

    search.className = "global-search";

    search.innerHTML = `
        <h2>FIND YOUR NEXT GAME</h2>

        <input
            type="search"
            class="global-search-input"
            placeholder="Search games, consoles, accessories..."
            aria-label="Search all LootStop products"
            autocomplete="off">

        <p class="global-search-status"
           aria-live="polite"></p>

        <div class="global-search-results"></div>
    `;

    hero.after(search);

    const input = search.querySelector(".global-search-input");
    const status = search.querySelector(".global-search-status");
    const results = search.querySelector(".global-search-results");

    let inventoryPromise = null;
    let failedPages = 0;

    // Load products from existing HTML pages

    async function loadInventory() {

        failedPages = 0;

        const pageResults = await Promise.all(

            inventoryPages.map(async function (page) {

                try {

                    const response = await fetch(page);

                    if (!response.ok) {
                        throw new Error("Page unavailable");
                    }

                    const html = await response.text();

                    const doc = new DOMParser().parseFromString(
                        html, "text/html"
                    );

                    const heading =
                        doc.querySelector(".products-hero h1");

                    const platform = heading
                        ? heading.textContent.trim()
                        : page.replace(".html", "")
                              .replace(/-/g, " ");

                    const cards =
                        doc.querySelectorAll(".product-card");

                    return Array.from(cards).map(function (card) {

                        const name = card.querySelector("h3");
                        const image = card.querySelector("img");
                        const price = card.querySelector(".price, h4");

                        return {
                            name: name ? name.textContent.trim() : "",
                            image: image ? image.getAttribute("src") : "",
                            price: price ? price.textContent.trim() : "",
                            platform: platform,
                            description: card.textContent,
                            page: page
                        };

                    }).filter(function (product) {
                        return product.name !== "";
                    });

                } catch (error) {

                    failedPages++;

                    console.warn(
                        "Could not load inventory:", page
                    );

                    return [];

                }

            })

        );

        return pageResults.flat();

    }

    // Recognize common gaming abbreviations

    function normalize(text) {

        return text.toLowerCase()

            .replace(/\bgta\b/g, "grand theft auto")
            .replace(/\bps([1-5])\b/g, "playstation $1")
            .replace(/\bsnes\b/g, "super nintendo")
            .replace(/\bn64\b/g, "nintendo 64")
            .replace(/\bgba\b/g, "game boy advance")
            .replace(/\bnes\b/g, "nintendo nes")

            .replace(/[^a-z0-9\s]/g, " ")
            .replace(/\s+/g, " ")
            .trim();

    }

    // Display matching products

    async function searchProducts() {

        const originalQuery = input.value;
        const query = normalize(originalQuery);

        results.replaceChildren();

        if (query.length < 2) {

            status.textContent = "";

            return;

        }

        status.textContent = "Searching LootStop...";

        if (!inventoryPromise) {
            inventoryPromise = loadInventory();
        }

        const inventory = await inventoryPromise;

        // Ignore outdated searches

        if (input.value !== originalQuery) {
            return;
        }

        const words = query.split(" ");

        const matches = inventory.filter(function (product) {

            const productText = normalize(

                product.name + " " +
                product.platform + " " +
                product.description + " " +
                product.page

            );

            return words.every(function (word) {
                return productText.includes(word);
            });

        });

        status.textContent =
            matches.length + " products found";

        if (matches.length > 20) {
            status.textContent += " — showing first 20";
        }

        if (failedPages > 0) {
            status.textContent +=
                " — some inventory pages could not be loaded";
        }

        matches.slice(0, 20).forEach(function (product) {

            const result = document.createElement("a");

            result.className = "global-result";
            result.href = product.page;

            if (product.image) {

                const image = document.createElement("img");

                image.src = product.image;
                image.alt = product.name;
                image.loading = "lazy";

                result.appendChild(image);

            }

            const info = document.createElement("div");
            info.className = "global-result-info";

            const name = document.createElement("h3");
            name.textContent = product.name;

            const platform = document.createElement("p");
            platform.textContent = product.platform;

            const price = document.createElement("p");
            price.className = "global-result-price";
            price.textContent = product.price;

            info.append(name, platform, price);
            result.appendChild(info);
            results.appendChild(result);

        });

        if (matches.length === 0 && failedPages === 0) {

            status.textContent =
                "No products found. Try a different search.";

        }

    }

    // Search while typing

    input.addEventListener("input", searchProducts);

});

// ==========================================
// LOOTSTOP - GLOBAL SHOPPING CART NAVIGATION
// Version 2.0
// ==========================================

document.addEventListener("DOMContentLoaded", async function () {

    const navbar = document.querySelector(".nav-links");

    if (!navbar) return;

    // Prevent duplicate shopping cart links

    if (!navbar.querySelector(".cart-link")) {

        const cartItem = document.createElement("li");

        cartItem.innerHTML = `
            <a href="cart.html"
               class="cart-link"
               aria-label="Shopping cart">

                &#128722; Cart
                <span class="cart-count">0</span>

            </a>
        `;

        navbar.appendChild(cartItem);

    }

    // Load Shopping Cart Core when necessary

    try {

        if (!window.LootStopCart) {

            await new Promise((resolve, reject) => {

                const script = document.createElement("script");

                script.src = "js/cart.js?v=3";

                script.onload = resolve;

                script.onerror = reject;

                document.head.appendChild(script);

            });

        }

        window.LootStopCart.updateCartCount();

    } catch (error) {

        console.error(
            "LOOTSTOP CART INITIALIZATION ERROR:",
            error
        );

        document.querySelectorAll(".cart-count")
            .forEach(counter => {

                counter.textContent = "—";

            });

    }

});

// ==========================================
// LOOTSTOP - DYNAMIC SHIPPING CALCULATOR
// Version 2.0
// ==========================================

document.addEventListener("DOMContentLoaded", async function () {

    const destination = document.getElementById(
        "shipping-destination"
    );

    const method = document.getElementById(
        "shipping-method"
    );

    const zipCode = document.getElementById(
        "shipping-zip"
    );

    const shippingCost = document.getElementById(
        "shipping-cost"
    );

    const subtotalElement = document.getElementById(
        "cart-subtotal"
    );

    const totalElement = document.getElementById(
        "cart-total"
    );

    if (
        !destination || !method || !zipCode ||
        !shippingCost || !subtotalElement || !totalElement
    ) {

        return;

    }

    const taxElement = document.getElementById("cart-tax");

    if (!taxElement) return;

    let settings = null;
    let requestVersion = 0;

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
    // CALCULATE SHIPPING
    // ==========================================

    function calculateShipping() {

        const subtotalText =
            subtotalElement.textContent.trim();

        shippingCost.textContent = "—";
        shippingCost.style.color = "";
        taxElement.textContent = "—";
        totalElement.textContent = "—";
        
        // VALIDATE SUBTOTAL

        if (
            !/^\$\d+(?:,\d{3})*\.\d{2}$/.test(subtotalText)
        ) {

            return;

        }

        const subtotal = Math.round(

            Number(
                subtotalText.replace(/[$,]/g, "")
            ) * 100

        );

        if (
            !Number.isSafeInteger(subtotal) ||
            subtotal < 0
        ) {

            return;

        }

        // EMPTY CART

        if (subtotal === 0) {

            shippingCost.textContent = formatPrice(0);

            taxElement.textContent = formatPrice(0);

            totalElement.textContent = formatPrice(0);

            return;

        }

        // VERIFY STORE SETTINGS

        if (!settings) {

            shippingCost.textContent = "Unavailable";

            return;

        }

        // SHIPPING DISABLED

        if (!settings.shipping_enabled) {

            shippingCost.textContent = "Unavailable";

            return;

        }

        // VALIDATE SHIPPING DESTINATION

        if (!["pr", "us"].includes(destination.value)) {

            return;

        }

        // ==========================================
        // FLAT RATE & FREE SHIPPING
        // ==========================================

        const qualifiesForFreeShipping =

            settings.free_shipping_enabled === true &&
            subtotal >= settings.free_shipping_threshold;

        const shipping = qualifiesForFreeShipping
            ? 0
             : settings.flat_rate;

        if (
            !Number.isSafeInteger(shipping) ||
            shipping < 0 ||
            !Number.isSafeInteger(subtotal + shipping)
        ) {

            return;

        }

        shippingCost.textContent = qualifiesForFreeShipping
    ? "FREE SHIPPING"
    : formatPrice(shipping);

shippingCost.style.color = qualifiesForFreeShipping
    ? "#22C55E"
    : "";

        // ==========================================
// LOOTSTOP - DYNAMIC TAX CALCULATION
// ==========================================

const taxRate = settings.tax_enabled
    ? settings.tax_rate
    : 0;

const tax = Math.round(
    subtotal * taxRate / 100
);

const estimatedTotal = subtotal + shipping + tax;

if (
    !Number.isSafeInteger(tax) ||
    tax < 0 ||
    !Number.isSafeInteger(estimatedTotal)
) {

    taxElement.textContent = "Unavailable";

    totalElement.textContent = "—";

    return;

}

taxElement.textContent = formatPrice(tax);

totalElement.textContent =
    formatPrice(estimatedTotal);

    }

    // ==========================================
    // UPDATE SHIPPING OPTIONS
    // ==========================================

    function updateShippingOptions() {

        method.replaceChildren();

        const option = document.createElement("option");

        if (!settings || !settings.shipping_enabled) {

            option.value = "";

            option.textContent = "Shipping unavailable";

            method.appendChild(option);

            method.disabled = true;

            destination.disabled = true;

            zipCode.disabled = true;

        } else {

            option.value = "flat-rate";

            option.textContent =
                "Flat Rate Shipping - " +
                formatPrice(settings.flat_rate);

            method.appendChild(option);

            method.disabled = false;

            destination.disabled = false;

            zipCode.disabled = false;

        }

        calculateShipping();

    }

    // ==========================================
    // LOAD STORE SHIPPING SETTINGS
    // ==========================================

    async function loadShippingSettings() {

        const version = ++requestVersion;

        settings = null;

        updateShippingOptions();

        try {

            if (!window.LootStopSettings) {

                throw new Error(
                    "Store settings unavailable."
                );

            }

            const data =
                await window.LootStopSettings.getSettings(true);

            if (
    typeof data.shipping_enabled !== "boolean" ||
    !Number.isSafeInteger(data.flat_rate) ||
    data.flat_rate < 0 ||
    typeof data.free_shipping_enabled !== "boolean" ||
    !Number.isSafeInteger(data.free_shipping_threshold) ||
    data.free_shipping_threshold < 0 ||
    typeof data.tax_enabled !== "boolean" ||
    typeof data.tax_rate !== "number" ||
    !Number.isFinite(data.tax_rate) ||
    data.tax_rate < 0 ||
    data.tax_rate > 100
) {

                throw new Error(
                    "Invalid shipping configuration."
                );

            }

            if (version !== requestVersion) return;

            settings = data;

        } catch (error) {

            if (version !== requestVersion) return;

            settings = null;

            console.error(
                "LOOTSTOP SHIPPING ERROR:",
                error.message
            );

        }

        if (version === requestVersion) {

            updateShippingOptions();

        }

    }

    // ==========================================
    // SHIPPING EVENTS
    // ==========================================

    destination.addEventListener(
        "change",
        calculateShipping
    );

    method.addEventListener(
        "change",
        calculateShipping
    );

    zipCode.addEventListener("input", function () {

        zipCode.value = zipCode.value
            .replace(/[^0-9]/g, "")
            .slice(0, 5);

    });

    // ==========================================
    // AUTOMATIC CART RECALCULATION
    // ==========================================

    const observer = new MutationObserver(function () {

        calculateShipping();

    });

    observer.observe(subtotalElement, {

        childList: true,
        characterData: true,
        subtree: true

    });

    // REFRESH SHIPPING SETTINGS

    const refreshButton =
        document.getElementById("refresh-cart");

    if (refreshButton) {

        refreshButton.addEventListener(
            "click",
            loadShippingSettings
        );

    }

    // INITIAL LOAD

    await loadShippingSettings();

});

// LOOTSTOP - Order Confirmation

document.addEventListener("DOMContentLoaded", async function () {

    const title = document.getElementById(
        "confirmation-title"
    );

    if (!title) {
        return;
    }

    const icon = document.getElementById(
        "confirmation-icon"
    );

    const message = document.getElementById(
        "confirmation-message"
    );

    const details = document.getElementById(
        "order-details"
    );

    const params = new URLSearchParams(
        window.location.search
    );

    const sessionId = params.get("session_id");

    function showError(text) {

        icon.textContent = "!";
        icon.classList.add("error");

        title.textContent = "PAYMENT NOT VERIFIED";

        message.textContent = text;

        details.hidden = true;

    }

    // Require a valid test session ID

    if (!sessionId ||
        !sessionId.startsWith("cs_test_")) {

        showError(
            "No valid test payment session was found."
        );

        return;

    }

    try {

        const response = await fetch(

            "https://lootstop-checkout.lootstopstore.workers.dev" +
            "/verify-payment?session_id=" +
            encodeURIComponent(sessionId),

            {
                cache: "no-store"
            }

        );

        if (!response.ok) {

            throw new Error(
                "Payment verification failed."
            );

        }

        const order = await response.json();

        if (order.paid !== true ||
            order.livemode !== false ||
            !Number.isSafeInteger(order.amount) ||
            order.amount <= 0 ||
            order.currency !== "usd") {

            showError(
                "Your payment could not be confirmed."
            );

            return;

        }

        // Display verified payment

        icon.textContent = "\u2713";

        icon.classList.add("success");

        title.textContent = "ORDER CONFIRMED!";

        message.textContent =
            "Thank you for shopping with LootStop! " +
            "Your test payment has been successfully processed.";

        document.getElementById(
            "order-number"
        ).textContent = order.orderNumber;

        document.getElementById(
            "order-status"
        ).textContent = "Paid";

        document.getElementById(
            "order-amount"
        ).textContent = new Intl.NumberFormat(
            "en-US",
            {
                style: "currency",
                currency: "USD"
            }
        ).format(order.amount / 100);

        details.hidden = false;

        // Release only the local dynamic checkout attempt tied to this verified test session.
        try {
            const attemptKey = "lootstopDynamicCheckoutAttemptV1";
            const attempt = JSON.parse(localStorage.getItem(attemptKey) || "null");
            if (attempt && attempt.session_id === sessionId) {
                localStorage.removeItem(attemptKey);
            }
        } catch {
            // Verification remains visible even if browser storage is unavailable.
        }

    } catch (error) {

        showError(
            "We could not verify your payment. " +
            "Please try again later."
        );

    }

});

// ==========================================
// LOOTSTOP - GLOBAL STORE STATUS
// Version 1.0
// ==========================================

document.addEventListener("DOMContentLoaded", async () => {

    function showStoreNotice(message, color) {

        let notice = document.getElementById("store-status-banner");

        if (!notice) {

            notice = document.createElement("div");

            notice.id = "store-status-banner";

            notice.setAttribute("role", "status");

            const header = document.querySelector("header");

            if (header) {

                header.after(notice);

            } else {

                document.body.prepend(notice);

            }

        }

        notice.textContent = message;

        notice.style.backgroundColor = color;

        notice.hidden = false;

    }

    try {

        // LOAD STORE SETTINGS CORE

        if (!window.LootStopSettings) {

            await new Promise((resolve, reject) => {

                const script = document.createElement("script");

                script.src = "js/settings.js?v=1";

                script.onload = resolve;

                script.onerror = reject;

                document.head.appendChild(script);

            });

        }

        // FETCH CURRENT STORE SETTINGS

        const settings =
            await window.LootStopSettings.getSettings(true);

        // MAINTENANCE MODE

        if (settings.maintenance_mode) {

            showStoreNotice(

                "LootStop is currently undergoing maintenance. Please check back soon.",

                "#B45309"

            );

        }

        // STORE CLOSED

        else if (settings.store_status === "closed") {

            showStoreNotice(

                "Our store is currently closed. Feel free to browse our products!",

                "#25204A"

            );

        }

        // STORE OPEN

        else {

            const notice =
                document.getElementById("store-status-banner");

            if (notice) {

                notice.hidden = true;

            }

        }

    } catch (error) {

        console.error("LOOTSTOP STORE STATUS ERROR:", error);

        showStoreNotice(

            "Store services are temporarily unavailable. Please try again later.",

            "#991B1B"

        );

    }

});

// ==========================================
// LOOTSTOP - DYNAMIC STORE INFORMATION
// Version 1.0
// ==========================================

document.addEventListener("DOMContentLoaded", async () => {

    const storeName = document.getElementById(
        "contact-store-name"
    );

    const storeEmail = document.getElementById(
        "contact-store-email"
    );

    const storePhone = document.getElementById(
        "contact-store-phone"
    );

    const storeTimezone = document.getElementById(
        "contact-store-timezone"
    );

    if (
        !storeName ||
        !storeEmail ||
        !storePhone ||
        !storeTimezone
    ) {

        return;

    }

    try {

        if (!window.LootStopSettings) {

            throw new Error(
                "Store settings unavailable."
            );

        }

        const settings =
            await window.LootStopSettings.getSettings(true);

        // STORE NAME

        storeName.textContent =
            "Get in Touch with " + settings.store_name;

        // ==========================================
// STORE EMAIL
// ==========================================

storeEmail.textContent = "";

const email = String(settings.store_email || "").trim();

if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {

    const emailLink = document.createElement("a");

    emailLink.href = "mailto:" + email;

    emailLink.textContent = email;

    emailLink.className = "contact-dynamic-link";

    storeEmail.appendChild(emailLink);

} else {

    storeEmail.textContent = "Not available";

}

// ==========================================
// STORE WHATSAPP
// ==========================================

storePhone.textContent = "";

let phone = String(settings.store_phone || "")
    .replace(/\D/g, "");

if (phone.length === 10) {

    phone = "1" + phone;

}

if (/^[1-9]\d{7,14}$/.test(phone)) {

    const whatsappLink = document.createElement("a");

    whatsappLink.href =
        "https://wa.me/" + phone;

    whatsappLink.target = "_blank";

    whatsappLink.rel = "noopener noreferrer";

    whatsappLink.textContent = settings.store_phone;

    whatsappLink.className = "contact-dynamic-link";

    storePhone.appendChild(whatsappLink);

} else {

    storePhone.textContent = "Not available";

}

        // STORE TIMEZONE

        storeTimezone.textContent =
            "Time Zone: " + settings.timezone;

        // PAGE TITLE

        document.title =
            "Contact Us | " + settings.store_name;

    } catch (error) {

        console.error(
            "LOOTSTOP CONTACT ERROR:",
            error.message
        );

        storeEmail.textContent =
            "Temporarily unavailable";

        storePhone.textContent =
            "Temporarily unavailable";

        storeTimezone.textContent = "";

    }

});

// ==========================================
// LOOTSTOP - DYNAMIC PROCESSING TIME
// Version 1.0
// ==========================================

document.addEventListener("DOMContentLoaded", () => {

    const processingElement = document.getElementById(
        "cart-processing-time"
    );

    if (!processingElement) return;

    async function loadProcessingTime() {

        processingElement.textContent =
            "Loading processing time...";

        try {

            if (!window.LootStopSettings) {

                throw new Error(
                    "Store settings unavailable."
                );

            }

            const settings =
                await window.LootStopSettings.getSettings(true);

            const days = settings.processing_days;

            if (
                !Number.isInteger(days) ||
                days < 1 ||
                days > 30
            ) {

                throw new Error(
                    "Invalid processing time."
                );

            }

            processingElement.textContent =
                `Estimated processing time: ${days} ` +
                `${days === 1 ? "business day" : "business days"}.`;

        } catch (error) {

            console.error(
                "LOOTSTOP PROCESSING ERROR:",
                error.message
            );

            processingElement.textContent =
                "Processing time temporarily unavailable.";

        }

    }

    const refreshButton = document.getElementById(
        "refresh-cart"
    );

    if (refreshButton) {

        refreshButton.addEventListener(
            "click",
            loadProcessingTime
        );

    }

    loadProcessingTime();

});





