(() => {
  const Twili = (globalThis.Twili = globalThis.Twili || {});

  Twili.PROFILE = {
    name: 'Joel Josafat Hernández Saucedo',
    handle: 'jojo@twili',
    role: 'Backend & Full-Stack Developer',
    subtitle: 'Node.js · TypeScript · Python/Django · SQL',
    location: 'Morelia, Michoacán, México',
    availability: 'Disponible · Español (Nativo) · Inglés (B1)',
    email: 'jojohersa21@gmail.com',
    github: 'https://github.com/JoelJohs',
    linkedin: 'https://www.linkedin.com/in/joel-johs',
    cv: 'assets/docs/Joel_Hernandez_Software_Developer.pdf',
    avatar: 'assets/img/yo.webp',
    summary:
      'Último semestre de Ingeniería en Sistemas Computacionales (dic. 2026). Hago backend y desarrollo web con Node.js, TypeScript, Python, Django y Java sobre PostgreSQL, MySQL y MongoDB. He trabajado en sistemas multi-tenant con Next.js, reglas de negocio con grafos en SQL y pruebas E2E con Playwright.',
    education: {
      degree: 'Ingeniería en Sistemas Computacionales',
      school: 'Instituto Tecnológico de Morelia',
      period: 'Ago 2020 – Dic 2026',
    },
    githubStats: {
      user: 'JoelJohs',
      focus: 'Backend · Node.js · Django · SQL',
      repos: '20+ repositorios públicos',
      os: 'Arch Linux · Hyprland (Twili)',
    },
  };

  Twili.WORKSPACES = [
    { id: 'home', num: '01', title: 'Zen Browser', label: 'Perfil' },
    { id: 'projects', num: '02', title: 'Proyectos', label: 'Proyectos' },
    { id: 'library', num: '03', title: 'Biblioteca & Certs', label: 'Biblioteca' },
    { id: 'arcade', num: '04', title: 'Lutris & Logros', label: 'Arcade' },
    { id: 'desktop', num: '05', title: 'Twili Desktop', label: 'Escritorio' },
  ];

  Twili.PROJECTS = [
    {
      id: 'finguardian',
      title: 'FinGuardian',
      status: 'v1.0 · Terminado',
      tagline: 'App de finanzas personales con Node.js, PostgreSQL y JWT',
      description:
        'App web para llevar ingresos, gastos y presupuestos. Usa una API REST en Node.js con PostgreSQL, autenticación JWT y gráficas de movimientos por categoría.',
      highlights: [
        'Sesiones con JWT y rutas protegidas en cliente y servidor.',
        'Esquema relacional en PostgreSQL para cuentas, categorías y movimientos.',
        'Resúmenes por periodo y categoría con filtros en el cliente.',
      ],
      image: null,
      videoUrl: 'https://youtu.be/n2SL2EVgVLw',
      stack: ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'JWT'],
      links: [
        { label: 'Frontend', url: 'https://github.com/JoelJohs/finguardian_client' },
        { label: 'Backend', url: 'https://github.com/JoelJohs/finguardian_backend' },
      ],
    },
    {
      id: 'twili',
      title: 'Twili v1.0',
      status: 'v1.0 · Terminado',
      tagline: 'Entorno de escritorio Linux sobre Arch y Hyprland',
      description:
        'Shell de escritorio hecho sobre Arch Linux y Hyprland. Trae barra superior en tres bloques, paletas generadas con Matugen según el fondo, selector de wallpapers y panel de notificaciones.',
      highlights: [
        'Marco de 6 px alrededor de la pantalla con esquinas redondeadas y animaciones suaves.',
        'Paleta de colores generada con Matugen al cambiar de wallpaper.',
        'Pensado para usarse con teclado junto a Zen Browser, Neovim y Yazi.',
      ],
      image: null,
      videoUrl: null,
      stack: ['Arch Linux', 'Hyprland', 'Wayland', 'Matugen', 'Shell'],
      links: [
        { label: 'GitHub (pronto público)', url: 'https://github.com/JoelJohs' },
      ],
    },
  ];

  // shortcut: lista de proyectos en desarrollo editable directamente aqui
  Twili.WIP_PROJECTS = [
    {
      name: 'Twili Portfolio v2',
      tag: 'WIP',
      desc: 'Este portafolio, hecho en HTML, CSS y JS sin frameworks.',
    },
    {
      name: 'Arcade / Microjuego WS 04',
      tag: 'PLAN',
      desc: 'Juego corto de navegador conectado al sistema de logros.',
    },
  ];

  Twili.EXPERIENCE = [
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
  ];

  Twili.STACK = [
    { group: 'Backend', items: ['Node.js', 'NestJS', 'Express.js', 'Django', 'Django Ninja'] },
    { group: 'Languages', items: ['TypeScript', 'JavaScript', 'Python', 'SQL', 'Java'] },
    { group: 'Databases', items: ['PostgreSQL', 'MySQL', 'MongoDB'] },
    { group: 'Frontend', items: ['React', 'Next.js', 'Astro', 'Tailwind', 'Alpine.js'] },
    { group: 'Infra & QA', items: ['Git', 'GitHub Actions', 'Docker', 'CI/CD', 'Playwright'] },
  ];

  Twili.BOOKS = [
    {
      id: 'think-like-a-programmer',
      title: 'Think Like a Programmer',
      author: 'V. Anton Spraul',
      status: 'Leyendo',
      tag: 'Resolución de problemas',
      progress: 64,
      notes: 'Ejercicios y estrategias para partir problemas grandes en piezas pequeñas y planear la solución antes de escribir código.',
    },
    {
      id: 'dive-into-design-patterns',
      title: 'Dive Into Design Patterns',
      author: 'Alexander Shvets (Refactoring.Guru)',
      status: 'Leyendo',
      tag: 'Patrones de diseño',
      progress: 38,
      notes: 'Referencia de patrones creacionales, estructurales y de comportamiento, con ejemplos de cuándo sirven y cuándo complican de más.',
    },
    {
      id: 'dive-into-refactoring',
      title: 'Dive Into Refactoring',
      author: 'Alexander Shvets (Refactoring.Guru)',
      status: 'Leyendo',
      tag: 'Refactoring',
      progress: 21,
      notes: 'Catálogo de code smells y pasos concretos para limpiar código viejo sin cambiar lo que hace.',
    },
  ];

  // shortcut: certificados editables; cuando subas archivos a assets/certs/, llena `file: 'assets/certs/<nombre>.webp'`
  Twili.CERTIFICATIONS = [
    {
      id: 'cert-backend',
      filename: 'backend-apis-nodejs.pdf',
      type: 'pdf',
      file: null,
      size: '1.2 MB',
      modified: '2024-09-18',
      title: 'Backend Development & APIs',
      issuer: 'Formación técnica',
      date: '2024',
      notes: 'Diseño de APIs REST con Node.js, Express, autenticación y modelado de datos.',
      url: 'https://www.linkedin.com/in/joel-johs/details/certifications/',
    },
    {
      id: 'cert-sql',
      filename: 'postgresql-modelado-sql.png',
      type: 'img',
      file: null,
      size: '684 KB',
      modified: '2024-10-02',
      title: 'Relational Database & PostgreSQL',
      issuer: 'Formación técnica',
      date: '2024',
      notes: 'Normalización, índices, consultas SQL y modelado relacional para sistemas SaaS y POS.',
      url: 'https://www.linkedin.com/in/joel-johs/details/certifications/',
    },
  ];

  Twili.ACHIEVEMENTS = [
    { id: 'ws-explorer', title: 'Hyprland Hopper', desc: 'Visita tres workspaces distintos.' },
    { id: 'matugen-fan', title: 'Ricer de Corazón', desc: 'Aplica un fondo Matugen desde el selector.' },
    { id: 'launcher-pro', title: 'Keyboard First', desc: 'Abre el Launcher con Ctrl+K o desde la barra superior.' },
    { id: 'float-inspector', title: 'Floating Window', desc: 'Abre un proyecto, libro o certificado en ventana flotante.' },
    { id: 'bug-slayer', title: 'Bug Slayer', desc: 'Se desbloquea cuando esté listo el juego del Arcade.' },
  ];

  Twili.WALLPAPERS = [
    { id: 'wall-frieren-fanart', name: 'Frieren Sky', image: 'assets/wallpapers/frieren-fanart.webp' },
    { id: 'wall-frieren-flowers', name: 'Frieren', image: 'assets/wallpapers/frieren-flowers.webp' },
    { id: 'wall-bocchi', name: 'Bocchi', image: 'assets/wallpapers/bocchi.webp' },
    { id: 'wall-kitasa', name: 'Kitasan', image: 'assets/wallpapers/kitasa-black.webp' },
    { id: 'wall-oguri', name: 'Oguri Cap', image: 'assets/wallpapers/oguri-cap.webp' },
    { id: 'wall-cyberpunk', name: 'Cyberpunk', image: 'assets/wallpapers/cyberpunk.webp' },
  ];
})();
