const header = document.querySelector(".header");
const heading = header?.querySelector("h1");
const headerName = document.querySelector(".header-name");
const portfolioLabel = document.querySelector(".portfolio-label");
const headerMark = document.querySelector(".header-mark");
const main = document.querySelector("main");
const contactCopy = document.querySelector(".contact-copy");
const contactShape = document.querySelector(".contact-shape");
const navSvg = document.querySelector(".header-mark svg");
const navTooltip = document.querySelector(".nav-tooltip");
const textDecorations = document.querySelectorAll(".text-decoration");
const navColors = ["#f6d34f", "#8c2b63", "#456b3b", "#7160a5", "#243779", "#eba446"];

const colorStorageKeys = [
    "navigation-colors",
    "info-badge-color",
    "slideshow-arrow-colors",
    "text-decoration-colors",
    "image-decorations",
    "contact-decoration",
];

// Keep one palette between internal pages; reloads and new visits start a new palette.
const navigationType = performance.getEntriesByType("navigation")[0]?.type;
const cameFromThisSite = document.referrer && new URL(document.referrer).origin === location.origin;
if (navigationType === "reload" || (navigationType === "navigate" && !cameFromThisSite)) {
    colorStorageKeys.forEach((key) => sessionStorage.removeItem(key));
    for (let index = sessionStorage.length - 1; index >= 0; index -= 1) {
        const key = sessionStorage.key(index);
        if (key?.startsWith("text-decoration-colors:") || key?.startsWith("image-decorations:")) {
            sessionStorage.removeItem(key);
        }
    }
}

function readStoredJSON(key, fallback) {
    try {
        return JSON.parse(sessionStorage.getItem(key)) ?? fallback;
    } catch {
        return fallback;
    }
}

function chooseColor(excluded = []) {
    const available = navColors.filter((color) => !excluded.includes(color));
    return available[Math.floor(Math.random() * available.length)];
}

function randomizeNavigationColors() {
    const shapes = document.querySelectorAll(".header-mark svg .mark-yellow, .header-mark svg .mark-plum, .header-mark svg .mark-green, .header-mark svg .mark-purple");
    if (!shapes.length) return;

    let colors = readStoredJSON("navigation-colors", []);
    if (colors.length !== shapes.length) {
        colors = [];
        shapes.forEach(() => colors.push(chooseColor([colors.at(-1)])));
        sessionStorage.setItem("navigation-colors", JSON.stringify(colors));
    }

    shapes.forEach((shape, index) => {
        const color = colors[index];
        shape.style.fill = color;
    });

    const technicalHomeCircle = document.querySelector(".technical-home-link .mark-plum");
    if (technicalHomeCircle) technicalHomeCircle.style.fill = colors[1];
}

function randomizeInfoBadgeColor() {
    const infoBadge = document.querySelector(".info-badge");
    if (!infoBadge) return;

    const color = sessionStorage.getItem("info-badge-color") || chooseColor();
    infoBadge.style.setProperty("--badge-color", color);
    sessionStorage.setItem("info-badge-color", color);
}

function setupInfoBadgeToggle() {
    const infoBadge = document.querySelector("[data-info-toggle]");
    if (!infoBadge) return;

    const infoTextId = infoBadge.getAttribute("aria-controls");
    if (!infoTextId) return;

    const infoText = document.getElementById(infoTextId);
    if (!infoText) return;

    infoBadge.addEventListener("click", () => {
        const isExpanded = infoBadge.getAttribute("aria-expanded") === "true";
        infoBadge.setAttribute("aria-expanded", String(!isExpanded));
        infoBadge.setAttribute("aria-label", isExpanded
            ? "Mitwirkenden-Text anzeigen"
            : "Mitwirkenden-Text ausblenden");
        infoText.hidden = isExpanded;
    });
}

function randomizeProjectSlideshowColors() {
    const arrows = document.querySelectorAll(".project-arrow");
    if (!arrows.length) return;

    let colors = readStoredJSON("slideshow-arrow-colors", []);
    if (colors.length !== arrows.length) {
        colors = [];
        arrows.forEach(() => colors.push(chooseColor([colors.at(-1)])));
        sessionStorage.setItem("slideshow-arrow-colors", JSON.stringify(colors));
    }

    arrows.forEach((arrow, index) => {
        const color = colors[index];
        arrow.style.setProperty("--arrow-color", color);
    });
}

