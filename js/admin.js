// Painel Admin — Mr. Glass
// Lê e grava tudo pela camada de dados (js/store.js). A loja recarrega sozinha
// quando estiver aberta em outra aba do mesmo navegador.

// Rascunho do produto em edição. `null` = nenhum produto aberto.
let draft = null;
let editingId = null;
let editingReelId = null;

document.addEventListener('DOMContentLoaded', () => {
    hydrateIcons();
    initLogin();
    initTabs();
    initProductForm();
    initReelForm();
    initAnnouncements();
    initSettings();
});

// ==========================================================================
//  Acesso
// ==========================================================================

function initLogin() {
    const form = document.getElementById('adminLoginForm');
    const error = document.getElementById('adminLoginError');

    if (Store.isUsingDefaultPassword()) {
        document.getElementById('adminLoginHint').hidden = false;
    }

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const typed = document.getElementById('adminPassword').value;

        if (await Store.checkPassword(typed)) {
            error.hidden = true;
            openPanel();
        } else {
            error.hidden = false;
            error.innerHTML = `${icon('circle-alert', 'icon-sm')}<span>Senha incorreta.</span>`;
            document.getElementById('adminPassword').select();
        }
    });

    document.getElementById('btnLogout').addEventListener('click', () => {
        document.getElementById('adminShell').hidden = true;
        document.getElementById('adminLogin').hidden = false;
        document.getElementById('adminPassword').value = '';
    });
}

function openPanel() {
    document.getElementById('adminLogin').hidden = true;
    document.getElementById('adminShell').hidden = false;

    renderProductList();
    renderReelList();
    renderAnnouncementEditor();
    loadSettingsForms();
    renderSyncState();
    closeEditor();
    closeReelEditor();
}

function initTabs() {
    document.querySelectorAll('.admin-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
            document.querySelectorAll('.admin-panel').forEach(p => p.classList.remove('active'));

            tab.classList.add('active');
            document.getElementById(`tab-${tab.dataset.tab}`).classList.add('active');
        });
    });
}

// ==========================================================================
//  Produtos — lista
// ==========================================================================

function renderProductList() {
    const list = document.getElementById('adminProductList');
    const products = Store.getProducts();

    document.getElementById('productCount').textContent = products.length;

    if (products.length === 0) {
        list.innerHTML = `<div class="admin-empty">Nenhum produto cadastrado. Clique em <strong>Novo</strong>.</div>`;
        return;
    }

    list.innerHTML = products.map(product => {
        const tiers = product.priceTiers[product.lengths[0]];
        const cheapest = tiers[tiers.length - 1];

        return `
            <button type="button" class="admin-list-row${product.id === editingId ? ' active' : ''}" data-id="${product.id}">
                <img src="${product.image}" alt="" class="admin-list-thumb">
                <span class="admin-list-info">
                    <strong>${product.name}</strong>
                    <small>${product.lengths.join(' / ')} · ${product.diameters.length} bitolas · desde ${formatBRL(cheapest.unitPrice)}</small>
                </span>
                <span class="badge ${product.status === 'ativo' ? 'badge-success' : 'badge-muted'}">
                    ${product.status === 'ativo' ? 'Ativo' : 'Esgotado'}
                </span>
            </button>
        `;
    }).join('');

    list.querySelectorAll('.admin-list-row').forEach(row => {
        row.addEventListener('click', () => openEditor(row.dataset.id));
    });
}

