let globalStoreProducts = [
    { id: 1, title: "Fjallraven - Foldsack No. 1 Backpack, Fits 15 Laptops", price: 109.95, description: "Your perfect pack for everyday use", rating: { rate: 3.9 }, image: "https://unsplash.com" },
    { id: 2, title: "Mens Casual Premium Slim Fit T-Shirts", price: 22.30, description: "Slim-fitting style", rating: { rate: 4.1 }, image: "https://unsplash.com" },
    { id: 3, title: "Mens Cotton Jacket - Спортивна Куртка", price: 55.99, description: "Great outerwear jackets", rating: { rate: 4.7 }, image: "https://unsplash.com" },
    { id: 4, title: "Mens Casual Slim Fit - Штани повсякденні", price: 15.99, description: "The color could be slightly different", rating: { rate: 2.1 }, image: "https://unsplash.com" },
    { id: 5, title: "Ноутбук Apple MacBook Pro 16", price: 2499.00, description: "High performance laptop", rating: { rate: 4.9 }, image: "https://unsplash.com" },
    { id: 6, title: "Смартфон Samsung Galaxy S24 Ultra", price: 1199.00, description: "Flagship smartphone", rating: { rate: 4.8 }, image: "https://unsplash.com" },
    { id: 7, title: "Навушники Sony WH-1000XM5", price: 349.99, description: "Noise cancelling headphones", rating: { rate: 4.8 }, image: "https://unsplash.com" },
    { id: 8, title: "Ігровий Монітор LG UltraGear 27", price: 299.50, description: "Gaming monitor 144Hz", rating: { rate: 4.6 }, image: "https://unsplash.com" },
    { id: 9, title: "Ігрова миша Razer DeathAdder Essential", price: 29.99, description: "Ergonomic gaming mouse", rating: { rate: 4.5 }, image: "https://unsplash.com" }
];

let cart = JSON.parse(localStorage.getItem('techshop_cart')) || [];

const orderService = new OrderProcessingService();

const productsGrid = document.querySelector(".products-grid"); 
const cartButton = document.getElementById("openCartBtn"); 
const cartOverlay = document.getElementById("cartOverlay");
const closeBtn = document.getElementById("closeCartBtn");
const cartItemsContainer = document.getElementById("cartItemsContainer");
const cartTotalSum = document.getElementById("cartTotalSum");
const cartCounter = document.querySelector(".cart-counter");
const favoritesZone = document.getElementById("favoritesZone");
const favoritesList = document.getElementById("favoritesList");
const searchInput = document.getElementById('searchInput');
const clearSearchBtn = document.getElementById('clearSearchBtn');
const searchResultCount = document.getElementById('searchResultCount');
const orderForm = document.getElementById('checkoutOrderForm');
const dtoPreviewOutput = document.getElementById('dtoPreviewOutput');
const copyDtoBtn = document.getElementById('copyDtoBtn');
const themeToggleBtn = document.getElementById('themeToggleBtn');
const promoSwiperEl = document.getElementById('promoSwiper');

function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('techshop_theme', theme);
    if (themeToggleBtn) {
        const iconName = theme === 'dark' ? 'sun' : 'moon';
        const label = theme === 'dark' ? 'Світла' : 'Темна';
        themeToggleBtn.innerHTML = `<i data-lucide="${iconName}" class="ui-icon"></i><span>${label}</span>`;
        refreshIcons();
    }
}

const savedTheme = localStorage.getItem('techshop_theme') || 'light';
applyTheme(savedTheme);

if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';
        applyTheme(nextTheme);
    });
}

function saveCartToStorage() {
    localStorage.setItem('techshop_cart', JSON.stringify(cart));
}

function toCartItemSnapshot(product) {
    const { description, rating, ...cleanFields } = product;
    return {
        ...cleanFields,
        quantity: 1
    };
}

function updateCartQuantityImmutable(currentCart, productId, delta) {
    return currentCart
        .map((item) => {
            if (item.id !== productId) {
                return item;
            }
            return {
                ...item,
                quantity: item.quantity + delta
            };
        })
        .filter((item) => item.quantity > 0);
}

function renderProducts(productsToDisplay) {
    if (!productsGrid) return;
    if (!productsToDisplay || productsToDisplay.length === 0) {
        productsGrid.innerHTML = '<p class="no-products" style="grid-column: 1/-1; text-align: center; color: var(--text-muted); font-style: italic;">Товарів не знайдено</p>';
        return;
    }
    productsGrid.innerHTML = productsToDisplay.map((product, index) => `
        <article class="product-card" draggable="true" data-id="${product.id}" data-aos="fade-up" data-aos-delay="${(index % 3) * 80}">
            <img src="${product.image}" alt="${product.title}" draggable="false">
            <h3 title="${product.title}">${product.title}</h3>
            <p class="price">$${product.price}</p>
            <button type="button" class="btn-buy" data-id="${product.id}">
                <i data-lucide="shopping-cart" class="ui-icon"></i>
                <span>Купити</span>
            </button>
        </article>
    `).join("");

    refreshIcons();
    refreshScrollAnimations();
}

