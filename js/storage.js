
/*
 * FlashRush - Shared storage module
 * Used by storefront and admin dashboard.
 */

(function () {
    "use strict";

    const STORAGE_KEY = "flashrush-demo-data";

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

    function createInitialData() {
        return {
            products: startingProducts.map(product => ({ ...product })),
            orders: []
        };
    }

    function isValidData(data) {
        return Boolean(
            data &&
            Array.isArray(data.products) &&
            Array.isArray(data.orders)
        );
    }

    function loadData() {
        try {
            const savedData = localStorage.getItem(STORAGE_KEY);

            if (!savedData) {
                return createInitialData();
            }

            const parsedData = JSON.parse(savedData);

            if (isValidData(parsedData)) {
                return parsedData;
            }
        } catch (error) {
            console.warn("FlashRush: saved data could not be loaded.", error);
        }

        return createInitialData();
    }

    function saveData(data) {
        if (!isValidData(data)) {
            throw new Error("FlashRush: invalid application data.");
        }

        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
            return true;
        } catch (error) {
            console.error("FlashRush: data could not be saved.", error);
            return false;
        }
    }

    function formatPrice(amount) {
        return "₹" + Number(amount || 0).toLocaleString("en-IN");
    }

    window.FlashRushStore = {
        loadData,
        saveData,
        formatPrice
    };
})();
