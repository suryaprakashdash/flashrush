

/*
 * FlashRush - Admin Dashboard
 * Dashboard metrics, inventory and product management.
 */

document.addEventListener("DOMContentLoaded", function () {
    "use strict";

    const store = window.FlashRushStore;

    if (!store) {
        console.error("FlashRush storage module is missing.");
        return;
    }

    // Dashboard elements
    const dashboard = document.getElementById("dashboard");
    const grossSales = document.getElementById("grossSales");
    const orderCount = document.getElementById("orderCount");
    const unitsReserved = document.getElementById("unitsReserved");
    const inventoryLeft = document.getElementById("inventoryLeft");
    const inventoryList = document.getElementById("inventoryList");
    const recentOrders = document.getElementById("recentOrders");

    // Product management elements
    const productForm = document.getElementById("productForm");
    const productFormTitle = document.getElementById("productFormTitle");
    const productSubmitButton = document.getElementById("productSubmitButton");
    const cancelEditButton = document.getElementById("cancelEditButton");
    const productManagementList = document.getElementById("productManagementList");
 

const productImageInput = document.getElementById("productImage");
const productDealTitle = document.getElementById("productDealTitle");
const productOfferDescription = document.getElementById("productOfferDescription");
const imagePreviewContainer = document.getElementById("imagePreviewContainer");
const imagePreview = document.getElementById("imagePreview");
const removeProductImage = document.getElementById("removeProductImage");

let selectedProductImage = "";
// Order management elements
const orderSearch = document.getElementById("orderSearch");
const orderStatusFilter = document.getElementById("orderStatusFilter");
const orderManagementList = document.getElementById("orderManagementList");

// Spotlight management elements
const spotlightForm = document.getElementById("spotlightForm");
const spotlightId = document.getElementById("spotlightId");
const spotlightPoster = document.getElementById("spotlightPoster");
const spotlightImagePreviewContainer = document.getElementById("spotlightImagePreviewContainer");
const spotlightImagePreview = document.getElementById("spotlightImagePreview");
const removeSpotlightImage = document.getElementById("removeSpotlightImage");
const spotlightSubmitButton = document.getElementById("spotlightSubmitButton");
const cancelSpotlightEdit = document.getElementById("cancelSpotlightEdit");
const spotlightManagementList = document.getElementById("spotlightManagementList");
const countdownForm = document.getElementById("countdownForm");
const countdownDuration = document.getElementById("countdownDuration");
const countdownEnabled = document.getElementById("countdownEnabled");


let selectedSpotlightImage = "";

    if (
        !dashboard ||
        !grossSales ||
        !orderCount ||
        !unitsReserved ||
        !inventoryLeft ||
        !inventoryList ||
        !recentOrders ||
        !productForm ||
        !productManagementList ||
        !orderSearch ||
        !orderStatusFilter ||
        !orderManagementList ||
        !productImageInput ||
        !imagePreviewContainer ||
        !imagePreview ||
        !removeProductImage ||
        !productDealTitle ||
        !productOfferDescription
    ) {
        console.error("Some admin dashboard elements are missing.");
        return;
    }

    let editingProductId = null;

    // Safely display text inside HTML.
    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, function (character) {
            const entities = {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;"
            };

            return entities[character];
        });
    }

    function getData() {
        return store.loadData();
    }

    // Compress an uploaded image before saving it.
function compressProductImage(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = function () {
            const image = new Image();

            image.onload = function () {
                const maxDimension = 900;
                const scale = Math.min(
                    1,
                    maxDimension / Math.max(image.width, image.height)
                );

                const canvas = document.createElement("canvas");
                canvas.width = Math.round(image.width * scale);
                canvas.height = Math.round(image.height * scale);

                const context = canvas.getContext("2d");
                context.drawImage(image, 0, 0, canvas.width, canvas.height);

                resolve(canvas.toDataURL("image/jpeg", 0.75));
            };

            image.onerror = () => reject(new Error("Invalid image."));
            image.src = reader.result;
        };

        reader.onerror = () => reject(new Error("Could not read image."));
        reader.readAsDataURL(file);
    });
}

