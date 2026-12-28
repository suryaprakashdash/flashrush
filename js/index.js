
/*
 * FlashRush - Storefront logic
 * Handles products, filters, search, reservations and countdown.
 */

document.addEventListener("DOMContentLoaded", function () {
    "use strict";

    const store = window.FlashRushStore;

    if (!store) {
        console.error("FlashRush storage module is missing.");
        return;
    }

let appData = store.loadData();

    const productGrid = document.getElementById("productGrid");
    const purchaseModal = document.getElementById("purchaseModal");
    const toast = document.getElementById("toast");
    const searchInput = document.getElementById("searchInput");
    const searchButton = document.getElementById("searchButton");

    if (!productGrid || !purchaseModal || !toast) {
        console.error("Storefront elements are missing.");
        return;
    }

    let activeFilter = "all";
    let searchTerm = "";
    let selectedProductId = null;
    let selectedQuantity = 1;
    let toastTimeout;

    function findProduct(productId) {
        return appData.products.find(product => product.id === productId);
    }

    function showToast(message) {
        toast.textContent = message;
        toast.classList.add("show");

        window.clearTimeout(toastTimeout);

        toastTimeout = window.setTimeout(() => {
            toast.classList.remove("show");
        }, 2500);
    }

    function createProductCard(product) {
        const claimedStock = product.totalStock - product.stock;

        const claimedPercentage = product.totalStock > 0
            ? Math.round((claimedStock / product.totalStock) * 100)
            : 0;

        const stockPercentage = product.totalStock > 0
            ? (product.stock / product.totalStock) * 100
            : 0;

        const discount = product.originalPrice > 0
            ? Math.round((1 - product.price / product.originalPrice) * 100)
            : 0;

        const stockMessage = product.stock === 0
            ? "Sold out"
            : `${product.stock} left in this drop`;

        const buttonText = product.stock === 0
            ? "Sold out"
            : "Grab this deal →";

        return `
            <article class="product-card">
                <div class="product-image">
                    <span class="product-tag">${product.tag}</span>
                    ${
    product.image
        ? `<img
            class="product-photo"
            src="${product.image}"
            alt="${product.name}"
            loading="lazy"
        >`
        : `<span class="product-emoji" aria-hidden="true">
            ${product.emoji || "📦"}
        </span>`
}
                </div>

                <div class="product-details">
                    <span class="product-category">${product.category}</span>
                    <h3 class="product-name">${product.name}</h3>
                    <p class="product-description">${product.description}</p>

                    <div class="price-row">
                        <strong class="product-price">
                            ${store.formatPrice(product.price)}
                        </strong>
                        <span class="old-price">
                            ${store.formatPrice(product.originalPrice)}
                        </span>
                        <span class="discount">${discount}% OFF</span>
                    </div>

                    <div class="stock-labels">
                        <span>${stockMessage}</span>
                        <span>${claimedPercentage}% claimed</span>
                    </div>

                    <div class="stock-bar">
                        <div class="stock-bar-fill"
                            style="width: ${stockPercentage}%">
                        </div>
                    </div>

                    <button class="buy-button"
                        data-product-id="${product.id}"
                        type="button"
                        ${product.stock === 0 ? "disabled" : ""}>
                        ${buttonText}
                    </button>
                </div>
            </article>
        `;
    }

   function renderProducts() {
    const visibleProducts = appData.products.filter(product => {
        const matchesCategory =
            activeFilter === "all" ||
            product.category === activeFilter;

        const searchableText =
            `${product.name} ${product.category} ${product.tag}`.toLowerCase();

        const matchesSearch = searchableText.includes(searchTerm);

        return matchesCategory && matchesSearch;
    });

    if (visibleProducts.length === 0) {
        productGrid.innerHTML =
            '<p class="empty-message">No products match your search.</p>';
        return;
    }

    productGrid.innerHTML =
        visibleProducts.map(createProductCard).join("");
}


// ======================================
// TODAY'S SPOTLIGHT CAROUSEL
// ======================================

const spotlightCarousel = document.getElementById("spotlightCarousel");
const spotlightSlideContent = document.getElementById("spotlightSlideContent");
const spotlightPosterImage = document.getElementById("spotlightPosterImage");
const spotlightFallback = document.getElementById("spotlightFallback");
const spotlightDiscount = document.getElementById("spotlightDiscount");
const spotlightLabel = document.getElementById("spotlightLabel");
const spotlightTitle = document.getElementById("spotlightTitle");
const spotlightDescription = document.getElementById("spotlightDescription");
const spotlightButton = document.getElementById("spotlightButton");
const spotlightCounter = document.getElementById("spotlightCounter");
const spotlightPrevious = document.getElementById("spotlightPrevious");
const spotlightNext = document.getElementById("spotlightNext");

let currentSpotlightIndex = 0;
let spotlightTimer;

const defaultSpotlights = [{
    label: "Today's spotlight",
    discount: "UP TO 60% OFF",
    title: "Sound without limits.",
    description: "Discover premium audio deals.",
    image: "",
    background: "#202832",
    textColor: "#ffffff",
    buttonText: "Explore deal",
    buttonLink: "#deals"
}];

function getActiveSpotlights() {
    const slides = Array.isArray(appData.spotlights)
        ? appData.spotlights.filter(slide => slide.enabled !== false)
        : [];

    return slides.length ? slides.slice(0, 4) : defaultSpotlights;
}


function renderSpotlight() {
    const slides = getActiveSpotlights();

    if (currentSpotlightIndex >= slides.length) {
        currentSpotlightIndex = 0;
    }

    const slide = slides[currentSpotlightIndex];

    const background = /^#[0-9a-fA-F]{6}$/.test(slide.background || "")
        ? slide.background
        : "#202832";

    const textColor = /^#[0-9a-fA-F]{6}$/.test(slide.textColor || "")
        ? slide.textColor
        : "#ffffff";

    // Apply custom spotlight colors
    spotlightCarousel.style.setProperty("--spotlight-bg", background);
    spotlightCarousel.style.setProperty("--spotlight-text", textColor);

    // Spotlight text
    spotlightLabel.textContent = slide.label || "Today's spotlight";
    spotlightTitle.textContent = slide.title || "";
    spotlightDescription.textContent = slide.description || "";

    // Discount badge
    if (slide.discount) {
        spotlightDiscount.hidden = false;
        spotlightDiscount.textContent = slide.discount;
    } else {
        spotlightDiscount.hidden = true;
    }

    // Spotlight poster
    if (slide.image) {
        spotlightPosterImage.src = slide.image;
        spotlightPosterImage.alt = slide.title || "Spotlight poster";
        spotlightPosterImage.hidden = false;
        spotlightFallback.hidden = true;
    } else {
        spotlightPosterImage.hidden = true;
        spotlightFallback.hidden = true;
    }

    // Spotlight button
    if (slide.buttonText && slide.buttonLink) {
        spotlightButton.textContent = slide.buttonText + " →";
        spotlightButton.href = slide.buttonLink;
        spotlightButton.hidden = false;
    } else {
        spotlightButton.hidden = true;
    }

    // Slide counter
    spotlightCounter.textContent =
        `${String(currentSpotlightIndex + 1).padStart(2, "0")} / ${String(slides.length).padStart(2, "0")}`;

    // Navigation controls
    spotlightPrevious.disabled = slides.length <= 1;
    spotlightNext.disabled = slides.length <= 1;
}


function changeSpotlight(direction) {
    const slides = getActiveSpotlights();

    if (slides.length <= 1) return;

    currentSpotlightIndex =
        (currentSpotlightIndex + direction + slides.length) % slides.length;

    renderSpotlight();
    startSpotlightTimer();
}

function startSpotlightTimer() {
    window.clearInterval(spotlightTimer);

    if (getActiveSpotlights().length > 1) {
        spotlightTimer = window.setInterval(() => {
            changeSpotlight(1);
        }, 5000);
    }
}

spotlightPrevious.addEventListener("click", () => changeSpotlight(-1));
spotlightNext.addEventListener("click", () => changeSpotlight(1));

renderSpotlight();
startSpotlightTimer();


window.addEventListener("storage", function (event) {
    if (event.key === "flashrush-demo-data") {
        appData = store.loadData();
    startCountdown();

        renderProducts();

        currentSpotlightIndex = 0;
        renderSpotlight();
        startSpotlightTimer();

        startCountdown();
    }
});



    function openPurchaseModal(productId) {
        const product = findProduct(productId);

        if (!product || product.stock <= 0) {
            showToast("Sorry, this product is sold out.");
            return;
        }

        selectedProductId = productId;
        selectedQuantity = 1;

        const modalProductImage = document.getElementById("modalProductImage");

        modalProductImage.innerHTML = product.image
            ? `<img src="${product.image}" alt="${product.name}">`
            : `<span>${product.emoji || "📦"}</span>`;
        document.getElementById("modalName").textContent = product.name;
        document.getElementById("modalDescription").textContent =
            product.description;

        updateModalDetails();
        purchaseModal.hidden = false;
    }

    function closePurchaseModal() {
        purchaseModal.hidden = true;
        selectedProductId = null;
        selectedQuantity = 1;
    }

    function updateModalDetails() {
        const product = findProduct(selectedProductId);

        if (!product) return;

        document.getElementById("qtyValue").textContent = selectedQuantity;

        document.getElementById("modalPrice").textContent =
            store.formatPrice(product.price * selectedQuantity);

        document.getElementById("qtyMinus").disabled =
            selectedQuantity <= 1;

        document.getElementById("qtyPlus").disabled =
            selectedQuantity >= Math.min(5, product.stock);

        document.getElementById("confirmPurchase").disabled =
            product.stock < selectedQuantity;
    }

    function reserveProduct() {
        const product = findProduct(selectedProductId);

        if (!product || product.stock < selectedQuantity) {
            showToast("Sorry, the requested quantity is unavailable.");
            closePurchaseModal();
            return;
        }

        product.stock -= selectedQuantity;

        const newOrder = {
            id: "FR-" + Date.now().toString().slice(-6),
            productName: product.name,
            quantity: selectedQuantity,
            total: product.price * selectedQuantity,
            time: new Date().toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit"
            })
        };

        appData.orders.unshift(newOrder);

        if (!store.saveData(appData)) {
            product.stock += selectedQuantity;
            appData.orders.shift();

            showToast("Your reservation could not be saved.");
            return;
        }

        renderProducts();
        closePurchaseModal();

        showToast(`Reservation confirmed! Order ${newOrder.id}`);
    }

    // Product button event delegation
    productGrid.addEventListener("click", function (event) {
        const buyButton = event.target.closest("[data-product-id]");

        if (!buyButton || buyButton.disabled) return;

        openPurchaseModal(Number(buyButton.dataset.productId));
    });

    // Category filters
    document.querySelectorAll(".filter-button").forEach(button => {
        button.addEventListener("click", function () {
            activeFilter = button.dataset.filter;

            document.querySelectorAll(".filter-button").forEach(filterButton => {
                filterButton.classList.toggle(
                    "active",
                    filterButton === button
                );
            });

            renderProducts();
        });
    });

    // Product search
    function runSearch() {
        if (!searchInput) return;

        searchTerm = searchInput.value.trim().toLowerCase();
        renderProducts();
    }

    if (searchInput) {
        searchInput.addEventListener("input", runSearch);
    }

    if (searchButton) {
        searchButton.addEventListener("click", runSearch);
    }

    // Modal controls
    document.getElementById("closeModal")
        .addEventListener("click", closePurchaseModal);

    purchaseModal.addEventListener("click", function (event) {
        if (event.target === purchaseModal) {
            closePurchaseModal();
        }
    });

    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && !purchaseModal.hidden) {
            closePurchaseModal();
        }
    });

    // Quantity decrease
    document.getElementById("qtyMinus").addEventListener("click", function () {
        selectedQuantity = Math.max(1, selectedQuantity - 1);
        updateModalDetails();
    });

    // Quantity increase
    document.getElementById("qtyPlus").addEventListener("click", function () {
        const product = findProduct(selectedProductId);

        if (!product) return;

        selectedQuantity = Math.min(
            5,
            product.stock,
            selectedQuantity + 1
        );

        updateModalDetails();
    });

    document.getElementById("confirmPurchase")
        .addEventListener("click", reserveProduct);



    
