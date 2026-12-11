
// ========================================
// LOOTSTOP 2.0 - MAIN JAVASCRIPT
// ========================================

document.addEventListener("DOMContentLoaded", function () {

    console.log("Welcome to LootStop 2.0!");

    // Current Page

    const currentPage =
        window.location.pathname.split("/").pop() || "index.html";

    // ========================================
    // PAGE NAVIGATION
    // ========================================

    const pages = {
        "index.html": ["Home", null],
        "products.html": ["Categories", "index.html"],
        "contact.html": ["Contact Us", "index.html"],

        "retro-video-games.html": ["Retro Video Games", "products.html"],
        "modern-video-games.html": ["Modern Video Games", "products.html"],

        "retro-consoles.html": ["Retro Consoles", "products.html"],
        "modern-consoles.html": ["Modern Consoles", "products.html"],
        "handhelds.html": ["Handheld Consoles", "products.html"],

        "headsets.html": ["Headsets", "products.html"],
        "controllers.html": ["Controllers", "products.html"],

        // Retro Video Games

        "playstation-1.html": ["PlayStation 1", "retro-video-games.html"],
        "playstation-2.html": ["PlayStation 2", "retro-video-games.html"],
        "playstation-3.html": ["PlayStation 3", "retro-video-games.html"],

        "nintendo-nes.html": ["Nintendo NES", "retro-video-games.html"],
        "super-nintendo.html": ["Super Nintendo", "retro-video-games.html"],
        "nintendo-64.html": ["Nintendo 64", "retro-video-games.html"],
        "nintendo-gamecube.html": ["Nintendo GameCube", "retro-video-games.html"],
        "nintendo-wii.html": ["Nintendo Wii", "retro-video-games.html"],

        "atari-2600.html": ["Atari 2600", "retro-video-games.html"],
        "sega-genesis.html": ["Sega Genesis", "retro-video-games.html"],
        "sega-dreamcast.html": ["Sega Dreamcast", "retro-video-games.html"],

        "xbox-original.html": ["Xbox Original", "retro-video-games.html"],
        "xbox-360.html": ["Xbox 360", "retro-video-games.html"],

        // Modern Video Games

        "playstation-4.html": ["PlayStation 4", "modern-video-games.html"],
        "playstation-5.html": ["PlayStation 5", "modern-video-games.html"],
        "nintendo-switch.html": ["Nintendo Switch", "modern-video-games.html"],
        "nintendo-switch-2.html": ["Nintendo Switch 2", "modern-video-games.html"],
        "xbox-one.html": ["Xbox One", "modern-video-games.html"],
        "xbox-series-x.html": ["Xbox Series X", "modern-video-games.html"]
    };

    const header = document.querySelector("header");

    // ========================================
    // BACK AND HOME BUTTONS
    // ========================================

    if (currentPage !== "index.html" && header) {

        const parentPage =
            pages[currentPage]?.[1] || "products.html";

        const navigation = document.createElement("nav");

        navigation.className = "loot-navigation";
        navigation.setAttribute("aria-label", "Page navigation");

        navigation.innerHTML = `
            <a href="${parentPage}" class="loot-nav-button">
                &#8592; BACK
            </a>

            <a href="index.html" class="loot-nav-button">
                &#8962; HOME
            </a>
        `;

        header.insertAdjacentElement("afterend", navigation);

        // ========================================
        // BREADCRUMB NAVIGATION
        // ========================================

        const breadcrumb = document.createElement("nav");

        breadcrumb.className = "loot-breadcrumb";
        breadcrumb.setAttribute("aria-label", "Breadcrumb");

        const path = [];

        let page = currentPage;

        while (page && pages[page]) {

            path.unshift({
                file: page,
                name: pages[page][0]
            });

            page = pages[page][1];
        }

        path.forEach(function (item, index) {

            if (index > 0) {

                const separator = document.createElement("span");

                separator.className = "loot-breadcrumb-separator";
                separator.textContent = "›";
                separator.setAttribute("aria-hidden", "true");

                breadcrumb.appendChild(separator);
            }

            if (index === path.length - 1) {

                const current = document.createElement("span");

                current.textContent = item.name;
                current.setAttribute("aria-current", "page");

                breadcrumb.appendChild(current);

            } else {

                const link = document.createElement("a");

                link.href = item.file;
                link.textContent = item.name;

                breadcrumb.appendChild(link);
            }
        });

        if (path.length > 0) {
            navigation.insertAdjacentElement("afterend", breadcrumb);
        }
    }

    // ========================================
    // DROPDOWN MENU
    // ========================================

    const navbar = document.querySelector(".navbar");
    const navLinks = document.querySelector(".nav-links");

    if (navbar && navLinks) {

        const categoryLink =
            navLinks.querySelector('a[href="products.html"]');

        if (categoryLink) {

            const categoryItem = categoryLink.parentElement;

            categoryItem.classList.add("loot-dropdown");

            const dropdownButton = document.createElement("button");

            dropdownButton.type = "button";
            dropdownButton.className = "loot-dropdown-toggle";
            dropdownButton.textContent = "▼";

            dropdownButton.setAttribute("aria-label", "Open categories menu");
            dropdownButton.setAttribute("aria-expanded", "false");
            dropdownButton.setAttribute("aria-controls", "loot-category-menu");

            categoryItem.appendChild(dropdownButton);

            const dropdown = document.createElement("ul");

            dropdown.className = "loot-dropdown-menu";
            dropdown.id = "loot-category-menu";
            dropdown.hidden = true;

            dropdown.innerHTML = `
                <li><a href="products.html">All Categories</a></li>

                <li class="loot-dropdown-heading">VIDEO GAMES</li>
                <li><a href="retro-video-games.html">Retro Video Games</a></li>
                <li><a href="modern-video-games.html">Modern Video Games</a></li>

                <li class="loot-dropdown-heading">GAMING CONSOLES</li>
                <li><a href="retro-consoles.html">Retro Consoles</a></li>
                <li><a href="modern-consoles.html">Modern Consoles</a></li>
                <li><a href="handhelds.html">Handheld Consoles</a></li>

                <li class="loot-dropdown-heading">ACCESSORIES</li>
                <li><a href="headsets.html">Headsets</a></li>
                <li><a href="controllers.html">Controllers</a></li>
            `;

            categoryItem.appendChild(dropdown);

            function setDropdown(open) {

                dropdown.hidden = !open;

                dropdownButton.setAttribute(
                    "aria-expanded",
                    String(open)
                );

                dropdownButton.textContent = open ? "▲" : "▼";
            }

            dropdownButton.addEventListener("click", function () {
                setDropdown(dropdown.hidden);
            });

            categoryItem.addEventListener("mouseenter", function () {

                if (window.matchMedia("(hover: hover) and (min-width: 769px)").matches) {
                    setDropdown(true);
                }
            });

            categoryItem.addEventListener("mouseleave", function () {

                if (!categoryItem.contains(document.activeElement)) {
                    setDropdown(false);
                }
            });

            categoryItem.addEventListener("focusout", function (event) {

                if (!categoryItem.contains(event.relatedTarget)) {
                    setDropdown(false);
                }
            });

            document.addEventListener("click", function (event) {

                if (!categoryItem.contains(event.target)) {
                    setDropdown(false);
                }
            });

            document.addEventListener("keydown", function (event) {

                if (event.key === "Escape" && !dropdown.hidden) {

                    setDropdown(false);
                    dropdownButton.focus();
                }
            });
        }

        // ========================================
        // MOBILE HAMBURGER MENU
        // ========================================

        const menuButton = document.createElement("button");

        menuButton.type = "button";
        menuButton.className = "loot-menu-toggle";
        menuButton.textContent = "☰";

        navLinks.id = navLinks.id || "loot-main-menu";

        menuButton.setAttribute("aria-label", "Toggle navigation menu");
        menuButton.setAttribute("aria-expanded", "false");
        menuButton.setAttribute("aria-controls", navLinks.id);

        navbar.insertBefore(menuButton, navLinks);
        navbar.classList.add("loot-enhanced");

        function setMobileMenu(open) {

            navLinks.classList.toggle("loot-menu-open", open);

            menuButton.textContent = open ? "✕" : "☰";

            menuButton.setAttribute(
                "aria-expanded",
                String(open)
            );
        }

        menuButton.addEventListener("click", function () {

            setMobileMenu(
                !navLinks.classList.contains("loot-menu-open")
            );
        });

        document.addEventListener("click", function (event) {

            if (!navbar.contains(event.target)) {
                setMobileMenu(false);
            }
        });

        document.addEventListener("keydown", function (event) {

            if (event.key === "Escape" &&
                navLinks.classList.contains("loot-menu-open")) {

                setMobileMenu(false);
                menuButton.focus();
            }
        });
    }

    // ========================================
    // SCROLL ANIMATIONS
    // ========================================

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    if ("IntersectionObserver" in window && !reducedMotion) {

        const cards = document.querySelectorAll(
            ".product-card, .value-card, .gallery-card, .faq-card"
        );

        const observer = new IntersectionObserver(
            function (entries) {

                entries.forEach(function (entry) {

                    if (entry.isIntersecting) {

                        entry.target.classList.add("loot-visible");

                        observer.unobserve(entry.target);
                    }
                });
            },
            {
                threshold: 0.05
            }
        );

        cards.forEach(function (card) {

            card.classList.add("loot-reveal");

            observer.observe(card);

            card.addEventListener("focusin", function () {
                card.classList.add("loot-visible");
                observer.unobserve(card);
            });
        });
    }

    // ========================================
    // BACK TO TOP BUTTON
    // ========================================

    const topButton = document.createElement("button");

    topButton.type = "button";
    topButton.className = "loot-back-top";
    topButton.textContent = "↑";

    topButton.setAttribute("aria-label", "Back to top");
    topButton.title = "Back to top";

    document.body.appendChild(topButton);

    function updateTopButton() {

        topButton.classList.toggle(
            "loot-show",
            window.scrollY > 300
        );
    }

    window.addEventListener("scroll", updateTopButton, {
        passive: true
    });

    updateTopButton();

    topButton.addEventListener("click", function () {

        window.scrollTo({
            top: 0,
            behavior: reducedMotion ? "auto" : "smooth"
        });
    });

});