// Show the selected image preview.
function showImagePreview(imageData) {
    selectedProductImage = imageData || "";

    if (selectedProductImage) {
        imagePreview.src = selectedProductImage;
        imagePreviewContainer.hidden = false;
    } else {
        imagePreview.removeAttribute("src");
        imagePreviewContainer.hidden = true;
    }
}

// Handle image selection.
productImageInput.addEventListener("change", async function () {
    const file = productImageInput.files[0];

    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        alert("Please select a JPG, PNG or WEBP image.");
        productImageInput.value = "";
        return;
    }

    if (file.size > 5 * 1024 * 1024) {
        alert("Image size must be below 5 MB.");
        productImageInput.value = "";
        return;
    }

    try {
        const compressedImage = await compressProductImage(file);
        showImagePreview(compressedImage);
    } catch (error) {
        alert("Unable to process this image. Please try another one.");
        productImageInput.value = "";
    }
});

// Remove the selected image.
removeProductImage.addEventListener("click", function () {
    productImageInput.value = "";
    showImagePreview("");
});


// ======================================
// SPOTLIGHT MANAGEMENT
// ======================================

// Compress spotlight poster
async function compressSpotlightImage(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = function () {
            const image = new Image();

            image.onload = function () {
                const maxDimension = 1400;
                const scale = Math.min(
                    1,
                    maxDimension / Math.max(image.width, image.height)
                );

                const canvas = document.createElement("canvas");
                canvas.width = Math.round(image.width * scale);
                canvas.height = Math.round(image.height * scale);

                const context = canvas.getContext("2d");
                context.drawImage(image, 0, 0, canvas.width, canvas.height);

                resolve(canvas.toDataURL("image/jpeg", 0.78));
            };

            image.onerror = () => reject(new Error("Invalid poster."));
            image.src = reader.result;
        };

        reader.onerror = () => reject(new Error("Could not read poster."));
        reader.readAsDataURL(file);
    });
}

// Preview spotlight poster
function showSpotlightPreview(imageData) {
    selectedSpotlightImage = imageData || "";

    if (selectedSpotlightImage) {
        spotlightImagePreview.src = selectedSpotlightImage;
        spotlightImagePreviewContainer.hidden = false;
    } else {
        spotlightImagePreview.removeAttribute("src");
        spotlightImagePreviewContainer.hidden = true;
    }
}

// Handle poster selection
spotlightPoster.addEventListener("change", async function () {
    const file = spotlightPoster.files[0];

    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        alert("Please select a JPG, PNG or WEBP poster.");
        spotlightPoster.value = "";
        return;
    }

    if (file.size > 5 * 1024 * 1024) {
        alert("Poster size must be below 5 MB.");
        spotlightPoster.value = "";
        return;
    }

    try {
        const compressedImage = await compressSpotlightImage(file);
        showSpotlightPreview(compressedImage);
    } catch (error) {
        alert("Unable to process this poster.");
        spotlightPoster.value = "";
    }
});

// Remove poster
removeSpotlightImage.addEventListener("click", function () {
    spotlightPoster.value = "";
    showSpotlightPreview("");
});

// Reset spotlight form
function resetSpotlightForm() {
    spotlightForm.reset();
    spotlightId.value = "";
    spotlightPoster.value = "";
    showSpotlightPreview("");

    spotlightSubmitButton.textContent = "Add Spotlight";
    cancelSpotlightEdit.hidden = true;
}



