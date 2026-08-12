// Application Controller — Mr. Glass E-Commerce

// Catálogo, reels e configurações vêm do Painel Admin (js/store.js), com
// products.js como padrão de fábrica.
let PRODUCTS = Store.getProducts();
let REELS = Store.getActiveReels();
let SETTINGS = Store.getSettings();

// Global State
let cart = loadCart();
let activeCategory = 'all';
let activeSize = 'all';
let activeReelCategory = 'all';
let searchQuery = '';
let paymentMode = localStorage.getItem('mrglass_payment_mode') || 'integral';
let isAgeVerified = localStorage.getItem('mrglass_age_verified') === 'true';

// Variante e quantidade escolhidas em cada card (estado de tela, não persistido)
const selections = {};

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

document.addEventListener('DOMContentLoaded', () => {
    hydrateIcons();
    initSelections();
    initAgeGate();
    initHeaderScroll();
    renderAnnouncements();
    renderFilters();
    renderProducts();
    renderReels();
    renderReviews();
    updateCartUI();
    initEventListeners();
    initAccordion();
    initLiveStoreUpdates();
    initCardTilt();
    initSocialProof();
});

// ==========================================================================
//  Motor de Preços — tabela por quantidade e desconto gradativo
// ==========================================================================

function getTiers(product, length) {
    return product.priceTiers[length] || product.priceTiers[product.lengths[0]];
}

// A primeira faixa define o pedido mínimo do produto
function getMinQty(product, length) {
    return getTiers(product, length)[0].minQty;
}

// Faixa vigente para a quantidade informada (a maior faixa já atingida)
function resolveTier(product, length, quantity) {
    const tiers = getTiers(product, length);
    let current = tiers[0];
    tiers.forEach(tier => {
        if (quantity >= tier.minQty) current = tier;
    });
    return current;
}

function getUnitPrice(product, length, quantity) {
    return resolveTier(product, length, quantity).unitPrice;
}

function resolveDiscountRate(subtotal) {
    let rate = 0;
    VOLUME_DISCOUNTS.forEach(tier => {
        if (subtotal >= tier.min) rate = tier.rate;
    });
    return rate;
}

// Progresso entre a faixa de desconto atual e a próxima
function getDiscountProgress(subtotal) {
    let current = null;
    VOLUME_DISCOUNTS.forEach(tier => {
        if (subtotal >= tier.min) current = tier;
    });

    const next = VOLUME_DISCOUNTS.find(tier => tier.min > subtotal) || null;
    if (!next) return { current, next: null, percent: 100, remaining: 0 };

    const floor = current ? current.min : 0;
    const percent = Math.max(0, Math.min(100, ((subtotal - floor) / (next.min - floor)) * 100));

    return { current, next, percent, remaining: next.min - subtotal };
}

