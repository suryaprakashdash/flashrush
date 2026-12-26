// FlashRush navigation

document.addEventListener("DOMContentLoaded", function () {

    // Storefront to Admin Dashboard
    const adminToggle = document.getElementById("adminToggle");

    if (adminToggle) {
        adminToggle.addEventListener("click", function () {
            window.location.href = "./admin.html";
        });
    }

    // Admin Dashboard to Storefront
    const backToStore = document.getElementById("backToStore");

    if (backToStore) {
        backToStore.addEventListener("click", function () {
            window.location.href = "./index.html";
        });
    }

});