// Render spotlight management list
function renderSpotlightManagement() {
    const appData = getData();
    const slides = appData.spotlights || [];

    if (slides.length === 0) {
        spotlightManagementList.innerHTML =
            '<p class="empty-message">No spotlight slides added yet.</p>';
        return;
    }

    spotlightManagementList.innerHTML = slides.map((slide, index) => {
        const background = /^#[0-9a-fA-F]{6}$/.test(slide.background || "")
            ? slide.background
            : "#202832";

        const textColor = /^#[0-9a-fA-F]{6}$/.test(slide.textColor || "")
            ? slide.textColor
            : "#ffffff";

        return `
            <article class="managed-order"
                style="background:${background}; color:${textColor};">

                <div class="managed-order-info">

                    ${slide.image ? `
                        <img
                            src="${slide.image}"
                            alt="${escapeHTML(slide.title)}"
                            class="spotlight-admin-thumbnail">
                    ` : ""}

                    <strong style="color:${textColor}">
                        Slide ${index + 1}: ${escapeHTML(slide.title)}
                    </strong>

                    <p style="color:${textColor}">
                        ${escapeHTML(slide.label || "")}
                    </p>

                    <p style="color:${textColor}">
                        ${escapeHTML(slide.discount || "No discount badge")}
                    </p>

                    <p style="color:${textColor}">
                        ${escapeHTML(slide.description || "")}
                    </p>

                    <span>${slide.enabled ? "Active" : "Disabled"}</span>

                </div>

                <div class="managed-order-actions">

                    <button type="button"
                        data-spotlight-action="edit"
                        data-spotlight-id="${escapeHTML(slide.id)}">
                        Edit
                    </button>

                    <button type="button"
                        data-spotlight-action="delete"
                        data-spotlight-id="${escapeHTML(slide.id)}">
                        Delete
                    </button>

                </div>

            </article>
        `;
    }).join("");
}


// Add or update spotlight
spotlightForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const title = document.getElementById("spotlightTitle").value.trim();
    const label = document.getElementById("spotlightLabel").value.trim();
    const discount = document.getElementById("spotlightDiscount").value.trim();
    const description = document.getElementById("spotlightDescription").value.trim();
    const buttonText = document.getElementById("spotlightButtonText").value.trim();
    const buttonLink = document.getElementById("spotlightButtonLink").value.trim();
    const background = document.getElementById("spotlightBackground").value;
    const textColor = document.getElementById("spotlightTextColor").value;

    if (!title) {
        alert("Please enter a spotlight heading.");
        return;
    }

    if (!selectedSpotlightImage) {
        alert("Please upload a spotlight poster.");
        return;
    }

    const appData = getData();

    if (!Array.isArray(appData.spotlights)) {
        appData.spotlights = [];
    }

    const currentId = spotlightId.value;

    if (currentId) {
        const slide = appData.spotlights.find(
            item => String(item.id) === String(currentId)
        );

        if (!slide) {
            alert("Spotlight slide not found.");
            return;
        }

        Object.assign(slide, {
            image: selectedSpotlightImage,
            label,
            discount,
            title,
            description,
            buttonText,
            buttonLink,
            background,
            textColor
        });

    } else {
        if (appData.spotlights.length >= 4) {
            alert("You can add a maximum of 4 spotlight slides.");
            return;
        }

        const newId = Date.now();

        appData.spotlights.push({
            id: newId,
            image: selectedSpotlightImage,
            label,
            discount,
            title,
            description,
            buttonText,
            buttonLink,
            background,
            textColor,
            enabled: true
        });
    }

    if (saveAndRefresh(appData)) {
        resetSpotlightForm();
        renderSpotlightManagement();
        alert(currentId
            ? "Spotlight updated successfully!"
            : "Spotlight added successfully!");
    }
});

