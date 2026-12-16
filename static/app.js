const API = '/api';
const STORAGE_THEME_KEY = 'clipvault_theme';
const STORAGE_LANG_KEY = 'clipvault_lang';

const TRANSLATIONS = {
    en: {
        searchPlaceholder: 'Search snippets...',
        allTags: 'All tags',
        newSnippet: '+ New snippet',
        titlePlaceholder: 'Untitled snippet',
        untitled: 'Untitled',
        contentPlaceholder: 'Paste your snippet here...',
        tagPlaceholder: 'Add tags (comma separated)',
        save: 'Save',
        saving: 'Saving...',
        delete: 'Delete',
        deleting: 'Deleting...',
        confirmDelete: 'Delete this snippet?',
        loadingSnippets: 'Loading snippets...',
        emptySnippets: 'No snippets found. Create one to get started.',
        emptyContentError: 'Snippet content cannot be empty.',
        requestFailed: 'Request failed. Please try again.',
        themeToDark: 'Dark',
        themeToLight: 'Light',
        langSwitchLabel: 'UK',
        plainText: 'Plain Text',
    },
    uk: {
        searchPlaceholder: 'Пошук фрагментів...',
        allTags: 'Усі теги',
        newSnippet: '+ Новий фрагмент',
        titlePlaceholder: 'Фрагмент без назви',
        untitled: 'Без назви',
        contentPlaceholder: 'Вставте ваш код або текст сюди...',
        tagPlaceholder: 'Додайте теги (через кому)',
        save: 'Зберегти',
        saving: 'Збереження...',
        delete: 'Видалити',
        deleting: 'Видалення...',
        confirmDelete: 'Видалити цей фрагмент?',
        loadingSnippets: 'Завантаження фрагментів...',
        emptySnippets: 'Фрагментів не знайдено. Створіть перший фрагмент.',
        emptyContentError: 'Вміст фрагмента не може бути порожнім.',
        requestFailed: 'Помилка запиту. Спробуйте ще раз.',
        themeToDark: 'Темна',
        themeToLight: 'Світла',
        langSwitchLabel: 'EN',
        plainText: 'Звичайний текст',
    },
};

let currentId = null;
let debounceTimer = null;
let lastSnippets = [];
let isLoadingSnippets = false;
let currentLang = getInitialLang();
let currentTheme = getInitialTheme();

const $ = (id) => document.getElementById(id);

function getInitialLang() {
    try {
        const saved = localStorage.getItem(STORAGE_LANG_KEY);
        return saved === 'uk' ? 'uk' : 'en';
    } catch {
        return 'en';
    }
}

function getInitialTheme() {
    try {
        const saved = localStorage.getItem(STORAGE_THEME_KEY);
        return saved === 'dark' ? 'dark' : 'light';
    } catch {
        return 'light';
    }
}

function t(key) {
    return TRANSLATIONS[currentLang]?.[key] || TRANSLATIONS.en[key] || key;
}

function applyTheme(theme) {
    currentTheme = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', currentTheme);
    try {
        localStorage.setItem(STORAGE_THEME_KEY, currentTheme);
    } catch {
        // ignore storage errors
    }
    $('themeToggle').textContent = currentTheme === 'dark' ? t('themeToLight') : t('themeToDark');
}

function applyLang(lang) {
    currentLang = lang === 'uk' ? 'uk' : 'en';
    document.documentElement.lang = currentLang;
    try {
        localStorage.setItem(STORAGE_LANG_KEY, currentLang);
    } catch {
        // ignore storage errors
    }

    $('searchInput').placeholder = t('searchPlaceholder');
    $('newBtn').textContent = t('newSnippet');
    $('titleInput').placeholder = t('titlePlaceholder');
    $('contentArea').placeholder = t('contentPlaceholder');
    $('tagInput').placeholder = t('tagPlaceholder');
    $('saveBtn').textContent = t('save');
    $('deleteBtn').textContent = t('delete');
    $('langToggle').textContent = t('langSwitchLabel');
    $('themeToggle').textContent = currentTheme === 'dark' ? t('themeToLight') : t('themeToDark');

    const firstTagOpt = $('tagFilter').querySelector('option[value=""]');
    if (firstTagOpt) {
        firstTagOpt.textContent = t('allTags');
    }

    const plainTextOpt = $('langSelect').querySelector('option[value="text"]');
    if (plainTextOpt) {
        plainTextOpt.textContent = t('plainText');
    }

    renderSnippetList();
}