function formatBRL(value) {
    return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function formatPercent(rate) {
    return `${Math.round(rate * 100)}%`;
}

function variantKey(productId, length, diameter, mouthpiece) {
    return `${productId}|${length}|${diameter}|${mouthpiece}`;
}

function variantLabel(variant) {
    return `${variant.length} · ${variant.diameter} · ${variant.mouthpiece}`;
}

// ==========================================================================
//  Chrome da página
// ==========================================================================

function initAgeGate() {
    const modal = document.getElementById('ageGateModal');
    if (!isAgeVerified) modal.classList.add('active');

    document.getElementById('btnAgeVerifyYes').addEventListener('click', () => {
        localStorage.setItem('mrglass_age_verified', 'true');
        isAgeVerified = true;
        modal.classList.remove('active');
        showToast('Bem-vindo à Mr. Glass. Idade confirmada.', 'success');
    });

    document.getElementById('btnAgeVerifyNo').addEventListener('click', () => {
        alert('Desculpe, você precisa ter 18 anos ou mais para acessar esta loja.');
        window.location.href = 'https://www.google.com';
    });
}

function initHeaderScroll() {
    const header = document.querySelector('.header');
    window.addEventListener('scroll', () => {
        header.classList.toggle('scrolled', window.scrollY > 20);
    });
}

function renderAnnouncements() {
    const bar = document.getElementById('announcementBar');
    if (!bar) return;

    const items = (SETTINGS.announcements || []).filter(text => String(text).trim());
    const glyphs = ['flame', 'qr-code', 'package'];

    bar.innerHTML = items
        .map((text, i) => `<span style="display:inline-flex;align-items:center;gap:0.375rem">${icon(glyphs[i % glyphs.length], 'icon-sm')}${text}</span>`)
        .join('<span class="sep">·</span>');

    bar.hidden = items.length === 0;
}

// Filtros montados a partir do catálogo, para acompanharem o que o admin cadastra
function renderFilters() {
    const sizes = [...new Set(PRODUCTS.flatMap(p => p.diameters))]
        .sort((a, b) => parseInt(a, 10) - parseInt(b, 10));

    const usedCategories = PRODUCT_CATEGORIES.filter(c => PRODUCTS.some(p => p.category === c.id));

    const sizeRow = document.getElementById('sizeFilters');
    sizeRow.querySelectorAll('.toggle-item').forEach(el => el.remove());
    sizeRow.insertAdjacentHTML('beforeend',
        [{ id: 'all', label: 'Todos' }, ...sizes.map(s => ({ id: s, label: s }))]
            .map(s => `<button class="toggle-item size-filter-btn" data-size="${s.id}" data-state="${activeSize === s.id ? 'on' : 'off'}">${s.label}</button>`)
            .join('')
    );

    const catRow = document.getElementById('categoryFilters');
    catRow.querySelectorAll('.toggle-item').forEach(el => el.remove());
    catRow.insertAdjacentHTML('beforeend',
        [{ id: 'all', label: 'Todas' }, ...usedCategories]
            .map(c => `<button class="toggle-item cat-filter-btn" data-cat="${c.id}" data-state="${activeCategory === c.id ? 'on' : 'off'}">${c.label}</button>`)
            .join('')
    );
}

function initEventListeners() {
    document.getElementById('categoryFilters').addEventListener('click', (e) => {
        const btn = e.target.closest('.cat-filter-btn');
        if (!btn) return;
        activeCategory = btn.dataset.cat;
        renderFilters();
        renderProducts();
    });

    document.getElementById('sizeFilters').addEventListener('click', (e) => {
        const btn = e.target.closest('.size-filter-btn');
        if (!btn) return;
        activeSize = btn.dataset.size;
        renderFilters();
        renderProducts();
    });

    document.getElementById('searchInput').addEventListener('input', (e) => {
        searchQuery = e.target.value.toLowerCase().trim();
        renderProducts();
    });

    document.getElementById('cartTrigger').addEventListener('click', openCart);
    document.getElementById('closeCartBtn').addEventListener('click', closeCart);
    document.getElementById('cartOverlay').addEventListener('click', closeCart);
    document.getElementById('checkoutBtn').addEventListener('click', handleWhatsAppCheckout);

    initCatalogEvents();
    initCartEvents();
    initPaymentEvents();
    initReelEvents();

    document.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape') return;
        if (document.getElementById('reelModal').classList.contains('active')) closeReelModal();
        else if (document.getElementById('cartDrawer').classList.contains('active')) closeCart();
    });
}

function openCart() {
    document.getElementById('cartDrawer').classList.add('active');
    document.getElementById('cartOverlay').classList.add('active');
}

function closeCart() {
    document.getElementById('cartDrawer').classList.remove('active');
    document.getElementById('cartOverlay').classList.remove('active');
}

function initAccordion() {
    const accordion = document.getElementById('cleaningAccordion');
    if (!accordion) return;

    accordion.addEventListener('click', (e) => {
        const trigger = e.target.closest('.accordion-trigger');
        if (!trigger) return;

        const item = trigger.closest('.accordion-item');
        const isOpen = item.dataset.state === 'open';

        // Um painel aberto por vez, como o Accordion type="single" do Shadcn
        accordion.querySelectorAll('.accordion-item').forEach(i => { i.dataset.state = 'closed'; });
        item.dataset.state = isOpen ? 'closed' : 'open';
    });
}

function initLiveStoreUpdates() {
    window.addEventListener('storage', (e) => {
        const watched = [STORE_KEYS.catalog, STORE_KEYS.reels, STORE_KEYS.settings];
        if (!watched.includes(e.key)) return;

        PRODUCTS = Store.getProducts();
        REELS = Store.getActiveReels();
        SETTINGS = Store.getSettings();

        // Descarta do carrinho itens de produtos que o admin removeu
        cart = cart.filter(item => PRODUCTS.some(p => p.id === item.productId));
        saveCart();

        initSelections();
        renderAnnouncements();
        renderFilters();
        renderProducts();
        renderReels();
        updateCartUI();
        showToast('Catálogo atualizado pelo Painel Admin.', 'success');
    });
}

// ==========================================================================
//  Catálogo
// ==========================================================================

function initSelections() {
    PRODUCTS.forEach(product => {
        const length = product.lengths[0];
        selections[product.id] = {
            length,
            diameter: product.diameters[0],
            mouthpiece: product.mouthpieces[0],
            quantity: getMinQty(product, length)
        };
    });
}

function setQuantity(product, value) {
    const state = selections[product.id];
    const min = getMinQty(product, state.length);
    state.quantity = Number.isFinite(value) ? Math.max(min, Math.floor(value)) : min;
}

