(() => {
  const Twili = globalThis.Twili;
  const ACH_KEY = 'twili-achievements';
  const NOTIF_SEEN_KEY = 'twili-notif-seen';

  let notifications = [
    {
      id: 'tip-wallpaper',
      app: 'Twili Notify',
      title: 'Cambia el wallpaper',
      body: 'Elige un fondo arriba a la derecha para cambiar la paleta de colores.',
      actionLabel: 'Abrir Wallpapers',
      run: () => document.getElementById('wallpaper-dialog')?.showModal(),
    },
    {
      id: 'tip-launcher',
      app: 'Twili Notify',
      title: 'Atajo Ctrl + K',
      body: 'Abre el launcher para ir directo a proyectos, libros, temas o copiar el correo.',
      actionLabel: 'Abrir Launcher',
      run: () => document.getElementById('launcher-dialog')?.showModal(),
    },
    {
      id: 'tip-workspaces',
      app: 'Twili Notify',
      title: 'Workspaces (1–5)',
      body: 'Usa las teclas 1 al 5 o las cápsulas de arriba para cambiar de vista.',
    },
    {
      id: 'tip-float',
      app: 'Twili Notify',
      title: 'Vista rápida',
      body: 'Haz clic en un proyecto, libro, certificado o en la foto de perfil para verlo en ventana flotante.',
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

  function renderNotifications() {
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
    if (unlocked.has(id)) return;
    const meta = Twili.ACHIEVEMENTS.find((a) => a.id === id);
    if (!meta) return;
    unlocked.add(id);
    try {
      localStorage.setItem(ACH_KEY, JSON.stringify([...unlocked]));
    } catch {}
    notifications.unshift({
      id: `ach-${id}`,
      app: 'Twili Logros',
      title: `🏆 ${meta.title}`,
      body: meta.desc,
    });
    document.getElementById('notif-btn')?.classList.add('has-unread');
    renderNotifications();
    showToast(`🏆 Logro: ${meta.title}`);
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
      showToast(`Copiado: ${Twili.PROFILE.email}`);
    } catch {
      if (legacyCopy(Twili.PROFILE.email)) showToast(`Copiado: ${Twili.PROFILE.email}`);
      else showToast(`No se pudo copiar: ${Twili.PROFILE.email}`);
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
      if (desktopClock) desktopClock.textContent = timeStr;
    };
    tick();
    setInterval(tick, 15000);
  }

  Twili.showToast = (message) => showToast(message);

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

  renderNotifications();
  Twili.initTheme((themeId) => {
    if (themeId.startsWith('wall-')) unlockAchievement('matugen-fan');
  });
  Twili.initWorkspaces({
    unlock: (id) => {
      unlockAchievement(id);
      if (document.querySelector('[data-tile="achievements"]')) Twili.refreshCurrentWorkspace();
    },
    getUnlocked: () => unlocked,
  });
  Twili.initLauncher({
    onCopyEmail: copyEmail,
    onOpen: () => unlockAchievement('launcher-pro'),
  });
  initClock();
})();
