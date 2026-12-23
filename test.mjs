import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

function makeNode(tag = 'div') {
  const node = {
    tagName: tag.toUpperCase(),
    className: '',
    textContent: '',
    innerHTML: '',
    value: '',
    attrs: {},
    children: [],
    classList: { add() {}, remove() {}, toggle() {} },
    setAttribute(k, v) { this.attrs[k] = v; },
    getAttribute(k) { return this.attrs[k] ?? null; },
    removeAttribute(k) { delete this.attrs[k]; },
    addEventListener(ev, fn) { (this._listeners ??= {})[ev] = fn; },
    append(...items) { this.children.push(...items); },
    appendChild(item) { this.children.push(item); return item; },
    replaceChildren(...items) { this.children = [...items]; },
    querySelectorAll() { return []; },
    querySelector() { return null; },
    scrollIntoView() {},
    close() {
      this.open = false;
      this._listeners?.close?.();
    },
    showModal() { this.open = true; },
  };
  return node;
}

const els = {
  'ws-nav': makeNode('nav'),
  'workspace-stage': makeNode('main'),
  'island-title': makeNode('span'),
  'wall-strips': makeNode('div'),
  'wall-count': makeNode('span'),
  'wallpaper-dialog': makeNode('dialog'),
  'float-dialog': makeNode('dialog'),
  'float-path': makeNode('span'),
  'float-body': makeNode('div'),
  'launcher-dialog': makeNode('dialog'),
  'launcher-input': makeNode('input'),
  'launcher-list': makeNode('ul'),
  'notif-list': makeNode('div'),
  'notif-count': makeNode('span'),
  'notif-badge': makeNode('span'),
  'notif-btn': makeNode('button'),
  'clock': makeNode('time'),
  'toast': makeNode('div'),
  'ws-announce': makeNode('div'),
  'theme-toggle': makeNode('button'),
  'lang-toggle': makeNode('button'),
  'lang-code': makeNode('span'),
  'mobile-notice-dialog': makeNode('dialog'),
  'mobile-notice-title': makeNode('h1'),
  'mobile-notice-body': makeNode('p'),
  'mobile-notice-close': makeNode('button'),
};

const pills = ['home', 'projects', 'library', 'arcade', 'desktop'].map((id) => {
  const n = makeNode('button');
  n.dataset = { ws: id };
  return n;
});

const storage = new Map([['twili-theme', 'wall-obsolete']]);
const sessionMap = new Map();
let mobileMatch = false;
let storageBlocked = false;
const schemeMeta = { content: 'light dark' };
const document = {
  title: '',
  documentElement: { dataset: { theme: 'wall-obsolete' } },
  getElementById: (id) => els[id] || null,
  createElement: (tag) => makeNode(tag),
  querySelector: (sel) => {
    if (sel === 'meta[name="color-scheme"]') return schemeMeta;
    if (sel === '[data-tile="achievements"]') return els['workspace-stage'].innerHTML.includes('data-tile="achievements"') ? els['workspace-stage'] : null;
    return sel.startsWith('#') ? els[sel.slice(1)] || null : null;
  },
  querySelectorAll: (sel) => (sel === '.ws-pill' ? pills : []),
  addEventListener() {},
};
const windowListeners = {};
let scrolls = 0;
const window = {
  scrollTo() { scrolls += 1; },
  addEventListener(ev, fn) { (windowListeners[ev] ??= []).push(fn); },
  matchMedia: (q) => ({
    matches: q.includes('pointer: coarse') ? mobileMatch : true,
    addEventListener() {},
  }),
};
const localStorage = {
  getItem: (k) => {
    if (storageBlocked) throw new Error('blocked');
    return storage.has(k) ? storage.get(k) : null;
  },
  setItem: (k, v) => storage.set(k, v),
  removeItem: (k) => storage.delete(k),
};
const sessionStorage = {
  getItem: (k) => (sessionMap.has(k) ? sessionMap.get(k) : null),
  setItem: (k, v) => sessionMap.set(k, v),
  removeItem: (k) => sessionMap.delete(k),
};

class MutationObserver { observe() {} }
class HTMLButtonElement {}
class HTMLDialogElement {}
HTMLButtonElement.prototype.commandForElement = null;
HTMLDialogElement.prototype.closedBy = 'any';

const ctx = vm.createContext({
  globalThis: {},
  document,
  window,
  localStorage,
  sessionStorage,
  MutationObserver,
  HTMLButtonElement,
  HTMLDialogElement,
  setInterval: () => 0,
  setTimeout: () => 0,
  clearTimeout: () => {},
  Math,
  Date,
  Set,
  Array,
  String,
  Number,
  JSON,
  URL,
});
ctx.globalThis = ctx;