function renderProducts() {
    const grid = document.getElementById('productsGrid');
    if (!grid) return;

    const filtered = PRODUCTS.filter(p => {
        const matchesCategory = activeCategory === 'all' || p.category === activeCategory;
        const matchesSize = activeSize === 'all' || p.diameters.includes(activeSize);
        const matchesSearch = p.name.toLowerCase().includes(searchQuery)
            || p.description.toLowerCase().includes(searchQuery);
        return matchesCategory && matchesSize && matchesSearch;
    });

    if (filtered.length === 0) {
        grid.innerHTML = `
            <div class="empty-state">
                ${icon('search')}
                <h3>Nenhum modelo encontrado</h3>
                <p>Tente outro diâmetro, outra linha ou limpe a busca.</p>
            </div>
        `;
        return;
    }

    grid.innerHTML = filtered.map(renderProductCard).join('');
}

function renderProductCard(product) {
    const state = selections[product.id];
    const min = getMinQty(product, state.length);
    const soldOut = product.status === 'esgotado';

    return `
        <article class="product-card${soldOut ? ' sold-out' : ''}" id="card-${product.id}" data-product="${product.id}">
            <div class="product-image-area">
                <img src="${product.image}" alt="${product.name}" loading="lazy">
                ${soldOut
                    ? `<span class="badge badge-muted product-badge">Esgotado</span>`
                    : product.badge ? `<span class="badge badge-outline product-badge">${product.badge}</span>` : ''}
                <span class="badge badge-outline product-variant-pill" data-role="variant-pill">${variantLabel(state)}</span>
            </div>

            <div class="product-info">
                <div class="product-rating">
                    ${icon('star')}
                    <span>${product.rating.toFixed(1)}</span>
                    <span>·</span>
                    <span>${product.reviewsCount} avaliações</span>
                </div>

                <h3 class="product-title">${product.name}</h3>
                <p class="product-desc">${product.description}</p>

                <div class="variant-selectors">
                    ${renderOptionGroup(product, 'length', 'Comprimento', 'ruler', product.lengths)}
                    ${renderOptionGroup(product, 'diameter', 'Diâmetro', 'circle-dot', product.diameters)}
                    ${renderOptionGroup(product, 'mouthpiece', 'Tipo de bocal', 'glass-water', product.mouthpieces)}
                </div>

                <div class="tier-block">
                    <div class="tier-block-title">
                        <span>Preço por volume</span>
                        ${min > 1 ? `<span>Mínimo ${min} un.</span>` : ''}
                    </div>
                    <div class="tier-table" data-role="tier-table">${renderTierTable(product, state)}</div>
                </div>

                <div class="product-footer">
                    <div class="qty-control">
                        <button class="qty-btn" data-action="qty-dec" aria-label="Diminuir quantidade">${icon('minus', 'icon-sm')}</button>
                        <input class="qty-input" type="number" inputmode="numeric" min="${min}"
                               step="${product.qtyStep}" value="${state.quantity}" data-role="qty-input"
                               aria-label="Quantidade">
                        <button class="qty-btn" data-action="qty-inc" aria-label="Aumentar quantidade">${icon('plus', 'icon-sm')}</button>
                    </div>
                    <div class="price-tag" data-role="price-tag">${renderPriceTag(product, state)}</div>
                </div>

                <button class="btn btn-default btn-block btn-add-variant" data-action="add-to-cart" ${soldOut ? 'disabled' : ''}>
                    ${icon(soldOut ? 'ban' : 'plus')}
                    ${soldOut ? 'Produto esgotado' : 'Adicionar ao pedido'}
                </button>
            </div>
        </article>
    `;
}

function renderOptionGroup(product, key, label, glyph, values) {
    const state = selections[product.id];

    return `
        <div class="variant-group">
            <span class="variant-label">${icon(glyph)}${label}</span>
            <div class="toggle-group">
                ${values.map(value => `
                    <button class="toggle-item variant-btn" data-action="select" data-key="${key}"
                            data-value="${value}" data-state="${state[key] === value ? 'on' : 'off'}">${value}</button>
                `).join('')}
            </div>
        </div>
    `;
}

function renderTierTable(product, state) {
    const tiers = getTiers(product, state.length);
    const active = resolveTier(product, state.length, state.quantity);

    return `
        <div class="tier-row tier-head">
            <span>Quantidade</span>
            <span>Valor unitário</span>
        </div>
        ${tiers.map((tier, i) => {
            const next = tiers[i + 1];
            const range = next ? `${tier.minQty} a ${next.minQty - 1} un.` : `${tier.minQty}+ un.`;
            return `
                <div class="tier-row${tier === active ? ' active' : ''}">
                    <span>${range}</span>
                    <span>${formatBRL(tier.unitPrice)}</span>
                </div>
            `;
        }).join('')}
    `;
}

