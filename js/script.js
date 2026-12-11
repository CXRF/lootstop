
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


// LOOTSTOP - Shopping Cart System

document.addEventListener("DOMContentLoaded", function () {

    const storageKey = "lootstopCart";

    let cart = [];

    // Load saved shopping cart

    try {

        const savedCart = JSON.parse(
            localStorage.getItem(storageKey) || "[]"
        );

        if (Array.isArray(savedCart)) {
            cart = savedCart;
        }

    } catch (error) {

        console.warn("Could not load shopping cart.");

    }

    // Create shopping cart icon

    const navbar = document.querySelector(".nav-links");

    if (navbar) {

        const cartItem = document.createElement("li");

        cartItem.innerHTML = `
            <a href="cart.html" class="cart-link"
               aria-label="Shopping cart">
                &#128722; Cart
                <span class="cart-count">0</span>
            </a>
        `;

        navbar.appendChild(cartItem);

    }

    // Update shopping cart counter

    function updateCartCount() {

        const total = cart.reduce(function (sum, product) {
            return sum + product.quantity;
        }, 0);

        document.querySelectorAll(".cart-count")
            .forEach(function (counter) {
                counter.textContent = total;
            });

    }

    // Save shopping cart

    function saveCart() {

        try {

            localStorage.setItem(
                storageKey,
                JSON.stringify(cart)
            );

            updateCartCount();

            return true;

        } catch (error) {

            console.warn("Could not save shopping cart.");

            return false;

        }

    }

    // Product notification

    const notification = document.createElement("div");

    notification.className = "cart-notification";
    notification.setAttribute("role", "status");
    notification.hidden = true;

    document.body.appendChild(notification);

    let notificationTimer;

    function showNotification(message) {

        notification.textContent = message;
        notification.hidden = false;

        clearTimeout(notificationTimer);

        notificationTimer = setTimeout(function () {
            notification.hidden = true;
        }, 2500);

    }

    // Identify the current page

    const currentPage =
        window.location.pathname.split("/").pop();

    const pageHeading = document.querySelector(
        ".products-hero h1"
    );

    const platform = pageHeading
        ? pageHeading.textContent.trim()
        : "";

    // Add buttons to products

    const cards = document.querySelectorAll(".product-card");

    cards.forEach(function (card) {

        const nameElement = card.querySelector("h3");

        const priceElement = card.querySelector(
            ".price, h4"
        );

        const imageElement = card.querySelector("img");

        const ebayButton = card.querySelector(
            'a[href*="ebay.com"]'
        );

        if (!nameElement || !priceElement || !ebayButton) {
            return;
        }

        const price = Number(
            priceElement.textContent.replace(/[^0-9.]/g, "")
        );

        if (!Number.isFinite(price) || price <= 0) {
            return;
        }

        const name = nameElement.textContent.trim();

        const product = {

            id: currentPage + ":" + name,

            name: name,

            price: price,

            image: imageElement
                ? imageElement.getAttribute("src")
                : "",

            platform: platform,

            page: currentPage,

            quantity: 1

        };

        const button = document.createElement("button");

        button.className = "add-to-cart";
        button.type = "button";
        button.textContent = "ADD TO CART";

        ebayButton.before(button);

        button.addEventListener("click", function () {

            const existingProduct = cart.find(
                function (item) {
                    return item.id === product.id;
                }
            );

            // Temporary limit for pre-owned inventory

            if (existingProduct) {

                showNotification(
                    "This product is already in your cart."
                );

                return;

            }

            cart.push({ ...product });

            if (!saveCart()) {

                cart.pop();

                showNotification(
                    "Unable to save your cart."
                );

                return;

            }

            showNotification(
                name + " added to your cart!"
            );

            button.textContent = "ADDED TO CART";
            button.disabled = true;

            setTimeout(function () {

                button.textContent = "ADD TO CART";
                button.disabled = false;

            }, 1500);

        });

    });

    updateCartCount();

});


// LOOTSTOP - Shopping Cart Page