function randomizeTextDecoration() {
    if (!textDecorations.length) return;

    const key = `text-decoration-colors:${location.pathname}`;
    let colors = readStoredJSON(key, []);
    if (colors.length !== textDecorations.length) {
        colors = [];
        textDecorations.forEach(() => colors.push(chooseColor([colors.at(-1)])));
        sessionStorage.setItem(key, JSON.stringify(colors));
    }

    textDecorations.forEach((decoration, index) => {
        const color = colors[index];
        decoration.style.setProperty("--text-decoration-color", color);
    });
}

function randomizeImageDecorations() {
    const columns = [...document.querySelectorAll(".image-column")].map((column) =>
        [...column.querySelectorAll(":scope > .image-frame")]
    );
    const decorationKey = `image-decorations:${location.pathname}`;
    const previousDecorations = readStoredJSON(decorationKey, {});
    const newDecorations = {};
    const cornerClasses = ["corner-top-left", "corner-top-right", "corner-bottom-left", "corner-bottom-right"];
    const rowCount = Math.max(0, ...columns.map((column) => column.length));
    const previousColumnColors = columns.map(() => "");

    for (let row = 0; row < rowCount; row += 1) {
        let previousRowColor = "";

        columns.forEach((frames, columnIndex) => {
            const frame = frames[row];
            if (!frame) return;

            const key = `${columnIndex}-${row}`;
            const previous = previousDecorations[key] || {};
            const color = previous.color || chooseColor([
                previousColumnColors[columnIndex],
                previousRowColor,
            ]);
            const availableCorners = cornerClasses.filter((corner) => corner !== previous.corner);
            const corner = previous.corner || availableCorners[Math.floor(Math.random() * availableCorners.length)];

            frame.classList.remove(...cornerClasses);
            frame.classList.add(corner);
            frame.style.setProperty("--frame-color", color);
            previousColumnColors[columnIndex] = color;
            previousRowColor = color;
            newDecorations[key] = { color, corner };
        });
    }

    sessionStorage.setItem(decorationKey, JSON.stringify(newDecorations));

    if (contactShape) {
        const color = sessionStorage.getItem("contact-decoration") || chooseColor(previousColumnColors);
        contactShape.style.setProperty("--contact-color", color);
        sessionStorage.setItem("contact-decoration", color);
    }
}

function sizeContactCopy() {
    if (!contactCopy || !contactShape) return;

    contactCopy.style.fontSize = `${Math.max(12, contactShape.getBoundingClientRect().width / 3)}px`;
}

function setupNavigationTooltips() {
    const tooltipTargets = [navSvg, document.querySelector(".technical-home-link")].filter(Boolean);
    if (!tooltipTargets.length || !navTooltip) return;

    tooltipTargets.forEach((target) => {
        target.addEventListener("pointermove", (event) => {
            const shape = event.target.closest("[data-tooltip]");
            if (!shape) {
                navTooltip.classList.remove("is-visible");
                return;
            }

            navTooltip.textContent = shape.dataset.tooltip;
            navTooltip.classList.add("is-visible");
            const left = Math.min(event.clientX + 10, window.innerWidth - navTooltip.offsetWidth - 8);
            const top = Math.min(event.clientY + 16, window.innerHeight - navTooltip.offsetHeight - 8);
            navTooltip.style.left = `${Math.max(8, left)}px`;
            navTooltip.style.top = `${Math.max(8, top)}px`;
        });

        target.addEventListener("pointerleave", () => {
            navTooltip.classList.remove("is-visible");
        });
    });
}

function setupProjectTooltips() {
    const projectContainer = document.querySelector(".container");
    if (!projectContainer || !navTooltip) return;

    projectContainer.addEventListener("pointermove", (event) => {
        const decoration = event.target.closest(".image-decoration");
        const frame = decoration?.closest("[data-project]");
        if (!frame) {
            navTooltip.classList.remove("is-visible");
            return;
        }

        navTooltip.textContent = frame.dataset.project;
        navTooltip.classList.add("is-visible");
        const left = Math.min(event.clientX + 10, window.innerWidth - navTooltip.offsetWidth - 8);
        const top = Math.min(event.clientY + 16, window.innerHeight - navTooltip.offsetHeight - 8);
        navTooltip.style.left = `${Math.max(8, left)}px`;
        navTooltip.style.top = `${Math.max(8, top)}px`;
    });

    projectContainer.addEventListener("pointerleave", () => {
        navTooltip.classList.remove("is-visible");
    });
}