function renderPriceTag(product, state) {
    const basePrice = getTiers(product, state.length)[0].unitPrice;
    const unitPrice = getUnitPrice(product, state.length, state.quantity);

    return `
        ${unitPrice < basePrice ? `<span class="old-price">${formatBRL(basePrice)}</span>` : ''}
        <span class="current-price">${formatBRL(unitPrice)}<small>/un.</small></span>
        <span class="line-total">${state.quantity} un. = ${formatBRL(unitPrice * state.quantity)}</span>
    `;
}

// Atualiza só as partes dinâmicas do card. syncInput fica falso enquanto o
// comprador digita, para não reescrever o campo embaixo do cursor.
function refreshCard(productId, syncInput = true) {
    const product = PRODUCTS.find(p => p.id === productId);
    const card = document.getElementById(`card-${productId}`);
    if (!product || !card) return;

    const state = selections[productId];
    const min = getMinQty(product, state.length);

    card.querySelectorAll('.variant-btn').forEach(btn => {
        btn.dataset.state = state[btn.dataset.key] === btn.dataset.value ? 'on' : 'off';
    });

    card.querySelector('[data-role="variant-pill"]').textContent = variantLabel(state);
    card.querySelector('[data-role="tier-table"]').innerHTML = renderTierTable(product, state);
    card.querySelector('[data-role="price-tag"]').innerHTML = renderPriceTag(product, state);

    const input = card.querySelector('[data-role="qty-input"]');
    input.min = min;
    if (syncInput) input.value = state.quantity;
}

function initCatalogEvents() {
    const grid = document.getElementById('productsGrid');

    grid.addEventListener('click', (e) => {
        const trigger = e.target.closest('[data-action]');
        if (!trigger) return;

        const productId = trigger.closest('[data-product]').dataset.product;
        const product = PRODUCTS.find(p => p.id === productId);
        const state = selections[productId];

        switch (trigger.dataset.action) {
            case 'select':
                state[trigger.dataset.key] = trigger.dataset.value;
                // Trocar de comprimento pode mudar o pedido mínimo
                setQuantity(product, state.quantity);
                refreshCard(productId);
                break;
            case 'qty-dec':
                setQuantity(product, state.quantity - product.qtyStep);
                refreshCard(productId);
                break;
            case 'qty-inc':
                setQuantity(product, state.quantity + product.qtyStep);
                refreshCard(productId);
                break;
            case 'add-to-cart':
                addToCart(productId);
                break;
        }
    });

    // Enquanto digita: destaca a faixa sem mexer no campo
    grid.addEventListener('input', (e) => {
        if (e.target.dataset.role !== 'qty-input') return;

        const productId = e.target.closest('[data-product]').dataset.product;
        const product = PRODUCTS.find(p => p.id === productId);
        const typed = parseInt(e.target.value, 10);
        if (!Number.isFinite(typed) || typed < getMinQty(product, selections[productId].length)) return;

        selections[productId].quantity = typed;
        refreshCard(productId, false);
    });

    // Ao sair do campo: normaliza para o mínimo permitido
    grid.addEventListener('change', (e) => {
        if (e.target.dataset.role !== 'qty-input') return;

        const productId = e.target.closest('[data-product]').dataset.product;
        const product = PRODUCTS.find(p => p.id === productId);
        setQuantity(product, parseInt(e.target.value, 10));
        refreshCard(productId);
    });
}

// ==========================================================================
//  Carrinho
// ==========================================================================

function loadCart() {
    const stored = JSON.parse(localStorage.getItem('mrglass_cart')) || [];
    // Descarta itens salvos por versões anteriores do catálogo
    return stored.filter(item => item.key && PRODUCTS.some(p => p.id === item.productId));
}

function saveCart() {
    localStorage.setItem('mrglass_cart', JSON.stringify(cart));
}

function addToCart(productId) {
    const product = PRODUCTS.find(p => p.id === productId);
    if (!product) return;

    if (product.status === 'esgotado') {
        showToast(`"${product.name}" está esgotado no momento.`, 'warning');
        return;
    }

    const state = selections[productId];
    const key = variantKey(productId, state.length, state.diameter, state.mouthpiece);
    const existing = cart.find(item => item.key === key);

    if (existing) {
        existing.quantity += state.quantity;
    } else {
        cart.push({
            key,
            productId,
            name: product.name,
            length: state.length,
            diameter: state.diameter,
            mouthpiece: state.mouthpiece,
            image: product.image,
            quantity: state.quantity
        });
    }

    saveCart();
    updateCartUI();
    showToast(`${state.quantity} un. de "${product.name}" no pedido.`, 'success');
}

