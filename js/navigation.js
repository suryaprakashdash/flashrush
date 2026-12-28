
/*
 * FlashRush - Page navigation
 */

document.addEventListener("DOMContentLoaded", function () {
    "use strict";

    // Storefront → Admin Dashboard
    const adminToggle = document.getElementById("adminToggle");

    if (adminToggle) {
        adminToggle.addEventListener("click", function () {
            window.location.href = "./admin.html";
        });
    }

    // Admin Dashboard → Storefront
    const backToStore = document.getElementById("backToStore");

    if (backToStore) {
        backToStore.addEventListener("click", function () {
            window.location.href = "./index.html";
        });
    }
});
