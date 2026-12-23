(() => {
  const Twili = (globalThis.Twili = globalThis.Twili || {});

  function initProgressivePolyfills() {
    // Offline/file://-safe fallback when native Invoker Commands (commandfor/command) are absent
    if (!('commandForElement' in HTMLButtonElement.prototype)) {
      document.addEventListener('click', (e) => {
        const btn = e.target.closest('button[commandfor][command]');
        if (!btn) return;
        const target = document.getElementById(btn.getAttribute('commandfor'));
        if (!target || target.tagName !== 'DIALOG') return;
        const cmd = btn.getAttribute('command');
        if (cmd === 'show-modal' && !target.open) target.showModal();
        else if (cmd === 'close' && target.open) target.close();
      });
    }

    // Fallback for <dialog closedby="any"> in browsers without closedBy support (e.g. Safari)
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const outside = (e, dlg) => {
        const r = dlg.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      for (const dlg of document.querySelectorAll('dialog[closedby="any"]')) {
        let pressedOutside = false;
        dlg.addEventListener('pointerdown', (e) => {
          pressedOutside = outside(e, dlg);
        });
        dlg.addEventListener('pointerup', (e) => {
          if (pressedOutside && outside(e, dlg)) dlg.close();
        });
      }
    }
  }

  function initLauncher({ onCopyEmail, onOpen }) {
    initProgressivePolyfills();

    const dialog = document.getElementById('launcher-dialog');
    const input = document.getElementById('launcher-input');
    const list = document.getElementById('launcher-list');

    const buildCommands = () => {
      const t = Twili.t || ((es) => es);
      const { PROFILE, WORKSPACES, PROJECTS, BOOKS, WALLPAPERS } = Twili;
      return [
        ...WORKSPACES.map((w) => ({
          label: `Workspace ${w.num}: ${w.title}`,
          cat: `WS ${w.num}`,
          run: () => Twili.setWorkspace(w.id),
        })),
        ...PROJECTS.map((p) => ({
          label: `${t('Proyecto', 'Project')}: ${p.title}`,
          cat: 'FLOAT',
          run: () => Twili.inspectProject(p.id),
        })),
        ...BOOKS.map((b) => ({
          label: `${t('Libro', 'Book')}: ${b.title}`,
          cat: t('LIBRO', 'BOOK'),
          run: () => {
            Twili.setWorkspace('library');
            Twili.inspectBook(b.id);
          },
        })),
        { label: t('Cambiar wallpaper', 'Change wallpaper'), cat: 'TWILI', run: () => document.getElementById('wallpaper-dialog')?.showModal() },
        { label: t('Cambiar idioma (ES / EN)', 'Switch language (ES / EN)'), cat: 'TWILI', run: () => Twili.toggleLang?.() },
        { label: t('Copiar correo', 'Copy email'), cat: t('ACCIÓN', 'ACTION'), run: () => onCopyEmail() },
        { label: t('Abrir CV (PDF)', 'Open CV (PDF)'), cat: 'LINK', run: () => window.open(PROFILE.cv, '_blank', 'noopener') },
        { label: t('Abrir GitHub', 'Open GitHub'), cat: 'LINK', run: () => window.open(PROFILE.github, '_blank', 'noopener') },
        { label: t('Abrir LinkedIn', 'Open LinkedIn'), cat: 'LINK', run: () => window.open(PROFILE.linkedin, '_blank', 'noopener') },
        ...WALLPAPERS.map((w) => ({
          label: `Matugen: ${w.name}`,
          cat: t('TEMA', 'THEME'),
          run: () => Twili.applyTheme(w.id),
        })),
      ];
    };

    let commands = buildCommands();
    let filtered = commands;
    let activeIdx = 0;

    function renderList() {
      list.replaceChildren();
      filtered.forEach((item, idx) => {
        const li = document.createElement('li');
        li.setAttribute('role', 'presentation');
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'launcher-item';
        btn.id = `launcher-opt-${idx}`;
        btn.setAttribute('role', 'option');
        btn.setAttribute('aria-selected', String(idx === activeIdx));
        const labelSpan = document.createElement('span');
        labelSpan.textContent = item.label;
        const catSpan = document.createElement('span');
        catSpan.className = 'launcher-item-cat';
        catSpan.textContent = item.cat;
        btn.append(labelSpan, catSpan);
        btn.addEventListener('click', () => {
          dialog.close();
          item.run();
        });
        li.appendChild(btn);
        list.appendChild(li);
      });
      if (filtered.length) input.setAttribute('aria-activedescendant', `launcher-opt-${activeIdx}`);
      else input.removeAttribute('aria-activedescendant');
    }

    input.addEventListener('input', () => {
      const q = input.value.trim().toLowerCase();
      filtered = commands.filter(
        (c) => c.label.toLowerCase().includes(q) || c.cat.toLowerCase().includes(q)
      );
      activeIdx = 0;
      renderList();
    });

    input.addEventListener('keydown', (e) => {
      if (!filtered.length) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        activeIdx = (activeIdx + 1) % filtered.length;
        renderList();
        list.children[activeIdx]?.scrollIntoView?.({ block: 'nearest' });
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        activeIdx = (activeIdx - 1 + filtered.length) % filtered.length;
        renderList();
        list.children[activeIdx]?.scrollIntoView?.({ block: 'nearest' });
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (e.isComposing || e.keyCode === 229) return;
        const chosen = filtered[activeIdx];
        if (chosen) {
          dialog.close();
          chosen.run();
        }
      }
    });

    dialog.addEventListener('close', () => {
      dialog.returnValue = '';
      input.value = '';
      filtered = commands;
      activeIdx = 0;
      renderList();
    });

    const observer = new MutationObserver(() => {
      if (dialog.open) onOpen?.();
    });
    observer.observe(dialog, { attributes: true, attributeFilter: ['open'] });

    window.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (dialog.open) dialog.close();
        else {
          renderList();
          dialog.showModal();
        }
      }
    });

    Twili.refreshLauncher = () => {
      commands = buildCommands();
      const q = input.value.trim().toLowerCase();
      filtered = q
        ? commands.filter((c) => c.label.toLowerCase().includes(q) || c.cat.toLowerCase().includes(q))
        : commands;
      activeIdx = 0;
      renderList();
    };

    renderList();
  }

  Twili.initLauncher = initLauncher;
})();