function updateCartQuantity(key, direction) {
    const index = cart.findIndex(item => item.key === key);
    if (index === -1) return;

    const item = cart[index];
    const product = PRODUCTS.find(p => p.id === item.productId);
    const min = getMinQty(product, item.length);
    const next = item.quantity + (product.qtyStep * direction);

    if (next < min) {
        removeCartItem(key, `Pedido mínimo deste modelo é de ${min} un.`);
        return;
    }

    item.quantity = next;
    saveCart();
    updateCartUI();
}

function removeCartItem(key, reason) {
    const index = cart.findIndex(item => item.key === key);
    if (index === -1) return;

    const [removed] = cart.splice(index, 1);
    saveCart();
    updateCartUI();
    showToast(`"${removed.name}" removido. ${reason || ''}`.trim());
}

// Recalcula tudo a partir da tabela oficial — nenhum preço fica gravado
function getCartTotals() {
    let subtotal = 0;
    let units = 0;

    const lines = cart.map(item => {
        const product = PRODUCTS.find(p => p.id === item.productId);
        const unitPrice = getUnitPrice(product, item.length, item.quantity);
        const lineTotal = unitPrice * item.quantity;

        subtotal += lineTotal;
        units += item.quantity;

        return { item, product, unitPrice, lineTotal };
    });

    const discountRate = resolveDiscountRate(subtotal);
    const discountValue = subtotal * discountRate;

    return { lines, units, subtotal, discountRate, discountValue, total: subtotal - discountValue };
}

function updateCartUI() {
    const totals = getCartTotals();

    document.getElementById('cartBadge').textContent = totals.units;
    document.getElementById('cartCountHeader').textContent = totals.units;

    renderDiscountProgress(totals.subtotal);
    renderCartBody(totals);
    renderCartSummary(totals);
    renderPaymentModes(totals);
}

function renderDiscountProgress(subtotal) {
    const { current, next, percent, remaining } = getDiscountProgress(subtotal);
    const text = document.getElementById('discountProgressText');

    document.getElementById('progressFill').style.width = `${percent}%`;

    if (!next) {
        text.innerHTML = `${icon('trophy', 'icon-sm')}<span>Desconto máximo de <strong>${formatPercent(current.rate)}</strong> aplicado</span>`;
        return;
    }

    const active = current ? `<strong>${formatPercent(current.rate)} OFF</strong> ativo · ` : '';
    text.innerHTML = `${icon('percent', 'icon-sm')}<span>${active}Faltam <strong>${formatBRL(remaining)}</strong> para <strong>${formatPercent(next.rate)} OFF</strong></span>`;
}

