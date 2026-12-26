/*
 * FlashRush
 * Frontend prototype interactions
 *
 * This file handles:
 * 1. Product display and category filters
 * 2. Demo reservations
 * 3. The admin dashboard
 * 4. The sale countdown
 *
 * Important: LocalStorage only saves data in this browser.
 * It does not protect inventory across multiple users.
 */

// --------------------------------------------------
// 1. Demo product data and application state
// --------------------------------------------------

const startingProducts = [
    {
        id: 1,
        name: "Sonic Pro Headphones",
        category: "tech",
        tag: "AUDIO",
        emoji: "🎧",
        price: 4999,
        originalPrice: 7999,
        stock: 4,
        totalStock: 10,
        description: "Immersive sound, adaptive noise cancellation and all-day comfort."
    },
    {
        id: 2,
        name: "Aero Smart Watch",
        category: "tech",
        tag: "WEARABLES",
        emoji: "⌚",
        price: 2999,
        originalPrice: 5999,
        stock: 8,
        totalStock: 20,
        description: "A bright display, fitness tracking and a battery made for busy days."
    },
    {
        id: 3,
        name: "Street Runner Sneakers",
        category: "lifestyle",
        tag: "STYLE",
        emoji: "👟",
        price: 2199,
        originalPrice: 3999,
        stock: 2,
        totalStock: 12,
        description: "Lightweight everyday sneakers with a clean streetwear silhouette."
    },
    {
        id: 4,
        name: "Studio Mini Speaker",
        category: "tech",
        tag: "AUDIO",
        emoji: "🔊",
        price: 1799,
        originalPrice: 2999,
        stock: 30,
        totalStock: 30,
        description: "Compact wireless sound with punchy bass for every room."
    }
];

const STORAGE_KEY = "flashrush-demo-data";

let appData = loadSavedData();
let selectedProductId = null;
let selectedQuantity = 1;
let activeFilter = "all";

// --------------------------------------------------
// 2. Find page elements once
// --------------------------------------------------

const productGrid = document.getElementById("productGrid");
const purchaseModal = document.getElementById("purchaseModal");
const toast = document.getElementById("toast");
const dashboard = document.getElementById("dashboard");
const storefront = document.getElementById("storefront");

// --------------------------------------------------
// 3. Data helpers
// --------------------------------------------------

function loadSavedData() {
    const savedData = localStorage.getItem(STORAGE_KEY);

    if (savedData) {
        try {
            return JSON.parse(savedData);
        } catch (error) {
            console.warn("Saved demo data could not be read. Starting fresh.", error);
        }
    }

    return {
        products: startingProducts.map(product => ({ ...product })),
        orders: []
    };
}

function saveData() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appData));
}

function findProduct(productId) {
    return appData.products.find(product => product.id === productId);
}

function formatPrice(amount) {
    return "₹" + amount.toLocaleString("en-IN");
}

// --------------------------------------------------
// 4. Storefront: display products and filter them
// --------------------------------------------------

function renderProducts() {
    const visibleProducts = appData.products.filter(product => {
        return activeFilter === "all" || product.category === activeFilter;
    });

    productGrid.innerHTML = visibleProducts.map(createProductCard).join("");

    // Attach a click event to each product's reserve button.
    document.querySelectorAll("[data-product-id]").forEach(button => {
        button.addEventListener("click", () => {
            const productId = Number(button.dataset.productId);
            openPurchaseModal(productId);
        });
    });
}