function showError(message) {
    $('errorMessage').textContent = message || t('requestFailed');
    $('errorBanner').hidden = false;
}

function clearError() {
    $('errorBanner').hidden = true;
    $('errorMessage').textContent = '';
}

function updateDeleteButtonState() {
    $('deleteBtn').disabled = currentId === null;
}

async function fetchJSON(url, opts = {}) {
    const res = await fetch(url, {
        headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) },
        ...opts,
    });
    if (!res.ok) {
        let detail = res.statusText || `HTTP ${res.status}`;
        try {
            const data = await res.json();
            if (typeof data?.detail === 'string') {
                detail = data.detail;
            } else if (Array.isArray(data?.detail) && data.detail[0]?.msg) {
                detail = data.detail[0].msg;
            } else if (data?.error) {
                detail = data.error;
            }
        } catch {
            // fallback to statusText
        }
        throw new Error(detail);
    }
    return res.json();
}

function renderSnippetList() {
    const list = $('snippetList');
    list.innerHTML = '';

    if (isLoadingSnippets) {
        const loadingEl = document.createElement('div');
        loadingEl.className = 'list-state';
        loadingEl.textContent = t('loadingSnippets');
        list.appendChild(loadingEl);
        return;
    }

    if (!lastSnippets.length) {
        const emptyEl = document.createElement('div');
        emptyEl.className = 'list-state';
        emptyEl.textContent = t('emptySnippets');
        list.appendChild(emptyEl);
        return;
    }

    const locale = currentLang === 'uk' ? 'uk-UA' : 'en-US';
    lastSnippets.forEach((s) => {
        const div = document.createElement('div');
        div.className = 'snippet-item' + (s.id === currentId ? ' active' : '');
        div.dataset.id = String(s.id);
        div.onclick = () => selectSnippet(s);

        const titleEl = document.createElement('div');
        titleEl.className = 'title';
        titleEl.textContent = s.title || t('untitled');

        const metaEl = document.createElement('div');
        metaEl.className = 'meta';
        metaEl.textContent = `${s.language} · ${new Date(s.created_at).toLocaleDateString(locale)}`;

        const tagsEl = document.createElement('div');
        tagsEl.className = 'tags';
        s.tags.forEach((tag) => {
            const span = document.createElement('span');
            span.className = 'tag';
            span.textContent = tag;
            tagsEl.appendChild(span);
        });

        div.appendChild(titleEl);
        div.appendChild(metaEl);
        div.appendChild(tagsEl);
        list.appendChild(div);
    });
}

async function loadSnippets(q = '', tag = '') {
    let url = `${API}/snippets?limit=100`;
    if (q) url += `&q=${encodeURIComponent(q)}`;
    if (tag) url += `&tag=${encodeURIComponent(tag)}`;

    isLoadingSnippets = true;
    renderSnippetList();

    try {
        lastSnippets = await fetchJSON(url);
        clearError();
    } catch (err) {
        lastSnippets = [];
        showError(`${t('requestFailed')} (${err.message})`);
    } finally {
        isLoadingSnippets = false;
        renderSnippetList();
    }
}

function selectSnippet(s) {
    clearError();
    currentId = s.id;
    $('titleInput').value = s.title || '';
    $('contentArea').value = s.content;
    $('langSelect').value = s.language;
    $('tagInput').value = s.tags.join(', ');
    updateDeleteButtonState();

    document.querySelectorAll('.snippet-item').forEach((el) => {
        el.classList.toggle('active', el.dataset.id === String(s.id));
    });
}