for (const file of ['js/data.js', 'js/github.js', 'js/theme.js', 'js/estudio.js', 'js/workspaces.js', 'js/launcher.js', 'js/main.js']) {
  vm.runInContext(fs.readFileSync(file, 'utf8'), ctx, { filename: file });
}

const T = ctx.Twili;

// 1. Assets and theme blocks exist
assert.ok(fs.existsSync(T.PROFILE.avatar), 'Missing avatar');
assert.ok(fs.existsSync(T.PROFILE.cv), 'Missing CV');
const themesCss = fs.readFileSync('css/themes.css', 'utf8');
for (const w of T.WALLPAPERS) {
  assert.ok(fs.existsSync(w.image), `Missing wallpaper: ${w.image}`);
  assert.ok(themesCss.includes(`[data-theme="${w.id}"]`), `Missing CSS block: ${w.id}`);
}

// 2. Stale theme cleanup & two-state dark-mode toggle
assert.equal(document.documentElement.dataset.theme, undefined);
assert.equal(storage.has('twili-theme'), false);
assert.equal(T.resolveQuickToggle(null, 'light'), 'dark');
assert.equal(T.resolveQuickToggle('dark', 'light'), null);
assert.equal(T.resolveQuickToggle(null, 'dark'), 'light');

// 3. All 5 workspaces switch cleanly and update title + active pill
for (const ws of T.WORKSPACES) {
  T.setWorkspace(ws.id);
  assert.ok(els['workspace-stage'].innerHTML.length > 100);
  assert.equal(els['island-title'].textContent, `${ws.num} · ${ws.label}`);
  assert.ok(document.title.startsWith(ws.label));
  assert.equal(pills.filter((p) => p.attrs['aria-current'] === 'page').length, 1);
}

// 4. Launcher & Notifications rendered by launcher.js + main.js
assert.ok(els['launcher-list'].children.length >= 10);
assert.equal(els['launcher-list'].children[0].attrs.role, 'presentation');
assert.ok(els['notif-list'].children.length >= 4);

// Hyprland draws no title bars on tiled windows
for (const ws of T.WORKSPACES) {
  T.setWorkspace(ws.id);
  assert.ok(!els['workspace-stage'].innerHTML.includes('tile-head'));
}

// 5. Key UI assertions across workspaces
T.setWorkspace('home');
assert.ok(els['workspace-stage'].innerHTML.includes('data-toggle-page-theme'));
assert.ok(els['workspace-stage'].innerHTML.includes('data-open-avatar'));
assert.ok(els['workspace-stage'].innerHTML.includes('zen-toolbar'));
assert.ok(els['workspace-stage'].innerHTML.includes('zen-sidebar'));
assert.ok(els['workspace-stage'].innerHTML.includes('zen-tab'));
assert.ok(!els['workspace-stage'].innerHTML.includes('data-jump-ws='), 'Zen Browser should not jump between system workspaces');
assert.ok(!els['workspace-stage'].innerHTML.includes('zen-workspace'));
assert.ok(els['workspace-stage'].innerHTML.includes('nvim-tabline'));
assert.ok(els['workspace-stage'].innerHTML.includes('yazi-preview'));

T.setWorkspace('projects');
assert.equal(T.PROJECTS.length, 2);
for (const p of T.PROJECTS) for (const l of p.links) assert.match(l.url, /^https:\/\/github\.com\/JoelJohs\/[\w-]+$/, `Link must point to a repo: ${l.label}`);
assert.ok(els['workspace-stage'].innerHTML.includes('Obsidian Vault'));
assert.equal(T.PROJECTS[0].id, 'twili', 'Twili goes first');
assert.ok(els['workspace-stage'].innerHTML.includes('https://github.com/JoelJohs/twili-cli'), 'Twili note opens by default');
assert.ok(els['workspace-stage'].innerHTML.includes('Neovim — Proyectos en desarrollo'));

T.setWorkspace('library');
assert.ok(els['workspace-stage'].innerHTML.includes('Dolphin — Certificados'));
assert.ok(els['workspace-stage'].innerHTML.includes('Foliate — Biblioteca'));
assert.ok(els['workspace-stage'].innerHTML.includes('Think Like a Programmer'));
assert.ok(els['workspace-stage'].innerHTML.includes('Dive Into Design Patterns'));
assert.ok(els['workspace-stage'].innerHTML.includes('app-bar'));
assert.ok(els['workspace-stage'].innerHTML.includes('app-side'));
assert.ok(els['workspace-stage'].innerHTML.includes('app-foot'));
assert.ok(els['workspace-stage'].innerHTML.includes('foliate-grid'));
assert.ok(els['workspace-stage'].innerHTML.includes('data-dolphin-filter'));
assert.ok(els['workspace-stage'].innerHTML.includes('data-foliate-filter'));
assert.ok(els['workspace-stage'].innerHTML.includes('cover-think'));
assert.ok(fs.existsSync('assets/certs/.gitkeep'));