function formatBRL(value) {
    return Number(value).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

// ==========================================================================
//  Produtos — formulário
// ==========================================================================

function initProductForm() {
    document.getElementById('fCategory').innerHTML = PRODUCT_CATEGORIES
        .map(c => `<option value="${c.id}">${c.label}</option>`).join('')
        + `<option value="geral">Outra</option>`;

    document.getElementById('btnNewProduct').addEventListener('click', () => openEditor(null));
    document.getElementById('btnCancelEdit').addEventListener('click', closeEditor);
    document.getElementById('productForm').addEventListener('submit', saveProduct);
    document.getElementById('btnDeleteProduct').addEventListener('click', deleteProduct);

    // Upload de imagem com redução para caber no LocalStorage
    document.getElementById('btnUploadImage').addEventListener('click', () => {
        document.getElementById('fImageUpload').click();
    });

    document.getElementById('fImageUpload').addEventListener('change', async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        try {
            const dataUrl = await shrinkImage(file, 900);
            document.getElementById('fImage').value = dataUrl;
            updateImagePreview();
            showToast('Imagem carregada.', 'success');
        } catch (err) {
            showToast(`Não foi possível ler a imagem: ${err.message}`, 'error');
        }

        e.target.value = '';
    });

    document.getElementById('fImage').addEventListener('input', updateImagePreview);

    // Trocar comprimentos redesenha as tabelas de preço
    document.getElementById('fLengths').addEventListener('change', () => {
        draft.lengths = readChecks('fLengths');
        if (draft.lengths.length === 0) draft.lengths = [OPTION_PRESETS.lengths[0]];
        renderTierEditor();
    });
}

function blankProduct() {
    return {
        id: '',
        name: '',
        description: '',
        category: 'transparente',
        status: 'ativo',
        image: 'assets/images/piteira_slim.jpg',
        badge: '',
        lengths: ['5cm'],
        diameters: ['6mm'],
        mouthpieces: ['Slim'],
        qtyStep: 1,
        rating: 5.0,
        reviewsCount: 0,
        features: [],
        priceTiers: { '5cm': [{ minQty: 1, unitPrice: 0 }] }
    };
}