async function loadTags() {
    try {
        const tags = await fetchJSON(`${API}/tags`);
        const sel = $('tagFilter');
        const prevValue = sel.value;
        sel.innerHTML = '';

        const allOpt = document.createElement('option');
        allOpt.value = '';
        allOpt.textContent = t('allTags');
        sel.appendChild(allOpt);

        tags.forEach((tag) => {
            const opt = document.createElement('option');
            opt.value = tag.name;
            opt.textContent = tag.name;
            sel.appendChild(opt);
        });

        if (prevValue && tags.some((tag) => tag.name === prevValue)) {
            sel.value = prevValue;
        }
    } catch (err) {
        showError(`${t('requestFailed')} (${err.message})`);
    }
}

$('newBtn').onclick = () => {
    clearError();
    currentId = null;
    $('titleInput').value = '';
    $('contentArea').value = '';
    $('langSelect').value = 'text';
    $('tagInput').value = '';
    updateDeleteButtonState();
    document.querySelectorAll('.snippet-item.active').forEach((el) => el.classList.remove('active'));
    $('contentArea').focus();
};

$('saveBtn').onclick = async () => {
    clearError();
    const rawContent = $('contentArea').value;
    if (!rawContent.trim()) {
        showError(t('emptyContentError'));
        $('contentArea').focus();
        return;
    }

    const payload = {
        title: $('titleInput').value.trim() || null,
        content: rawContent,
        language: $('langSelect').value,
        tags: $('tagInput').value.split(',').map((tag) => tag.trim()).filter(Boolean),
    };

    const saveBtn = $('saveBtn');
    saveBtn.disabled = true;
    saveBtn.textContent = t('saving');

    try {
        if (currentId) {
            await fetchJSON(`${API}/snippets/${currentId}`, {
                method: 'PUT',
                body: JSON.stringify(payload),
            });
        } else {
            const created = await fetchJSON(`${API}/snippets`, {
                method: 'POST',
                body: JSON.stringify(payload),
            });
            currentId = created.id;
        }
        updateDeleteButtonState();
        await loadSnippets($('searchInput').value, $('tagFilter').value);
        await loadTags();
    } catch (err) {
        showError(`${t('requestFailed')} (${err.message})`);
    } finally {
        saveBtn.disabled = false;
        saveBtn.textContent = t('save');
    }
};

$('deleteBtn').onclick = async () => {
    if (!currentId) return;
    if (!confirm(t('confirmDelete'))) return;

    clearError();
    const deleteBtn = $('deleteBtn');
    deleteBtn.disabled = true;
    deleteBtn.textContent = t('deleting');

    try {
        await fetchJSON(`${API}/snippets/${currentId}`, { method: 'DELETE' });
        currentId = null;
        $('titleInput').value = '';
        $('contentArea').value = '';
        $('langSelect').value = 'text';
        $('tagInput').value = '';
        await loadSnippets($('searchInput').value, $('tagFilter').value);
        await loadTags();
    } catch (err) {
        showError(`${t('requestFailed')} (${err.message})`);
    } finally {
        deleteBtn.textContent = t('delete');
        updateDeleteButtonState();
    }
};

$('searchInput').addEventListener('input', (e) => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
        loadSnippets(e.target.value, $('tagFilter').value);
    }, 300);
});

$('tagFilter').addEventListener('change', () => {
    loadSnippets($('searchInput').value, $('tagFilter').value);
});

$('langToggle').addEventListener('click', () => {
    applyLang(currentLang === 'en' ? 'uk' : 'en');
});

$('themeToggle').addEventListener('click', () => {
    applyTheme(currentTheme === 'light' ? 'dark' : 'light');
});

$('errorDismiss').addEventListener('click', clearError);

applyTheme(currentTheme);
applyLang(currentLang);
updateDeleteButtonState();
loadSnippets();
loadTags();
