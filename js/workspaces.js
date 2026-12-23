(() => {
  const Twili = (globalThis.Twili = globalThis.Twili || {});
  const t = (es, en) => (Twili.t ? Twili.t(es, en) : es);

  let currentWs = 'home';
  let socialFeedTab = 'posts';
  let activeProjectId = 'finguardian';
  let zenPageTheme = 'dark';
  let zenSidebarOpen = false;
  let jugando = false;
  let unlockFn = () => {};
  let getUnlockedFn = () => new Set();
  const visitedWs = new Set(['home']);

  const esc = (str) =>
    String(str)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;');

  const ICON = {
    verified: '<svg class="verified-icon" viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-label="Perfil verificado"><path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0 1 12 2.944a11.955 11.955 0 0 1-8.618 3.04A12.02 12.02 0 0 0 3 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/></svg>',
    pin: '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 17v5M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/></svg>',
    map: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>',
    briefcase: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/></svg>',
    edu: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>',
    sun: '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41"/></svg>',
    moon: '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>',
    copy: '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
    mail: '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/></svg>',
    file: '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/></svg>',
    play: '<svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>',
    ext: '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M7 17 17 7M7 7h10v10"/></svg>',
  };

  /* App chrome icons (Breeze / Adwaita style, currentColor) */
  const APP_ICON = {
    back: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m10 3-5 5 5 5"/></svg>',
    forward: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 3 5 5-5 5"/></svg>',
    home: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 7.5 8 2.5l5.5 5v6h-4v-4h-3v4h-4z"/></svg>',
    grid: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><rect x="2.2" y="2.2" width="4.8" height="4.8" rx=".8"/><rect x="9" y="2.2" width="4.8" height="4.8" rx=".8"/><rect x="2.2" y="9" width="4.8" height="4.8" rx=".8"/><rect x="9" y="9" width="4.8" height="4.8" rx=".8"/></svg>',
    details: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M2.5 3.5h11M2.5 6.5h11M2.5 9.5h11M2.5 12.5h11"/></svg>',
    search: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="7" cy="7" r="4"/><path d="m10.2 10.2 3.4 3.4"/></svg>',
    menu: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M3 4.5h10M3 8h10M3 11.5h10"/></svg>',
    trash: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.8 4.2h10.4M6.2 4.2V2.6h3.6v1.6M4.4 4.2l.5 9h6.2l.5-9M6.6 6.5v4.4M9.4 6.5v4.4"/></svg>',
    star: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" aria-hidden="true"><path d="m8 2.2 1.7 3.5 3.9.5-2.8 2.7.7 3.9L8 11l-3.5 1.8.7-3.9-2.8-2.7 3.9-.5z"/></svg>',
    book: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" aria-hidden="true"><path d="M2.4 3.2h4c.9 0 1.6.7 1.6 1.6v8.6c0-.7-.6-1.3-1.3-1.3H2.4zM13.6 3.2h-4C8.7 3.2 8 3.9 8 4.8v8.6c0-.7.6-1.3 1.3-1.3h4.3z"/></svg>',
    panel: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="3" width="12" height="10" rx="1.5"/><path d="M6.2 3v10"/></svg>',
    reload: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 8a5 5 0 1 1-1.5-3.6"/><path d="M13 2.8V5.2h-2.4"/></svg>',
    globe: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><circle cx="8" cy="8" r="5.6"/><path d="M2.4 8h11.2M8 2.4c1.6 1.5 2.4 3.4 2.4 5.6S9.6 12.1 8 13.6C6.4 12.1 5.6 10.2 5.6 8S6.4 3.9 8 2.4Z"/></svg>',
    extensions: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="2" width="5" height="5" rx="1"/><rect x="9" y="2" width="5" height="5" rx="1"/><rect x="2" y="9" width="5" height="5" rx="1"/><path d="M11.5 9v5M9 11.5h5"/></svg>',
    download: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 2.5v7M5 6.7 8 9.7l3-3M2.8 12.8h10.4"/></svg>',
    plus: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M8 3.2v9.6M3.2 8h9.6"/></svg>',
  };

  const BOOK_COVER_META = {
    'think-like-a-programmer': {
      variant: 'cover-think',
      eyebrow: 'A pragmatic guide',
      title: 'Think<br>Like a<br>Programmer',
      author: 'V. Anton Spraul',
    },
    'dive-into-design-patterns': {
      variant: 'cover-patterns',
      eyebrow: 'Refactoring.Guru',
      title: 'Dive Into<br>Design<br>Patterns',
      author: 'Alexander Shvets',
    },
    'dive-into-refactoring': {
      variant: 'cover-refactor',
      eyebrow: 'Refactoring.Guru',
      title: 'Dive Into<br>Refactoring',
      author: 'Alexander Shvets',
    },
  };

  function renderBookCover(book, extraClass = '') {
    const meta = BOOK_COVER_META[book.id] ?? BOOK_COVER_META['think-like-a-programmer'];
    return `
      <span class="foliate-cover ${meta.variant} ${extraClass}" aria-hidden="true">
        <span class="cover-eyebrow">${esc(meta.eyebrow)}</span>
        <span class="cover-title">${meta.title}</span>
        <span class="cover-author">${esc(meta.author)}</span>
      </span>`;
  }

  function dolphinPdfIcon() {
    return `<svg viewBox="0 0 48 48" aria-hidden="true">
      <path d="M12 3h17l9 9v31.2a1.8 1.8 0 0 1-1.8 1.8H12a1.8 1.8 0 0 1-1.8-1.8V4.8A1.8 1.8 0 0 1 12 3Z" fill="#f5f6f7" stroke="#c6cbd0"/>
      <path d="M29 3v9h9" fill="#dfe3e6" stroke="#c6cbd0"/>
      <path d="M9.5 27h29v13.6h-29z" fill="#d95450"/>
      <text x="24" y="36.7" text-anchor="middle" font-family="Outfit, sans-serif" font-size="8.4" font-weight="700" fill="#fff" letter-spacing=".4">PDF</text>
      <path d="M16 13h13M16 18h9" stroke="#aeb6bd" stroke-width="1.6" stroke-linecap="round"/>
    </svg>`;
  }

  function dolphinLinkIcon() {
    return `<svg viewBox="0 0 48 48" aria-hidden="true">
      <path d="M12 3h17l9 9v31.2a1.8 1.8 0 0 1-1.8 1.8H12a1.8 1.8 0 0 1-1.8-1.8V4.8A1.8 1.8 0 0 1 12 3Z" fill="#f5f6f7" stroke="#c6cbd0"/>
      <path d="M29 3v9h9" fill="#dfe3e6" stroke="#c6cbd0"/>
      <g fill="none" stroke="#3b8fc4" stroke-width="1.8"><circle cx="24" cy="27" r="9"/><path d="M15 27h18M24 18c5.4 5 5.4 13 0 18-5.4-5-5.4-13 0-18Z"/></g>
    </svg>`;
  }

  function dolphinImageIcon() {
    return `<svg viewBox="0 0 48 48" aria-hidden="true">
      <path d="M12 3h17l9 9v31.2a1.8 1.8 0 0 1-1.8 1.8H12a1.8 1.8 0 0 1-1.8-1.8V4.8A1.8 1.8 0 0 1 12 3Z" fill="#f5f6f7" stroke="#c6cbd0"/>
      <path d="M29 3v9h9" fill="#dfe3e6" stroke="#c6cbd0"/>
      <rect x="10.5" y="17" width="27" height="17" rx="1.6" fill="#a9d3ee" stroke="#6e9fbe"/>
      <circle cx="18" cy="22.4" r="2.1" fill="#f3c64f"/>
      <path d="m12 33 7.4-7 5.5 4.6 3.5-3.3 7.1 5.7z" fill="#4e9b63"/>
      <path d="M16 39h16" stroke="#aeb6bd" stroke-width="1.6" stroke-linecap="round"/>
    </svg>`;
  }

  function openFloatWindow({ path, title, html, bare = false }) {
    const dlg = document.getElementById('float-dialog');
    document.getElementById('float-path').textContent = path;
    document.getElementById('float-body').innerHTML = `${
      bare ? '' : `<h1 id="float-title" class="hero-name" style="margin-bottom:10px">${esc(title)}</h1>`
    }${html}`;
    unlockFn('float-inspector');
    if (!dlg.open) {
      dlg.showModal();
      dlg.focus({ preventScroll: true });
    }
  }

  function inspectProject(id) {
    const p = Twili.PROJECTS.find((item) => item.id === id);
    if (!p) return;
    openFloatWindow({
      path: `~/vault/${t('proyectos', 'projects')}/${p.id}.md`,
      title: p.title,
      html: `
        ${p.image ? `<img class="project-cover" src="${esc(p.image)}" alt="${t('Vista previa de', 'Preview of')} ${esc(p.title)}" loading="lazy">` : ''}
        <p class="hero-role">${esc(p.tagline)}</p>
        <div class="tag-row">${p.stack.map((s) => `<span class="tag">${esc(s)}</span>`).join('')}</div>
        <p class="hero-summary">${esc(p.description)}</p>
        <div class="btn-row">
          ${p.videoUrl ? `<a class="btn btn-primary" href="${esc(p.videoUrl)}" target="_blank" rel="noopener">${ICON.play}<span>${t('Ver demo en YouTube', 'Watch demo on YouTube')}</span></a>` : ''}
          ${p.links.map((l, i) => `<a class="btn ${!p.videoUrl && i === 0 ? 'btn-primary' : ''}" href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)} ${ICON.ext}</a>`).join('')}
        </div>
      `,
    });
  }

  function inspectBook(id) {
    const b = Twili.BOOKS.find((item) => item.id === id);
    if (!b) return;
    openFloatWindow({
      path: `foliate — ${b.id}.epub`,
      title: b.title,
      bare: true,
      html: `
        <div class="foliate-sheet">
          ${renderBookCover(b, 'foliate-sheet-cover')}
          <div class="foliate-sheet-body">
            <p class="foliate-sheet-kicker">${esc(b.tag)}</p>
            <h2 id="float-title" class="hero-name">${esc(b.title)}</h2>
            <p class="foliate-sheet-author">${esc(b.author)}</p>
            <div class="foliate-sheet-meta">
              <span>EPUB</span>
              <span>${esc(b.status)}</span>
              <span>${Number(b.progress) || 0}% ${t('leído', 'read')}</span>
            </div>
            <div class="foliate-progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Number(b.progress) || 0}">
              <span style="width:${Number(b.progress) || 0}%"></span>
            </div>
            <p class="foliate-sheet-notes">${esc(b.notes)}</p>
            <div class="btn-row">
              <button type="button" class="btn btn-primary" data-demo-toast="${t('Foliate: archivo EPUB no incluido', 'Foliate: EPUB file not included')}">${t('Continuar lectura', 'Continue reading')}</button>
              <button type="button" class="btn" data-demo-toast="${t('Foliate: marcador guardado en ~/.local/share/foliate', 'Foliate: bookmark saved in ~/.local/share/foliate')}">${t('Añadir marcador', 'Add bookmark')}</button>
            </div>
          </div>
        </div>
      `,
    });
  }

  function inspectCert(id) {
    const c = Twili.CERTIFICATIONS.find((item) => item.id === id);
    if (!c) return;
    const viewer = { pdf: 'zathura', url: 'zen' }[c.type] ?? 'loupe';
    const mediaHtml = c.file
      ? c.type === 'pdf'
        ? `<div class="btn-row" style="margin:12px 0"><a class="btn btn-primary" href="${esc(c.file)}" target="_blank" rel="noopener">${t('Abrir PDF', 'Open PDF')} (${esc(c.filename)}) ${ICON.ext}</a></div>`
        : `<img class="project-cover" src="${esc(c.file)}" alt="${t('Certificado', 'Certificate')} ${esc(c.title)}">`
      : c.type === 'url'
      ? ''
      : `<div class="cert-placeholder">${t('Archivo aún no subido', 'File not uploaded yet')} (assets/certs/${esc(c.filename)}). ${t('Puedes ver la credencial en LinkedIn.', 'You can view the credential on LinkedIn.')}</div>`;

    openFloatWindow({
      path: `${viewer} — ${c.filename}`,
      title: c.title,
      html: `
        <p class="hero-role">${esc(c.issuer)} · ${esc(formatFileDate(c.date))}</p>
        ${mediaHtml}
        <p class="hero-summary">${esc(c.notes)}</p>
        ${c.url ? `<div class="btn-row"><a class="btn btn-primary" href="${esc(c.url)}" target="_blank" rel="noopener">${t('Ver certificado', 'View certificate')} ${ICON.ext}</a></div>` : ''}
      `,
    });
  }

  function openAvatarLightbox() {
    const { PROFILE } = Twili;
    openFloatWindow({
      path: '~/media/yo.webp',
      title: PROFILE.name,
      html: `<img class="avatar-lightbox-img" src="${esc(PROFILE.avatar)}" alt="${esc(PROFILE.name)}">`,
    });
  }

  function openPhoto({ src, alt }) {
    openFloatWindow({
      path: `loupe — ${src.split('/').pop()}`,
      bare: true,
      html: `<h1 id="float-title" class="sr-only">${esc(alt)}</h1><img class="post-photo-full" src="${esc(src)}" alt="${esc(alt)}">`,
    });
  }

  const localText = (text) => text[Twili.lang] ?? text.es;

  function postCard({ meta, pinned = false, lead = '', text, images = [], actions = '' }) {
    return `
      <article class="post-card">
        <img class="post-avatar" src="${esc(Twili.PROFILE.avatar)}" alt="" width="40" height="40">
        <div class="post-body">
          ${pinned ? `<div class="post-pinned-row">${ICON.pin}<span>${t('Publicación fijada', 'Pinned post')}</span></div>` : ''}
          <div class="post-head">
            <strong>Joel Hernández</strong>
            <span>@JoelJohs · ${esc(meta)}</span>
          </div>
          ${lead ? `<p class="post-lead">${esc(lead)}</p>` : ''}
          <p class="post-text">${esc(text)}</p>
          ${
            images.length
              ? `<div class="post-photos" data-count="${images.length}">${images
                  .map((img) => {
                    const alt = esc(localText(img.alt));
                    return `<button type="button" data-open-photo="${esc(img.src)}" aria-label="${t('Ampliar foto', 'Expand photo')}: ${alt}"><img src="${esc(img.src)}" alt="${alt}" loading="lazy"></button>`;
                  })
                  .join('')}</div>`
              : ''
          }
          ${actions ? `<div class="post-actions">${actions}</div>` : ''}
        </div>
      </article>`;
  }

  function renderGithubHeatmap() {
    const { contributions, from, levels } = Twili.GITHUB;
    const months = [];
    for (let week = 0; week * 7 < levels.length - 14; week += 1) {
      const d = new Date(`${from}T12:00:00`);
      d.setDate(d.getDate() + week * 7);
      if (d.getDate() <= 7) months.push(`<span style="grid-column:${week + 1} / span 3">${d.toLocaleDateString(t('es-MX', 'en-US'), { month: 'short' })}</span>`);
    }
    return `
      <div class="gh-heatmap" role="img" aria-label="${contributions} ${t('contribuciones en GitHub en el último año', 'GitHub contributions in the last year')}">
        <div class="gh-months">${months.join('')}</div>
        <div class="gh-days">${[...levels].map((l) => `<i data-level="${l}"></i>`).join('')}</div>
      </div>`;
  }

  function renderGithubFeed() {
    const { contributions, levels, publicRepos, languages, repos, updated } = Twili.GITHUB;
    const stat = (value, label) => `<div><strong>${value}</strong><span>${label}</span></div>`;
    return `
      <div class="zen-pad gh-feed">
        <div class="gh-stats">
          ${stat(contributions, t('contribuciones en el último año', 'contributions in the last year'))}
          ${stat(levels.replaceAll('0', '').length, t('días con actividad', 'active days'))}
          ${stat(publicRepos, t('repositorios públicos', 'public repositories'))}
        </div>
        ${renderGithubHeatmap()}

        <h2 class="gh-title">${t('Lenguaje principal por repositorio', 'Main language by repository')}</h2>
        <ul class="gh-langs" role="list">
          ${languages
            .map(([name, count]) => `<li><span>${esc(name)}</span><i style="width:${(count / languages[0][1]) * 100}%"></i><b>${count}</b></li>`)
            .join('')}
        </ul>

        <h2 class="gh-title">${t('Actualizados recientemente', 'Recently updated')}</h2>
        <ul class="gh-repos" role="list">
          ${repos
            .map(
              (r) => `
              <li><a href="${esc(r.url)}" target="_blank" rel="noopener">
                <strong>${esc(r.name)}</strong>
                <span>${esc(r.description)}</span>
                <small>${[r.language, r.stars ? `★ ${r.stars}` : '', formatFileDate(r.pushed)].filter(Boolean).map(esc).join(' · ')}</small>
              </a></li>`
            )
            .join('')}
        </ul>
        <p class="gh-updated">${t('Datos públicos de GitHub al', 'Public GitHub data as of')} ${formatFileDate(updated)}</p>
      </div>`;
  }

  function renderProfileFeed() {
    const { PROFILE, EXPERIENCE, PROJECTS } = Twili;
    if (socialFeedTab === 'experience') {
      return `
        <div class="zen-pad">
          <div class="timeline">
            ${EXPERIENCE.map(
              (e) => `
              <article class="timeline-item">
                <div class="timeline-head">
                  <span class="timeline-role">${esc(e.role)}</span>
                  <span class="timeline-period">${esc(e.period)}</span>
                </div>
                <div class="timeline-company">${esc(e.company)}</div>
                <p class="timeline-desc">${esc(e.desc)}</p>
              </article>`
            ).join('')}
            <article class="timeline-item">
              <div class="timeline-head">
                <span class="timeline-role">${esc(PROFILE.education.degree)}</span>
                <span class="timeline-period">${esc(PROFILE.education.period)}</span>
              </div>
              <div class="timeline-company">${esc(PROFILE.education.school)}</div>
            </article>
          </div>
        </div>`;
    }

    if (socialFeedTab === 'github') return renderGithubFeed();

    const [currentJob, secondJob] = EXPERIENCE;
    const flagship = PROJECTS[0];
    const jobLead = (job) => `${job.role} ${t('en', 'at')} ${job.company}`;
    const posts = [...Twili.POSTS].sort((a, b) => b.date.localeCompare(a.date));
    return [
      postCard({
        pinned: true,
        meta: currentJob.period,
        lead: jobLead(currentJob),
        text: currentJob.desc,
        actions: `<button type="button" class="post-action-btn" data-social-tab="experience">${t('Ver trayectoria completa', 'View full experience')}</button>`,
      }),
      ...posts.map((p) =>
        postCard({
          meta: formatFileDate(p.date),
          text: localText(p.text),
          images: p.images,
          actions: p.url
            ? `<a class="post-action-btn" href="${esc(p.url)}" target="_blank" rel="noopener">${t('Ver en', 'View on')} ${esc(new URL(p.url).hostname.replace(/^www\./, ''))} ${ICON.ext}</a>`
            : '',
        })
      ),
      postCard({ meta: secondJob.period, lead: jobLead(secondJob), text: secondJob.desc }),
      postCard({
        meta: t('Proyecto destacado', 'Featured project'),
        lead: flagship.title,
        text: flagship.description,
        actions: `
          <button type="button" class="post-action-btn" data-inspect-project="${esc(flagship.id)}">${t('Ver detalle', 'View details')} ${ICON.ext}</button>
          ${flagship.videoUrl ? `<a class="post-action-btn" href="${esc(flagship.videoUrl)}" target="_blank" rel="noopener">${ICON.play}<span>${t('Ver demo en YouTube', 'Watch demo on YouTube')}</span></a>` : ''}`,
      }),
    ].join('');
  }

  function renderZenProfile() {
    const { PROFILE, EXPERIENCE, PROJECTS } = Twili;
    const currentJob = EXPERIENCE[0];

    return `
      <div class="profile-banner">
        <div class="banner-status">
          <span class="banner-status-dot" aria-hidden="true"></span>
          ${t('DISPONIBLE', 'AVAILABLE')}
        </div>
        <div class="banner-content">
          <div class="banner-name">Joel Hernández</div>
          <div class="banner-sub">
            <span class="banner-prompt">&gt;_</span>
            Backend &amp; Full-Stack Dev
            <span class="banner-cursor" aria-hidden="true"></span>
          </div>
          <div class="banner-divider" aria-hidden="true"></div>
          <div class="banner-stats">
            <div class="banner-stat">
              <span class="banner-stat-label">${t('EGRESO ISC', 'CSE GRADUATION')}</span>
              <span class="banner-stat-val">${t('DIC 2026', 'DEC 2026')}</span>
            </div>
            <div class="banner-stat">
              <span class="banner-stat-label">STACK</span>
              <span class="banner-stat-val">NODE · PYTHON · SQL</span>
            </div>
            <div class="banner-stat">
              <span class="banner-stat-label">${t('UBICACIÓN', 'LOCATION')}</span>
              <span class="banner-stat-val">MORELIA, MX</span>
            </div>
          </div>
        </div>
      </div>

      <div class="profile-body">
        <div class="profile-header-pad">
          <div class="profile-top">
            <button type="button" class="avatar-btn" data-open-avatar aria-label="${t('Ampliar foto de perfil de', 'Expand profile photo of')} ${esc(PROFILE.name)}">
              <img class="profile-avatar" src="${esc(PROFILE.avatar)}" alt="${esc(PROFILE.name)}" width="112" height="112">
            </button>
            <div class="btn-row">
              <a class="btn" href="${esc(PROFILE.github)}" target="_blank" rel="noopener">GitHub ${ICON.ext}</a>
              <button type="button" class="btn btn-primary" data-action="copy-email">${t('Copiar correo', 'Copy email')}</button>
            </div>
          </div>

          <div class="profile-name-row">
            <h1 class="hero-name">${esc(PROFILE.name)}</h1>
            ${ICON.verified}
          </div>
          <p class="profile-handle">@JoelJohs · ${esc(PROFILE.subtitle)}</p>
          <p class="hero-summary">${esc(PROFILE.summary)}</p>

          <div class="profile-meta">
            <span class="meta-item">${ICON.map}<span>${esc(PROFILE.location)}</span></span>
            <span class="meta-item">${ICON.briefcase}<span>${esc(currentJob.company)}</span></span>
            <span class="meta-item">${ICON.edu}<span>${esc(PROFILE.education.school)} (${esc(PROFILE.education.period)})</span></span>
          </div>

          <div class="profile-stats">
            <span><strong>${EXPERIENCE.length}</strong> ${t('experiencias', 'roles')}</span>
            <span><strong>${PROJECTS.length}</strong> ${t('proyectos', 'projects')}</span>
            <span><strong>ES / EN B1</strong> ${t('idiomas', 'languages')}</span>
          </div>
        </div>

        <div class="social-tabs" aria-label="${t('Secciones del perfil', 'Profile sections')}">
          <button type="button" class="social-tab" data-social-tab="posts" aria-pressed="${String(socialFeedTab === 'posts')}">${t('Posts', 'Posts')}</button>
          <button type="button" class="social-tab" data-social-tab="experience" aria-pressed="${String(socialFeedTab === 'experience')}">${t('Trayectoria', 'Experience')}</button>
          <button type="button" class="social-tab" data-social-tab="github" aria-pressed="${String(socialFeedTab === 'github')}">GitHub</button>
        </div>

        <div class="profile-feed">${renderProfileFeed()}</div>
      </div>
    `;
  }

  function renderNvimLines(lines, cursorLine) {
    return `<pre class="nvim-code"><code>${lines
      .map(
        (l, i) => `<span class="nvim-ln${i === cursorLine ? ' is-cursor' : ''}">${i + 1}</span><span class="nvim-row${
          i === cursorLine ? ' is-cursor' : ''
        }">${i === cursorLine ? '<span class="nvim-cursor" aria-hidden="true"></span>' : ''}${l}</span>`
      )
      .join('')}</code></pre>`;
  }

  const formatFileDate = (value) => {
    const d = new Date(`${value}T12:00:00`);
    return Number.isNaN(d.getTime())
      ? value
      : d.toLocaleDateString(t('es-MX', 'en-US'), { day: '2-digit', month: 'short', year: 'numeric' });
  };

  const wordCount = (p) => (p.description + ' ' + (p.highlights || []).join(' ')).trim().split(/\s+/).length;

  function renderNeovimStack() {
    const { PROFILE, STACK } = Twili;
    const lines = [
      `<span class="tok-com">// ${esc(PROFILE.handle)} — ${t('stack principal', 'main stack')}</span>`,
      `<span class="tok-kw">export const</span> <span class="tok-key">stack</span> = {`,
      ...STACK.map((s) => {
        const key = s.group.toLowerCase().replace(/[^a-z]+/g, '_');
        const vals = s.items.map((i) => `<span class="tok-str">'${esc(i)}'</span>`).join(', ');
        return `  <span class="tok-key">${key}</span>: [${vals}],`;
      }),
      `} <span class="tok-kw">as const</span>;`,
    ];
    return renderNvimLines(lines, lines.length - 1);
  }

  function yaziPreviewMarkup(item) {
    const glyph = ICON[item.icon] ?? ICON.file;
    return `
      <div class="yazi-preview-head">${glyph}<span>${esc(item.name)}</span></div>
      <div class="yazi-preview-meta">
        <span><b>${t('Tipo', 'Type')}</b><em>${esc(item.kind)}</em></span>
        <span><b>${t('Tamaño', 'Size')}</b><em>${esc(item.size)}</em></span>
        <span><b>${t('Modificado', 'Modified')}</b><em>${esc(item.date)}</em></span>
      </div>
      <p class="yazi-preview-note">${esc(item.note)}</p>`;
  }

  function renderYaziLinks() {
    const { PROFILE } = Twili;
    const items = [
      {
        key: 'cv',
        name: 'CV_Joel_Hernandez.pdf',
        kind: 'PDF',
        size: PROFILE.cvSize,
        date: formatFileDate(PROFILE.cvDate),
        note: t('Abrir en nueva pestaña', 'Open in new tab'),
        icon: 'file',
        href: PROFILE.cv,
        target: '_blank',
        meta: t('Descargar CV', 'Download CV'),
      },
      {
        key: 'email',
        name: 'email.copy',
        kind: t('Acción', 'Action'),
        size: '—',
        date: t('hoy', 'today'),
        note: t('Copiar al portapapeles', 'Copy to clipboard'),
        icon: 'copy',
        action: 'copy-email',
        meta: PROFILE.email,
      },
      {
        key: 'mail',
        name: 'mailto.desktop',
        kind: t('Correo', 'Email'),
        size: '—',
        date: t('hoy', 'today'),
        note: t('Escribir correo', 'Compose email'),
        icon: 'mail',
        href: `mailto:${PROFILE.email}`,
        meta: t('Enviar correo', 'Send email'),
      },
      {
        key: 'github',
        name: 'github.url',
        kind: t('Enlace', 'Link'),
        size: '—',
        date: t('hoy', 'today'),
        note: t('Abrir GitHub en nueva pestaña', 'Open GitHub in new tab'),
        icon: 'ext',
        href: PROFILE.github,
        target: '_blank',
        meta: '@JoelJohs',
      },
      {
        key: 'linkedin',
        name: 'linkedin.url',
        kind: t('Enlace', 'Link'),
        size: '—',
        date: t('hoy', 'today'),
        note: t('Abrir LinkedIn en nueva pestaña', 'Open LinkedIn in new tab'),
        icon: 'ext',
        href: PROFILE.linkedin,
        target: '_blank',
        meta: 'in/joel-johs',
      },
    ];

    const row = (it) => {
      const attrs = `data-yazi-item="${it.key}" data-yazi-name="${esc(it.name)}" data-yazi-kind="${esc(
        it.kind
      )}" data-yazi-size="${esc(it.size)}" data-yazi-date="${esc(it.date)}" data-yazi-note="${esc(
        it.note
      )}" data-yazi-icon="${it.icon}"`;
      const classes = `yazi-row${it.key === 'cv' ? ' is-selected' : ''}`;
      const content = `<span class="yazi-name">${ICON[it.icon]}<span>${esc(it.name)}</span></span><span class="yazi-meta">${esc(
        it.meta
      )}</span>`;
      return it.href
        ? `<li><a class="${classes}" href="${esc(it.href)}"${
            it.target ? ` target="${it.target}" rel="noopener"` : ''
          } ${attrs} title="${esc(it.note)}">${content}</a></li>`
        : `<li><button type="button" class="${classes}" data-action="${it.action}" ${attrs} title="${esc(
            it.note
          )}">${content}</button></li>`;
    };

    return `
      <div class="yazi-tui">
        <div class="yazi-cwd">~/links</div>
        <aside class="yazi-pane yazi-parent" aria-hidden="true">
          <span class="yazi-parent-item">projects</span>
          <span class="yazi-parent-item">assets</span>
          <span class="yazi-parent-item is-active">links</span>
        </aside>
        <div class="yazi-pane yazi-current">
          <ul class="yazi-list" role="list">${items.map(row).join('')}</ul>
        </div>
        <aside class="yazi-pane yazi-preview" data-yazi-preview aria-live="polite">
          ${yaziPreviewMarkup(items[0])}
        </aside>
      </div>
    `;
  }

  function renderWsHome() {
    const url = socialFeedTab === 'posts' ? 'twili.dev/@joeljohs' : `twili.dev/@joeljohs/${socialFeedTab}`;
    const themeIcon = zenPageTheme === 'dark' ? ICON.sun : ICON.moon;
    const themeLabel = zenPageTheme === 'dark'
      ? t('Cambiar el sitio a tema claro', 'Switch site to light theme')
      : t('Cambiar el sitio a tema oscuro', 'Switch site to dark theme');
    return `
      <div class="workspace-grid">
        <section class="tile tile-master tile-zen is-focused" data-tile="master" aria-label="${t('Zen Browser — Perfil', 'Zen Browser — Profile')}">
          <div class="zen-toolbar" role="toolbar" aria-label="${t('Barra de navegación de Zen Browser', 'Zen Browser navigation bar')}">
            <div class="zen-nav">
              <button type="button" class="app-btn" data-zen-sidebar-toggle aria-expanded="${String(
                zenSidebarOpen
              )}" aria-controls="zen-sidebar" aria-label="${
                zenSidebarOpen ? t('Ocultar barra lateral', 'Hide sidebar') : t('Mostrar barra lateral', 'Show sidebar')
              }" title="${zenSidebarOpen ? t('Ocultar barra lateral', 'Hide sidebar') : t('Mostrar barra lateral', 'Show sidebar')}">${APP_ICON.panel}</button>
              <button type="button" class="app-btn zen-compact-hide" aria-label="${t('Atrás', 'Back')}" title="${t('Atrás', 'Back')}" disabled>${APP_ICON.back}</button>
              <button type="button" class="app-btn zen-compact-hide" aria-label="${t('Adelante', 'Forward')}" title="${t('Adelante', 'Forward')}" disabled>${APP_ICON.forward}</button>
              <button type="button" class="app-btn" aria-label="${t('Recargar', 'Reload')}" title="${t('Recargar', 'Reload')}" data-demo-toast="${t('Zen: la página ya está actualizada', 'Zen: page is already up to date')}">${APP_ICON.reload}</button>
            </div>

            <div class="zen-urlbar">
              <span class="zen-site-icon" aria-hidden="true">${APP_ICON.globe}</span>
              <span class="zen-urlbar-text" id="zen-url-text">${url}</span>
              <span class="zen-urlbar-actions">
                <button type="button" class="app-btn zen-icon-sm" data-toggle-page-theme aria-label="${themeLabel}" title="${themeLabel}">${themeIcon}</button>
                <button type="button" class="app-btn zen-icon-sm" aria-label="${t('Marcar página', 'Bookmark page')}" title="${t('Marcar página', 'Bookmark page')}" data-demo-toast="${t('Zen: guardada en marcadores', 'Zen: saved to bookmarks')}">${APP_ICON.star}</button>
              </span>
            </div>

            <div class="zen-actions">
              <button type="button" class="app-btn zen-compact-hide" aria-label="${t('Extensiones', 'Extensions')}" title="${t('Extensiones', 'Extensions')}" data-demo-toast="${t('Zen: sin extensiones', 'Zen: no extensions')}">${APP_ICON.extensions}</button>
              <button type="button" class="app-btn zen-compact-hide" aria-label="${t('Descargas', 'Downloads')}" title="${t('Descargas', 'Downloads')}" data-demo-toast="${t('Zen: sin descargas recientes', 'Zen: no recent downloads')}">${APP_ICON.download}</button>
              <button type="button" class="zen-avatar-btn zen-compact-hide" data-open-avatar aria-label="${t('Ampliar foto de perfil', 'Expand profile photo')}"><img src="${esc(
                Twili.PROFILE.avatar
              )}" alt="" width="22" height="22"></button>
              <button type="button" class="app-btn" aria-label="${t('Menú de Zen', 'Zen menu')}" title="${t('Menú de Zen', 'Zen menu')}" data-demo-toast="Zen 1.27.1b">${APP_ICON.menu}</button>
            </div>
          </div>

          <div class="zen-body">
            <aside class="zen-sidebar" id="zen-sidebar" aria-label="${t('Pestañas de Zen Browser', 'Zen Browser tabs')}"${
              zenSidebarOpen ? '' : ' hidden'
            }>
              <nav class="zen-tabs" aria-label="${t('Pestañas abiertas', 'Open tabs')}">
                <button type="button" class="zen-tab is-active" aria-current="page">
                  <span class="zen-tab-favicon" aria-hidden="true">${APP_ICON.globe}</span>
                  <span class="zen-tab-copy"><span class="zen-tab-title">${t('Perfil', 'Profile')}</span><span class="zen-tab-url">twili.dev/@joeljohs</span></span>
                </button>
              </nav>
              <div class="zen-sidebar-foot">
                <span>${t('1 pestaña', '1 tab')}</span>
                <button type="button" class="zen-new-tab" data-demo-toast="${t('Zen: no se pueden abrir más pestañas aquí', 'Zen: cannot open more tabs here')}">${APP_ICON.plus}<span>${t('Nueva pestaña', 'New tab')}</span></button>
              </div>
            </aside>

            <div class="tile-body zen-viewport" data-page-theme="${zenPageTheme}">
              ${renderZenProfile()}
            </div>
          </div>
        </section>

        <div class="stack-col">
          <section class="tile tile-kitty" data-tile="nvim" aria-label="${t('Stack técnico en Neovim', 'Tech stack in Neovim')}">
            <div class="nvim-tabline" aria-hidden="true">
              <span class="nvim-buf is-active">stack.ts ●</span>
              <span class="nvim-buf">README.md</span>
            </div>
            <div class="tile-body nvim-body">${renderNeovimStack()}</div>
            <div class="nvim-statusline" aria-hidden="true">
              <span class="nvim-mode">NORMAL</span>
              <span class="nvim-branch"> main</span>
              <span class="nvim-file">stack.ts</span>
              <span class="nvim-pos">9:1</span>
              <span class="nvim-meta">utf-8 · ts</span>
            </div>
          </section>

          <aside class="tile tile-kitty" data-tile="summary" aria-label="${t('Yazi — CV y enlaces rápidos', 'Yazi — CV and quick links')}" data-yazi-current="cv">
            <div class="tile-body yazi-body">${renderYaziLinks()}</div>
            <div class="nvim-statusline" aria-hidden="true">
              <span class="nvim-mode">NOR</span>
              <span class="nvim-meta">-rw-r--r--</span>
              <span class="nvim-mode"><span data-yazi-pos>1</span>/5</span>
            </div>
          </aside>
        </div>
      </div>
    `;
  }

  function renderNeovimWip() {
    const lines = [
      `<span class="tok-kw"># ${t('En desarrollo (WIP)', 'In progress (WIP)')}</span>`,
      `<span class="tok-com">&gt; ${t('Cosas en las que estoy trabajando', 'Things I am working on')}</span>`,
      '',
    ];
    for (const w of Twili.WIP_PROJECTS) {
      lines.push(`<span class="tok-key">## [${esc(w.tag)}] ${esc(w.name)}</span>`);
      lines.push(`<span class="tok-str">- ${esc(w.desc)}</span>`);
      lines.push('');
    }
    return renderNvimLines(lines, 3);
  }

  function renderObsidianNote(p) {
    return `
      <h1 class="hero-name">${esc(p.title)}</h1>
      <p class="hero-role">${esc(p.tagline)}</p>
      <h2 class="obs-props-title">${t('Propiedades', 'Properties')}</h2>
      <div class="obs-props">
        <span class="obs-prop-key">${t('estado', 'status')}</span><span class="obs-prop-val">${esc(p.status)}</span>
        <span class="obs-prop-key">stack</span><span class="obs-prop-val">${esc(p.stack.join(' · '))}</span>
      </div>
      ${p.image ? `<img class="project-cover" src="${esc(p.image)}" alt="${t('Vista previa de', 'Preview of')} ${esc(p.title)}" loading="lazy">` : ''}
      <h2 class="obs-section-title">${t('Resumen', 'Summary')}</h2>
      <p class="hero-summary">${esc(p.description)}</p>
      ${
        p.highlights?.length
          ? `<h2 class="obs-section-title">${t('Puntos clave', 'Highlights')}</h2><ul class="obs-list">${p.highlights.map((h) => `<li>${esc(h)}</li>`).join('')}</ul>`
          : ''
      }
      <div class="btn-row">
        ${p.videoUrl ? `<a class="btn btn-primary" href="${esc(p.videoUrl)}" target="_blank" rel="noopener">${ICON.play}<span>${t('Ver demo en YouTube', 'Watch demo on YouTube')}</span></a>` : ''}
        ${p.links.map((l, i) => `<a class="btn ${!p.videoUrl && i === 0 ? 'btn-primary' : ''}" href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)} ${ICON.ext}</a>`).join('')}
      </div>
    `;
  }

  function renderWsProjects() {
    const { PROJECTS } = Twili;
    const p = PROJECTS.find((item) => item.id === activeProjectId) ?? PROJECTS[0];
    return `
      <div class="workspace-grid">
        <section class="tile is-focused" data-tile="obsidian" aria-label="${t('Obsidian — Proyectos terminados', 'Obsidian — Completed projects')}">
          <div class="obs-shell">
            <div class="obs-ribbon" aria-hidden="true">${APP_ICON.panel}${APP_ICON.search}${APP_ICON.grid}${APP_ICON.book}</div>
            <aside class="obs-sidebar" aria-label="${t('Explorador de archivos de Obsidian', 'Obsidian file explorer')}">
              <div class="obs-sidebar-head" aria-hidden="true">
                ${ICON.file}${APP_ICON.search}${APP_ICON.star}
              </div>
              <div class="obs-tree" aria-label="${t('Notas de proyectos', 'Project notes')}">
                <div class="obs-folder">▾ ${t('proyectos', 'projects')}</div>
                ${PROJECTS.map(
                  (item) => `
                  <button type="button" class="obs-file" data-obs-project="${esc(item.id)}" ${item.id === p.id ? 'aria-current="true"' : ''}>
                    <span>${esc(item.title)}</span>
                  </button>`
                ).join('')}
              </div>
              <div class="obs-vault-foot">Obsidian Vault · ${PROJECTS.length} ${t('notas', 'notes')}</div>
            </aside>

            <div class="obs-main">
              <div class="obs-tabbar">
                <span class="obs-tab" id="obs-tab-name">${esc(p.title)}</span>
                <span class="obs-new-tab" aria-hidden="true">${APP_ICON.plus}</span>
              </div>
              <div class="obs-breadcrumb" id="obs-breadcrumb">${t('proyectos', 'projects')} / ${esc(p.title)}</div>
              <div class="tile-body">
                <div class="obs-doc" id="obs-note">${renderObsidianNote(p)}</div>
              </div>
              <div class="obs-statusbar" id="obs-status">
                <span>${p.links.length} ${t('enlaces', 'links')}</span>
                <span>${wordCount(p)} ${t('palabras', 'words')}</span>
              </div>
            </div>
          </div>
        </section>

        <section class="tile tile-kitty" data-tile="wip" aria-label="${t('Neovim — Proyectos en desarrollo', 'Neovim — Work in progress')}">
          <div class="nvim-tabline" aria-hidden="true">
            <span class="nvim-buf is-active">README.md ●</span>
            <span class="nvim-buf">stack.ts</span>
          </div>
          <div class="tile-body nvim-body">${renderNeovimWip()}</div>
          <div class="nvim-statusline" aria-hidden="true">
            <span class="nvim-mode">NORMAL</span>
            <span class="nvim-branch"> main</span>
            <span class="nvim-file">README.md</span>
            <span class="nvim-pos">4:1</span>
            <span class="nvim-meta">utf-8 · md</span>
          </div>
        </section>
      </div>
    `;
  }

  const appPlace = (app, label, icon, active = false) => `
      <button type="button" class="app-place${active ? ' is-active' : ''}" ${
        active
          ? 'aria-current="page"'
          : `data-demo-toast="${app}: ${esc(label)} ${t('no disponible aquí', 'not available here')}"`
      }>
        ${icon}<span>${esc(label)}</span>
      </button>`;

  function renderWsLibrary() {
    const { BOOKS, CERTIFICATIONS, PROFILE } = Twili;

    const files = [
      ...CERTIFICATIONS.map((c) => ({
        name: c.filename,
        size: c.size || '—',
        modified: formatFileDate(c.modified || c.date),
        type: { pdf: t('Documento PDF', 'PDF Document'), url: t('Enlace web', 'Web link') }[c.type] ?? t('Imagen PNG', 'PNG Image'),
        kind: c.type,
        certId: c.id,
        group: c.group,
      })),
      {
        name: 'CV_Joel_Hernandez.pdf',
        size: PROFILE.cvSize,
        modified: formatFileDate(PROFILE.cvDate),
        type: t('Documento PDF', 'PDF Document'),
        kind: 'pdf',
        group: 'doc',
        href: PROFILE.cv,
      },
    ].sort((a, b) => a.name.localeCompare(b.name));

    const formatTotalSize = (list) => {
      const kb = list.reduce((sum, f) => {
        const m = String(f.size).match(/([\d.]+)\s*(KB|MB)/i);
        if (!m) return sum;
        return sum + Number(m[1]) * (m[2].toUpperCase() === 'MB' ? 1024 : 1);
      }, 0);
      return kb >= 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${Math.round(kb)} KB`;
    };
    const totalSize = formatTotalSize(files);
    const filesLabel = `${files.length} ${files.length === 1 ? t('archivo', 'file') : t('archivos', 'files')}`;

    const groups = [
      ['cert', t('Certificaciones', 'Certifications')],
      ['course', t('Cursos', 'Courses')],
      ['doc', t('Documentos', 'Documents')],
    ];

    const fileRow = (f) => {
      const icon = ({ pdf: dolphinPdfIcon, url: dolphinLinkIcon }[f.kind] ?? dolphinImageIcon)();
      const content = `
        <span class="dolphin-file-icon">${icon}</span>
        <span class="dolphin-file-name">${esc(f.name)}</span>
        <span class="df-size">${esc(f.size)}</span>
        <span class="df-type">${esc(f.type)}</span>
        <span class="df-date">${esc(f.modified)}</span>`;
      const filter = `data-group="${f.group}" data-name="${esc(`${f.name} ${f.type}`.toLowerCase())}"`;
      return f.href
        ? `<a class="dolphin-file" href="${esc(f.href)}" target="_blank" rel="noopener" ${filter} title="${t('Abrir', 'Open')} ${esc(f.name)}">${content}</a>`
        : `<button type="button" class="dolphin-file" data-inspect-cert="${esc(f.certId)}" ${filter} title="${t('Abrir', 'Open')} ${esc(f.name)}">${content}</button>`;
    };

    return `
      <div class="workspace-grid library-grid">
        <section class="tile tile-app dolphin-app is-focused" data-tile="certs" aria-label="${t('Dolphin — Certificados', 'Dolphin — Certificates')}">
          <div class="app-bar" role="toolbar" aria-label="${t('Barra de herramientas de Dolphin', 'Dolphin toolbar')}">
            <div class="app-group">
              <button type="button" class="app-btn" aria-label="${t('Atrás', 'Back')}" title="${t('Atrás', 'Back')}" disabled>${APP_ICON.back}</button>
              <button type="button" class="app-btn" aria-label="${t('Adelante', 'Forward')}" title="${t('Adelante', 'Forward')}" disabled>${APP_ICON.forward}</button>
            </div>
            <div class="app-group">
              <button type="button" class="app-btn" data-dolphin-view="icons" aria-pressed="true" aria-label="${t('Vista de iconos', 'Icon view')}" title="${t('Vista de iconos', 'Icon view')}">${APP_ICON.grid}</button>
              <button type="button" class="app-btn" data-dolphin-view="details" aria-pressed="false" aria-label="${t('Vista de detalles', 'Details view')}" title="${t('Vista de detalles', 'Details view')}">${APP_ICON.details}</button>
            </div>

            <nav class="app-crumbs" aria-label="${t('Ruta actual', 'Current path')}">
              <button type="button" class="app-crumb-home" aria-label="${t('Carpeta personal', 'Home folder')}" title="${t('Carpeta personal', 'Home folder')}" data-demo-toast="Dolphin: ~/${t('certificados', 'certificates')}">${APP_ICON.home}</button>
              <button type="button" class="app-crumb" data-demo-toast="Dolphin: ~/${t('certificados', 'certificates')}">${t('Carpeta personal', 'Home')}</button>
              <span class="app-crumb-sep" aria-hidden="true">›</span>
              <span class="app-crumb is-current" aria-current="page">${t('certificados', 'certificates')}</span>
            </nav>

            <label class="app-search app-search-wrap">
              ${APP_ICON.search}
              <span class="sr-only">${t('Filtrar archivos en certificados', 'Filter certificate files')}</span>
              <input type="search" data-dolphin-filter placeholder="${t('Filtrar certificados…', 'Filter certificates…')}" autocomplete="off">
            </label>

            <div class="app-group">
              <button type="button" class="app-btn" data-dolphin-search-toggle aria-pressed="false" aria-label="${t('Buscar archivos', 'Search files')}" title="${t('Buscar archivos', 'Search files')}">${APP_ICON.search}</button>
              <button type="button" class="app-btn" aria-label="${t('Menú de Dolphin', 'Dolphin menu')}" title="${t('Menú de Dolphin', 'Dolphin menu')}" data-demo-toast="Dolphin 26.12.0">${APP_ICON.menu}</button>
            </div>
          </div>

          <div class="app-main">
            <nav class="app-side" aria-label="${t('Lugares de Dolphin', 'Dolphin places')}">
              <span class="app-side-title">${t('Lugares', 'Places')}</span>
              ${appPlace('Dolphin', t('Carpeta personal', 'Home'), APP_ICON.home)}
              ${appPlace('Dolphin', t('Certificados', 'Certificates'), APP_ICON.star, true)}
              ${appPlace('Dolphin', t('Papelera', 'Trash'), APP_ICON.trash)}
            </nav>

            <div class="app-content">
              <div class="dolphin-files" data-view="icons" aria-label="${t('Archivos en certificados', 'Files in certificates')}">
                <div class="dolphin-detail-head" aria-hidden="true">
                  <span></span><span>${t('Nombre', 'Name')}</span><span>${t('Tamaño', 'Size')}</span><span>${t('Tipo', 'Type')}</span><span>${t('Modificado', 'Modified')}</span>
                </div>
                ${groups
                  .map(([id, label]) => {
                    const rows = files.filter((f) => f.group === id);
                    return rows.length ? `<h2 class="dolphin-group" data-group="${id}">${label}</h2>${rows.map(fileRow).join('')}` : '';
                  })
                  .join('')}
              </div>
              <div class="dolphin-empty" hidden>${t('Sin resultados.', 'No results.')}</div>
            </div>
          </div>

          <div class="app-foot">
            <span data-dolphin-status data-total-size="${esc(totalSize)}" aria-live="polite">${filesLabel} · ${esc(totalSize)}</span>
          </div>
        </section>

        <aside class="tile tile-app foliate-app" data-tile="books" aria-label="${t('Foliate — Biblioteca', 'Foliate — Library')}">
          <div class="app-bar app-headerbar" role="toolbar" aria-label="${t('Barra de herramientas de Foliate', 'Foliate toolbar')}">
            <div class="app-group">
              <button type="button" class="app-btn" data-foliate-search-toggle aria-pressed="false" aria-label="${t('Buscar en la biblioteca', 'Search library')}" title="${t('Buscar', 'Search')}">${APP_ICON.search}</button>
            </div>
            <div class="app-headerbar-title"><strong>${t('Biblioteca', 'Library')}</strong><span data-foliate-count>${BOOKS.length} ${t('libros', 'books')}</span></div>
            <div class="app-group">
              <button type="button" class="app-btn" data-foliate-view="grid" aria-pressed="true" aria-label="${t('Vista de cuadrícula', 'Grid view')}" title="${t('Vista de cuadrícula', 'Grid view')}">${APP_ICON.grid}</button>
              <button type="button" class="app-btn" data-foliate-view="list" aria-pressed="false" aria-label="${t('Vista de lista', 'List view')}" title="${t('Vista de lista', 'List view')}">${APP_ICON.details}</button>
            </div>
          </div>

          <div class="app-searchbar" hidden>
            <label class="app-search">
              ${APP_ICON.search}
              <input type="search" data-foliate-filter placeholder="${t('Buscar por título o autor…', 'Search by title or author…')}" aria-label="${t('Buscar libros en la biblioteca', 'Search books in library')}" autocomplete="off">
            </label>
          </div>

          <div class="app-content foliate-view">
            <div class="foliate-grid" data-view="grid" aria-label="${t('Libros en la biblioteca', 'Books in library')}">
              ${BOOKS.map((b) => {
                const progress = Number(b.progress) || 0;
                return `
                  <button type="button" class="foliate-book" data-inspect-book="${esc(b.id)}" data-name="${esc(
                    `${b.title} ${b.author} ${b.tag}`.toLowerCase()
                  )}" title="${t('Abrir', 'Open')} ${esc(b.title)} ${t('en Foliate', 'in Foliate')}">
                    ${renderBookCover(b)}
                    <span class="foliate-book-title">${esc(b.title)}</span>
                    <span class="foliate-book-author">${esc(b.author)}</span>
                    <span class="foliate-progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${progress}" aria-label="${progress}% ${t('leído', 'read')}">
                      <span style="width:${progress}%"></span>
                    </span>
                    <span class="foliate-book-meta"><span>${esc(b.status)}</span><span>${progress}%</span></span>
                  </button>`;
              }).join('')}
            </div>
            <div class="foliate-empty" hidden>${t('Sin resultados.', 'No results.')}</div>
          </div>

        </aside>
      </div>
    `;
  }


  function renderWsArcade() {
    if (jugando) {
      return `
        <section class="tile is-focused arcade-play-shell" aria-label="The Devs">
          <div class="arcade-play-bar">
            <h1 class="arcade-play-title">The Devs</h1>
            <button type="button" class="arcade-exit-btn" data-arcade-exit>${t('Salir', 'Exit')}</button>
          </div>
          <div id="estudio" class="arcade-play-stage" tabindex="-1"></div>
        </section>
      `;
    }

    const { ACHIEVEMENTS } = Twili;
    const unlocked = getUnlockedFn();
    const cta = Twili.estudio.hayPartida() ? t('Continuar', 'Continue') : t('Jugar', 'Play');
    return `
      <div class="workspace-grid">
        <section class="tile is-focused" data-tile="rpg" aria-label="${t('Lutris — Juego', 'Lutris — Game')}">
          <div class="app-bar app-headerbar" aria-hidden="true">
            <div class="app-group"><span class="app-btn">${APP_ICON.plus}</span><span class="app-btn">${APP_ICON.search}</span></div>
            <div class="app-headerbar-title"><strong>Lutris</strong></div>
            <div class="app-group"><span class="app-btn">${APP_ICON.grid}</span><span class="app-btn">${APP_ICON.menu}</span></div>
          </div>
          <div class="app-main">
            <nav class="app-side" aria-label="${t('Biblioteca de Lutris', 'Lutris library')}">
              <span class="app-side-title">${t('Biblioteca', 'Library')}</span>
              ${appPlace('Lutris', t('Juegos', 'Games'), APP_ICON.grid, true)}
              ${appPlace('Lutris', t('Recientes', 'Recent'), APP_ICON.reload)}
              ${appPlace('Lutris', t('Favoritos', 'Favorites'), APP_ICON.star)}
            </nav>
            <div class="app-content">
              <h1 class="sr-only">${t('Lutris — Juegos', 'Lutris — Games')}</h1>
              <div class="lutris-grid">
                <button type="button" class="lutris-card" data-arcade-play>
                  <img class="lutris-cover" src="assets/img/the-devs.svg" alt="" width="240" height="320">
                  <span class="lutris-meta">
                    <strong class="lutris-title">The Devs</strong>
                    <span class="lutris-cta">${cta}</span>
                  </span>
                </button>
              </div>
            </div>
          </div>
        </section>

        <aside class="tile tile-kitty" data-tile="achievements" aria-label="${t('Logros desbloqueados', 'Unlocked achievements')}">
          <div class="tile-body term-body">
            <div class="term-prompt" aria-hidden="true"><b>jojo</b><span>~/twili</span></div>
            <div aria-hidden="true"><span class="tok-key">❯</span> twili ${t('logros', 'achievements')}</div>
            <p class="term-out">${unlocked.size}/${ACHIEVEMENTS.length} ${t('desbloqueados', 'unlocked')}</p>
            <ul class="ach-list" role="list">
              ${ACHIEVEMENTS.map((a) => {
                const ok = unlocked.has(a.id);
                return `
                  <li class="ach-item ${ok ? 'is-unlocked' : ''}">
                    <span aria-hidden="true">${ok ? '[✓]' : '[ ]'}</span>
                    <div><b>${esc(a.title)}</b><span class="sr-only"> (${ok ? t('desbloqueado', 'unlocked') : t('bloqueado', 'locked')})</span><br>${esc(a.desc)}</div>
                  </li>`;
              }).join('')}
            </ul>
            <div class="term-prompt" aria-hidden="true"><b>jojo</b><span>~/twili</span></div>
            <div aria-hidden="true"><span class="tok-key">❯</span> <span class="term-cursor"></span></div>
          </div>
        </aside>
      </div>
    `;
  }

  const ARCH_LOGO = String.raw`
      /\
     /  \
    /\   \
   /      \
  /   ,,   \
 /   |  |  -\
/_-''    ''-_\ `.slice(1);

  // Same look as the Twili CAVA layer, but the movement is only decorative: no audio is read
  const cavaBars = Array.from({ length: 64 }, (_, i) => {
    const height = 30 + 45 * Math.abs(Math.sin(i * 0.21)) + 25 * Math.abs(Math.sin(i * 1.7));
    return `<i style="height:${height.toFixed(0)}%;animation-duration:${900 + ((i * i * 37) % 700)}ms;animation-delay:-${(i * i * 113) % 1600}ms"></i>`;
  }).join('');

  function renderCalendar(now) {
    const locale = t('es-MX', 'en-US');
    const year = now.getFullYear();
    const month = now.getMonth();
    const offset = new Date(year, month, 1).getDay();
    const cells = Math.ceil((offset + new Date(year, month + 1, 0).getDate()) / 7) * 7;
    const days = Array.from({ length: cells }, (_, i) => {
      const day = new Date(year, month, i - offset + 1);
      const cls = day.getMonth() !== month ? 'is-out' : day.getDate() === now.getDate() ? 'is-today' : '';
      return `<span class="${cls}">${day.getDate()}</span>`;
    });
    return `
      <p class="cal-month">${esc(now.toLocaleDateString(locale, { month: 'long', year: 'numeric' }))}</p>
      <div class="cal-grid" role="img" aria-label="${esc(now.toLocaleDateString(locale, { dateStyle: 'full' }))}">
        ${[...t('DLMMJVS', 'SMTWTFS')].map((d) => `<b>${d}</b>`).join('')}${days.join('')}
      </div>`;
  }

  // Same cards as the Twili dashboard: profile, calendar, stacked clock and CAVA
  function renderWsDesktop() {
    const { PROFILE, GITHUB } = Twili;
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const fetchRows = [
      ['os', 'Arch Linux'],
      ['wm', 'Hyprland'],
      ['dots', 'Twili'],
      ['panel', 'Quickshell'],
      ['term', 'kitty'],
      ['shell', 'fish'],
    ];

    return `
      <div class="cava" aria-hidden="true">${cavaBars}</div>
      <div class="desktop-stage">
        <section class="glass-widget widget-profile">
          <img src="${esc(PROFILE.avatar)}" alt="" width="56" height="56">
          <div>
            <strong>Joel Hernández</strong>
            <span>jojo@twili</span>
            <span>${esc(PROFILE.location)}</span>
          </div>
        </section>

        <section class="glass-widget widget-calendar">${renderCalendar(now)}</section>

        <section class="glass-widget widget-clock" id="desktop-clock">
          <span>${hh}</span><i class="sr-only">:</i><span>${mm}</span>
        </section>

        <section class="glass-widget widget-github">
          <p class="bento-label">GitHub · @${esc(PROFILE.githubStats.user)}</p>
          <p class="bento-value">${GITHUB.contributions} ${t('contribuciones en el último año', 'contributions in the last year')}</p>
          ${renderGithubHeatmap()}
          <a class="btn" href="${esc(PROFILE.github)}" target="_blank" rel="noopener">${t('Abrir GitHub', 'Open GitHub')} ↗</a>
        </section>

        <section class="glass-widget widget-fetch">
          <p aria-hidden="true"><span class="tok-key">❯</span> fetch</p>
          <pre aria-hidden="true">${ARCH_LOGO}</pre>
          <dl>${fetchRows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
          <div class="fetch-palette" aria-hidden="true">${['primary', 'secondary', 'tertiary', 'on-surface', 'on-surface-variant', 'outline'].map((c) => `<i style="background:var(--${c})"></i>`).join('')}</div>
        </section>
      </div>
    `;
  }

  function setWorkspace(wsId) {
    const ws = Twili.WORKSPACES.find((w) => w.id === wsId);
    if (!ws) return;
    const changed = ws.id !== currentWs;
    currentWs = ws.id;
    visitedWs.add(ws.id);

    if (ws.id !== 'arcade') jugando = false;

    Twili.estudio.desmontar();
    const stage = document.getElementById('workspace-stage');
    if (ws.id === 'home') stage.innerHTML = renderWsHome();
    else if (ws.id === 'projects') stage.innerHTML = renderWsProjects();
    else if (ws.id === 'library') stage.innerHTML = renderWsLibrary();
    else if (ws.id === 'arcade') {
      stage.innerHTML = renderWsArcade();
      if (jugando) {
        Twili.estudio.montar(document.getElementById('estudio'), {
          alPagarRenta: () => unlockFn('the-devs'),
        });
      }
    }
    else if (ws.id === 'desktop') stage.innerHTML = renderWsDesktop();

    document.getElementById('island-title').textContent = `${ws.num} · ${ws.label}`;
    document.title = `${ws.label} | Joel Hernández — Twili`;
    document.querySelectorAll('.ws-pill').forEach((pill) => {
      if (pill.dataset.ws === ws.id) pill.setAttribute('aria-current', 'page');
      else pill.removeAttribute('aria-current');
    });

    if (typeof history !== 'undefined' && typeof location !== 'undefined' && location.hash !== `#${ws.id}`) {
      history[changed ? 'pushState' : 'replaceState'](null, '', `#${ws.id}`);
    }

    if (changed) {
      window.scrollTo(0, 0);
      document.getElementById('ws-announce').textContent = `${ws.num}: ${ws.label}`;
    }

    if (visitedWs.size >= 3) unlockFn('ws-explorer');
  }

  function refreshCurrentWorkspace() {
    setWorkspace(currentWs);
  }

  function focusTile(tile) {
    document.querySelectorAll('.tile').forEach((t) => t.classList.toggle('is-focused', t === tile));
  }

  function filterDolphinFiles(app, rawQuery) {
    const q = rawQuery.trim().toLowerCase();
    const items = [...app.querySelectorAll('.dolphin-file')];
    let shown = 0;
    for (const item of items) {
      const match = !q || (item.dataset.name ?? '').includes(q);
      item.hidden = !match;
      if (match) shown += 1;
    }
    for (const head of app.querySelectorAll('.dolphin-group')) {
      head.hidden = !items.some((item) => !item.hidden && item.dataset.group === head.dataset.group);
    }
    const status = app.querySelector('[data-dolphin-status]');
    const totalSize = status?.dataset.totalSize || '';
    const allLabel = `${items.length} ${items.length === 1 ? t('archivo', 'file') : t('archivos', 'files')}`;
    if (status) status.textContent = q ? `${shown} ${t('de', 'of')} ${items.length} ${t('archivos', 'files')}` : `${allLabel}${totalSize ? ` · ${totalSize}` : ''}`;
    const filesEl = app.querySelector('.dolphin-files');
    if (filesEl) filesEl.hidden = shown === 0;
    const empty = app.querySelector('.dolphin-empty');
    if (empty) empty.hidden = shown !== 0;
  }

  function filterFoliateBooks(app, rawQuery) {
    const q = rawQuery.trim().toLowerCase();
    const books = [...app.querySelectorAll('.foliate-book')];
    let shown = 0;
    for (const book of books) {
      const match = !q || (book.dataset.name ?? '').includes(q);
      book.hidden = !match;
      if (match) shown += 1;
    }
    const count = app.querySelector('[data-foliate-count]');
    if (count) count.textContent = q ? `${shown} ${t('de', 'of')} ${books.length}` : `${books.length} ${t('libros', 'books')}`;
    const grid = app.querySelector('.foliate-grid');
    if (grid) grid.hidden = shown === 0;
    const empty = app.querySelector('.foliate-empty');
    if (empty) empty.hidden = shown !== 0;
  }

  function updateYaziPreview(row) {
    const tile = row.closest('[data-tile="summary"]');
    const preview = tile?.querySelector('[data-yazi-preview]');
    if (!tile || !preview) return;
    const rows = [...tile.querySelectorAll('.yazi-row')];
    rows.forEach((r) => r.classList.toggle('is-selected', r === row));
    tile.dataset.yaziCurrent = row.dataset.yaziItem ?? '';
    const pos = tile.querySelector('[data-yazi-pos]');
    if (pos) pos.textContent = String(rows.indexOf(row) + 1);
    preview.innerHTML = yaziPreviewMarkup({
      name: row.dataset.yaziName ?? '',
      kind: row.dataset.yaziKind ?? '',
      size: row.dataset.yaziSize ?? '',
      date: row.dataset.yaziDate ?? '',
      note: row.dataset.yaziNote ?? '',
      icon: row.dataset.yaziIcon ?? 'file',
    });
  }

  function onStageClick(e, stage) {
    const tile = e.target.closest('.tile');
    if (tile) focusTile(tile);

    if (e.target.closest('[data-arcade-play]')) {
      jugando = true;
      setWorkspace('arcade');
      const juego = document.getElementById('estudio');
      (juego?.querySelector('button') || juego)?.focus?.();
      return;
    }

    if (e.target.closest('[data-arcade-exit]')) {
      jugando = false;
      setWorkspace('arcade');
      stage.querySelector('[data-arcade-play]')?.focus?.();
      return;
    }

    if (e.target.closest('[data-toggle-page-theme]')) {
      zenPageTheme = zenPageTheme === 'dark' ? 'light' : 'dark';
      const vp = stage.querySelector('.zen-viewport');
      const btn = stage.querySelector('[data-toggle-page-theme]');
      if (vp) vp.dataset.pageTheme = zenPageTheme;
      if (btn) {
        const label =
          zenPageTheme === 'dark'
            ? t('Cambiar el sitio a tema claro', 'Switch site to light theme')
            : t('Cambiar el sitio a tema oscuro', 'Switch site to dark theme');
        btn.innerHTML = zenPageTheme === 'dark' ? ICON.sun : ICON.moon;
        btn.setAttribute('aria-label', label);
        btn.setAttribute('title', label);
      }
      return;
    }

    const zenSidebarToggle = e.target.closest('[data-zen-sidebar-toggle]');
    if (zenSidebarToggle) {
      zenSidebarOpen = !zenSidebarOpen;
      const sidebar = stage.querySelector('#zen-sidebar');
      if (sidebar) sidebar.hidden = !zenSidebarOpen;
      zenSidebarToggle.setAttribute('aria-expanded', String(zenSidebarOpen));
      const label = zenSidebarOpen ? t('Ocultar barra lateral', 'Hide sidebar') : t('Mostrar barra lateral', 'Show sidebar');
      zenSidebarToggle.setAttribute('aria-label', label);
      zenSidebarToggle.setAttribute('title', label);
      return;
    }

    if (e.target.closest('[data-open-avatar]')) return openAvatarLightbox();

    const photo = e.target.closest('[data-open-photo]');
    if (photo) return openPhoto({ src: photo.dataset.openPhoto, alt: photo.querySelector('img').alt });

    const dolphinView = e.target.closest('[data-dolphin-view]');
    if (dolphinView) {
      const app = dolphinView.closest('.dolphin-app');
      const filesEl = app?.querySelector('.dolphin-files');
      if (filesEl) filesEl.dataset.view = dolphinView.dataset.dolphinView;
      app?.querySelectorAll('[data-dolphin-view]').forEach((btn) => {
        btn.setAttribute('aria-pressed', String(btn === dolphinView));
      });
      return;
    }

    const dolphinSearch = e.target.closest('[data-dolphin-search-toggle]');
    if (dolphinSearch) {
      const app = dolphinSearch.closest('.dolphin-app');
      const input = app?.querySelector('[data-dolphin-filter]');
      const open = !app?.classList.contains('is-searching');
      app?.classList.toggle('is-searching', open);
      dolphinSearch.setAttribute('aria-pressed', String(open));
      if (input) {
        if (open) input.focus();
        else {
          input.value = '';
          filterDolphinFiles(app, '');
        }
      }
      return;
    }

    const foliateView = e.target.closest('[data-foliate-view]');
    if (foliateView) {
      const app = foliateView.closest('.foliate-app');
      const grid = app?.querySelector('.foliate-grid');
      if (grid) grid.dataset.view = foliateView.dataset.foliateView;
      app?.querySelectorAll('[data-foliate-view]').forEach((btn) => {
        btn.setAttribute('aria-pressed', String(btn === foliateView));
      });
      return;
    }

    const foliateSearch = e.target.closest('[data-foliate-search-toggle]');
    if (foliateSearch) {
      const app = foliateSearch.closest('.foliate-app');
      const bar = app?.querySelector('.app-searchbar');
      const input = bar?.querySelector('[data-foliate-filter]');
      if (!bar) return;
      const open = bar.hidden;
      bar.hidden = !open;
      foliateSearch.setAttribute('aria-pressed', String(open));
      if (open) input?.focus();
      else {
        if (input) input.value = '';
        filterFoliateBooks(app, '');
      }
      return;
    }

    const sTab = e.target.closest('[data-social-tab]');
    if (sTab) {
      socialFeedTab = sTab.dataset.socialTab;
      const feed = stage.querySelector('.profile-feed');
      if (feed) feed.innerHTML = renderProfileFeed();
      const urlEl = document.getElementById('zen-url-text');
      if (urlEl) urlEl.textContent = socialFeedTab === 'posts' ? 'twili.dev/@joeljohs' : `twili.dev/@joeljohs/${socialFeedTab}`;
      stage.querySelectorAll('.social-tab[data-social-tab]').forEach((b) => {
        b.setAttribute('aria-pressed', String(b.dataset.socialTab === socialFeedTab));
      });
      return;
    }

    const obsProj = e.target.closest('[data-obs-project]');
    if (obsProj) {
      activeProjectId = obsProj.dataset.obsProject;
      const p = Twili.PROJECTS.find((item) => item.id === activeProjectId);
      const noteEl = document.getElementById('obs-note');
      if (p && noteEl) {
        noteEl.innerHTML = renderObsidianNote(p);
        const tabEl = document.getElementById('obs-tab-name');
        const bcEl = document.getElementById('obs-breadcrumb');
        const stEl = document.getElementById('obs-status');
        if (tabEl) tabEl.textContent = p.title;
        if (bcEl) bcEl.textContent = `${t('proyectos', 'projects')} / ${p.title}`;
        if (stEl) stEl.innerHTML = `<span>${p.links.length} ${t('enlaces', 'links')}</span><span>${wordCount(p)} ${t('palabras', 'words')}</span>`;
        stage.querySelectorAll('.obs-file').forEach((b) => {
          if (b.dataset.obsProject === activeProjectId) b.setAttribute('aria-current', 'true');
          else b.removeAttribute('aria-current');
        });
      }
      return;
    }

    const proj = e.target.closest('[data-inspect-project]');
    if (proj) return inspectProject(proj.dataset.inspectProject);

    const book = e.target.closest('[data-inspect-book]');
    if (book) return inspectBook(book.dataset.inspectBook);

    const cert = e.target.closest('[data-inspect-cert]');
    if (cert) return inspectCert(cert.dataset.inspectCert);
  }

  function onGlobalKeydown(e) {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || e.ctrlKey || e.metaKey || e.altKey) return;
    if (document.querySelector('dialog[open]')) return;
    const idx = Number(e.key) - 1;
    if (idx >= 0 && idx < Twili.WORKSPACES.length) {
      e.preventDefault();
      setWorkspace(Twili.WORKSPACES[idx].id);
    }
  }

  function refreshWorkspaceNav() {
    const nav = document.getElementById('ws-nav');
    if (!nav) return;
    nav.innerHTML = Twili.WORKSPACES.map(
      (w) => `
        <button type="button" class="ws-pill" data-ws="${w.id}" title="${w.num}: ${w.label}"${w.id === currentWs ? ' aria-current="page"' : ''}>
          <span class="sr-only">${w.num}: ${w.label}</span>
        </button>`
    ).join('');
  }

  function initWorkspaces({ unlock, getUnlocked }) {
    unlockFn = unlock;
    getUnlockedFn = getUnlocked;

    const nav = document.getElementById('ws-nav');
    refreshWorkspaceNav();

    nav.addEventListener('click', (e) => {
      const pill = e.target.closest('.ws-pill');
      if (pill) setWorkspace(pill.dataset.ws);
    });

    nav.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const idx = Twili.WORKSPACES.findIndex((w) => w.id === currentWs);
      const next = (idx + (e.key === 'ArrowRight' ? 1 : -1) + Twili.WORKSPACES.length) % Twili.WORKSPACES.length;
      e.preventDefault();
      setWorkspace(Twili.WORKSPACES[next].id);
      nav.querySelectorAll('.ws-pill')[next]?.focus();
    });

    document.addEventListener('click', (e) => {
      const jump = e.target.closest('[data-jump-ws]');
      if (jump) setWorkspace(jump.dataset.jumpWs);
    });

    const stage = document.getElementById('workspace-stage');
    stage.addEventListener('click', (e) => onStageClick(e, stage));

    stage.addEventListener('input', (e) => {
      if (e.target.matches('[data-dolphin-filter]')) {
        filterDolphinFiles(e.target.closest('.dolphin-app'), e.target.value);
      } else if (e.target.matches('[data-foliate-filter]')) {
        filterFoliateBooks(e.target.closest('.foliate-app'), e.target.value);
      }
    });

    stage.addEventListener('focusin', (e) => {
      const tile = e.target.closest('.tile');
      if (tile) focusTile(tile);
      const row = e.target.closest('.yazi-row');
      if (row) updateYaziPreview(row);
    });

    stage.addEventListener('mouseover', (e) => {
      const tile = e.target.closest('.tile');
      if (tile) focusTile(tile);
      const row = e.target.closest('.yazi-row');
      if (row) updateYaziPreview(row);
    });

    window.addEventListener('keydown', onGlobalKeydown);
    window.addEventListener('hashchange', () => {
      const id = location.hash.replace(/^#/, '');
      if (Twili.WORKSPACES.some((w) => w.id === id) && id !== currentWs) setWorkspace(id);
    });

    // Clear floating dialog content on close so embedded mpv/YouTube stops playing
    document.getElementById('float-dialog')?.addEventListener('close', () => {
      document.getElementById('float-body')?.replaceChildren();
    });

    const requested = typeof location !== 'undefined' ? location.hash.replace(/^#/, '') : '';
    setWorkspace(Twili.WORKSPACES.some((w) => w.id === requested) ? requested : 'home');
  }

  Twili.setWorkspace = setWorkspace;
  Twili.refreshWorkspaceNav = refreshWorkspaceNav;
  Twili.refreshCurrentWorkspace = refreshCurrentWorkspace;
  Twili.inspectProject = inspectProject;
  Twili.inspectBook = inspectBook;
  Twili.initWorkspaces = initWorkspaces;
})();
