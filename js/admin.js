
/*
 * FlashRush - Admin dashboard logic
 */

document.addEventListener("DOMContentLoaded", function () {
    "use strict";

    const store = window.FlashRushStore;

    if (!store) {
        console.error("FlashRush storage module is missing.");
        return;
    }

    const dashboard = document.getElementById("dashboard");
    const grossSales = document.getElementById("grossSales");
    const orderCount = document.getElementById("orderCount");
    const unitsReserved = document.getElementById("unitsReserved");
    const inventoryLeft = document.getElementById("inventoryLeft");
    const inventoryList = document.getElementById("inventoryList");
    const recentOrders = document.getElementById("recentOrders");

    if (
        !dashboard ||
        !grossSales ||
        !orderCount ||
        !unitsReserved ||
        !inventoryLeft ||
        !inventoryList ||
        !recentOrders
    ) {
        console.error("Admin dashboard elements are missing.");
        return;
    }

    function renderDashboard() {
        // Reload data so storefront reservations appear here.
        const appData = store.loadData();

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
    }

    function renderInventoryList(products) {
        const heading = `
            <div class="inventory-heading">
                <strong>Product</strong>
                <strong>Available</strong>
                <strong>Status</strong>
            </div>
        `;

        const rows = products.map(product => {
            const status = product.stock === 0
                ? "Sold out"
                : "In stock";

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
                    <strong>${order.id}</strong>
                    <small>
                        ${order.productName} · Qty ${order.quantity} · ${order.time}
                    </small>
                </div>

                <strong>${store.formatPrice(order.total)}</strong>
            </div>
        `).join("");
    }

    // Refresh when the dashboard becomes active again.
    window.addEventListener("focus", renderDashboard);
    window.addEventListener("storage", renderDashboard);

    renderDashboard();
});