function createProductCard(product) {
    const claimedStock = product.totalStock - product.stock;
    const claimedPercentage = Math.round((claimedStock / product.totalStock) * 100);
    const stockPercentage = (product.stock / product.totalStock) * 100;
    const discount = Math.round(
        (1 - product.price / product.originalPrice) * 100
    );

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
                <span class="product-emoji" aria-hidden="true">${product.emoji}</span>
            </div>

            <div class="product-details">
                <span class="product-category">${product.category}</span>
                <h3 class="product-name">${product.name}</h3>

                <div class="price-row">
                    <strong class="product-price">${formatPrice(product.price)}</strong>
                    <span class="old-price">${formatPrice(product.originalPrice)}</span>
                    <span class="discount">${discount}% OFF</span>
                </div>

                <div class="stock-labels">
                    <span>${stockMessage}</span>
                    <span>${claimedPercentage}% claimed</span>
                </div>

                <div class="stock-bar">
                    <div class="stock-bar-fill" style="width: ${stockPercentage}%"></div>
                </div>

                <button
                    class="buy-button"
                    data-product-id="${product.id}"
                    type="button"
                    ${product.stock === 0 ? "disabled" : ""}
                >
                    ${buttonText}
                </button>
            </div>
        </article>
    `;
}

// Change the active category when a filter is clicked.
document.querySelectorAll(".filter-button").forEach(button => {
    button.addEventListener("click", () => {
        activeFilter = button.dataset.filter;

        document.querySelectorAll(".filter-button").forEach(filterButton => {
            filterButton.classList.toggle("active", filterButton === button);
        });

        renderProducts();
    });
});

// --------------------------------------------------
// 5. Purchase modal and quantity controls
// --------------------------------------------------

function openPurchaseModal(productId) {
    const product = findProduct(productId);

    if (!product || product.stock === 0) {
        showToast("Sorry, this product is sold out.");
        return;
    }

    selectedProductId = productId;
    selectedQuantity = 1;

    document.getElementById("modalEmoji").textContent = product.emoji;
    document.getElementById("modalName").textContent = product.name;
    document.getElementById("modalDescription").textContent = product.description;

    updateModalDetails();
    purchaseModal.hidden = false;
}

function closePurchaseModal() {
    purchaseModal.hidden = true;
    selectedProductId = null;
}

function updateModalDetails() {
    const product = findProduct(selectedProductId);

    if (!product) {
        return;
    }

    document.getElementById("qtyValue").textContent = selectedQuantity;
    document.getElementById("modalPrice").textContent = formatPrice(
        product.price * selectedQuantity
    );

    document.getElementById("qtyMinus").disabled = selectedQuantity <= 1;
    document.getElementById("qtyPlus").disabled =
        selectedQuantity >= Math.min(5, product.stock);

    document.getElementById("confirmPurchase").disabled =
        product.stock < selectedQuantity;
}

document.getElementById("closeModal").addEventListener("click", closePurchaseModal);

purchaseModal.addEventListener("click", event => {
    if (event.target === purchaseModal) {
        closePurchaseModal();
    }
});

document.getElementById("qtyMinus").addEventListener("click", () => {
    selectedQuantity = Math.max(1, selectedQuantity - 1);
    updateModalDetails();
});

document.getElementById("qtyPlus").addEventListener("click", () => {
    const product = findProduct(selectedProductId);

    if (!product) {
        return;
    }

    selectedQuantity = Math.min(5, product.stock, selectedQuantity + 1);
    updateModalDetails();
});

// --------------------------------------------------
// 6. Demo reservation
// --------------------------------------------------

function reserveProduct() {
    const product = findProduct(selectedProductId);

    // Check stock again before changing the demo inventory.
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

    saveData();
    renderProducts();
    renderDashboard();
    closePurchaseModal();

    showToast(`Reservation confirmed! Order ${newOrder.id}`);
}

document.getElementById("confirmPurchase").addEventListener("click", reserveProduct);

// --------------------------------------------------
// 7. Admin dashboard
// --------------------------------------------------

function renderDashboard() {
    const totalSales = appData.orders.reduce((sum, order) => {
        return sum + order.total;
    }, 0);

    const totalUnitsReserved = appData.orders.reduce((sum, order) => {
        return sum + order.quantity;
    }, 0);

    const availableStock = appData.products.reduce((sum, product) => {
        return sum + product.stock;
    }, 0);

    document.getElementById("grossSales").textContent = formatPrice(totalSales);
    document.getElementById("orderCount").textContent = appData.orders.length;
    document.getElementById("unitsReserved").textContent = totalUnitsReserved;
    document.getElementById("inventoryLeft").textContent = availableStock;

    renderInventoryList();
    renderRecentOrders();
}

function renderInventoryList() {
    const inventoryList = document.getElementById("inventoryList");

    const heading = `
        <div class="inventory-heading">
            <strong>Product</strong>
            <strong>Available</strong>
            <strong>Status</strong>
        </div>
    `;

    const rows = appData.products.map(product => {
        const status = product.stock === 0 ? "Sold out" : "In stock";

        return `
            <div class="inventory-row">
                <strong>${product.emoji} ${product.name}</strong>
                <span>${product.stock}</span>
                <span>${status}</span>
            </div>
        `;
    }).join("");

    inventoryList.innerHTML = heading + rows;
}

function renderRecentOrders() {
    const recentOrders = document.getElementById("recentOrders");

    if (appData.orders.length === 0) {
        recentOrders.innerHTML = `
            <p class="empty-message">
                No orders yet. Demo reservations will appear here.
            </p>
        `;
        return;
    }

    recentOrders.innerHTML = appData.orders.slice(0, 5).map(order => {
        return `
            <div class="order-row">
                <div>
                    <strong>${order.id}</strong>
                    <small>
                        ${order.productName} · Qty ${order.quantity} · ${order.time}
                    </small>
                </div>
                <strong>${formatPrice(order.total)}</strong>
            </div>
        `;
    }).join("");
}

// Switch between the storefront and the admin dashboard.
// document.getElementById("adminToggle").addEventListener("click", () => {
//     storefront.hidden = true;
//     dashboard.hidden = false;
//     document.querySelector(".site-footer").hidden = true;

//     renderDashboard();
//     window.scrollTo(0, 0);
// });

// document.getElementById("backToStore").addEventListener("click", () => {
//     dashboard.hidden = true;
//     storefront.hidden = false;
//     document.querySelector(".site-footer").hidden = false;

//     window.scrollTo(0, 0);
// });

// --------------------------------------------------
// 8. Countdown timer
// --------------------------------------------------

let secondsRemaining = 15 * 60;

function updateCountdown() {
    const hours = Math.floor(secondsRemaining / 3600);
    const minutes = Math.floor((secondsRemaining % 3600) / 60);
    const seconds = secondsRemaining % 60;

    document.getElementById("hours").textContent = String(hours).padStart(2, "0");
    document.getElementById("minutes").textContent = String(minutes).padStart(2, "0");
    document.getElementById("seconds").textContent = String(seconds).padStart(2, "0");

    if (secondsRemaining > 0) {
        secondsRemaining--;
    }
}

// --------------------------------------------------
// 9. Small toast notification
// --------------------------------------------------

let toastTimeout;

function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastTimeout);

    toastTimeout = setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}

// --------------------------------------------------
// 10. Start the application
// --------------------------------------------------

renderProducts();
renderDashboard();
updateCountdown();

setInterval(updateCountdown, 1000);