function renderCartBody(totals) {
    const cartBody = document.getElementById('cartBody');

    if (cart.length === 0) {
        cartBody.innerHTML = `
            <div class="cart-empty">
                ${icon('shopping-bag')}
                <p>Seu pedido está vazio</p>
                <span>Escolha modelo, bitola e bocal no catálogo.</span>
            </div>
        `;
        return;
    }

    cartBody.innerHTML = totals.lines.map(({ item, unitPrice, lineTotal }) => `
        <div class="cart-item">
            <img src="${item.image}" alt="" class="cart-item-img">
            <div class="cart-item-details">
                <div class="cart-item-title">${item.name}</div>
                <div class="cart-item-variant">${variantLabel(item)}</div>
                <div class="cart-item-price">${formatBRL(unitPrice)}/un. · <strong>${formatBRL(lineTotal)}</strong></div>
                <div class="cart-item-qty-row">
                    <div class="cart-item-qty">
                        <button class="qty-btn" data-cart-action="dec" data-key="${item.key}" aria-label="Diminuir">${icon('minus', 'icon-sm')}</button>
                        <span>${item.quantity} un.</span>
                        <button class="qty-btn" data-cart-action="inc" data-key="${item.key}" aria-label="Aumentar">${icon('plus', 'icon-sm')}</button>
                    </div>
                    <button class="btn btn-ghost btn-icon-sm" data-cart-action="remove" data-key="${item.key}" aria-label="Remover item">
                        ${icon('trash-2', 'icon-sm')}
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

function renderCartSummary(totals) {
    const discountLine = document.getElementById('cartDiscountLine');

    animateValue(document.getElementById('cartUnits'), totals.units, v => `${Math.round(v)} un.`);
    animateValue(document.getElementById('cartSubtotal'), totals.subtotal, formatBRL);
    animateValue(document.getElementById('cartTotal'), totals.total, formatBRL);

    if (totals.discountRate > 0) {
        const wasHidden = discountLine.hidden;
        discountLine.hidden = false;

        document.getElementById('cartDiscountLabel').textContent = `Desconto gradativo (${formatPercent(totals.discountRate)})`;
        animateValue(document.getElementById('cartDiscount'), totals.discountValue, v => `− ${formatBRL(v)}`);

        // Sinaliza quando uma nova faixa é desbloqueada
        if (wasHidden && !reducedMotion) {
            discountLine.classList.remove('unlocked');
            void discountLine.offsetWidth;
            discountLine.classList.add('unlocked');
        }
    } else {
        discountLine.hidden = true;
        document.getElementById('cartDiscount').dataset.value = 0;
    }
}

function initCartEvents() {
    document.getElementById('cartBody').addEventListener('click', (e) => {
        const trigger = e.target.closest('[data-cart-action]');
        if (!trigger) return;

        const key = trigger.dataset.key;
        switch (trigger.dataset.cartAction) {
            case 'inc': updateCartQuantity(key, 1); break;
            case 'dec': updateCartQuantity(key, -1); break;
            case 'remove': removeCartItem(key); break;
        }
    });
}

// ==========================================================================
//  Checkout
// ==========================================================================

function initPaymentEvents() {
    document.querySelectorAll('.payment-mode-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            paymentMode = btn.dataset.payment;
            localStorage.setItem('mrglass_payment_mode', paymentMode);
            renderPaymentModes(getCartTotals());
        });
    });
}

function renderPaymentModes(totals) {
    document.querySelectorAll('.payment-mode-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.payment === paymentMode);
    });

    const detail = document.getElementById('paymentSplitDetail');
    const mode = PAYMENT_MODES[paymentMode];

    if (mode.installments.length < 2 || totals.total <= 0) {
        detail.hidden = true;
        detail.innerHTML = '';
        return;
    }

    detail.hidden = false;
    detail.innerHTML = mode.installments.map(parcel => `
        <div class="payment-split-line">
            <span>${parcel.label}</span>
            <strong>${formatBRL(totals.total * parcel.share)}</strong>
        </div>
    `).join('');
}

function handleWhatsAppCheckout() {
    if (cart.length === 0) {
        showToast('Adicione ao menos um modelo antes de finalizar.', 'warning');
        openCart();
        return;
    }

    const totals = getCartTotals();
    const mode = PAYMENT_MODES[paymentMode];

    let msg = `*NOVO PEDIDO — MR. GLASS*\n\n*ITENS SOLICITADOS:*\n`;

    totals.lines.forEach(({ item, unitPrice, lineTotal }) => {
        msg += `• ${item.quantity} un. — ${item.name}\n`;
        msg += `  ${item.length} / ${item.diameter} / bocal ${item.mouthpiece}\n`;
        msg += `  ${formatBRL(unitPrice)} un. = ${formatBRL(lineTotal)}\n`;
    });

    msg += `\n*RESUMO DO PEDIDO:*\n`;
    msg += `Total de peças: ${totals.units} un.\n`;
    msg += `Subtotal: ${formatBRL(totals.subtotal)}\n`;

    if (totals.discountRate > 0) {
        msg += `Desconto gradativo (${formatPercent(totals.discountRate)}): − ${formatBRL(totals.discountValue)}\n`;
    }

    msg += `*Total: ${formatBRL(totals.total)}*\n\n`;
    msg += `*PAGAMENTO — ${mode.label}*\n`;

    mode.installments.forEach(parcel => {
        msg += `• ${parcel.label}: ${formatBRL(totals.total * parcel.share)}\n`;
    });

    if (paymentMode === 'integral' && SETTINGS.pixKey) {
        msg += `Chave PIX: ${SETTINGS.pixKey}\n`;
    }

    msg += `\n${SETTINGS.shipping}.\n${SETTINGS.dispatch}.\n\n`;
    msg += `Olá! Gostaria de fechar este pedido. Pode confirmar as cores disponíveis e o prazo de produção?`;

    window.open(`https://wa.me/${SETTINGS.whatsapp}?text=${encodeURIComponent(msg)}`, '_blank');
}

// ==========================================================================
//  MrGlass TV — Reels
// ==========================================================================

function reelCategory(id) {
    return REEL_CATEGORIES.find(c => c.id === id) || REEL_CATEGORIES[0];
}

function renderReels() {
    const track = document.getElementById('reelsTrack');
    const filters = document.getElementById('reelFilters');
    const section = document.getElementById('mrglass-tv');
    if (!track) return;

    if (REELS.length === 0) {
        section.hidden = true;
        return;
    }
    section.hidden = false;

    // Só mostra filtros de categorias que têm reel publicado
    const used = REEL_CATEGORIES.filter(c => REELS.some(r => r.category === c.id));
    filters.innerHTML = [{ id: 'all', label: 'Todos' }, ...used].map(c => `
        <button class="toggle-item reel-filter-btn" data-reel-cat="${c.id}"
                data-state="${activeReelCategory === c.id ? 'on' : 'off'}">${c.label}</button>
    `).join('');

    const visible = REELS.filter(r => activeReelCategory === 'all' || r.category === activeReelCategory);
    track.innerHTML = visible.map(renderReelCard).join('');
}

function renderReelCard(reel) {
    const category = reelCategory(reel.category);
    const video = resolveVideo(reel.url);
    const poster = reel.thumbnail || video.poster;

    // Sem capa e sem thumbnail automática: MP4 vira sua própria prévia,
    // o resto cai num fundo com o ícone de claquete.
    let media;
    if (poster) {
        media = `<img src="${poster}" alt="${reel.title}" loading="lazy">`;
    } else if (video.kind === 'video') {
        media = `<video src="${video.embedUrl}#t=0.5" muted playsinline preload="metadata"></video>`;
    } else {
        media = `<div class="reel-placeholder">${icon('clapperboard')}</div>`;
    }

    return `
        <button type="button" class="reel-card" data-reel="${reel.id}" style="--reel-accent: ${category.color}">
            <div class="reel-thumb">
                ${media}
                <span class="reel-play">${icon('play')}</span>
                <span class="badge badge-outline reel-category">${category.label}</span>
            </div>
            <div class="reel-info">
                <strong>${reel.title}</strong>
                <small>${reel.description}</small>
            </div>
        </button>
    `;
}

function openReelModal(reelId) {
    const reel = REELS.find(r => r.id === reelId);
    if (!reel) return;

    const category = reelCategory(reel.category);
    const video = resolveVideo(reel.url);
    const stage = document.getElementById('reelStage');
    const dialog = document.getElementById('reelModal');

    dialog.querySelector('.dialog-content').style.setProperty('--reel-accent', category.color);

    if (video.kind === 'youtube' || video.kind === 'instagram') {
        stage.innerHTML = `<iframe src="${video.embedUrl}" title="${reel.title}"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowfullscreen></iframe>`;
    } else if (video.kind === 'video') {
        stage.innerHTML = `<video src="${video.embedUrl}" controls autoplay playsinline poster="${reel.thumbnail}"></video>`;
    } else {
        stage.innerHTML = `
            <div class="reel-fallback">
                ${icon('clapperboard', 'icon-xl')}
                <p>${video.kind === 'link'
                    ? 'Este link não pode ser exibido aqui dentro.'
                    : 'Vídeo ainda não cadastrado para este Reel.'}</p>
                ${video.kind === 'link'
                    ? `<a href="${video.embedUrl}" target="_blank" rel="noopener" class="btn btn-outline btn-sm">${icon('external-link', 'icon-sm')}Abrir em nova aba</a>`
                    : ''}
            </div>`;
    }

    const categoryBadge = document.getElementById('reelModalCategory');
    categoryBadge.textContent = category.label;
    categoryBadge.style.setProperty('--reel-accent', category.color);

    document.getElementById('reelModalTitle').textContent = reel.title;
    document.getElementById('reelModalDescription').textContent = reel.description;

    const cta = document.getElementById('reelProductBtn');
    const product = PRODUCTS.find(p => p.id === reel.productId);

    cta.hidden = !product;
    cta.onclick = product ? () => goToProduct(product.id) : null;

    dialog.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeReelModal() {
    // Zerar o palco interrompe o áudio do iframe/vídeo
    document.getElementById('reelStage').innerHTML = '';
    document.getElementById('reelModal').classList.remove('active');
    document.body.style.overflow = '';
}

function goToProduct(productId) {
    closeReelModal();

    // Limpa filtros que possam estar escondendo o produto do vídeo
    activeCategory = 'all';
    activeSize = 'all';
    searchQuery = '';
    document.getElementById('searchInput').value = '';
    renderFilters();
    renderProducts();

    const card = document.getElementById(`card-${productId}`);
    if (!card) return;

    card.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'center' });
    card.classList.add('highlight');
    setTimeout(() => card.classList.remove('highlight'), 2200);
}