// ======================================
// DYNAMIC DEMO COUNTDOWN TIMER
// ======================================

const countdownElement = document.querySelector(".countdown");

let secondsRemaining = 15 * 60;




function startCountdown() {
    const settings = appData.countdown || {
        enabled: true,
        durationMinutes: 15
    };

    // Hide or show the complete countdown section,
    // including DEAL ENDS IN and the timer numbers.
    if (countdownElement) {
        countdownElement.hidden = settings.enabled === false;
    }

    if (settings.enabled === false) {
        return;
    }

    let endsAt = Number(settings.endsAt);

    if (!endsAt) {
        endsAt = Date.now() +
            (Number(settings.durationMinutes) || 15) * 60 * 1000;

        appData.countdown = {
            ...settings,
            endsAt
        };

        store.saveData(appData);
    }

    secondsRemaining = Math.max(
        0,
        Math.ceil((endsAt - Date.now()) / 1000)
    );

    updateCountdown();
}


function updateCountdown() {
    const hours = Math.floor(secondsRemaining / 3600);
    const minutes = Math.floor((secondsRemaining % 3600) / 60);
    const seconds = secondsRemaining % 60;

    document.getElementById("hours").textContent =
        String(hours).padStart(2, "0");

    document.getElementById("minutes").textContent =
        String(minutes).padStart(2, "0");

    document.getElementById("seconds").textContent =
        String(seconds).padStart(2, "0");

    if (secondsRemaining > 0) {
        secondsRemaining--;
    }
}

startCountdown();

setInterval(function () {
    if (appData.countdown?.enabled !== false) {
        updateCountdown();
    }
}, 1000);

// Start storefront
renderProducts();
});