// Edit and delete spotlight slides
spotlightManagementList.addEventListener("click", function (event) {
    const button = event.target.closest("[data-spotlight-action]");

    if (!button) return;

    const action = button.dataset.spotlightAction;
    const id = button.dataset.spotlightId;
    const appData = getData();

    const slide = (appData.spotlights || []).find(
        item => String(item.id) === String(id)
    );

    if (!slide) return;

    if (action === "edit") {
        spotlightId.value = slide.id;

        spotlightPoster.value = "";
        showSpotlightPreview(slide.image);

        document.getElementById("spotlightLabel").value = slide.label || "";
        document.getElementById("spotlightDiscount").value = slide.discount || "";
        document.getElementById("spotlightTitle").value = slide.title || "";
        document.getElementById("spotlightDescription").value = slide.description || "";
        document.getElementById("spotlightButtonText").value = slide.buttonText || "";
        document.getElementById("spotlightButtonLink").value = slide.buttonLink || "";
        document.getElementById("spotlightBackground").value = slide.background || "#202832";
        document.getElementById("spotlightTextColor").value = slide.textColor || "#ffffff";

        spotlightSubmitButton.textContent = "Save Changes";
        cancelSpotlightEdit.hidden = false;

        spotlightForm.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }

    if (action === "delete") {
        if (!confirm("Delete this spotlight slide?")) return;

        appData.spotlights = appData.spotlights.filter(
            item => String(item.id) !== String(id)
        );

        if (saveAndRefresh(appData)) {
            resetSpotlightForm();
            renderSpotlightManagement();
            alert("Spotlight deleted successfully.");
        }
    }
});

// Cancel spotlight editing
cancelSpotlightEdit.addEventListener("click", resetSpotlightForm);

   function saveAndRefresh(data) {
    if (!store.saveData(data)) {
        alert("Unable to save changes. Please try again.");
        return false;
    }

    renderDashboard();
    renderSpotlightManagement();
    return true;
}

// ======================================
// COUNTDOWN TIMER SETTINGS
// ======================================

// Load saved timer settings into the Admin form
function loadCountdownSettings() {
    const appData = getData();

    const settings = appData.countdown || {
        enabled: true,
        durationMinutes: 15
    };

    countdownDuration.value = settings.durationMinutes || 15;
    countdownEnabled.checked = settings.enabled !== false;
}

// Save timer settings
countdownForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const duration = Number(countdownDuration.value);

    if (!Number.isInteger(duration) || duration < 1 || duration > 1440) {
        alert("Please enter a duration between 1 and 1440 minutes.");
        return;
    }

    const appData = getData();

    appData.countdown = {
        enabled: countdownEnabled.checked,
        durationMinutes: duration
    };

    if (saveAndRefresh(appData)) {
        alert("Countdown timer settings saved!");
    }
});