function initReelEvents() {
    const track = document.getElementById('reelsTrack');
    if (!track) return;

    track.addEventListener('click', (e) => {
        const card = e.target.closest('[data-reel]');
        if (card) openReelModal(card.dataset.reel);
    });

    document.getElementById('reelFilters').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-reel-cat]');
        if (!btn) return;
        activeReelCategory = btn.dataset.reelCat;
        renderReels();
    });

    document.getElementById('reelCloseBtn').addEventListener('click', closeReelModal);
    document.getElementById('reelModal').addEventListener('click', (e) => {
        if (e.target.id === 'reelModal') closeReelModal();
    });
}

// ==========================================================================
//  Elementos vivos — tilt 3D, números animados e prova social
// ==========================================================================

// Inclina levemente o card seguindo o mouse. Desligado se o usuário pediu
// menos movimento ou se o ponteiro não é preciso (telas de toque).
function initCardTilt() {
    const grid = document.getElementById('productsGrid');
    if (!grid || reducedMotion || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    const MAX_TILT = 3.5;

    grid.addEventListener('mousemove', (e) => {
        const card = e.target.closest('.product-card');
        if (!card) return;

        const box = card.getBoundingClientRect();
        const px = (e.clientX - box.left) / box.width - 0.5;
        const py = (e.clientY - box.top) / box.height - 0.5;

        card.style.setProperty('--tilt-x', `${(-py * MAX_TILT).toFixed(2)}deg`);
        card.style.setProperty('--tilt-y', `${(px * MAX_TILT).toFixed(2)}deg`);
        card.style.setProperty('--shine-x', `${((px + 0.5) * 100).toFixed(1)}%`);
        card.style.setProperty('--shine-y', `${((py + 0.5) * 100).toFixed(1)}%`);
        card.classList.add('tilting');
    });

    grid.addEventListener('mouseout', (e) => {
        const card = e.target.closest('.product-card');
        if (card && !card.contains(e.relatedTarget)) {
            card.classList.remove('tilting');
            card.style.removeProperty('--tilt-x');
            card.style.removeProperty('--tilt-y');
        }
    });
}

// Interpola o valor exibido em vez de trocar o número de uma vez
function animateValue(element, to, format) {
    const from = Number(element.dataset.value || 0);
    element.dataset.value = to;

    if (reducedMotion || Math.abs(to - from) < 0.01) {
        element.textContent = format(to);
        return;
    }

    cancelAnimationFrame(Number(element.dataset.frame));

    const DURATION = 420;
    const start = performance.now();

    const step = (now) => {
        const progress = Math.min(1, (now - start) / DURATION);
        const eased = 1 - Math.pow(1 - progress, 3);

        element.textContent = format(from + (to - from) * eased);
        if (progress < 1) element.dataset.frame = requestAnimationFrame(step);
    };

    element.dataset.frame = requestAnimationFrame(step);
}

function initSocialProof() {
    const config = SETTINGS.socialProof;
    const container = document.getElementById('socialProofContainer');

    if (!container || !config || !config.enabled) return;
    if (!Array.isArray(config.cities) || config.cities.length === 0) return;

    const pick = list => list[Math.floor(Math.random() * list.length)];

    const scheduleNext = (delaySeconds) => {
        setTimeout(() => {
            // Não concorre com o age gate nem com o player aberto
            const busy = document.getElementById('ageGateModal').classList.contains('active')
                || document.getElementById('reelModal').classList.contains('active');

            if (!busy && !document.hidden) {
                const product = pick(PRODUCTS.filter(p => p.status === 'ativo'));
                showSocialProof(pick(config.cities), product ? product.name : 'piteiras de vidro');
            }

            const span = Math.max(5, config.maxInterval - config.minInterval);
            scheduleNext(config.minInterval + Math.random() * span);
        }, delaySeconds * 1000);
    };

    scheduleNext(config.firstDelay);
}

function showSocialProof(city, productName) {
    const container = document.getElementById('socialProofContainer');
    const card = document.createElement('div');

    card.className = 'social-proof';
    card.innerHTML = `
        ${icon('flame', 'icon-lg')}
        <span class="social-proof-text">
            <strong>Alguém de ${city}</strong>
            acabou de fazer um pedido no atacado de ${productName}.
        </span>
    `;

    container.appendChild(card);
    requestAnimationFrame(() => card.classList.add('visible'));

    setTimeout(() => {
        card.classList.remove('visible');
        setTimeout(() => card.remove(), 400);
    }, 6000);
}

// ==========================================================================
//  Avaliações e toasts
// ==========================================================================

function renderReviews() {
    const grid = document.getElementById('reviewsGrid');
    if (!grid) return;

    grid.innerHTML = REVIEWS.map(r => `
        <article class="review-card">
            <div class="review-header">
                <div>
                    <div class="reviewer-name">${r.name}</div>
                    <div class="reviewer-city">${r.city}</div>
                </div>
                <div class="review-stars">${icon('star').repeat(r.rating)}</div>
            </div>
            <p class="review-text">${r.text}</p>
            <span class="badge badge-outline review-product">${r.product}</span>
        </article>
    `).join('');
}

const TOAST_ICONS = {
    default: 'info',
    success: 'check',
    warning: 'triangle-alert',
    error: 'circle-alert'
};

function showToast(message, variant = 'default') {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast toast-${variant}`;
    toast.innerHTML = `${icon(TOAST_ICONS[variant] || TOAST_ICONS.default)}<span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(0.5rem)';
        setTimeout(() => toast.remove(), 300);
    }, 3400);
}