function openEditor(productId) {
    const existing = productId ? Store.getProducts().find(p => p.id === productId) : null;

    editingId = existing ? existing.id : null;
    draft = existing ? JSON.parse(JSON.stringify(existing)) : blankProduct();

    document.getElementById('productFormTitle').textContent = existing ? 'Editar produto' : 'Novo produto';
    document.getElementById('productFormId').textContent = existing ? existing.id : 'novo';
    document.getElementById('btnDeleteProduct').hidden = !existing;

    document.getElementById('fName').value = draft.name;
    document.getElementById('fDescription').value = draft.description;
    document.getElementById('fCategory').value = draft.category;
    document.getElementById('fStatus').value = draft.status;
    document.getElementById('fImage').value = draft.image;
    document.getElementById('fBadge').value = draft.badge;
    document.getElementById('fQtyStep').value = draft.qtyStep;

    renderChecks('fLengths', OPTION_PRESETS.lengths, draft.lengths);
    renderChecks('fDiameters', OPTION_PRESETS.diameters, draft.diameters);
    renderChecks('fMouthpieces', OPTION_PRESETS.mouthpieces, draft.mouthpieces);
    renderTierEditor();
    updateImagePreview();
    renderProductList();

    document.getElementById('productForm').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function closeEditor() {
    editingId = null;
    draft = blankProduct();

    document.getElementById('productForm').reset();
    document.getElementById('productFormTitle').textContent = 'Novo produto';
    document.getElementById('productFormId').textContent = 'novo';
    document.getElementById('btnDeleteProduct').hidden = true;
    document.getElementById('fImage').value = draft.image;
    document.getElementById('fQtyStep').value = 1;

    renderChecks('fLengths', OPTION_PRESETS.lengths, draft.lengths);
    renderChecks('fDiameters', OPTION_PRESETS.diameters, draft.diameters);
    renderChecks('fMouthpieces', OPTION_PRESETS.mouthpieces, draft.mouthpieces);
    renderTierEditor();
    updateImagePreview();
    renderProductList();
}

function renderChecks(containerId, options, selected) {
    document.getElementById(containerId).innerHTML = options.map(option => `
        <label class="admin-check">
            <input type="checkbox" value="${option}" ${selected.includes(option) ? 'checked' : ''}>
            <span>${option}</span>
        </label>
    `).join('');
}

function readChecks(containerId) {
    return Array.from(document.querySelectorAll(`#${containerId} input:checked`)).map(input => input.value);
}

// Uma tabela de faixas por comprimento selecionado
function renderTierEditor() {
    const container = document.getElementById('fPriceTiers');

    container.innerHTML = draft.lengths.map(length => {
        const rows = draft.priceTiers[length] || [{ minQty: 1, unitPrice: 0 }];

        return `
            <div class="admin-tier-group" data-length="${length}">
                <div class="admin-tier-head">
                    <strong>${length}</strong>
                    <span class="admin-tier-presets">
                        ${TIER_PRESETS.map(qty => `<button type="button" class="admin-preset" data-length="${length}" data-qty="${qty}">+${qty}</button>`).join('')}
                    </span>
                </div>
                <div class="admin-tier-rows">
                    <div class="admin-tier-row admin-tier-labels">
                        <span>A partir de (un.)</span>
                        <span>Valor unitário (R$)</span>
                        <span></span>
                    </div>
                    ${rows.map((row, index) => `
                        <div class="admin-tier-row">
                            <input type="number" min="1" step="1" value="${row.minQty}"
                                   data-length="${length}" data-index="${index}" data-field="minQty">
                            <input type="number" min="0" step="0.01" value="${row.unitPrice.toFixed(2)}"
                                   data-length="${length}" data-index="${index}" data-field="unitPrice">
                            <button type="button" class="admin-icon-btn admin-tier-remove" data-length="${length}" data-index="${index}"
                                    aria-label="Remover faixa">${icon('trash-2', 'icon-sm')}</button>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }).join('');

    container.querySelectorAll('input[data-field]').forEach(input => {
        input.addEventListener('change', () => {
            const { length, index, field } = input.dataset;
            const value = Number(input.value);
            draft.priceTiers[length][index][field] = field === 'minQty' ? Math.max(1, Math.floor(value) || 1) : Math.max(0, value || 0);
            sortTiers(length);
            renderTierEditor();
        });
    });

    container.querySelectorAll('.admin-preset').forEach(btn => {
        btn.addEventListener('click', () => addTier(btn.dataset.length, Number(btn.dataset.qty)));
    });

    container.querySelectorAll('.admin-tier-remove').forEach(btn => {
        btn.addEventListener('click', () => {
            const { length, index } = btn.dataset;
            if (draft.priceTiers[length].length === 1) {
                showToast('Cada comprimento precisa de ao menos uma faixa de preço.', 'warning');
                return;
            }
            draft.priceTiers[length].splice(Number(index), 1);
            renderTierEditor();
        });
    });
}

function addTier(length, minQty) {
    if (!draft.priceTiers[length]) draft.priceTiers[length] = [];

    if (draft.priceTiers[length].some(row => row.minQty === minQty)) {
        showToast(`A faixa de ${minQty} un. já existe em ${length}.`, 'warning');
        return;
    }

    const previous = draft.priceTiers[length][draft.priceTiers[length].length - 1];
    draft.priceTiers[length].push({ minQty, unitPrice: previous ? previous.unitPrice : 0 });
    sortTiers(length);
    renderTierEditor();
}

function sortTiers(length) {
    draft.priceTiers[length].sort((a, b) => a.minQty - b.minQty);
}

function updateImagePreview() {
    const preview = document.getElementById('imagePreview');
    const src = document.getElementById('fImage').value.trim();

    preview.src = src;
    preview.style.display = src ? 'block' : 'none';
}

// Redimensiona no canvas para não estourar a cota do LocalStorage
function shrinkImage(file, maxSize) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.onerror = () => reject(new Error('falha ao ler o arquivo'));
        reader.onload = () => {
            const img = new Image();

            img.onerror = () => reject(new Error('arquivo não é uma imagem válida'));
            img.onload = () => {
                const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
                const canvas = document.createElement('canvas');
                canvas.width = Math.round(img.width * scale);
                canvas.height = Math.round(img.height * scale);

                canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
                resolve(canvas.toDataURL('image/jpeg', 0.82));
            };

            img.src = reader.result;
        };

        reader.readAsDataURL(file);
    });
}