function setupProjectSlideshow() {
    const slideshow = document.querySelector("[data-project-slideshow]");
    if (!slideshow) return;

    const image = slideshow.querySelector(".project-photo");
    const previousButton = slideshow.querySelector(".project-arrow-previous");
    const nextButton = slideshow.querySelector(".project-arrow-next");
    const slideSets = {
        p1: {
            folder: "Bilder/p1_slideshow",
            images: [
                "Portfolio-256.jpeg", "Portfolio-258.jpeg", "Portfolio-260.jpeg", "Portfolio-262.jpeg",
                "Portfolio-264.jpeg", "Portfolio-265.jpeg", "Portfolio-268.jpeg", "Portfolio-270.jpeg",
                "Portfolio-272.jpeg", "Portfolio-273.jpeg", "Portfolio-274.jpeg", "Portfolio-275.jpeg",
                "Portfolio-277.jpeg", "Portfolio-279.jpeg", "Portfolio-280.jpeg",
                "Portfolio-282.jpeg", "Portfolio-283.jpeg", "Portfolio-286.jpeg",
                "Portfolio-287.jpeg", "Portfolio-290.jpeg", "Portfolio-292.jpeg", "Portfolio-293.jpeg",
                "Portfolio-294.jpeg", "Portfolio-296.jpeg", "Portfolio-297.jpeg", "Portfolio-298.jpeg",
                "Portfolio-299.jpeg", "Portfolio-300.jpeg", "Portfolio-301.jpeg", "Portfolio-302.jpeg",
                "Portfolio-303.jpeg", "Portfolio-304.jpeg", "Portfolio-305.jpeg", "Portfolio-306.jpeg",
                "Portfolio-307.jpeg", "Portfolio-308.jpeg", "Portfolio-309.jpeg", "Portfolio-310.jpeg",
                "Portfolio-311.jpeg", "Portfolio-313.jpeg", "Portfolio-314.jpeg",
                "Portfolio-315.jpeg", "Portfolio-316.jpeg",
            ],
        },
        p2: {
            folder: "Bilder/p2_slideshow",
            images: ["Portfolio-016.jpeg", "Portfolio-017.jpeg", "Portfolio-025.jpeg", "Portfolio-030.jpeg", "Portfolio-038.jpeg"],
        },
        p3: {
            folder: "Bilder/p3_slideshow",
            images: [
                "Portfolio-328.jpeg", "Portfolio-334.jpeg", "Portfolio-346.jpeg", "Portfolio-347.jpeg",
                "Portfolio-348.jpeg", "Portfolio-349.jpeg", "Portfolio-351.jpeg", "Portfolio-353.jpeg",
                "Portfolio-354.jpeg", "Portfolio-356.jpeg", "Portfolio-357.jpeg", "Portfolio-358.jpeg",
                "Portfolio-359.jpeg", "Portfolio-360.jpeg", "Portfolio-361.jpeg", "Portfolio-362.jpeg",
                "Portfolio-363.jpeg", "Portfolio-364.jpeg", "Portfolio-365.jpeg", "Portfolio-366.jpeg",
                "Portfolio-367.jpeg", "Portfolio-368.jpeg", "Portfolio-369.jpeg", "Portfolio-370.jpeg",
                "Portfolio-371.jpeg", "Portfolio-372.jpeg", "Portfolio-373.jpeg", "Portfolio-374.jpeg",
                "Portfolio-377.jpeg", "Portfolio-379.jpeg", "Portfolio-380.jpeg", "Portfolio-381.jpeg",
                "Portfolio-382.jpeg", "Portfolio-383.jpeg", "Portfolio-385.jpeg",
            ],
        },
    };
    const slideSet = slideSets[slideshow.dataset.projectSlideshow || "p1"];
    if (!slideSet || !image || !previousButton || !nextButton || !slideSet.images.length) return;

    const { folder, images: slides } = slideSet;
    const projectId = slideshow.dataset.projectSlideshow || "p1";
    const storageKey = `portfolio-slideshow-${projectId}`;
    const requestedStart = slideshow.dataset.projectStart;
    const requestedIndex = requestedStart ? slides.indexOf(requestedStart) : 0;
    let savedIndex = null;
    try {
        const storedValue = sessionStorage.getItem(storageKey);
        const parsedValue = storedValue === null ? NaN : Number(storedValue);
        if (Number.isInteger(parsedValue) && parsedValue >= 0 && parsedValue < slides.length) {
            savedIndex = parsedValue;
        }
    } catch {
        // Continue with the default slide when session storage is unavailable.
    }

    let activeSlide = savedIndex ?? (requestedIndex >= 0 ? requestedIndex : 0);
    let lastDirection = 1;
    const failedSlides = new Set();

    function loadSlide(index) {
        activeSlide = index;
        image.dataset.slideIndex = String(index);
        try {
            sessionStorage.setItem(storageKey, String(index));
        } catch {
            // The slideshow still works when session storage is unavailable.
        }
        const filename = slides[index].replace(
            /^Portfolio-(\d+)\.jpg$/,
            "Klein (Portfolio-$1).jpeg"
        );
        image.src = `${folder}/${encodeURIComponent(filename)}`;
    }

    function showSlide(step) {
        if (failedSlides.size >= slides.length) return;
        lastDirection = step;
        let nextSlide = (activeSlide + step + slides.length) % slides.length;
        while (failedSlides.has(nextSlide)) {
            nextSlide = (nextSlide + step + slides.length) % slides.length;
        }
        loadSlide(nextSlide);
    }

    image.addEventListener("error", () => {
        const failedIndex = Number(image.dataset.slideIndex);
        failedSlides.add(failedIndex);
        if (failedSlides.size >= slides.length) return;

        let nextSlide = (failedIndex + lastDirection + slides.length) % slides.length;
        while (failedSlides.has(nextSlide)) {
            nextSlide = (nextSlide + lastDirection + slides.length) % slides.length;
        }
        loadSlide(nextSlide);
    });

    previousButton.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        showSlide(-1);
    }, true);
    nextButton.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        showSlide(1);
    }, true);

    loadSlide(activeSlide);
}