// Display existing settings when Admin opens
loadCountdownSettings();

    // Dashboard metrics
    function renderDashboard() {
        const appData = getData();

        const activeOrders = appData.orders.filter(order =>
            order.status !== "Cancelled"
        );

    const totalSales = activeOrders.reduce((sum, order) => {
        return sum + Number(order.total || 0);
    }, 0);
        const totalUnitsReserved = activeOrders.reduce((sum, order) => {
            return sum + Number(order.quantity || 0);
        }, 0);

        const availableStock = appData.products.reduce((sum, product) => {
            return sum + Number(product.stock || 0);
        }, 0);

        grossSales.textContent = store.formatPrice(totalSales);
        orderCount.textContent = activeOrders.length;
        unitsReserved.textContent = totalUnitsReserved;
        inventoryLeft.textContent = availableStock;

        renderInventoryList(appData.products);
        renderRecentOrders(appData.orders);
        renderProductManagement(appData.products);
        renderOrderManagement(appData.orders);
    }

    // Inventory overview
    function renderInventoryList(products) {
        const heading = `
            <div class="inventory-heading">
                <strong>Product</strong>
                <strong>Available</strong>
                <strong>Status</strong>
            </div>
        `;

        const rows = products.map(product => {
            const status = product.stock === 0 ? "Sold out" : "In stock";

            return `
                <div class="inventory-row">
                    <strong>${escapeHTML(product.emoji)} ${escapeHTML(product.name)}</strong>
                    <span>${Number(product.stock)}</span>
                    <span>${status}</span>
                </div>
            `;
        }).join("");

        inventoryList.innerHTML = heading + rows;
    }

    // Recent orders
    function renderRecentOrders(orders) {
        if (orders.length === 0) {
            recentOrders.innerHTML = `
                <p class="empty-message">
                    No orders yet. Demo reservations will appear here.
                </p>
            `;
            return;
        }

        recentOrders.innerHTML = orders.slice(0, 5).map(order => `
            <div class="order-row">
                <div>
                    <strong>${escapeHTML(order.id)}</strong>
                    <small>
                        ${escapeHTML(order.productName)} ·
                        Qty ${Number(order.quantity)} ·
                        ${escapeHTML(order.time)}
                    </small>
                </div>

                <strong>${store.formatPrice(order.total)}</strong>
            </div>
        `).join("");
    }

    // Product management list
    function renderProductManagement(products) {
        if (products.length === 0) {
            productManagementList.innerHTML = `
                <p class="empty-message">No products available. Add your first product.</p>
            `;
            return;
        }

        productManagementList.innerHTML = products.map(product => `
            <article class="managed-product">
                <div class="managed-product-info">
                   <div class="managed-product-image">
    ${
        product.image
            ? `<img src="${product.image}" alt="${escapeHTML(product.name)}">`
            : `<span>${escapeHTML(product.emoji || "📦")}</span>`
    }
</div>

                    <div>
                        <strong>${escapeHTML(product.name)}</strong>
                        <small>
                            ${escapeHTML(product.category)} ·
                            ${store.formatPrice(product.price)} ·
                            ${Number(product.stock)} available
                        </small>
                    </div>
                </div>

                <div class="managed-product-actions">
                    <button
                        type="button"
                        class="edit-product-button"
                        data-product-action="edit"
                        data-product-id="${escapeHTML(product.id)}">
                        Edit
                    </button>

                    <button
                        type="button"
                        class="delete-product-button"
                        data-product-action="delete"
                        data-product-id="${escapeHTML(product.id)}">
                        Delete
                    </button>
                </div>
            </article>
        `).join("");
    }

        // Order management list
    function renderOrderManagement(orders) {
        const searchTerm = orderSearch.value.trim().toLowerCase();
        const selectedStatus = orderStatusFilter.value;

        const filteredOrders = orders.filter(order => {
            const status = order.status || "Pending";

            const matchesSearch =
                String(order.id).toLowerCase().includes(searchTerm) ||
                String(order.productName).toLowerCase().includes(searchTerm);

            const matchesStatus =
                selectedStatus === "all" || status === selectedStatus;

            return matchesSearch && matchesStatus;
        });

        if (filteredOrders.length === 0) {
            orderManagementList.innerHTML = `
                <p class="empty-message">No matching orders found.</p>
            `;
            return;
        }

        orderManagementList.innerHTML = filteredOrders.map(order => {
            const status = order.status || "Pending";

            return `
                <article class="managed-order">
                    <div class="managed-order-info">
                        <strong>${escapeHTML(order.id)}</strong>
                        <small>
                            ${escapeHTML(order.productName)} ·
                            Qty ${Number(order.quantity)} ·
                            ${escapeHTML(order.time)}
                        </small>
                        <strong>${store.formatPrice(order.total)}</strong>
                    </div>

                    <div class="managed-order-actions">
                        <label>
                            <span class="visually-hidden">Order status</span>
                            <select
                                class="order-status-select"
                                data-order-action="status"
                                data-order-id="${escapeHTML(order.id)}"
                                ${status === "Cancelled" ? "disabled" : ""}
                            >
                                ${["Pending", "Confirmed", "Shipped", "Delivered", "Cancelled"].map(option => `
                                    <option value="${option}" ${status === option ? "selected" : ""}>
                                        ${option}
                                    </option>
                                `).join("")}
                            </select>
                        </label>

                        <button
                            type="button"
                            class="view-order-button"
                            data-order-action="details"
                            data-order-id="${escapeHTML(order.id)}">
                            Details
                        </button>

                        <button
                            type="button"
                            class="cancel-order-button"
                            data-order-action="cancel"
                            data-order-id="${escapeHTML(order.id)}"
                            ${status === "Cancelled" ? "disabled" : ""}>
                            Cancel
                        </button>
                    </div>

                    <div class="managed-order-details" id="order-details-${escapeHTML(order.id)}" hidden>
                        <p><strong>Order ID:</strong> ${escapeHTML(order.id)}</p>
                        <p><strong>Product:</strong> ${escapeHTML(order.productName)}</p>
                        <p><strong>Quantity:</strong> ${Number(order.quantity)}</p>
                        <p><strong>Total:</strong> ${store.formatPrice(order.total)}</p>
                        <p><strong>Time:</strong> ${escapeHTML(order.time)}</p>
                        <p><strong>Status:</strong> ${escapeHTML(status)}</p>
                    </div>
                </article>
            `;
        }).join("");
    }

    // Reset the product form
    function resetProductForm() {
        productForm.reset();
        showImagePreview("");
        editingProductId = null;

        productFormTitle.textContent = "Add New Product";
        productSubmitButton.textContent = "Add Product";
        cancelEditButton.hidden = true;
    }

    // Add or update a product
    productForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const name = document.getElementById("productName").value.trim();
        const category = document.getElementById("productCategory").value;
        const tag = document.getElementById("productTag").value.trim().toUpperCase();
        const price = Number(document.getElementById("productPrice").value);
        const originalPrice = Number(
            document.getElementById("productOriginalPrice").value
        );
        const stock = Number(document.getElementById("productStock").value);
        const description = document.getElementById("productDescription").value.trim();
        const dealTitle = productDealTitle.value.trim();
        const offerDescription = productOfferDescription.value.trim();
        if (
            !name ||
            !tag ||
            !selectedProductImage ||
            !description ||
            !Number.isFinite(price) ||
            !Number.isFinite(originalPrice) ||
            !Number.isInteger(stock) ||
            price <= 0 ||
            originalPrice < price ||
            stock < 0
        ) {
            alert("Please enter valid product information. Original price must be equal to or higher than selling price.");
            return;
        }

        const appData = getData();
        const wasEditing = editingProductId !== null;
        if (editingProductId !== null) {
            const product = appData.products.find(item =>
                String(item.id) === String(editingProductId)
            );

            if (!product) {
                alert("Product not found. Please refresh the page.");
                resetProductForm();
                return;
            }

            // Preserve previously reserved units.
            const reservedUnits = Math.max(
                0,
                Number(product.totalStock || 0) - Number(product.stock || 0)
            );

            product.name = name;
            product.category = category;
            product.tag = tag;
            product.image = selectedProductImage;
            product.price = price;
            product.originalPrice = originalPrice;
            product.stock = stock;
            product.totalStock = stock + reservedUnits;
            product.description = description;
            product.dealTitle = dealTitle;
            product.offerDescription = offerDescription;

        } else {
            const newId = appData.products.reduce((highestId, product) => {
                return Math.max(highestId, Number(product.id) || 0);
            }, 0) + 1;

            appData.products.push({
                id: newId,
                name,
                category,
                tag,
                image: selectedProductImage,
                price,
                originalPrice,
                stock,
                totalStock: stock,
                description,
                dealTitle: dealTitle,
                offerDescription: offerDescription
            });
        }

        if (saveAndRefresh(appData)) {
            resetProductForm();
            alert(wasEditing
            ? "Product updated successfully!"
            : "Product added successfully!");
        }
    });

    // Edit and delete product buttons
    productManagementList.addEventListener("click", function (event) {
        const actionButton = event.target.closest("[data-product-action]");

        if (!actionButton) return;

        const productId = actionButton.dataset.productId;
        const action = actionButton.dataset.productAction;
        const appData = getData();

        const product = appData.products.find(item =>
            String(item.id) === String(productId)
        );

        if (!product) {
            alert("Product not found.");
            return;
        }

        if (action === "edit") {
            editingProductId = product.id;

            document.getElementById("productName").value = product.name;
            document.getElementById("productCategory").value = product.category;
            document.getElementById("productTag").value = product.tag;
            productImageInput.value = "";
            showImagePreview(product.image || "");
            document.getElementById("productPrice").value = product.price;
            document.getElementById("productOriginalPrice").value =
                product.originalPrice;
            document.getElementById("productStock").value = product.stock;
            document.getElementById("productDescription").value =
                product.description;
                productDealTitle.value = product.dealTitle || "";
                productOfferDescription.value = product.offerDescription || "";

            productFormTitle.textContent = "Edit Product";
            productSubmitButton.textContent = "Save Changes";
            cancelEditButton.hidden = false;

            productForm.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        }

        if (action === "delete") {
            const confirmed = confirm(
                `Are you sure you want to delete "${product.name}"?`
            );

            if (!confirmed) return;

            appData.products = appData.products.filter(item =>
                String(item.id) !== String(productId)
            );

            if (saveAndRefresh(appData)) {
                resetProductForm();
                alert("Product deleted successfully.");
            }
        }
    });

    // Cancel editing
    cancelEditButton.addEventListener("click", resetProductForm);

    // Search and filter orders
    orderSearch.addEventListener("input", renderDashboard);
    orderStatusFilter.addEventListener("change", renderDashboard);

    // Find an order by its ID
    function findOrder(orders, orderId) {
        return orders.find(order => String(order.id) === String(orderId));
    }

    // Cancel an order and restore its reserved stock
    function cancelOrder(orderId) {
        const appData = getData();
        const order = findOrder(appData.orders, orderId);

        if (!order || order.status === "Cancelled") return;

        const confirmed = confirm(
            `Cancel order ${order.id}? The reserved stock will be restored.`
        );

        if (!confirmed) {
            renderDashboard();
            return;
        }

        const product = appData.products.find(item =>
            item.name === order.productName
        );

        if (!product) {
            alert("The original product could not be found. Stock cannot be restored, so this order was not cancelled.");
            renderDashboard();
            return;
        }

        // Restore stock once. Do not increase totalStock:
        // it represents the original inventory capacity.
        product.stock = Number(product.stock || 0) + Number(order.quantity || 0);
        order.status = "Cancelled";

        if (saveAndRefresh(appData)) {
            alert("Order cancelled and stock restored successfully.");
        }
    }

    // Handle order buttons
    orderManagementList.addEventListener("click", function (event) {
        const button = event.target.closest("[data-order-action]");
        if (!button) return;

        const action = button.dataset.orderAction;
        const orderId = button.dataset.orderId;

        if (action === "details") {
            const details = document.getElementById(`order-details-${orderId}`);

            if (details) {
                details.hidden = !details.hidden;
            }
        }

        if (action === "cancel") {
            cancelOrder(orderId);
        }
    });

    // Update order status
    orderManagementList.addEventListener("change", function (event) {
        const select = event.target.closest('[data-order-action="status"]');
        if (!select) return;

        const orderId = select.dataset.orderId;
        const newStatus = select.value;

        if (newStatus === "Cancelled") {
            cancelOrder(orderId);
            return;
        }

        const appData = getData();
        const order = findOrder(appData.orders, orderId);

        if (!order || order.status === "Cancelled") {
            renderDashboard();
            return;
        }

        order.status = newStatus;

        if (saveAndRefresh(appData)) {
            alert(`Order status updated to ${newStatus}.`);
        }
    });
    // Refresh dashboard when returning to the page.
    window.addEventListener("focus", renderDashboard);
    window.addEventListener("storage", renderDashboard);

    
    renderDashboard();
renderSpotlightManagement();

});