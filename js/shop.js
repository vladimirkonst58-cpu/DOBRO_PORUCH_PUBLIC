/* Демонстраційна логіка зоомагазину ДОБРО ПОРУЧ */
(() => {
    const products = [
        {id: 1, name: "Сухий корм для собак", description: "Повсякденне харчування для дорослих собак.", price: 420, emoji: "🥣", category: "food", badge: "Популярне"},
        {id: 2, name: "Іграшка-канат для собак", description: "Для активних ігор та спільного дозвілля.", price: 145, emoji: "🪢", category: "dogs", badge: "Хіт"},
        {id: 3, name: "Корм для котів", description: "Збалансований щоденний раціон.", price: 285, emoji: "🐟", category: "food", badge: ""},
        {id: 4, name: "М'яка лежанка", description: "Затишне місце для відпочинку улюбленця.", price: 590, emoji: "🛏️", category: "home", badge: "Новинка"},
        {id: 5, name: "Іграшка для котів", description: "Для руху, полювання та веселих хвилин.", price: 95, emoji: "🧶", category: "toys", badge: ""},
        {id: 6, name: "Шампунь для тварин", description: "Засіб для регулярного догляду за шерстю.", price: 180, emoji: "🧴", category: "care", badge: ""},
        {id: 7, name: "Поводок для собак", description: "Аксесуар для щоденних прогулянок.", price: 230, emoji: "🦮", category: "dogs", badge: ""},
        {id: 8, name: "Кігтеточка для котів", description: "Місце для природного догляду за кігтями.", price: 360, emoji: "🐾", category: "cats", badge: "Популярне"},
        {id: 9, name: "Миска для тварин", description: "Зручна миска для їжі та води.", price: 125, emoji: "🍽️", category: "home", badge: ""},
        {id: 10, name: "Переноска для котів", description: "Для комфортного перевезення улюбленця.", price: 740, emoji: "🧺", category: "cats", badge: ""},
        {id: 11, name: "М'ячик для собак", description: "Іграшка для прогулянок та активних ігор.", price: 110, emoji: "🎾", category: "toys", badge: ""},
        {id: 12, name: "Щітка для шерсті", description: "Допомагає підтримувати охайний вигляд.", price: 155, emoji: "🪮", category: "care", badge: ""}
    ];

    const state = { category: "all", query: "", sort: "popular", cart: {}, favorites: new Set(), onlyFavorites: false };
    const $ = (id) => document.getElementById(id);
    const grid = $("product-grid");
    const money = (value) => `${value.toLocaleString("uk-UA")} ₴`;

    function renderProducts() {
        let list = products.filter(p => {
            const matchesCategory = state.category === "all" || p.category === state.category ||
                (state.category === "dogs" && p.category === "dogs") ||
                (state.category === "cats" && p.category === "cats");
            const matchesQuery = `${p.name} ${p.description}`.toLowerCase().includes(state.query.toLowerCase());
            const matchesFavorites = !state.onlyFavorites || state.favorites.has(p.id);
            return matchesCategory && matchesQuery && matchesFavorites;
        });

        if (state.sort === "price-low") list.sort((a,b) => a.price - b.price);
        if (state.sort === "price-high") list.sort((a,b) => b.price - a.price);
        if (state.sort === "name") list.sort((a,b) => a.name.localeCompare(b.name, "uk"));

        grid.innerHTML = list.map(p => `
            <article class="product-card">
                <div class="product-visual">
                    ${p.badge ? `<span class="product-badge">${p.badge}</span>` : ""}
                    <button class="product-favorite ${state.favorites.has(p.id) ? "active" : ""}"
                        data-favorite="${p.id}" aria-label="Додати в обране">${state.favorites.has(p.id) ? "♥" : "♡"}</button>
                    <span>${p.emoji}</span>
                </div>
                <div class="product-info">
                    <h3>${p.name}</h3>
                    <p>${p.description}</p>
                    <div class="product-bottom">
                        <span class="product-price">${money(p.price)}</span>
                        <button class="add-cart" data-add="${p.id}">＋ У кошик</button>
                    </div>
                </div>
            </article>
        `).join("");

        $("empty-state").hidden = list.length !== 0;
        $("catalog-status").textContent = `Показано товарів: ${list.length}`;
    }

    function updateCounts() {
        const count = Object.values(state.cart).reduce((sum, qty) => sum + qty, 0);
        $("cart-count").textContent = count;
        document.querySelector(".side-cart-count").textContent = count;
        $("favorites-count").textContent = state.favorites.size;
    }

    function renderCart() {
        const entries = Object.entries(state.cart).filter(([, qty]) => qty > 0);
        const totalCount = entries.reduce((sum, [, qty]) => sum + qty, 0);
        const total = entries.reduce((sum, [id, qty]) => {
            const product = products.find(p => p.id === Number(id));
            return sum + (product ? product.price * qty : 0);
        }, 0);

        $("cart-items").innerHTML = entries.map(([id, qty]) => {
            const p = products.find(item => item.id === Number(id));
            if (!p) return "";
            return `<div class="cart-line">
                <span class="cart-line-emoji">${p.emoji}</span>
                <div><strong>${p.name}</strong><small>${money(p.price)} × ${qty}</small></div>
                <button data-remove="${p.id}" aria-label="Видалити товар">✕</button>
            </div>`;
        }).join("");

        $("cart-empty").style.display = totalCount ? "none" : "block";
        $("cart-total").textContent = money(total);
        $("checkout-button").disabled = totalCount === 0;
        updateCounts();
    }

    function toast(message) {
        const box = $("shop-toast");
        box.textContent = message;
        box.classList.add("show");
        clearTimeout(toast.timer);
        toast.timer = setTimeout(() => box.classList.remove("show"), 2200);
    }

    function openCart() {
        $("cart-drawer").classList.add("open");
        $("shop-overlay").classList.add("open");
        $("cart-drawer").setAttribute("aria-hidden", "false");
    }
    function closeCart() {
        $("cart-drawer").classList.remove("open");
        $("shop-overlay").classList.remove("open");
        $("cart-drawer").setAttribute("aria-hidden", "true");
    }

    function chooseCategory(category) {
        state.category = category;
        state.onlyFavorites = false;
        document.querySelectorAll(".filter-chip").forEach(button =>
            button.classList.toggle("active", button.dataset.category === category));
        renderProducts();
        $("catalog").scrollIntoView({behavior: "smooth"});
    }

    document.addEventListener("click", event => {
        const add = event.target.closest("[data-add]");
        if (add) {
            const id = Number(add.dataset.add);
            state.cart[id] = (state.cart[id] || 0) + 1;
            renderCart();
            toast("Товар додано до кошика");
        }

        const favorite = event.target.closest("[data-favorite]");
        if (favorite) {
            const id = Number(favorite.dataset.favorite);
            state.favorites.has(id) ? state.favorites.delete(id) : state.favorites.add(id);
            renderProducts();
            updateCounts();
            toast(state.favorites.has(id) ? "Додано до обраного" : "Видалено з обраного");
        }

        const remove = event.target.closest("[data-remove]");
        if (remove) {
            delete state.cart[Number(remove.dataset.remove)];
            renderCart();
        }

        const category = event.target.closest("[data-category]");
        if (category) chooseCategory(category.dataset.category);

        const sidebarFilter = event.target.closest("[data-filter-link]");
        if (sidebarFilter) chooseCategory(sidebarFilter.dataset.filterLink);
    });

    $("product-search").addEventListener("input", event => {
        state.query = event.target.value.trim();
        renderProducts();
    });
    $("sort-products").addEventListener("change", event => {
        state.sort = event.target.value;
        renderProducts();
    });
    $("reset-filters").addEventListener("click", () => {
        state.category = "all";
        state.query = "";
        state.onlyFavorites = false;
        $("product-search").value = "";
        document.querySelectorAll(".filter-chip").forEach(b => b.classList.toggle("active", b.dataset.category === "all"));
        renderProducts();
    });

    $("cart-button").addEventListener("click", openCart);
    $("sidebar-cart").addEventListener("click", event => { event.preventDefault(); openCart(); });
    $("close-cart").addEventListener("click", closeCart);
    $("shop-overlay").addEventListener("click", closeCart);

    $("favorites-button").addEventListener("click", () => {
        state.onlyFavorites = !state.onlyFavorites;
        state.category = "all";
        document.querySelectorAll(".filter-chip").forEach(b => b.classList.toggle("active", b.dataset.category === "all"));
        renderProducts();
        $("catalog").scrollIntoView({behavior: "smooth"});
        toast(state.onlyFavorites ? "Показано обрані товари" : "Показано всі товари");
    });

    $("checkout-button").addEventListener("click", () => {
        toast("Оформлення замовлень підключимо на наступному етапі");
    });

    renderProducts();
    renderCart();
})();
