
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