function saveProduct(e) {
    e.preventDefault();

    const name = document.getElementById('fName').value.trim();
    if (!name) {
        showToast('Informe o nome do produto.', 'warning');
        return;
    }

    draft.name = name;
    draft.description = document.getElementById('fDescription').value.trim();
    draft.category = document.getElementById('fCategory').value;
    draft.status = document.getElementById('fStatus').value;
    draft.image = document.getElementById('fImage').value.trim();
    draft.badge = document.getElementById('fBadge').value.trim();
    draft.qtyStep = Math.max(1, parseInt(document.getElementById('fQtyStep').value, 10) || 1);

    draft.lengths = readChecks('fLengths');
    draft.diameters = readChecks('fDiameters');
    draft.mouthpieces = readChecks('fMouthpieces');

    if (draft.lengths.length === 0 || draft.diameters.length === 0 || draft.mouthpieces.length === 0) {
        showToast('Marque ao menos um comprimento, um diâmetro e um bocal.', 'warning');
        return;
    }

    // Mantém só as tabelas dos comprimentos que continuam marcados
    draft.priceTiers = Object.fromEntries(
        draft.lengths.map(length => [length, draft.priceTiers[length] || [{ minQty: 1, unitPrice: 0 }]])
    );

    const zeroed = draft.lengths.some(length => draft.priceTiers[length].some(row => row.unitPrice <= 0));
    if (zeroed && !confirm('Há faixas com valor R$ 0,00. Salvar assim mesmo?')) return;

    draft.id = editingId || uniqueId(name);

    try {
        Store.upsertProduct(draft);
    } catch (err) {
        // Cota estourada normalmente é imagem em base64 grande demais
        showToast(`Não foi possível salvar: ${err.name === 'QuotaExceededError' ? 'armazenamento cheio — use link de imagem em vez de upload.' : err.message}`, 'error');
        return;
    }

    editingId = draft.id;
    showToast(`"${draft.name}" salvo. A loja já reflete a mudança.`, 'success');
    renderProductList();
}

function uniqueId(name) {
    const base = slugify(name);
    const taken = Store.getProducts().map(p => p.id);

    if (!taken.includes(base)) return base;

    let n = 2;
    while (taken.includes(`${base}-${n}`)) n++;
    return `${base}-${n}`;
}

function deleteProduct() {
    if (!editingId) return;
    if (!confirm(`Excluir "${draft.name}" do catálogo? Esta ação não pode ser desfeita.`)) return;

    Store.deleteProduct(editingId);
    showToast('Produto excluído.');
    closeEditor();
}

// ==========================================================================
//  Reels (MrGlass TV)
// ==========================================================================

const VIDEO_KIND_LABEL = {
    youtube: 'YouTube detectado',
    instagram: 'Instagram detectado',
    video: 'Arquivo de vídeo detectado',
    link: 'Link não reconhecido — abrirá em nova aba',
    none: 'Cole um link para detectar a plataforma.'
};

// Ícone e variante de alerta por plataforma detectada
const VIDEO_KIND_STYLE = {
    youtube:   { icon: 'play',           variant: 'admin-alert-success' },
    instagram: { icon: 'instagram',      variant: 'admin-alert-success' },
    video:     { icon: 'film',           variant: 'admin-alert-success' },
    link:      { icon: 'triangle-alert', variant: 'admin-alert-warning' },
    none:      { icon: 'info',           variant: '' }
};

function initReelForm() {
    // Popula os selects fixos uma única vez
    document.getElementById('rCategory').innerHTML = REEL_CATEGORIES
        .map(c => `<option value="${c.id}">${c.label}</option>`).join('');

    document.getElementById('btnNewReel').addEventListener('click', () => openReelEditor(null));
    document.getElementById('btnCancelReel').addEventListener('click', closeReelEditor);
    document.getElementById('btnDeleteReel').addEventListener('click', deleteReel);
    document.getElementById('reelForm').addEventListener('submit', saveReel);

    document.getElementById('rUrl').addEventListener('input', updateVideoState);
    document.getElementById('rThumbnail').addEventListener('input', updateThumbPreview);

    document.getElementById('btnUploadThumb').addEventListener('click', () => {
        document.getElementById('rThumbUpload').click();
    });

    document.getElementById('rThumbUpload').addEventListener('change', async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        try {
            document.getElementById('rThumbnail').value = await shrinkImage(file, 720);
            updateThumbPreview();
            showToast('Capa carregada.', 'success');
        } catch (err) {
            showToast(`Não foi possível ler a imagem: ${err.message}`, 'error');
        }

        e.target.value = '';
    });
}