T.setWorkspace('arcade');
assert.ok(els['workspace-stage'].innerHTML.includes('data-arcade-play'), 'Arcade should open on Lutris cover');
assert.ok(els['workspace-stage'].innerHTML.includes('assets/img/the-devs.svg'));
assert.ok(!els['workspace-stage'].innerHTML.includes('id="estudio"'), 'Game should not mount before Play');
assert.equal(storage.has('twili-estudio'), false, 'Visiting Arcade must not create a save');
assert.ok(!T.ACHIEVEMENTS.some((a) => a.id === 'bug-slayer'), 'bug-slayer must be removed');
assert.ok(T.ACHIEVEMENTS.some((a) => a.id === 'the-devs'), 'the-devs achievement must exist');
assert.ok(fs.existsSync('assets/img/the-devs.svg') && fs.statSync('assets/img/the-devs.svg').size < 15360, 'Cover SVG must exist and be under 15 KB');

T.setWorkspace('desktop');
assert.ok(!els['workspace-stage'].innerHTML.includes('Cambiar Wallpaper'));
assert.ok(!themesCss.includes('#ffffff'), 'Classic light should avoid pure #ffffff');

// 6. Responsive CSS contracts (mobile dock, container queries, safe areas, dvw modals)
const indexHtml = fs.readFileSync('index.html', 'utf8');
const chassisCss = fs.readFileSync('css/chassis.css', 'utf8');
const componentsCss = fs.readFileSync('css/components.css', 'utf8');
assert.ok(indexHtml.includes('viewport-fit=cover'));
assert.ok(chassisCss.includes('safe-area-inset-bottom'));
assert.ok(chassisCss.includes('min-inline-size: 44px'));
assert.ok(componentsCss.includes('container: tile / inline-size'));
assert.ok(componentsCss.includes('@container tile'));
assert.ok(!componentsCss.includes('100vw'), 'Modals should use 100dvw instead of 100vw');

// 7. Audit fixes: certifications have a way to be opened, dynamic Dolphin size, Alt+num guard, inspectBook, launcher filter, lazy wallpapers
for (const c of T.CERTIFICATIONS) {
  assert.ok(c.type === 'url' ? c.url.startsWith('https://') : fs.existsSync(c.file), `Certificate cannot be opened: ${c.id}`);
  // An unknown group would silently drop the file from Dolphin
  assert.ok(['cert', 'course'].includes(c.group), `Unknown group: ${c.id}`);
  assert.ok(c.notes, `Missing notes: ${c.id}`);
}
T.setWorkspace('library');
assert.ok(els['workspace-stage'].innerHTML.includes(`${T.CERTIFICATIONS.length + 1} archivos · 50 KB`));

assert.equal(els['wall-strips'].innerHTML, '', 'Wallpaper strips should load lazily when dialog opens');

T.setWorkspace('home');
for (const fn of windowListeners.keydown || []) fn({ key: '2', altKey: true, preventDefault() {} });
assert.equal(els['island-title'].textContent, '01 · Perfil', 'Alt+2 must not switch workspace');
for (const fn of windowListeners.keydown || []) fn({ key: '2', altKey: false, preventDefault() {} });
assert.equal(els['island-title'].textContent, '02 · Proyectos', 'Plain 2 should switch workspace');

els['float-dialog'].focus = () => {};
T.inspectBook('think-like-a-programmer');
assert.equal(els['float-dialog'].open, true);
assert.ok(els['float-body'].innerHTML.includes('Think Like a Programmer'));

els['launcher-input'].value = 'finguardian';
els['launcher-input']._listeners.input();
assert.equal(els['launcher-list'].children.length, 1);

// 8. i18n detection, navbar toggle, and workspace/launcher translation
assert.ok(indexHtml.includes('id="lang-toggle"') && indexHtml.includes('id="lang-code"'));
assert.ok(chassisCss.includes('.lang-btn'));