function fitHeaderName() {
    if (!header || !heading || !headerName) return;

    const fixedTitleSize = 140;
    const initialMarkWidth = Math.max(0, (window.innerWidth - 100) / 3);
    const markHeight = initialMarkWidth * (194 / 721);
    if (!heading.dataset.fullTitle) {
        const firstPart = headerName.textContent.trim();
        const secondPart = portfolioLabel?.textContent.trim() || "";
        const joinsAcrossHyphen = firstPart.endsWith("-");
        heading.dataset.fullTitle = joinsAcrossHyphen
            ? `${firstPart.slice(0, -1)}\u00ad${secondPart}`
            : [firstPart, secondPart].filter(Boolean).join(" ");
        heading.dataset.fullTitle = heading.dataset.fullTitle.replace(
            /^Objekt\u00adillustration/,
            "Ob\u00adjekt\u00adil\u00adlus\u00adtra\u00adtion"
        );
    }

    headerName.style.fontSize = `${fixedTitleSize}px`;
    headerName.style.lineHeight = "0.98";
    if (portfolioLabel) {
        portfolioLabel.style.fontSize = `${fixedTitleSize}px`;
        portfolioLabel.style.lineHeight = "0.98";
    }

    const fullTitle = heading.dataset.fullTitle;
    const words = fullTitle.split(/\s+/).filter(Boolean);
    const measureCanvas = document.createElement("canvas");
    const context = measureCanvas.getContext("2d");
    const titleStyle = getComputedStyle(headerName);
    if (context) {
        context.font = `${titleStyle.fontWeight} ${fixedTitleSize}px ${titleStyle.fontFamily}`;
    }
    const availableFirstLine = Math.max(0, headerName.clientWidth);
    let firstLine = "";
    let remainingLine = "";
    const measureTitle = (value) => context
        ? context.measureText(value).width
        : value.length * fixedTitleSize * 0.55;

    if (fullTitle.startsWith("Ob\u00adjekt\u00adil\u00adlus\u00adtra\u00adtion Kamera")) {
        const parts = ["Ob", "jekt", "il", "lus", "tra", "tion"];
        let splitAt = -1;
        for (let index = 0; index < parts.length; index += 1) {
            const prefix = `${parts.slice(0, index + 1).join("")}-`;
            if (measureTitle(prefix) <= availableFirstLine) splitAt = index;
        }

        if (splitAt >= 0 && splitAt < parts.length - 1) {
            firstLine = `${parts.slice(0, splitAt + 1).join("")}-`;
            remainingLine = `${parts.slice(splitAt + 1).join("")} Kamera`;
        }
    }

    if (!firstLine) {
        for (const word of words) {
            const candidate = firstLine ? `${firstLine} ${word}` : word;
            if (!remainingLine && measureTitle(candidate) <= availableFirstLine) {
                firstLine = candidate;
            } else {
                remainingLine = [remainingLine, word].filter(Boolean).join(" ");
            }
        }
        if (!firstLine && remainingLine) {
            firstLine = words.shift();
            remainingLine = words.join(" ");
        }
    }
    headerName.textContent = firstLine;
    if (portfolioLabel) {
        portfolioLabel.textContent = remainingLine;
        portfolioLabel.hidden = !remainingLine;
    }

    const nameHeight = headerName.getBoundingClientRect().height;
    const nameTop = 25 + (markHeight - nameHeight) / 2;

    headerName.style.top = `${nameTop - 40}px`;
    if (portfolioLabel) {
        portfolioLabel.style.top = `${nameTop - 40 + nameHeight + 25}px`;
    }

    if (main) {
        const pageBottom = (element) => element.getBoundingClientRect().bottom + window.scrollY;
        const bottomEdges = [
            pageBottom(header),
            portfolioLabel ? pageBottom(portfolioLabel) : 0,
            headerName ? pageBottom(headerName) : 0,
            25 + initialMarkWidth * (194 / 721),
        ];
        main.style.paddingTop = `${Math.max(...bottomEdges) + 25}px`;
    }
}