document.addEventListener("DOMContentLoaded", function () {

    const cartItems = document.getElementById("cart-items");

    if (!cartItems) {
        return;
    }

    const storageKey = "lootstopCart";

    const emptyCart = document.getElementById("empty-cart");

    const summaryCount =
        document.getElementById("summary-count");

    const subtotalElement =
        document.getElementById("cart-subtotal");

    const totalElement =
        document.getElementById("cart-total");

    const clearButton =
        document.getElementById("clear-cart");

    const status =
        document.getElementById("cart-status");

    let cart = [];

    // Load saved products

    try {

        const savedCart = JSON.parse(
            localStorage.getItem(storageKey) || "[]"
        );

        if (Array.isArray(savedCart)) {

            cart = savedCart.filter(function (product) {

                return product &&
                    typeof product.id === "string" &&
                    typeof product.name === "string" &&
                    Number.isFinite(product.price) &&
                    product.price > 0 &&
                    product.quantity === 1;

            });

        }

    } catch (error) {

        status.textContent = "Unable to load your cart.";

    }

    // Format prices

    function formatPrice(price) {

        return new Intl.NumberFormat("en-US", {

            style: "currency",
            currency: "USD"

        }).format(price);

    }

    // Save updated shopping cart

    function saveCart(updatedCart) {

        try {

            localStorage.setItem(
                storageKey,
                JSON.stringify(updatedCart)
            );

            cart = updatedCart;

            return true;

        } catch (error) {

            status.textContent =
                "Unable to update your shopping cart.";

            return false;

        }

    }

    // Display shopping cart products

    function renderCart() {

        cartItems.replaceChildren();

        let subtotalCents = 0;
        let totalQuantity = 0;

        cart.forEach(function (product) {

            subtotalCents +=
                Math.round(product.price * 100) *
                product.quantity;

            totalQuantity += product.quantity;

            const item = document.createElement("div");

            item.className = "cart-product";

            // Product image

            if (product.image) {

                const image = document.createElement("img");

                image.src = product.image;
                image.alt = product.name;

                item.appendChild(image);

            }

            // Product information

            const info = document.createElement("div");

            info.className = "cart-product-info";

            const name = document.createElement("h3");

            name.textContent = product.name;

            const platform = document.createElement("p");

            platform.textContent = product.platform || "";

            const quantity = document.createElement("p");

            quantity.textContent =
                "Quantity: " + product.quantity;

            const price = document.createElement("p");

            price.className = "cart-product-price";

            price.textContent = formatPrice(
                product.price * product.quantity
            );

            info.append(name, platform, quantity, price);

            item.appendChild(info);

            // Remove product button

            const removeButton =
                document.createElement("button");

            removeButton.className = "remove-cart-item";

            removeButton.type = "button";

            removeButton.textContent = "REMOVE";

            removeButton.setAttribute(
                "aria-label",
                "Remove " + product.name
            );

            removeButton.addEventListener("click", function () {

                const updatedCart = cart.filter(
                    function (item) {

                        return item.id !== product.id;

                    }
                );

                if (saveCart(updatedCart)) {

                    renderCart();

                    status.textContent =
                        product.name + " removed from cart.";

                }

            });

            item.appendChild(removeButton);

            cartItems.appendChild(item);

        });

        // Update order summary

        summaryCount.textContent = totalQuantity;

        subtotalElement.textContent =
            formatPrice(subtotalCents / 100);

        totalElement.textContent =
            formatPrice(subtotalCents / 100);

        // Update navigation cart counter

        document.querySelectorAll(".cart-count")
            .forEach(function (counter) {

                counter.textContent = totalQuantity;

            });

        // Empty cart message

        emptyCart.hidden = cart.length !== 0;

        clearButton.disabled = cart.length === 0;

    }

    // Clear shopping cart

    clearButton.addEventListener("click", function () {

        const confirmed = window.confirm(
            "Are you sure you want to clear your cart?"
        );

        if (!confirmed) {
            return;
        }

        if (saveCart([])) {

            renderCart();

            status.textContent = "Your cart has been cleared.";

        }

    });

    renderCart();

});


// LOOTSTOP - Shipping Calculator

document.addEventListener("DOMContentLoaded", function () {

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

    if (!destination || !method || !zipCode ||
        !shippingCost || !subtotalElement || !totalElement) {
        return;
    }

    // Temporary shipping rates in cents

    const shippingRates = {

        pr: {
            standard: 599,
            priority: 1099
        },

        us: {
            standard: 999,
            priority: 1599
        }

    };

    // Format currency

    function formatPrice(cents) {

        return new Intl.NumberFormat("en-US", {

            style: "currency",
            currency: "USD"

        }).format(cents / 100);

    }

    // Calculate shipping and estimated total

    function calculateShipping() {

        const subtotal = Math.round(

            Number(
                subtotalElement.textContent
                    .replace(/[^0-9.]/g, "")
            ) * 100

        );

        let shipping = 0;

        if (subtotal > 0) {

            shipping =
                shippingRates[destination.value][method.value];

        }

        shippingCost.textContent =
            formatPrice(shipping);

        totalElement.textContent =
            formatPrice(subtotal + shipping);

    }

    // Update shipping method prices

    function updateShippingOptions() {

        const rates = shippingRates[destination.value];

        method.options[0].textContent =
            "Standard Shipping - " +
            formatPrice(rates.standard);

        method.options[1].textContent =
            "Priority Shipping - " +
            formatPrice(rates.priority);

        calculateShipping();

    }

    // Destination and shipping method changes

    destination.addEventListener(
        "change",
        updateShippingOptions
    );

    method.addEventListener(
        "change",
        calculateShipping
    );

    // Allow only numbers in ZIP Code

    zipCode.addEventListener("input", function () {

        zipCode.value = zipCode.value
            .replace(/[^0-9]/g, "")
            .slice(0, 5);

    });

    // Recalculate when products are removed

    const observer = new MutationObserver(function () {

        calculateShipping();

    });

    observer.observe(subtotalElement, {

        childList: true,
        characterData: true,
        subtree: true

    });

    // Initial calculation

    updateShippingOptions();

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

    } catch (error) {

        showError(
            "We could not verify your payment. " +
            "Please try again later."
        );

    }

});