document.addEventListener('DOMContentLoaded', () => {
    initPromoSlider();
    initScrollAnimations();
    renderProducts(globalStoreProducts);
    updateCartSummary();
    refreshIcons();
});

if (searchInput) {
    searchInput.addEventListener('input', (event) => {
        const searchQuery = event.target.value.trim().toLowerCase();
        const matchedProducts = globalStoreProducts.filter(product => product.title.toLowerCase().includes(searchQuery));
        
        if (searchQuery.length > 0) {
            searchResultCount.textContent = `Знайдено товарів: ${matchedProducts.length}`;
            if (clearSearchBtn) clearSearchBtn.classList.remove('hidden');
        } else {
            searchResultCount.textContent = '';
            if (clearSearchBtn) clearSearchBtn.classList.add('hidden');
        }
        
        renderProducts(matchedProducts);
    });
}

if (clearSearchBtn) {
    clearSearchBtn.addEventListener('click', () => {
        if (searchInput) searchInput.value = '';
        searchResultCount.textContent = '';
        clearSearchBtn.classList.add('hidden');
        renderProducts(globalStoreProducts);
    });
}

if (promoSwiperEl) {
    promoSwiperEl.addEventListener('click', (event) => {
        const promoBtn = event.target.closest('.btn-promo-buy');
        if (promoBtn) {
            const productId = Number(promoBtn.dataset.productId);
            const product = globalStoreProducts.find(p => p.id === productId);
            if (product) addToCartImmutable(product);
        }
    });
}

if (productsGrid) {
    productsGrid.addEventListener("click", (event) => {
        const buyBtn = event.target.closest(".btn-buy");
        if (buyBtn) {
            const productId = Number(buyBtn.dataset.id);
            const product = globalStoreProducts.find(p => p.id === productId);
            if (product) addToCartImmutable(product);
        }
    });

    productsGrid.addEventListener("dragstart", (event) => {
        const card = event.target.closest(".product-card");
        if (card) {
            event.dataTransfer.setData("text/plain", card.dataset.id);
            card.classList.add("dragging");
        }
    });

    productsGrid.addEventListener("dragend", (event) => {
        const card = event.target.closest(".product-card");
        if (card) card.classList.remove("dragging");
    });
}

if (favoritesZone) {
    favoritesZone.addEventListener("dragover", (event) => {
        event.preventDefault(); 
        favoritesZone.classList.add("drag-over");
    });
    favoritesZone.addEventListener("dragleave", () => {
        favoritesZone.classList.remove("drag-over"); 
    });
    favoritesZone.addEventListener("drop", (event) => {
        event.preventDefault();
        favoritesZone.classList.remove("drag-over");
        const productId = event.dataTransfer.getData("text/plain");
        const product = globalStoreProducts.find(p => p.id === Number(productId));
        if (product && favoritesList) {
            const shortTitle = product.title.length > 20 ? product.title.slice(0, 20) + "..." : product.title;
            favoritesList.innerHTML += `<div class="fav-item" title="${product.title}">${shortTitle}</div>`;
            showToast(`«${shortTitle}» додано в Улюблене`, 'info');
        }
    });
}

function addToCartImmutable(product) {
    const existingItem = cart.find(item => item.id === product.id);
    if (existingItem) {
        cart = updateCartQuantityImmutable(cart, product.id, 1);
    } else {
        cart = [...cart, toCartItemSnapshot(product)];
    }
    saveCartToStorage();
    updateCartSummary();
    showToast(`Товар «${product.title.slice(0, 22)}...» додано до кошика`, 'success');
}

function updateCartSummary() {
    const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
    const subtotalSum = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    if (cartCounter) cartCounter.textContent = totalItems;
    if (cartTotalSum) cartTotalSum.textContent = subtotalSum.toFixed(2);
    return subtotalSum;
}