function renderReelList() {
    const list = document.getElementById('adminReelList');
    const reels = Store.getReels();

    document.getElementById('reelCount').textContent = reels.length;

    if (reels.length === 0) {
        list.innerHTML = `<div class="admin-empty">Nenhum Reel cadastrado. Clique em <strong>Novo Reel</strong>.</div>`;
        return;
    }

    list.innerHTML = reels.map(reel => {
        const category = REEL_CATEGORIES.find(c => c.id === reel.category) || REEL_CATEGORIES[0];
        const video = resolveVideo(reel.url);
        const poster = reel.thumbnail || video.poster;

        return `
            <button type="button" class="admin-list-row${reel.id === editingReelId ? ' active' : ''}" data-id="${reel.id}">
                ${poster
                    ? `<img src="${poster}" alt="" class="admin-list-thumb admin-thumb-9x16">`
                    : `<span class="admin-list-thumb admin-thumb-9x16 admin-thumb-empty">${icon('clapperboard', 'icon-sm')}</span>`}
                <span class="admin-list-info">
                    <strong>${reel.title}</strong>
                    <small style="color:${category.color}">${category.label}</small>
                    <small>${VIDEO_KIND_LABEL[video.kind]}</small>
                </span>
                <span class="badge ${reel.status === 'ativo' ? 'badge-success' : 'badge-muted'}">
                    ${reel.status === 'ativo' ? 'No ar' : 'Oculto'}
                </span>
            </button>
        `;
    }).join('');

    list.querySelectorAll('.admin-list-row').forEach(row => {
        row.addEventListener('click', () => openReelEditor(row.dataset.id));
    });
}

function openReelEditor(reelId) {
    const existing = reelId ? Store.getReels().find(r => r.id === reelId) : null;
    editingReelId = existing ? existing.id : null;

    const reel = existing || {
        title: '', url: '', description: '',
        category: REEL_CATEGORIES[0].id, status: 'ativo',
        productId: '', thumbnail: ''
    };

    document.getElementById('reelFormTitle').textContent = existing ? 'Editar Reel' : 'Novo Reel';
    document.getElementById('reelFormId').textContent = existing ? existing.id : 'novo';
    document.getElementById('btnDeleteReel').hidden = !existing;

    document.getElementById('rTitle').value = reel.title;
    document.getElementById('rUrl').value = reel.url;
    document.getElementById('rDescription').value = reel.description;
    document.getElementById('rCategory').value = reel.category;
    document.getElementById('rStatus').value = reel.status;
    document.getElementById('rThumbnail').value = reel.thumbnail;

    // O select de produto acompanha o catálogo atual
    document.getElementById('rProduct').innerHTML = `<option value="">— Nenhum —</option>` +
        Store.getProducts().map(p => `<option value="${p.id}">${p.name}</option>`).join('');
    document.getElementById('rProduct').value = reel.productId;

    updateVideoState();
    updateThumbPreview();
    renderReelList();
}

function closeReelEditor() {
    editingReelId = null;
    document.getElementById('reelForm').reset();
    document.getElementById('reelFormTitle').textContent = 'Novo Reel';
    document.getElementById('reelFormId').textContent = 'novo';
    document.getElementById('btnDeleteReel').hidden = true;
    document.getElementById('rProduct').innerHTML = `<option value="">— Nenhum —</option>` +
        Store.getProducts().map(p => `<option value="${p.id}">${p.name}</option>`).join('');

    updateVideoState();
    updateThumbPreview();
    renderReelList();
}