function updateNavigationMark() {
    if (!headerMark || !header) return;

    const navigationLinks = headerMark.querySelectorAll("a");
    if (window.matchMedia("(max-width: 700px)").matches) {
        headerMark.style.width = "100vw";
        headerMark.style.top = "auto";
        headerMark.style.bottom = "0";
        headerMark.setAttribute("aria-hidden", "true");
        navigationLinks.forEach((link) => link.setAttribute("tabindex", "-1"));
        return;
    }

    headerMark.style.bottom = "";
    headerMark.removeAttribute("aria-hidden");
    navigationLinks.forEach((link) => link.removeAttribute("tabindex"));

    const viewportWidth = window.innerWidth;
    const startWidth = Math.max(0, (viewportWidth - 100) / 3);
    const columnWidth = Math.max(0, (viewportWidth - 175) / 6);
    const headerBottom = Math.max(
        header.getBoundingClientRect().bottom + window.scrollY,
        portfolioLabel ? portfolioLabel.getBoundingClientRect().bottom + window.scrollY : 0
    );
    const progress = Math.min(1, Math.max(0, window.scrollY / Math.max(1, headerBottom)));

    headerMark.style.width = `${startWidth + (columnWidth - startWidth) * progress}px`;
    headerMark.style.top = `${25 * (1 - progress)}px`;
}

function updateHeaderLayout() {
    fitHeaderName();
    updateNavigationMark();
}

window.addEventListener("scroll", updateNavigationMark, { passive: true });
window.addEventListener("resize", updateHeaderLayout);
window.addEventListener("resize", sizeContactCopy);
document.fonts.ready.then(updateHeaderLayout);
document.fonts.ready.then(sizeContactCopy);
randomizeNavigationColors();
randomizeInfoBadgeColor();
setupInfoBadgeToggle();
randomizeProjectSlideshowColors();
randomizeTextDecoration();
randomizeImageDecorations();
setupNavigationTooltips();
setupProjectTooltips();
setupProjectSlideshow();
updateHeaderLayout();
sizeContactCopy();