function validateCheckoutForm(name, phone, email) {
    let isValid = true;
    document.getElementById('nameError').textContent = '';
    document.getElementById('phoneError').textContent = '';
    document.getElementById('emailError').textContent = '';

    const cleanName = (name || '').trim().replace(/\s+/g, ' ');
    const cleanPhone = (phone || '').replace(/[^\d+]/g, '');
    const cleanEmail = (email || '').trim().toLowerCase();

    if (cleanName.split(' ').filter(Boolean).length < 2 || cleanName.length < 5) {
        document.getElementById('nameError').textContent = "Введіть повне ім'я та прізвище (щонайменше 2 слова).";
        isValid = false;
    }
    if (!/^\+?380\d{9}$/.test(cleanPhone)) {
        document.getElementById('phoneError').textContent = "Введіть коректний номер у форматі +380XXXXXXXXX.";
        isValid = false;
    }
    if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(cleanEmail)) {
        document.getElementById('emailError').textContent = "Введіть дійсну поштову адресу (наприклад, user@mail.com).";
        isValid = false;
    }
    return isValid;
}

if (orderForm) {
    orderForm.addEventListener('submit', (event) => {
        event.preventDefault();

        const formData = Object.fromEntries(new FormData(orderForm).entries());

        if (!validateCheckoutForm(formData.client_name, formData.client_phone, formData.client_email)) {
            showToast('Будь ласка, виправте помилки у формі замовлення', 'error');
            return;
        }

        try {
            const orderDTO = orderService.buildOrderDTO(formData, cart);
            const requestConfig = orderService.prepareRequestPayload(orderDTO);
            const formattedJson = JSON.stringify(orderDTO, null, 2);

            console.log('ЛР №18/19 — Заморожений DTO:', orderDTO);
            console.log('ЛР №18/19 — Payload для fetch():', requestConfig);

            if (dtoPreviewOutput) {
                dtoPreviewOutput.textContent = formattedJson;
            }

            const mockServerResponse = {
                success: true,
                status: 201,
                data: {
                    order_id: `ORD-${Date.now()}`,
                    created_at: new Date().toISOString()
                }
            };

            const result = orderService.parseServerResponse(mockServerResponse);

            if (result.success) {
                showToast(result.confirmationMessage, 'success');
                cart = [];
                saveCartToStorage();
                updateCartSummary();
                renderCartItems();
                sessionStorage.removeItem('checkoutDraft');
                orderForm.reset();
                refreshIcons();
            } else {
                showToast(result.error, 'error');
            }
        } catch (error) {
            console.error('Помилка підготовки замовлення:', error.message);
            showToast(error.message, 'error');
        }
    });
}

if (copyDtoBtn) {
    copyDtoBtn.addEventListener('click', () => {
        if (!dtoPreviewOutput) return;
        navigator.clipboard.writeText(dtoPreviewOutput.textContent)
            .then(() => showToast('DTO скопійовано в буфер обміну', 'info'))
            .catch(err => {
                console.error('Помилка копіювання:', err);
                showToast('Не вдалося скопіювати DTO', 'error');
            });
    });
}

if (cartButton) {
    cartButton.addEventListener("click", () => {
        if (cartOverlay) cartOverlay.classList.remove("hidden");
        renderCartItems();
    });
}

if (closeBtn) {
    closeBtn.addEventListener("click", () => {
        if (cartOverlay) cartOverlay.classList.add("hidden");
    });
}

if (cartOverlay) {
    cartOverlay.addEventListener("click", (event) => {
        if (event.target === cartOverlay) cartOverlay.classList.add("hidden");
    });
}

function renderCartItems() {
    if (!cartItemsContainer) return;
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = "<p class='empty-message'>Кошик порожній.</p>";
        if (cartTotalSum) cartTotalSum.textContent = "0";
        return;
    }
    cartItemsContainer.innerHTML = cart.map(item => `
        <div class="cart-item">
            <span class="cart-item-title">${item.title}</span>
            <span class="cart-item-price">$${item.price} x ${item.quantity}</span>
            <div class="cart-item-actions">
                <button type="button" class="btn-qty-minus" data-id="${item.id}">-</button>
                <button type="button" class="btn-qty-plus" data-id="${item.id}">+</button>
                <button type="button" class="btn-remove-item" data-id="${item.id}" title="Видалити">
                    <i data-lucide="trash-2" class="ui-icon"></i>
                </button>
            </div>
        </div>
    `).join("");
    updateCartSummary();
    refreshIcons();
}

if (cartItemsContainer) {
    cartItemsContainer.addEventListener("click", (event) => {
        const btn = event.target.closest("button");
        if (!btn) return;
        const productId = Number(btn.dataset.id);
        if (!productId) return;

        if (btn.classList.contains("btn-qty-minus")) {
            cart = updateCartQuantityImmutable(cart, productId, -1);
        } else if (btn.classList.contains("btn-qty-plus")) {
            cart = updateCartQuantityImmutable(cart, productId, 1);
        } else if (btn.classList.contains("btn-remove-item")) {
            cart = cart.filter(item => item.id !== productId);
            showToast('Товар видалено з кошика', 'info');
        } else {
            return;
        }

        saveCartToStorage();
        renderCartItems();
    });
}