function updateVideoState() {
    const video = resolveVideo(document.getElementById('rUrl').value);
    const state = document.getElementById('rUrlState');

    const style = VIDEO_KIND_STYLE[video.kind];
    state.className = `admin-alert ${style.variant}`.trim();
    state.innerHTML = `${icon(style.icon, 'icon-sm')}<span>${VIDEO_KIND_LABEL[video.kind]}</span>`;

    // YouTube entrega capa automática; mostra na hora se não houver capa manual
    if (video.poster && !document.getElementById('rThumbnail').value.trim()) {
        const preview = document.getElementById('reelThumbPreview');
        preview.src = video.poster;
        preview.style.display = 'block';
    }
}

function updateThumbPreview() {
    const preview = document.getElementById('reelThumbPreview');
    const manual = document.getElementById('rThumbnail').value.trim();
    const src = manual || resolveVideo(document.getElementById('rUrl').value).poster;

    preview.src = src;
    preview.style.display = src ? 'block' : 'none';
}

function saveReel(e) {
    e.preventDefault();

    const title = document.getElementById('rTitle').value.trim();
    if (!title) {
        showToast('Informe o título do Reel.', 'warning');
        return;
    }

    const url = document.getElementById('rUrl').value.trim();
    const kind = resolveVideo(url).kind;

    if (url && kind === 'link' && !confirm('Este link não pode ser embutido no player e abrirá em nova aba. Salvar assim mesmo?')) {
        return;
    }

    const reel = {
        id: editingReelId || uniqueReelId(title),
        title,
        url,
        description: document.getElementById('rDescription').value.trim(),
        category: document.getElementById('rCategory').value,
        status: document.getElementById('rStatus').value,
        productId: document.getElementById('rProduct').value,
        thumbnail: document.getElementById('rThumbnail').value.trim()
    };

    try {
        Store.upsertReel(reel);
    } catch (err) {
        showToast(`Não foi possível salvar: ${err.name === 'QuotaExceededError' ? 'armazenamento cheio — use link de capa em vez de upload.' : err.message}`, 'error');
        return;
    }

    editingReelId = reel.id;
    showToast(`Reel "${reel.title}" salvo.`, 'success');
    renderReelList();
}

function uniqueReelId(title) {
    const base = slugify(title);
    const taken = Store.getReels().map(r => r.id);

    if (!taken.includes(base)) return base;

    let n = 2;
    while (taken.includes(`${base}-${n}`)) n++;
    return `${base}-${n}`;
}

function deleteReel() {
    if (!editingReelId) return;
    if (!confirm('Excluir este Reel da MrGlass TV?')) return;

    Store.deleteReel(editingReelId);
    showToast('Reel excluído.');
    closeReelEditor();
}

// ==========================================================================
//  Avisos do topo
// ==========================================================================

function initAnnouncements() {
    document.getElementById('btnAddAnnouncement').addEventListener('click', () => {
        addAnnouncementRow('');
        updateAnnouncementPreview();
    });

    document.getElementById('btnSaveAnnouncements').addEventListener('click', () => {
        Store.saveSettings({ announcements: readAnnouncements() });
        renderAnnouncementEditor();
        showToast('Avisos atualizados na loja.', 'success');
    });
}

function renderAnnouncementEditor() {
    const list = document.getElementById('announcementList');
    list.innerHTML = '';

    Store.getSettings().announcements.forEach(text => addAnnouncementRow(text));
    updateAnnouncementPreview();
}

function addAnnouncementRow(text) {
    const list = document.getElementById('announcementList');
    const row = document.createElement('div');

    row.className = 'admin-announcement-row';
    row.innerHTML = `
        <input type="text" value="${String(text).replace(/"/g, '&quot;')}" placeholder="Ex.: 🔥 Até 20% OFF por volume">
        <button type="button" class="admin-icon-btn" aria-label="Remover aviso">${icon('trash-2', 'icon-sm')}</button>
    `;

    row.querySelector('input').addEventListener('input', updateAnnouncementPreview);
    row.querySelector('button').addEventListener('click', () => {
        row.remove();
        updateAnnouncementPreview();
    });

    list.appendChild(row);
}

