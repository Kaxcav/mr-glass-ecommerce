// Camada de Dados — Mr. Glass
// Une o catálogo semente (products.js) às edições feitas no Painel Admin
// (LocalStorage) e, opcionalmente, a um backend remoto (Supabase / API REST).
//
// A loja (app.js) e o painel (admin.js) leem e escrevem SEMPRE por aqui.

const STORE_KEYS = {
    catalog: 'mrglass_catalog',
    reels: 'mrglass_reels',
    settings: 'mrglass_settings',
    admin: 'mrglass_admin',
    sync: 'mrglass_sync'
};

// Senha inicial do painel. Trocada no próprio painel, em Configurações.
const ADMIN_DEFAULT_PASSWORD = 'mrglass2026';

// Quantidades sugeridas ao montar uma tabela de preços no painel
const TIER_PRESETS = [1, 10, 15, 30, 50, 100, 200];

const OPTION_PRESETS = {
    lengths: ['5cm', '7cm'],
    diameters: ['4mm', '5mm', '6mm', '7mm', '8mm'],
    mouthpieces: ['Slim', 'Flat', 'Bolha']
};

function readJSON(key) {
    try {
        return JSON.parse(localStorage.getItem(key));
    } catch (err) {
        console.warn(`[Store] Dado corrompido em "${key}", ignorando.`, err);
        return null;
    }
}

function writeJSON(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

function slugify(text) {
    return String(text)
        .normalize('NFD').replace(/[̀-ͯ]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '') || 'produto';
}

// Fallback para quando a página não roda em contexto seguro (ex.: http://192.168.x.x),
// onde crypto.subtle não existe. Protege contra olhar casual, não contra ataque.
function weakHash(text) {
    let h1 = 0x811c9dc5;
    let h2 = 0x01000193;
    for (let i = 0; i < text.length; i++) {
        h1 = Math.imul(h1 ^ text.charCodeAt(i), 0x01000193) >>> 0;
        h2 = Math.imul(h2 + text.charCodeAt(i), 0x85ebca6b) >>> 0;
    }
    return `weak-${h1.toString(16).padStart(8, '0')}${h2.toString(16).padStart(8, '0')}`;
}

// Garante que todo produto tenha a forma que a loja espera, mesmo vindo
// de um cadastro incompleto feito no painel.
function normalizeProduct(raw) {
    const product = { ...raw };

    product.id = product.id || slugify(product.name);
    product.name = product.name || 'Produto sem nome';
    product.category = product.category || 'geral';
    product.image = product.image || 'assets/images/piteira_slim.jpg';
    product.description = product.description || '';
    product.features = Array.isArray(product.features) ? product.features : [];
    product.badge = product.badge || '';
    product.badgeColor = product.badgeColor || '#00f2fe';
    product.rating = Number(product.rating) || 5.0;
    product.reviewsCount = Number(product.reviewsCount) || 0;
    product.status = product.status === 'esgotado' ? 'esgotado' : 'ativo';

    product.lengths = toArray(product.lengths, ['5cm']);
    product.diameters = toArray(product.diameters, ['6mm']);
    product.mouthpieces = toArray(product.mouthpieces, ['Slim']);

    product.priceTiers = normalizeTiers(product.priceTiers, product.lengths);
    product.qtyStep = Number(product.qtyStep) > 0
        ? Number(product.qtyStep)
        : product.priceTiers[product.lengths[0]][0].minQty;

    return product;
}

function toArray(value, fallback) {
    const list = Array.isArray(value) ? value.filter(Boolean) : [];
    return list.length ? list : fallback;
}

// Cada comprimento precisa de uma tabela válida, ordenada por quantidade.
function normalizeTiers(rawTiers, lengths) {
    const source = rawTiers && typeof rawTiers === 'object' ? rawTiers : {};
    const tiers = {};
    let lastValid = null;

    lengths.forEach(length => {
        const rows = (Array.isArray(source[length]) ? source[length] : [])
            .map(row => ({ minQty: Math.max(1, Math.floor(Number(row.minQty) || 0)), unitPrice: Number(row.unitPrice) || 0 }))
            .filter(row => row.minQty > 0)
            .sort((a, b) => a.minQty - b.minQty);

        tiers[length] = rows.length ? rows : (lastValid || [{ minQty: 1, unitPrice: 0 }]);
        lastValid = tiers[length];
    });

    return tiers;
}

// Descobre a plataforma do vídeo e monta a URL de player a partir do link colado.
// Aceita YouTube (watch, youtu.be, shorts), Instagram (reel, p, tv) e MP4 direto.
function resolveVideo(rawUrl) {
    const url = String(rawUrl || '').trim();
    if (!url) return { kind: 'none', embedUrl: '', poster: '' };

    const youtube = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{6,})/i);
    if (youtube) {
        return {
            kind: 'youtube',
            videoId: youtube[1],
            embedUrl: `https://www.youtube.com/embed/${youtube[1]}?autoplay=1&rel=0&playsinline=1`,
            poster: `https://img.youtube.com/vi/${youtube[1]}/hqdefault.jpg`
        };
    }

    const instagram = url.match(/instagram\.com\/(?:reels?|p|tv)\/([\w-]+)/i);
    if (instagram) {
        return {
            kind: 'instagram',
            videoId: instagram[1],
            embedUrl: `https://www.instagram.com/reel/${instagram[1]}/embed/`,
            poster: ''
        };
    }

    if (/\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(url)) {
        return { kind: 'video', embedUrl: url, poster: '' };
    }

    // Link desconhecido: abre em nova aba em vez de tentar embutir
    return { kind: 'link', embedUrl: url, poster: '' };
}