ctx.navigator = { language: 'en-US', languages: ['en-US'] };
assert.equal(T.detectLang(), 'en');
ctx.navigator = { language: 'es-MX', languages: ['es-MX'] };
assert.equal(T.detectLang(), 'es');
ctx.navigator = { language: 'fr-FR', languages: ['fr-FR'] };
assert.equal(T.detectLang(), 'en');
storage.set('twili-lang', 'es');
assert.equal(T.detectLang(), 'es');

T.setWorkspace('home');
T.toggleLang();
assert.equal(T.lang, 'en');
assert.equal(document.documentElement.lang, 'en');
assert.equal(els['lang-code'].textContent, 'EN');
assert.equal(els['island-title'].textContent, '01 · Profile');
assert.ok(els['workspace-stage'].innerHTML.includes('AVAILABLE'));
T.setWorkspace('arcade');
assert.ok(els['workspace-stage'].innerHTML.includes('Lutris — Games'));
assert.ok(els['workspace-stage'].innerHTML.includes('The Devs'));
assert.ok(!T.ACHIEVEMENTS.some((a) => a.id === 'bug-slayer'), 'bug-slayer must be removed in EN');

T.toggleLang();
assert.equal(T.lang, 'es');
assert.equal(els['lang-code'].textContent, 'ES');

// 9. Mobile-only startup notice dialog
assert.ok(indexHtml.includes('id="mobile-notice-dialog"') && indexHtml.includes('closedby="any"'));
assert.notEqual(els['mobile-notice-dialog'].open, true, 'Desktop should not open mobile notice');

mobileMatch = true;
T.initMobileNotice();
assert.equal(els['mobile-notice-dialog'].open, true, 'Mobile should open notice on first visit');
els['mobile-notice-dialog'].close();
assert.equal(sessionMap.get('twili-mobile-notice'), '1');

T.initMobileNotice();
assert.equal(els['mobile-notice-dialog'].open, false, 'Mobile notice should not reopen in same session');

T.toggleLang();
assert.equal(els['mobile-notice-title'].textContent, 'Best on desktop');
assert.equal(els['mobile-notice-close'].textContent, 'Got it');
T.toggleLang();
assert.equal(els['mobile-notice-title'].textContent, 'Mejor en escritorio');

// 10. Audit regressions: Arcade recursion, blocked storage toggle, scroll reset, CV size, thumbs
T.setWorkspace('home');
T.setWorkspace('arcade'); // 3+ workspaces visited: used to recurse until RangeError
assert.ok(els['workspace-stage'].innerHTML.includes('data-tile="achievements"'));

scrolls = 0;
T.refreshCurrentWorkspace();
assert.equal(scrolls, 0, 'Refreshing must keep the scroll position');
T.setWorkspace('projects');
assert.equal(scrolls, 1, 'Changing workspace must scroll to top');

storageBlocked = true;
const schemes = [1, 2, 3].map(() => {
  els['theme-toggle']._listeners.click();
  return schemeMeta.content;
});
storageBlocked = false;
assert.deepEqual(schemes, ['light', 'light dark', 'light'], 'Theme toggle must work without storage');

assert.equal(T.PROFILE.cvSize, `${Math.round(fs.statSync(T.PROFILE.cv).size / 1024)} KB`, 'Update cvSize and cvDate in data.js');
for (const w of T.WALLPAPERS) assert.ok(fs.existsSync(w.thumb), `Missing thumb: ${w.thumb}`);

// 11. Social feed: posts data, order, escaping, photos, and the generated GitHub file
for (const p of T.POSTS) {
  assert.ok(!Number.isNaN(Date.parse(p.date)) && p.text.es, `Post needs a valid date and text.es: ${p.date}`);
  assert.ok(!p.url || p.url.startsWith('https://'), `Post url must be https: ${p.url}`);
  assert.ok((p.images ?? []).length <= 4, `Post allows up to 4 photos: ${p.date}`);
  for (const img of p.images ?? []) assert.ok(fs.existsSync(img.src) && img.alt?.es, `Photo needs a real file and alt.es: ${img.src}`);
}
const realPosts = T.POSTS;
T.POSTS = [
  { date: '2026-01-01', text: { es: 'post viejo' } },
  { date: '2026-02-01', text: { es: 'post <b>nuevo</b>' }, url: 'https://www.linkedin.com/x', images: [{ src: 'a.webp', alt: { es: 'foto' } }] },
];
T.setWorkspace('home');
const feed = els['workspace-stage'].innerHTML;
assert.ok(feed.indexOf('post &lt;b&gt;nuevo') > 0 && feed.indexOf('post &lt;b&gt;nuevo') < feed.indexOf('post viejo'), 'Newest first, escaped');
assert.ok(feed.includes('Ver en linkedin.com') && feed.includes('data-open-photo="a.webp"'));
T.POSTS = realPosts;