function readAnnouncements() {
    return Array.from(document.querySelectorAll('#announcementList input'))
        .map(input => input.value.trim())
        .filter(Boolean);
}

function updateAnnouncementPreview() {
    const preview = document.getElementById('announcementPreview');
    const items = readAnnouncements();

    preview.innerHTML = items.length
        ? items.map(text => `<span>${text}</span>`).join('<span>•</span>')
        : '<span style="color: var(--text-dark)">Nenhum aviso — a barra fica oculta.</span>';
}

// ==========================================================================
//  Configurações
// ==========================================================================

function initSettings() {
    document.getElementById('contactForm').addEventListener('submit', (e) => {
        e.preventDefault();

        const whatsapp = document.getElementById('fWhatsapp').value.replace(/\D/g, '');
        if (whatsapp.length < 12) {
            showToast('WhatsApp precisa do código do país + DDD. Ex.: 5561999533193.', 'warning');
            return;
        }

        Store.saveSettings({
            whatsapp,
            pixKey: document.getElementById('fPixKey').value.trim(),
            shipping: document.getElementById('fShipping').value.trim() || DEFAULT_SETTINGS.shipping,
            dispatch: document.getElementById('fDispatch').value.trim() || DEFAULT_SETTINGS.dispatch
        });

        loadSettingsForms();
        showToast('Configurações salvas.', 'success');
    });

    document.getElementById('socialProofForm').addEventListener('submit', (e) => {
        e.preventDefault();

        const min = Math.max(5, parseInt(document.getElementById('fSocialMin').value, 10) || 25);
        const max = Math.max(min + 5, parseInt(document.getElementById('fSocialMax').value, 10) || 55);
        const cities = document.getElementById('fSocialCities').value
            .split('\n').map(c => c.trim()).filter(Boolean);

        if (document.getElementById('fSocialEnabled').checked && cities.length === 0) {
            showToast('Informe ao menos uma cidade para exibir os avisos.', 'warning');
            return;
        }

        Store.saveSettings({
            socialProof: {
                ...Store.getSettings().socialProof,
                enabled: document.getElementById('fSocialEnabled').checked,
                minInterval: min,
                maxInterval: max,
                cities
            }
        });

        loadSettingsForms();
        showToast('Prova social atualizada.', 'success');
    });

    document.getElementById('passwordForm').addEventListener('submit', async (e) => {
        e.preventDefault();

        const next = document.getElementById('fNewPassword').value;
        const confirmation = document.getElementById('fConfirmPassword').value;

        if (next.length < 6) {
            showToast('A senha precisa ter ao menos 6 caracteres.', 'warning');
            return;
        }
        if (next !== confirmation) {
            showToast('As duas senhas não conferem.', 'warning');
            return;
        }

        await Store.setPassword(next);
        e.target.reset();
        showToast('Senha atualizada.', 'success');
    });

    document.getElementById('syncForm').addEventListener('submit', (e) => {
        e.preventDefault();

        Store.saveSyncConfig({
            url: document.getElementById('fSyncUrl').value.trim(),
            anonKey: document.getElementById('fSyncKey').value.trim(),
            table: document.getElementById('fSyncTable').value.trim() || 'mrglass_store',
            rowId: parseInt(document.getElementById('fSyncRow').value, 10) || 1
        });

        renderSyncState();
        showToast('Conexão salva.', 'success');
    });

    document.getElementById('btnSyncPush').addEventListener('click', () => runSync('push'));
    document.getElementById('btnSyncPull').addEventListener('click', () => runSync('pull'));

    document.getElementById('btnExport').addEventListener('click', exportBackup);
    document.getElementById('btnImport').addEventListener('click', () => document.getElementById('importFile').click());
    document.getElementById('importFile').addEventListener('change', importBackup);

    document.getElementById('btnFactoryReset').addEventListener('click', () => {
        if (!confirm('Isto apaga TODAS as edições e volta ao catálogo original. Continuar?')) return;

        Store.resetFactory();
        renderProductList();
        renderReelList();
        renderAnnouncementEditor();
        loadSettingsForms();
        closeEditor();
        closeReelEditor();
        showToast('Catálogo restaurado ao padrão de fábrica.', 'success');
    });
}

