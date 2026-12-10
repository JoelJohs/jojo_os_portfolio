(() => {
  const Twili = (globalThis.Twili = globalThis.Twili || {});

  const SCHEME_KEY = 'color-scheme';
  const THEME_KEY = 'twili-theme';

  let onThemeApplied = null;

  const getMeta = () => document.querySelector('meta[name="color-scheme"]');
  const getSystemScheme = () =>
    window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';

  const storageGet = (key) => {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  };

  const storageSet = (key, value) => {
    try {
      if (value == null) localStorage.removeItem(key);
      else localStorage.setItem(key, value);
    } catch {
      // Theme still applies to DOM even if storage is blocked
    }
  };

  function resolveQuickToggle(storedScheme, systemScheme) {
    const rendered = storedScheme === 'light' || storedScheme === 'dark' ? storedScheme : systemScheme;
    const target = rendered === 'dark' ? 'light' : 'dark';
    return target === systemScheme ? null : target;
  }

  function applyTheme(themeId) {
    const meta = getMeta();
    const root = document.documentElement;

    if (themeId === 'system') {
      delete root.dataset.theme;
      storageSet(THEME_KEY, null);
      storageSet(SCHEME_KEY, null);
      if (meta) meta.content = 'light dark';
    } else if (themeId === 'classic-dark' || themeId === 'classic-light') {
      const scheme = themeId === 'classic-light' ? 'light' : 'dark';
      root.dataset.theme = themeId;
      storageSet(THEME_KEY, themeId);
      storageSet(SCHEME_KEY, scheme);
      if (meta) meta.content = scheme;
    } else if (Twili.WALLPAPERS.some((w) => w.id === themeId)) {
      root.dataset.theme = themeId;
      storageSet(THEME_KEY, themeId);
      storageSet(SCHEME_KEY, 'dark');
      if (meta) meta.content = 'dark';
    }

    onThemeApplied?.(themeId);
    syncThemeUI();
  }

  function toggleLightDark() {
    const root = document.documentElement;
    const currentTheme = root.dataset.theme;

    if (currentTheme && currentTheme.startsWith('wall-')) {
      applyTheme('classic-light');
      return;
    }

    const stored = storageGet(SCHEME_KEY);
    const next = resolveQuickToggle(stored, getSystemScheme());
    delete root.dataset.theme;
    storageSet(THEME_KEY, null);
    storageSet(SCHEME_KEY, next);

    const meta = getMeta();
    if (meta) meta.content = next ?? 'light dark';
    syncThemeUI();
  }

  function syncThemeUI() {
    const activeTheme = document.documentElement.dataset.theme;
    const storedScheme = storageGet(SCHEME_KEY);
    const current = activeTheme ?? (storedScheme ? `classic-${storedScheme}` : 'system');

    document.querySelectorAll('[data-set-theme]').forEach((el) => {
      el.setAttribute('aria-pressed', String(el.dataset.setTheme === current));
    });
  }

  function initTheme(callback) {
    onThemeApplied = callback ?? null;

    // Clear stale themes removed in earlier versions (e.g. wall-twilight)
    const savedTheme = document.documentElement.dataset.theme;
    const validThemes = new Set(['classic-dark', 'classic-light', ...Twili.WALLPAPERS.map((w) => w.id)]);
    if (savedTheme && !validThemes.has(savedTheme)) {
      delete document.documentElement.dataset.theme;
      storageSet(THEME_KEY, null);
    }

    const strips = document.getElementById('wall-strips');
    const count = document.getElementById('wall-count');
    const getAllStrips = () => {
      const t = Twili.t || ((es) => es);
      return [
        { id: 'classic-dark', name: t('Oscuro', 'Dark'), tag: t('SÓLIDO', 'SOLID'), bg: 'linear-gradient(155deg, #1e222a 0%, #0d0e11 100%)' },
        { id: 'classic-light', name: t('Claro', 'Light'), tag: t('SÓLIDO', 'SOLID'), bg: 'linear-gradient(155deg, #e6e9ef 0%, #ffffff 100%)' },
        ...Twili.WALLPAPERS.map((w) => ({
          id: w.id,
          name: w.name,
          tag: 'MATUGEN',
          bg: `linear-gradient(to top, rgba(0,0,0,0.65), transparent 55%), url('${w.image}') center / cover`,
        })),
      ];
    };

    const updateCount = () => {
      const t = Twili.t || ((es) => es);
      if (count) count.textContent = `${getAllStrips().length} ${t('temas', 'themes')}`;
    };
    updateCount();

    const dialog = document.getElementById('wallpaper-dialog');
    let stripsRendered = false;
    const renderStrips = (force = false) => {
      if ((stripsRendered && !force) || !strips) return;
      stripsRendered = true;
      strips.innerHTML = getAllStrips()
        .map(
          (w) => `
            <button type="button" class="wall-strip" data-set-theme="${w.id}" aria-pressed="false">
              <span class="wall-strip-fill" style="background:${w.bg}">
                <span class="wall-strip-tag">${w.tag}</span>
                <span class="wall-strip-name">${w.name}</span>
              </span>
            </button>`
        )
        .join('');
      syncThemeUI();
    };

    Twili.refreshThemeLang = () => {
      updateCount();
      if (stripsRendered) renderStrips(true);
    };

    if (dialog) {
      new MutationObserver(() => {
        if (dialog.open) renderStrips();
      }).observe(dialog, { attributes: true, attributeFilter: ['open'] });
    }

    document.getElementById('theme-toggle')?.addEventListener('click', toggleLightDark);

    dialog?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-set-theme]');
      if (btn) applyTheme(btn.dataset.setTheme);
    });

    window.addEventListener('storage', (e) => {
      if (e.key === SCHEME_KEY) {
        const meta = getMeta();
        if (meta) meta.content = e.newValue ?? 'light dark';
        syncThemeUI();
      } else if (e.key === THEME_KEY) {
        if (e.newValue) document.documentElement.dataset.theme = e.newValue;
        else delete document.documentElement.dataset.theme;
        syncThemeUI();
      }
    });

    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', syncThemeUI);
    syncThemeUI();
  }

  Twili.resolveQuickToggle = resolveQuickToggle;
  Twili.applyTheme = applyTheme;
  Twili.initTheme = initTheme;
})();