function normalizeReel(raw) {
    const reel = { ...raw };

    reel.id = reel.id || slugify(reel.title);
    reel.title = reel.title || 'Reel sem título';
    reel.description = reel.description || '';
    reel.url = String(reel.url || '').trim();
    reel.thumbnail = reel.thumbnail || '';
    reel.productId = reel.productId || '';
    reel.status = reel.status === 'oculto' ? 'oculto' : 'ativo';

    const known = REEL_CATEGORIES.some(c => c.id === reel.category);
    reel.category = known ? reel.category : REEL_CATEGORIES[0].id;

    return reel;
}

const Store = {
    // ---------- Catálogo ----------
    getProducts() {
        const saved = readJSON(STORE_KEYS.catalog);
        const source = Array.isArray(saved) && saved.length ? saved : DEFAULT_PRODUCTS;
        return source.map(normalizeProduct);
    },

    // Só o que a vitrine deve exibir
    getActiveProducts() {
        return Store.getProducts().filter(p => p.status === 'ativo');
    },

    saveProducts(products) {
        writeJSON(STORE_KEYS.catalog, products.map(normalizeProduct));
    },

    upsertProduct(product) {
        const products = Store.getProducts();
        const normalized = normalizeProduct(product);
        const index = products.findIndex(p => p.id === normalized.id);

        if (index > -1) {
            products[index] = normalized;
        } else {
            products.push(normalized);
        }

        Store.saveProducts(products);
        return normalized;
    },

    deleteProduct(productId) {
        Store.saveProducts(Store.getProducts().filter(p => p.id !== productId));
    },

    // ---------- Reels (MrGlass TV) ----------
    getReels() {
        const saved = readJSON(STORE_KEYS.reels);
        const source = Array.isArray(saved) ? saved : DEFAULT_REELS;
        return source.map(normalizeReel);
    },

    getActiveReels() {
        return Store.getReels().filter(r => r.status === 'ativo');
    },

    saveReels(reels) {
        writeJSON(STORE_KEYS.reels, reels.map(normalizeReel));
    },

    upsertReel(reel) {
        const reels = Store.getReels();
        const normalized = normalizeReel(reel);
        const index = reels.findIndex(r => r.id === normalized.id);

        if (index > -1) {
            reels[index] = normalized;
        } else {
            reels.push(normalized);
        }

        Store.saveReels(reels);
        return normalized;
    },

    deleteReel(reelId) {
        Store.saveReels(Store.getReels().filter(r => r.id !== reelId));
    },

    // ---------- Configurações ----------
    getSettings() {
        const saved = readJSON(STORE_KEYS.settings) || {};
        return {
            ...DEFAULT_SETTINGS,
            ...saved,
            socialProof: { ...DEFAULT_SETTINGS.socialProof, ...(saved.socialProof || {}) }
        };
    },

    saveSettings(settings) {
        writeJSON(STORE_KEYS.settings, { ...Store.getSettings(), ...settings });
    },

    // ---------- Acesso ao painel ----------
    // Guarda só o hash da senha — nunca o texto puro.
    async hashPassword(plain) {
        const salted = `mrglass::${plain}`;

        if (!window.crypto || !window.crypto.subtle) {
            return weakHash(salted);
        }

        const digest = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(salted));
        return Array.from(new Uint8Array(digest)).map(b => b.toString(16).padStart(2, '0')).join('');
    },

    async checkPassword(plain) {
        const admin = readJSON(STORE_KEYS.admin);
        const hash = await Store.hashPassword(plain);
        if (!admin || !admin.passwordHash) {
            return plain === ADMIN_DEFAULT_PASSWORD;
        }
        return hash === admin.passwordHash;
    },

    async setPassword(plain) {
        writeJSON(STORE_KEYS.admin, { passwordHash: await Store.hashPassword(plain) });
    },

    isUsingDefaultPassword() {
        const admin = readJSON(STORE_KEYS.admin);
        return !admin || !admin.passwordHash;
    },

    // ---------- Backup local ----------
    exportBackup() {
        return JSON.stringify({
            version: 2,
            exportedAt: new Date().toISOString(),
            catalog: Store.getProducts(),
            reels: Store.getReels(),
            settings: Store.getSettings()
        }, null, 2);
    },

    importBackup(json) {
        const data = JSON.parse(json);
        if (!Array.isArray(data.catalog)) throw new Error('Backup sem a lista de produtos ("catalog").');

        Store.saveProducts(data.catalog);
        if (Array.isArray(data.reels)) Store.saveReels(data.reels);
        if (data.settings) Store.saveSettings(data.settings);
    },

    resetFactory() {
        localStorage.removeItem(STORE_KEYS.catalog);
        localStorage.removeItem(STORE_KEYS.reels);
        localStorage.removeItem(STORE_KEYS.settings);
    },

    // ---------- Sincronização remota (Supabase / API REST) ----------
    // Opcional. Enquanto não for configurada, a loja roda 100% em LocalStorage.
    getSyncConfig() {
        return { url: '', anonKey: '', table: 'mrglass_store', rowId: 1, ...(readJSON(STORE_KEYS.sync) || {}) };
    },

    saveSyncConfig(config) {
        writeJSON(STORE_KEYS.sync, { ...Store.getSyncConfig(), ...config });
    },

    isSyncConfigured() {
        const { url, anonKey } = Store.getSyncConfig();
        return Boolean(url && anonKey);
    },

    syncHeaders() {
        const { anonKey } = Store.getSyncConfig();
        return {
            'apikey': anonKey,
            'Authorization': `Bearer ${anonKey}`,
            'Content-Type': 'application/json'
        };
    },

    // Envia catálogo + configurações para a tabela remota (upsert na linha rowId)
    async pushRemote() {
        if (!Store.isSyncConfigured()) throw new Error('Configure a URL e a chave do Supabase antes de sincronizar.');

        const { url, table, rowId } = Store.getSyncConfig();
        const response = await fetch(`${url.replace(/\/$/, '')}/rest/v1/${table}`, {
            method: 'POST',
            headers: { ...Store.syncHeaders(), 'Prefer': 'resolution=merge-duplicates,return=minimal' },
            body: JSON.stringify([{
                id: rowId,
                catalog: Store.getProducts(),
                reels: Store.getReels(),
                settings: Store.getSettings(),
                updated_at: new Date().toISOString()
            }])
        });

        if (!response.ok) throw new Error(`Falha ao enviar (HTTP ${response.status}): ${await response.text()}`);
        return true;
    },

    // Traz catálogo + configurações do remoto e sobrescreve o LocalStorage
    async pullRemote() {
        if (!Store.isSyncConfigured()) throw new Error('Configure a URL e a chave do Supabase antes de sincronizar.');

        const { url, table, rowId } = Store.getSyncConfig();
        const response = await fetch(`${url.replace(/\/$/, '')}/rest/v1/${table}?id=eq.${rowId}&select=catalog,reels,settings`, {
            headers: Store.syncHeaders()
        });

        if (!response.ok) throw new Error(`Falha ao buscar (HTTP ${response.status}): ${await response.text()}`);

        const [row] = await response.json();
        if (!row) throw new Error('Nenhum registro encontrado no remoto para este ID.');

        if (Array.isArray(row.catalog)) Store.saveProducts(row.catalog);
        if (Array.isArray(row.reels)) Store.saveReels(row.reels);
        if (row.settings) Store.saveSettings(row.settings);
        return true;
    }
};