function loadSettingsForms() {
    const settings = Store.getSettings();
    const sync = Store.getSyncConfig();
    const social = settings.socialProof;

    document.getElementById('fSocialEnabled').checked = social.enabled;
    document.getElementById('fSocialMin').value = social.minInterval;
    document.getElementById('fSocialMax').value = social.maxInterval;
    document.getElementById('fSocialCities').value = social.cities.join('\n');

    document.getElementById('fWhatsapp').value = settings.whatsapp;
    document.getElementById('fPixKey').value = settings.pixKey;
    document.getElementById('fShipping').value = settings.shipping;
    document.getElementById('fDispatch').value = settings.dispatch;

    document.getElementById('fSyncUrl').value = sync.url;
    document.getElementById('fSyncKey').value = sync.anonKey;
    document.getElementById('fSyncTable').value = sync.table;
    document.getElementById('fSyncRow').value = sync.rowId;
}

function renderSyncState() {
    const state = document.getElementById('adminSyncState');
    const configured = Store.isSyncConfigured();

    state.className = `badge ${configured ? 'badge-success' : 'badge-outline'}`;
    state.innerHTML = `${icon(configured ? 'database' : 'lock', 'icon-sm')}${configured ? 'Sync configurado' : 'Só neste navegador'}`;
}

async function runSync(direction) {
    const log = document.getElementById('syncLog');

    log.hidden = false;
    log.className = 'admin-alert';
    log.innerHTML = `${icon('refresh-cw', 'icon-sm')}<span>${direction === 'push' ? 'Enviando catálogo…' : 'Baixando catálogo…'}</span>`;

    try {
        if (direction === 'push') {
            await Store.pushRemote();
            log.className = 'admin-alert admin-alert-success';
            log.innerHTML = `${icon('check', 'icon-sm')}<span>Catálogo enviado para o servidor.</span>`;
        } else {
            await Store.pullRemote();
            renderProductList();
            renderReelList();
            renderAnnouncementEditor();
            loadSettingsForms();
            closeEditor();
            closeReelEditor();
            log.className = 'admin-alert admin-alert-success';
            log.innerHTML = `${icon('check', 'icon-sm')}<span>Catálogo baixado e aplicado nesta loja.</span>`;
        }
    } catch (err) {
        log.className = 'admin-alert admin-alert-error';
        log.innerHTML = `${icon('circle-alert', 'icon-sm')}<span>${err.message}</span>`;
    }
}

function exportBackup() {
    const blob = new Blob([Store.exportBackup()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = `mrglass-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();

    URL.revokeObjectURL(url);
    showToast('Backup baixado.', 'success');
}

function importBackup(e) {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onload = () => {
        try {
            Store.importBackup(reader.result);
            renderProductList();
            renderReelList();
            renderAnnouncementEditor();
            loadSettingsForms();
            closeEditor();
            closeReelEditor();
            showToast('Backup restaurado.', 'success');
        } catch (err) {
            showToast(`Backup inválido: ${err.message}`, 'error');
        }
    };

    reader.readAsText(file);
    e.target.value = '';
}

// ==========================================================================
//  Toasts (mesmo componente visual da loja)
// ==========================================================================

const TOAST_ICONS = {
    default: 'info',
    success: 'check',
    warning: 'triangle-alert',
    error: 'circle-alert'
};

function showToast(message, variant = 'default') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');

    toast.className = `toast toast-${variant}`;
    toast.innerHTML = `${icon(TOAST_ICONS[variant] || TOAST_ICONS.default)}<span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(0.5rem)';
        setTimeout(() => toast.remove(), 300);
    }, 3600);
}
