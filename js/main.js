(() => {
  const Twili = globalThis.Twili;
  const t = (es, en) => (Twili.t ? Twili.t(es, en) : es);
  const ACH_KEY = 'twili-achievements';
  const NOTIF_SEEN_KEY = 'twili-notif-seen';
  const MOBILE_NOTICE_KEY = 'twili-mobile-notice';

  const getBaseNotifications = () => [
    {
      id: 'tip-wallpaper',
      app: 'Twili Notify',
      title: t('Cambia el wallpaper', 'Change the wallpaper'),
      body: t(
        'Elige un fondo arriba a la derecha para cambiar la paleta de colores.',
        'Pick a wallpaper at the top right to switch the color palette.'
      ),
      actionLabel: t('Abrir Wallpapers', 'Open Wallpapers'),
      run: () => document.getElementById('wallpaper-dialog')?.showModal(),
    },
    {
      id: 'tip-launcher',
      app: 'Twili Notify',
      title: t('Atajo Ctrl + K', 'Shortcut Ctrl + K'),
      body: t(
        'Abre el launcher para ir directo a proyectos, libros, temas o copiar el correo.',
        'Open the launcher to jump directly to projects, books, themes, or copy the email.'
      ),
      actionLabel: t('Abrir Launcher', 'Open Launcher'),
      run: () => document.getElementById('launcher-dialog')?.showModal(),
    },
    {
      id: 'tip-workspaces',
      app: 'Twili Notify',
      title: 'Workspaces (1–5)',
      body: t(
        'Usa las teclas 1 al 5 o las cápsulas de arriba para cambiar de vista.',
        'Use keys 1 to 5 or the top pills to switch views.'
      ),
    },
    {
      id: 'tip-float',
      app: 'Twili Notify',
      title: t('Vista rápida', 'Quick view'),
      body: t(
        'Haz clic en un proyecto, libro, certificado o en la foto de perfil para verlo en ventana flotante.',
        'Click a project, book, certificate, or the profile photo to inspect it in a floating window.'
      ),
    },
  ];

  let toastTimer;
  let lastToast = '';
  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    const text = msg === lastToast ? `${msg}\u00A0` : msg;
    lastToast = text;
    el.textContent = text;
    el.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.classList.remove('is-visible');
      el.textContent = '';
    }, 2400);
  }

  function getNotifications() {
    const achNotifs = [...unlocked]
      .reverse()
      .map((id) => {
        const meta = Twili.ACHIEVEMENTS.find((a) => a.id === id);
        return meta
          ? {
              id: `ach-${id}`,
              app: t('Twili Logros', 'Twili Achievements'),
              title: `🏆 ${meta.title}`,
              body: meta.desc,
            }
          : null;
      })
      .filter(Boolean);
    return [...achNotifs, ...getBaseNotifications()];
  }

  function renderNotifications() {
    const notifications = getNotifications();
    const list = document.getElementById('notif-list');
    const count = document.getElementById('notif-count');
    const badge = document.getElementById('notif-badge');
    if (count) count.textContent = String(notifications.length);
    if (badge) badge.textContent = String(notifications.length);
    if (!list) return;

    list.replaceChildren();

    for (const n of notifications) {
      const card = document.createElement('article');
      card.className = 'notif-card';

      const head = document.createElement('div');
      head.className = 'notif-card-head';
      const appSpan = document.createElement('span');
      appSpan.textContent = n.app;
      head.append(appSpan);

      const title = document.createElement('div');
      title.className = 'notif-card-title';
      title.textContent = n.title;

      const body = document.createElement('p');
      body.className = 'notif-card-body';
      body.textContent = n.body;

      card.append(head, title, body);

      if (n.actionLabel && n.run) {
        const act = document.createElement('button');
        act.type = 'button';
        act.className = 'notif-card-act';
        act.textContent = n.actionLabel;
        act.addEventListener('click', () => {
          document.getElementById('notif-dialog')?.close();
          n.run();
        });
        card.appendChild(act);
      }

      list.appendChild(card);
    }
  }

  function loadAchievements() {
    try {
      const raw = JSON.parse(localStorage.getItem(ACH_KEY) || '[]');
      return new Set(Array.isArray(raw) ? raw : []);
    } catch {
      return new Set();
    }
  }

  const unlocked = loadAchievements();

  function unlockAchievement(id) {
    if (unlocked.has(id)) return false;
    const meta = Twili.ACHIEVEMENTS.find((a) => a.id === id);
    if (!meta) return false;
    unlocked.add(id);
    try {
      localStorage.setItem(ACH_KEY, JSON.stringify([...unlocked]));
    } catch {}
    document.getElementById('notif-btn')?.classList.add('has-unread');
    renderNotifications();
    showToast(`🏆 ${t('Logro', 'Achievement')}: ${meta.title}`);
    return true;
  }

  function legacyCopy(text) {
    const prev = document.activeElement;
    const field = Object.assign(document.createElement('textarea'), { value: text });
    field.setAttribute('readonly', '');
    field.style.cssText = 'position:fixed;inset-block-start:0;opacity:0';
    document.body.append(field);
    field.select();
    try {
      return document.execCommand('copy');
    } finally {
      field.remove();
      prev?.focus({ preventScroll: true });
    }
  }

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(Twili.PROFILE.email);
      showToast(`${t('Copiado', 'Copied')}: ${Twili.PROFILE.email}`);
    } catch {
      if (legacyCopy(Twili.PROFILE.email)) showToast(`${t('Copiado', 'Copied')}: ${Twili.PROFILE.email}`);
      else showToast(`${t('No se pudo copiar', 'Could not copy')}: ${Twili.PROFILE.email}`);
    }
  }

  function initClock() {
    const el = document.getElementById('clock');
    if (!el) return;
    const tick = () => {
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      const timeStr = `${hh}:${mm}`;
      el.textContent = timeStr;
      el.dateTime = now.toISOString();
      const desktopClock = document.getElementById('desktop-clock');
      if (desktopClock) {
        desktopClock.firstElementChild.textContent = hh;
        desktopClock.lastElementChild.textContent = mm;
      }
    };
    tick();
    setInterval(tick, 15000);
  }

  document.addEventListener('click', (e) => {
    const demo = e.target.closest('[data-demo-toast]');
    if (demo) {
      e.preventDefault();
      showToast(demo.dataset.demoToast);
      demo.closest('details')?.removeAttribute('open');
    }
    if (e.target.closest('[data-action="copy-email"]')) copyEmail();
  });

  const notifBtn = document.getElementById('notif-btn');
  const markNotifsSeen = () => {
    notifBtn?.classList.remove('has-unread');
    try { localStorage.setItem(NOTIF_SEEN_KEY, '1'); } catch {}
  };
  try {
    if (!localStorage.getItem(NOTIF_SEEN_KEY)) notifBtn?.classList.add('has-unread');
  } catch {
    notifBtn?.classList.add('has-unread');
  }
  notifBtn?.addEventListener('click', markNotifsSeen);

  function syncStaticLang() {
    const code = document.getElementById('lang-code');
    if (code) code.textContent = Twili.lang.toUpperCase();

    const langBtn = document.getElementById('lang-toggle');
    if (langBtn) {
      langBtn.setAttribute('aria-label', t('Cambiar idioma a inglés', 'Switch language to Spanish'));
      langBtn.setAttribute('title', t('Idioma: Español (cambiar a EN)', 'Language: English (switch to ES)'));
    }

    const descMeta = document.querySelector('meta[name="description"]');
    if (descMeta) {
      descMeta.content = t(
        'Portafolio de Joel Josafat Hernández Saucedo, desarrollador backend y full-stack. Interfaz inspirada en Twili y Hyprland.',
        'Portfolio of Joel Josafat Hernández Saucedo, backend and full-stack developer. Interface inspired by Twili and Hyprland.'
      );
    }

    const setAttr = (sel, attr, es, en) => {
      const el = document.querySelector(sel);
      if (el) el.setAttribute(attr, t(es, en));
    };
    const setText = (sel, es, en) => {
      const el = document.querySelector(sel);
      if (el) el.textContent = t(es, en);
    };

    setAttr('.arch-btn', 'aria-label', 'Volver al inicio (WS 01)', 'Back to home (WS 01)');
    setAttr('.arch-btn', 'title', 'Twili · Inicio', 'Twili · Home');
    setAttr('.c-notch', 'aria-label', 'Abrir launcher (Ctrl+K)', 'Open launcher (Ctrl+K)');
    const islandHover = document.querySelector('.island-hover');
    if (islandHover) {
      islandHover.innerHTML = `${t('Disponible', 'Available')} · Morelia, MX · <kbd>Ctrl+K</kbd>`;
    }
    setAttr('#theme-toggle', 'title', 'Cambiar tema claro/oscuro', 'Toggle light/dark theme');
    setText('.theme-opt-light .sr-only', 'Cambiar a tema claro', 'Switch to light theme');
    setText('.theme-opt-dark .sr-only', 'Cambiar a tema oscuro', 'Switch to dark theme');
    setAttr('[commandfor="wallpaper-dialog"]', 'aria-label', 'Selector de wallpapers y temas', 'Wallpaper and theme picker');
    setAttr('[commandfor="wallpaper-dialog"]', 'title', 'Wallpapers y temas', 'Wallpapers & themes');
    setAttr('#notif-btn', 'aria-label', 'Abrir notificaciones de Twili', 'Open Twili notifications');
    setAttr('#notif-btn', 'title', 'Notificaciones', 'Notifications');

    setAttr('#launcher-dialog .launcher-close', 'aria-label', 'Cerrar launcher', 'Close launcher');
    setAttr('#launcher-input', 'placeholder', 'Buscar workspace, proyecto, libro, tema...', 'Search workspace, project, book, theme...');
    setAttr('#launcher-input', 'aria-label', 'Filtrar comandos', 'Filter commands');
    setAttr('#launcher-list', 'aria-label', 'Comandos disponibles', 'Available commands');

    setText('#wall-modal-title', 'Wallpapers', 'Wallpapers');
    setAttr('#wallpaper-dialog .wall-modal-head .icon-btn', 'aria-label', 'Cerrar selector de wallpapers', 'Close wallpaper picker');
    setAttr('#wall-strips', 'aria-label', 'Fondos y temas Matugen', 'Matugen wallpapers and themes');
    setText('[data-set-theme="classic-dark"]', 'Oscuro', 'Dark');
    setText('[data-set-theme="classic-light"]', 'Claro', 'Light');
    setText('[data-set-theme="system"]', 'Sistema', 'System');
    setText('#wallpaper-dialog .btn-primary', '✓ Aplicar', '✓ Apply');

    setAttr('#float-dialog .icon-btn', 'aria-label', 'Cerrar ventana flotante', 'Close floating window');
    setText('#notif-title', 'Notificaciones', 'Notifications');
    setAttr('#notif-dialog .icon-btn', 'aria-label', 'Cerrar notificaciones', 'Close notifications');

    setText('#mobile-notice-title', 'Mejor en escritorio', 'Best on desktop');
    setText(
      '#mobile-notice-body',
      'Este portafolio emula un escritorio Hyprland. Puedes explorarlo aquí, pero la experiencia completa está pensada para navegador web de escritorio.',
      'This portfolio emulates a Hyprland desktop. You can browse it here, but the full experience is designed for a desktop web browser.'
    );
    setText('#mobile-notice-close', 'Entendido', 'Got it');
  }

  function applyLanguage(lang, { persist = true } = {}) {
    Twili.setLang(lang, { persist });
    syncStaticLang();
    renderNotifications();
    Twili.refreshWorkspaceNav?.();
    Twili.refreshCurrentWorkspace?.();
    Twili.refreshLauncher?.();
    Twili.refreshThemeLang?.();
  }

  Twili.toggleLang = () => applyLanguage(Twili.lang === 'en' ? 'es' : 'en');
  document.getElementById('lang-toggle')?.addEventListener('click', Twili.toggleLang);
  window.addEventListener('storage', (e) => {
    if (e.key === 'twili-lang' && (e.newValue === 'es' || e.newValue === 'en')) {
      applyLanguage(e.newValue, { persist: false });
    }
  });

  function initMobileNotice() {
    const dialog = document.getElementById('mobile-notice-dialog');
    if (!dialog) return;
    // shortcut: uses viewport+coarse-pointer heuristic instead of UA sniffing; update if foldable/tablet edge cases matter
    const isMobile = window.matchMedia?.('(max-width: 900px) and (pointer: coarse)').matches;
    if (!isMobile) return;
    try {
      if (sessionStorage.getItem(MOBILE_NOTICE_KEY)) return;
    } catch {}
    dialog.addEventListener(
      'close',
      () => {
        dialog.returnValue = '';
        try { sessionStorage.setItem(MOBILE_NOTICE_KEY, '1'); } catch {}
      },
      { once: true }
    );
    if (!dialog.open) dialog.showModal();
  }

  Twili.initMobileNotice = initMobileNotice;

  renderNotifications();
  syncStaticLang();
  Twili.initTheme((themeId) => {
    if (themeId.startsWith('wall-')) unlockAchievement('matugen-fan');
  });
  Twili.initWorkspaces({
    unlock: (id) => {
      // Refreshing unlocks again, so only refresh for new achievements or it recurses forever
      if (unlockAchievement(id) && document.querySelector('[data-tile="achievements"]')) Twili.refreshCurrentWorkspace();
    },
    getUnlocked: () => unlocked,
  });
  Twili.initLauncher({
    onCopyEmail: copyEmail,
    onOpen: () => unlockAchievement('launcher-pro'),
  });
  initClock();
  initMobileNotice();
})();
