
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



