(() => {
  const Twili = (globalThis.Twili = globalThis.Twili || {});
  const LANG_KEY = 'twili-lang';

  function detectLang() {
    try {
      const saved = localStorage.getItem(LANG_KEY);
      if (saved === 'es' || saved === 'en') return saved;
    } catch {}
    const nav = globalThis.navigator;
    const raw = ((nav?.languages && nav.languages[0]) || nav?.language || '').toLowerCase();
    return !raw || raw.startsWith('es') ? 'es' : 'en';
  }

  const t = (es, en) => (Twili.lang === 'en' ? en : es);

  const PROFILE_BASE = {
    name: 'Joel Josafat Hernández Saucedo',
    handle: 'jojo@twili',
    role: 'Backend & Full-Stack Developer',
    subtitle: 'Node.js · TypeScript · Python/Django · SQL',
    location: 'Morelia, Michoacán, México',
    email: 'jojohersa21@gmail.com',
    github: 'https://github.com/JoelJohs',
    linkedin: 'https://www.linkedin.com/in/joel-johs',
    cv: 'assets/docs/Joel_Hernandez_Software_Developer.pdf',
    cvSize: '50 KB',
    cvDate: '2026-11-30',
    avatar: 'assets/img/yo.webp',
  };

  const LOCALIZED = {
    es: {
      profile: {
        availability: 'Disponible · Español (Nativo) · Inglés (B1)',
        summary:
          'Último semestre de Ingeniería en Sistemas Computacionales (dic. 2026). Hago backend y desarrollo web con Node.js, TypeScript, Python, Django y Java sobre PostgreSQL, MySQL y MongoDB. He trabajado en sistemas multi-tenant con Next.js, reglas de negocio con grafos en SQL y pruebas E2E con Playwright.',
        education: {
          degree: 'Ingeniería en Sistemas Computacionales',
          school: 'Instituto Tecnológico de Morelia',
          period: 'Ago 2020 – Dic 2026',
        },
        githubStats: {
          user: 'JoelJohs',
        },
      },
      workspaces: [
        { id: 'home', num: '01', title: 'Zen Browser', label: 'Perfil' },
        { id: 'projects', num: '02', title: 'Proyectos', label: 'Proyectos' },
        { id: 'library', num: '03', title: 'Biblioteca & Certs', label: 'Biblioteca' },
        { id: 'arcade', num: '04', title: 'Lutris & Logros', label: 'Arcade' },
        { id: 'desktop', num: '05', title: 'Twili Desktop', label: 'Escritorio' },
      ],
      projects: {
        finguardian: {
          status: 'v1.0 · Terminado',
          tagline: 'App de finanzas personales con Node.js, PostgreSQL y JWT',
          description:
            'App web para llevar ingresos, gastos y presupuestos. Usa una API REST en Node.js con PostgreSQL, autenticación JWT y gráficas de movimientos por categoría.',
          highlights: [
            'Sesiones con JWT y rutas protegidas en cliente y servidor.',
            'Esquema relacional en PostgreSQL para cuentas, categorías y movimientos.',
            'Resúmenes por periodo y categoría con filtros en el cliente.',
          ],
          links: [
            { label: 'Frontend', url: 'https://github.com/JoelJohs/finguardian_client' },
            { label: 'Backend', url: 'https://github.com/JoelJohs/finguardian_backend' },
          ],
        },
        twili: {
          status: 'v1.0 · Terminado',
          tagline: 'Entorno de escritorio para Arch Linux y Hyprland, con shell en QML y CLI en Rust',
          description:
            'Entorno de escritorio completo para Arch Linux y Hyprland, repartido en tres repositorios: la interfaz en Quickshell (QML), un CLI en Rust que lo instala, actualiza y diagnostica, y la configuración de Hyprland en Lua. Código abierto bajo GPL-3.0.',
          highlights: [
            'Shell: barra, Dynamic Island, launcher, dashboard, notificaciones, pantalla de bloqueo y tema SDDM.',
            'CLI: instala y sincroniza desde Git, revisa el sistema con twili doctor y tiene pruebas automáticas con cargo test.',
            'Temas: Matugen saca la paleta del wallpaper y el CLI la aplica a Hyprland, Kitty, GTK, Qt y SDDM.',
          ],
          links: [
            { label: 'Shell (QML)', url: 'https://github.com/JoelJohs/twili' },
            { label: 'CLI (Rust)', url: 'https://github.com/JoelJohs/twili-cli' },
            { label: 'Dotfiles (Lua)', url: 'https://github.com/JoelJohs/twili-dots' },
          ],
        },
      },
      wip: [
        {
          name: 'Twili Portfolio v2',
          tag: 'WIP',
          desc: 'Este portafolio, en HTML, CSS y JS sin frameworks. Ya tiene escritorio con widgets, publicaciones, actividad de GitHub y certificaciones.',
        },
        {
          name: 'The Devs',
          tag: 'JUGABLE',
          desc: 'Simulador de vida de un dev en un cuarto isométrico: trabaja, come, descansa y paga la renta. Ya se juega en el workspace 04.',
        },
      ],
      experience: [
        {
          role: 'Web Developer | Residencias Profesionales',
          company: 'ABV Electric Supply · Morelia, MX',
          period: 'Ago 2026 – Dic 2026',
          desc: 'Construí un configurador web de tableros eléctricos con Django, Django Ninja, PostgreSQL, Tailwind y Alpine.js. Modelé la compatibilidad entre componentes con grafos dirigidos en SQL, agregué exportación de listas de materiales (BOM) a CSV y PDF, y cubrí los flujos con pruebas E2E en Playwright.',
        },
        {
          role: 'Instructor de Informática (Medio tiempo)',
          company: 'Capacitación Profesional en Informática (CPI)',
          period: 'Jun 2026 – Presente',
          desc: 'Imparto fundamentos de TI, programación y pensamiento algorítmico a estudiantes de 12 a 17 años en sesiones sabatinas. Diseño temarios, guías técnicas y ejercicios prácticos.',
        },
        {
          role: 'Backend Developer',
          company: 'Voccalo · Remoto',
          period: 'Nov 2025 – Mar 2026',
          desc: 'Migré una aplicación monolítica en React hacia Next.js, programé la arquitectura multi-tenant para sitios institucionales y desarrollé el sistema de personalización visual por cliente.',
        },
        {
          role: 'Web Developer (Medio tiempo)',
          company: 'ABV Electric Supply · Híbrido',
          period: 'Feb 2025 – Nov 2025',
          desc: 'Desarrollé el backend y las reglas de negocio del sistema web y administrativo para gestionar el inventario y el contenido del sitio corporativo.',
        },
        {
          role: 'Caja, Facturación y Soporte TI',
          company: 'Power Energy · Puruándiro, MX',
          period: 'Feb 2021 – Feb 2025',
          desc: 'Automaticé el corte de caja con macros en Excel, reduciendo el cierre de turno en unos 30 minutos. Di mantenimiento preventivo y correctivo a los equipos de oficina.',
        },
      ],
      books: {
        'think-like-a-programmer': {
          status: 'Leyendo',
          tag: 'Resolución de problemas',
          notes: 'Ejercicios y estrategias para partir problemas grandes en piezas pequeñas y planear la solución antes de escribir código.',
        },
        'dive-into-design-patterns': {
          status: 'Leyendo',
          tag: 'Patrones de diseño',
          notes: 'Referencia de patrones creacionales, estructurales y de comportamiento, con ejemplos de cuándo sirven y cuándo complican de más.',
        },
        'dive-into-refactoring': {
          status: 'Leyendo',
          tag: 'Refactoring',
          notes: 'Catálogo de code smells y pasos concretos para limpiar código viejo sin cambiar lo que hace.',
        },
      },
      certs: {
        'fcc-responsive-web-design': { notes: 'Certificación de 300 horas sobre HTML, CSS y diseño web adaptable a distintos tamaños de pantalla.' },
        'google-ai-essentials': { notes: 'Curso de Google sobre el uso de herramientas de IA generativa en el trabajo.' },
        'google-introduction-to-ai': { notes: 'Curso de Google sobre qué es la IA, cómo se entrena, sus límites y por qué necesita supervisión humana.' },
        'linkedin-aws-servicios-principales': { notes: 'Curso sobre los servicios principales de AWS: cómputo, almacenamiento, bases de datos y redes de distribución de contenido.' },
      },
      achievements: [
        { id: 'ws-explorer', title: 'Hyprland Hopper', desc: 'Visita tres workspaces distintos.' },
        { id: 'matugen-fan', title: 'Ricer de Corazón', desc: 'Aplica un fondo Matugen desde el selector.' },
        { id: 'launcher-pro', title: 'Keyboard First', desc: 'Abre el Launcher con Ctrl+K o desde la barra superior.' },
        { id: 'float-inspector', title: 'Floating Window', desc: 'Abre un proyecto, libro o certificado en ventana flotante.' },
        { id: 'the-devs', title: 'The Devs', desc: 'Paga tu primera renta completa.' },
      ],
    },
    en: {
      profile: {
        availability: 'Available · Spanish (Native) · English (B1)',
        summary:
          'Final-semester Computer Systems Engineering student (Dec 2026). I build backend and web apps with Node.js, TypeScript, Python, Django, and Java on PostgreSQL, MySQL, and MongoDB. Experienced in multi-tenant Next.js systems, SQL graph-based business rules, and E2E testing with Playwright.',
        education: {
          degree: 'B.S. in Computer Systems Engineering',
          school: 'Instituto Tecnológico de Morelia',
          period: 'Aug 2020 – Dec 2026',
        },
        githubStats: {
          user: 'JoelJohs',
        },
      },
      workspaces: [
        { id: 'home', num: '01', title: 'Zen Browser', label: 'Profile' },
        { id: 'projects', num: '02', title: 'Projects', label: 'Projects' },
        { id: 'library', num: '03', title: 'Library & Certs', label: 'Library' },
        { id: 'arcade', num: '04', title: 'Lutris & Achievements', label: 'Arcade' },
        { id: 'desktop', num: '05', title: 'Twili Desktop', label: 'Desktop' },
      ],
      projects: {
        finguardian: {
          status: 'v1.0 · Completed',
          tagline: 'Personal finance app with Node.js, PostgreSQL, and JWT',
          description:
            'Web app to track income, expenses, and budgets. Powered by a Node.js REST API with PostgreSQL, JWT authentication, and category-based transaction charts.',
          highlights: [
            'JWT sessions with protected client and server routes.',
            'Relational PostgreSQL schema for accounts, categories, and transactions.',
            'Period and category summaries with client-side filtering.',
          ],
          links: [
            { label: 'Frontend', url: 'https://github.com/JoelJohs/finguardian_client' },
            { label: 'Backend', url: 'https://github.com/JoelJohs/finguardian_backend' },
          ],
        },
        twili: {
          status: 'v1.0 · Completed',
          tagline: 'Desktop environment for Arch Linux and Hyprland, with a QML shell and a Rust CLI',
          description:
            'Complete desktop environment for Arch Linux and Hyprland, split into three repositories: the Quickshell (QML) interface, a Rust CLI that installs, updates, and diagnoses it, and the Hyprland configuration in Lua. Open source under GPL-3.0.',
          highlights: [
            'Shell: bar, Dynamic Island, launcher, dashboard, notifications, lock screen, and SDDM theme.',
            'CLI: installs and syncs from Git, checks the system with twili doctor, and has automated tests with cargo test.',
            'Theming: Matugen extracts the palette from the wallpaper and the CLI applies it to Hyprland, Kitty, GTK, Qt, and SDDM.',
          ],
          links: [
            { label: 'Shell (QML)', url: 'https://github.com/JoelJohs/twili' },
            { label: 'CLI (Rust)', url: 'https://github.com/JoelJohs/twili-cli' },
            { label: 'Dotfiles (Lua)', url: 'https://github.com/JoelJohs/twili-dots' },
          ],
        },
      },
      wip: [
        {
          name: 'Twili Portfolio v2',
          tag: 'WIP',
          desc: 'This portfolio, in HTML, CSS, and JS without frameworks. It now has a widget desktop, posts, GitHub activity, and certifications.',
        },
        {
          name: 'The Devs',
          tag: 'PLAYABLE',
          desc: 'Dev life sim in an isometric room: work, eat, rest, and pay the rent. Already playable in workspace 04.',
        },
      ],
      experience: [
        {
          role: 'Web Developer | Professional Internship',
          company: 'ABV Electric Supply · Morelia, MX',
          period: 'Aug 2026 – Dec 2026',
          desc: 'Built a web configurator for electrical panels with Django, Django Ninja, PostgreSQL, Tailwind, and Alpine.js. Modeled component compatibility using directed graphs in SQL, added CSV and PDF BOM exports, and covered flows with Playwright E2E tests.',
        },
        {
          role: 'IT Instructor (Part-time)',
          company: 'Capacitación Profesional en Informática (CPI)',
          period: 'Jun 2026 – Present',
          desc: 'Teach IT fundamentals, programming, and algorithmic thinking to students aged 12–17 in Saturday sessions. Design syllabi, technical guides, and hands-on exercises.',
        },
        {
          role: 'Backend Developer',
          company: 'Voccalo · Remote',
          period: 'Nov 2025 – Mar 2026',
          desc: 'Migrated a monolithic React app to Next.js, engineered the multi-tenant architecture for institutional sites, and built the per-client visual customization system.',
        },
        {
          role: 'Web Developer (Part-time)',
          company: 'ABV Electric Supply · Hybrid',
          period: 'Feb 2025 – Nov 2025',
          desc: 'Developed the backend and business logic for the web and admin system managing inventory and corporate site content.',
        },
        {
          role: 'Billing, Cashier & IT Support',
          company: 'Power Energy · Puruándiro, MX',
          period: 'Feb 2021 – Feb 2025',
          desc: 'Automated cash-register closing with Excel macros, cutting shift close time by ~30 minutes. Performed preventive and corrective maintenance on office hardware.',
        },
      ],
      books: {
        'think-like-a-programmer': {
          status: 'Reading',
          tag: 'Problem solving',
          notes: 'Exercises and strategies for breaking large problems into smaller pieces and planning solutions before writing code.',
        },
        'dive-into-design-patterns': {
          status: 'Reading',
          tag: 'Design patterns',
          notes: 'Reference of creational, structural, and behavioral patterns, with examples of when they help and when they overcomplicate.',
        },
        'dive-into-refactoring': {
          status: 'Reading',
          tag: 'Refactoring',
          notes: 'Catalog of code smells and concrete steps to clean up legacy code without changing its behavior.',
        },
      },
      certs: {
        'fcc-responsive-web-design': { notes: '300-hour certification covering HTML, CSS, and web design that adapts to different screen sizes.' },
        'google-ai-essentials': { notes: 'Google course on using generative AI tools at work.' },
        'google-introduction-to-ai': { notes: 'Google course on what AI is, how it is trained, its limits, and why it needs human oversight.' },
        'linkedin-aws-servicios-principales': { notes: 'Course on core AWS services: compute, storage, databases, and content delivery networks (taught in Spanish).' },
      },
      achievements: [
        { id: 'ws-explorer', title: 'Hyprland Hopper', desc: 'Visit three different workspaces.' },
        { id: 'matugen-fan', title: 'Ricer at Heart', desc: 'Apply a Matugen wallpaper from the picker.' },
        { id: 'launcher-pro', title: 'Keyboard First', desc: 'Open the Launcher with Ctrl+K or from the topbar.' },
        { id: 'float-inspector', title: 'Floating Window', desc: 'Open a project, book, or certificate in a floating window.' },
        { id: 'the-devs', title: 'The Devs', desc: 'Pay your first full rent.' },
      ],
    },
  };

  const PROJECTS_BASE = [
    {
      id: 'twili',
      title: 'Twili v1.0',
      image: null,
      videoUrl: null,
      stack: ['Quickshell', 'QML', 'Rust', 'Lua', 'Hyprland', 'Arch Linux', 'Matugen'],
    },
    {
      id: 'finguardian',
      title: 'FinGuardian',
      image: null,
      videoUrl: 'https://youtu.be/n2SL2EVgVLw',
      stack: ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'JWT'],
    },
  ];

  // Publicaciones de la pestaña Posts; se ordenan solas por fecha. Fotos (1 a 4) en assets/posts/.
  // `en`, `images` y `url` (enlace al post original en LinkedIn, X, Instagram...) son opcionales:
  // {
  //   date: '2026-12-31',
  //   text: { es: 'Primera línea.\nSegunda línea.', en: 'First line.\nSecond line.' },
  //   images: [{ src: 'assets/posts/foto.webp', alt: { es: 'Qué se ve en la foto', en: 'What the photo shows' } }],
  //   url: 'https://www.linkedin.com/posts/...',
  // },
  Twili.POSTS = [];

  const BOOKS_BASE = [
    { id: 'think-like-a-programmer', title: 'Think Like a Programmer', author: 'V. Anton Spraul', progress: 64 },
    { id: 'dive-into-design-patterns', title: 'Dive Into Design Patterns', author: 'Alexander Shvets (Refactoring.Guru)', progress: 38 },
    { id: 'dive-into-refactoring', title: 'Dive Into Refactoring', author: 'Alexander Shvets (Refactoring.Guru)', progress: 21 },
  ];

  Twili.STACK = [
    { group: 'Backend', items: ['Node.js', 'NestJS', 'Express.js', 'Django', 'Django Ninja'] },
    { group: 'Languages', items: ['TypeScript', 'JavaScript', 'Python', 'SQL', 'Java'] },
    { group: 'Databases', items: ['PostgreSQL', 'MySQL', 'MongoDB'] },
    { group: 'Frontend', items: ['React', 'Next.js', 'Astro', 'Tailwind', 'Alpine.js'] },
    { group: 'Infra & QA', items: ['Git', 'GitHub Actions', 'Docker', 'CI/CD', 'Playwright'] },
    { group: 'AI Tools', items: ['Codex', 'Claude', 'Antigravity', 'OpenCode', 'Hermes Agent'] },
  ];

  // type 'pdf' | 'png': file en assets/certs/. type 'url': certificado que solo existe como pagina web
  // group 'cert' (certificacion) | 'course' (constancia de curso)
  const CERTS_BASE = [
    {
      id: 'fcc-responsive-web-design',
      group: 'cert',
      title: 'Responsive Web Design V8',
      issuer: 'freeCodeCamp',
      date: '2023-12-21',
      type: 'url',
      filename: 'freeCodeCamp_Responsive_Web_Design.url',
      url: 'https://www.freecodecamp.org/certification/joeljohs/responsive-web-design',
    },
    {
      id: 'google-ai-essentials',
      group: 'course',
      title: 'Google AI Essentials',
      issuer: 'Google · Coursera',
      date: '2025-12-03',
      type: 'url',
      filename: 'Google_AI_Essentials.url',
      url: 'https://www.coursera.org/account/accomplishments/verify/9ZUSV5LROIDY',
    },
    {
      id: 'google-introduction-to-ai',
      group: 'course',
      title: 'Introduction to AI',
      issuer: 'Google · Coursera',
      date: '2025-10-28',
      type: 'url',
      filename: 'Google_Introduction_to_AI.url',
      url: 'https://www.coursera.org/account/accomplishments/verify/E8TAQKZ6VETN',
    },
    {
      id: 'linkedin-aws-servicios-principales',
      group: 'course',
      title: 'Introducción a AWS: Servicios principales',
      issuer: 'LinkedIn Learning',
      date: '2026-01-10',
      type: 'url',
      filename: 'LinkedIn_AWS_Servicios_Principales.url',
      url: 'https://www.linkedin.com/learning/certificates/22aa1134a27ffbcca85871eb35431178df9ac86903f2487615960f4ebdde850b',
    },
  ];

  Twili.WALLPAPERS = [
    { id: 'wall-frieren-fanart', name: 'Frieren Sky', image: 'assets/wallpapers/frieren-fanart.webp', thumb: 'assets/wallpapers/thumbs/frieren-fanart.webp' },
    { id: 'wall-frieren-flowers', name: 'Frieren', image: 'assets/wallpapers/frieren-flowers.webp', thumb: 'assets/wallpapers/thumbs/frieren-flowers.webp' },
    { id: 'wall-bocchi', name: 'Bocchi', image: 'assets/wallpapers/bocchi.webp', thumb: 'assets/wallpapers/thumbs/bocchi.webp' },
    { id: 'wall-kitasa', name: 'Kitasan', image: 'assets/wallpapers/kitasa-black.webp', thumb: 'assets/wallpapers/thumbs/kitasa-black.webp' },
    { id: 'wall-oguri', name: 'Oguri Cap', image: 'assets/wallpapers/oguri-cap.webp', thumb: 'assets/wallpapers/thumbs/oguri-cap.webp' },
    { id: 'wall-cyberpunk', name: 'Cyberpunk', image: 'assets/wallpapers/cyberpunk.webp', thumb: 'assets/wallpapers/thumbs/cyberpunk.webp' },
  ];

  function applyDataLang(lang) {
    const loc = LOCALIZED[lang] || LOCALIZED.es;
    Twili.PROFILE = { ...PROFILE_BASE, ...loc.profile };
    Twili.WORKSPACES = loc.workspaces;
    Twili.PROJECTS = PROJECTS_BASE.map((p) => ({ ...p, ...loc.projects[p.id] }));
    Twili.WIP_PROJECTS = loc.wip;
    Twili.EXPERIENCE = loc.experience;
    Twili.BOOKS = BOOKS_BASE.map((b) => ({ ...b, ...loc.books[b.id] }));
    Twili.CERTIFICATIONS = CERTS_BASE.map((c) => ({ ...c, ...loc.certs[c.id] }));
    Twili.ACHIEVEMENTS = loc.achievements;
  }

  function setLang(lang, { persist = true } = {}) {
    const next = lang === 'en' ? 'en' : 'es';
    Twili.lang = next;
    document.documentElement.lang = next;
    if (persist) {
      try { localStorage.setItem(LANG_KEY, next); } catch {}
    }
    applyDataLang(next);
    return next;
  }

  Twili.detectLang = detectLang;
  Twili.t = t;
  Twili.setLang = setLang;
  setLang(detectLang(), { persist: false });
})();
