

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

    if (
        !dashboard ||
        !grossSales ||
        !orderCount ||
        !unitsReserved ||
        !inventoryLeft ||
        !inventoryList ||
        !recentOrders ||
        !productForm ||
        !productManagementList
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

    function saveAndRefresh(data) {
        if (!store.saveData(data)) {
            alert("Unable to save changes. Please try again.");
            return false;
        }

        renderDashboard();
        return true;
    }

    // Dashboard metrics
    function renderDashboard() {
        const appData = getData();

        const totalSales = appData.orders.reduce((sum, order) => {
            return sum + Number(order.total || 0);
        }, 0);

        const totalUnitsReserved = appData.orders.reduce((sum, order) => {
            return sum + Number(order.quantity || 0);
        }, 0);

        const availableStock = appData.products.reduce((sum, product) => {
            return sum + Number(product.stock || 0);
        }, 0);

        grossSales.textContent = store.formatPrice(totalSales);
        orderCount.textContent = appData.orders.length;
        unitsReserved.textContent = totalUnitsReserved;
        inventoryLeft.textContent = availableStock;

        renderInventoryList(appData.products);
        renderRecentOrders(appData.orders);
        renderProductManagement(appData.products);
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
                    <span class="managed-product-emoji">
                        ${escapeHTML(product.emoji)}
                    </span>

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

    // Reset the product form
    function resetProductForm() {
        productForm.reset();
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
        const emoji = document.getElementById("productEmoji").value.trim();
        const price = Number(document.getElementById("productPrice").value);
        const originalPrice = Number(
            document.getElementById("productOriginalPrice").value
        );
        const stock = Number(document.getElementById("productStock").value);
        const description = document.getElementById("productDescription").value.trim();

        if (
            !name ||
            !tag ||
            !emoji ||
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
            product.emoji = emoji;
            product.price = price;
            product.originalPrice = originalPrice;
            product.stock = stock;
            product.totalStock = stock + reservedUnits;
            product.description = description;

        } else {
            const newId = appData.products.reduce((highestId, product) => {
                return Math.max(highestId, Number(product.id) || 0);
            }, 0) + 1;

            appData.products.push({
                id: newId,
                name,
                category,
                tag,
                emoji,
                price,
                originalPrice,
                stock,
                totalStock: stock,
                description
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
            document.getElementById("productEmoji").value = product.emoji;
            document.getElementById("productPrice").value = product.price;
            document.getElementById("productOriginalPrice").value =
                product.originalPrice;
            document.getElementById("productStock").value = product.stock;
            document.getElementById("productDescription").value =
                product.description;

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

    // Refresh dashboard when returning to the page.
    window.addEventListener("focus", renderDashboard);
    window.addEventListener("storage", renderDashboard);

    // Initial dashboard render
    renderDashboard();
});