assert.match(T.GITHUB.levels, /^[0-4]{360,378}$/);
assert.ok(T.GITHUB.contributions >= 0 && T.GITHUB.repos.every((r) => r.url.startsWith('https://github.com/')));
T.setWorkspace('desktop');
const desktop = els['workspace-stage'].innerHTML;
assert.ok(desktop.includes('gh-heatmap'));
assert.equal(desktop.match(/class="is-today"/g)?.length, 1, 'Calendar marks today exactly once');
assert.ok(desktop.includes(`<span class="is-today">${new Date().getDate()}</span>`));

// 12. Studio game rules (pure logic)
{
  const { nuevoEstado, avanzar, iniciarAccion } = T.estudio;
  const near = (a, b, msg) => assert.ok(Math.abs(a - b) < 0.01, `${msg}: ${a} != ${b}`);
  const con = (cambios) => Object.assign(nuevoEstado(), cambios);

  let g = nuevoEstado();
  assert.ok(iniciarAccion(g, 'trabajar') && !iniciarAccion(g, 'bano'), 'One action at a time');
  assert.ok(iniciarAccion(g, 'delivery') && !iniciarAccion(g, 'delivery'), 'Delivery runs in parallel, once');
  avanzar(g, 60);
  near(g.dinero, 37, 'Pay minus delivery');
  near(g.energia, 70, 'Work energy');
  near(g.vejiga, 73, 'Work bladder');
  assert.equal(g.accionActual, null);

  g = con({ energia: 10 });
  iniciarAccion(g, 'trabajar');
  near(avanzar(g, 60).dinero, 56, 'Tired work pays half');

  g = con({ dinero: 7, hambre: 0 });
  assert.ok(!iniciarAccion(g, 'cocinar') && !iniciarAccion(g, 'delivery'), 'Cannot spend money it lacks');
  assert.ok(iniciarAccion(g, 'sopa'), 'Broke and hungry is never a dead end');
  assert.ok(avanzar(g, 20).hambre >= 19.9);

  g = con({ energia: 0.01, vejiga: 0.01 });
  assert.equal(avanzar(g, 1).accionActual.id, 'desmayo');
  g = JSON.parse(JSON.stringify(g)); // Reload in the middle of it
  avanzar(g, 60);
  assert.ok(g.accionActual.id === 'limpiar' && g.energia === 20 && g.vejiga === 100, 'Faint first, then clean up');
  assert.ok(!iniciarAccion(g, 'trabajar'));

  const slow = con({});
  const fast = con({});
  for (let i = 0; i < 1500; i += 1) avanzar(slow, 2);
  for (let i = 0; i < 500; i += 1) avanzar(fast, 6);
  assert.equal(JSON.stringify(slow), JSON.stringify(fast), '1x and 3x give the same result');
  for (const k of ['energia', 'hambre', 'vejiga']) assert.ok(slow[k] >= 0 && slow[k] <= 100);

  // Rent: once per midnight, partial rent without debt, 2-step vs 6-step parity, legacy save migration
  const { validarEstado } = T.estudio;
  let r = con({ dinero: 50, minutosTotales: 1439 });
  avanzar(r, 1);
  assert.equal(r.dinero, 20, 'Midnight charges $30 rent');
  assert.equal(r.rentasPagadas, 1, 'Full rent increments rentasPagadas');
  avanzar(r, 1439);
  assert.equal(r.dinero, 20, 'Rent is not charged again before next midnight');
  assert.equal(r.rentasPagadas, 1);

  r = con({ dinero: 10, minutosTotales: 1439 });
  avanzar(r, 1);
  assert.equal(r.dinero, 0, 'Partial rent takes remaining money without debt');
  assert.equal(r.rentasPagadas, 0, 'Partial rent does not increment rentasPagadas');

  const vieja = validarEstado({
    dinero: 42,
    energia: 70,
    hambre: 60,
    vejiga: 50,
    minutosTotales: 900,
    accionActual: null,
    entregaEn: null,
  });
  assert.ok(vieja && vieja.dinero === 42 && vieja.rentasPagadas === 0, 'Legacy save keeps money and defaults rentasPagadas to 0');
  assert.equal(validarEstado({ ...vieja, rentasPagadas: -1 }), null, 'Negative rentasPagadas is invalid');
  assert.equal(validarEstado({ ...vieja, rentasPagadas: 1.5 }), null, 'Non-integer rentasPagadas is invalid');
}

console.log('ALL TESTS PASSED');
