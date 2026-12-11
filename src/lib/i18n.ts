/**
 * Estrategia i18n (punto 5.5 del análisis):
 * - Sitio público bilingüe ES/EN con español como locale por defecto
 *   (el contenido del portfolio es mayoritariamente español).
 * - Consola admin fija en inglés (consola técnica, sin toggle).
 * - Sin dependencias externas: diccionarios tipados + contexto React,
 *   persistencia en `localStorage` y sincronización de `<html lang>`.
 * - Para migrar un componente: usar `useLocale()` de `./LocaleProvider`
 *   y añadir sus claves a ambos diccionarios (el test `i18n.test.ts`
 *   falla si `en` y `es` no tienen exactamente las mismas claves).
 */

export const LOCALES = ["es", "en"] as const;
export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "es";
export const LOCALE_STORAGE_KEY = "kastify-locale";

export function isLocale(value: unknown): value is Locale {
  return value === "es" || value === "en";
}

const es = {
  nav: {
    home: "Inicio",
    services: "Servicios",
    projects: "Proyectos",
    cv: "CV",
    blog: "Blog",
    stack: "Stack",
    about: "Sobre mí",
    contact: "Contacto",
    cta: "Hablemos →",
    menuLabel: "Abrir o cerrar el menú de navegación",
  },
  footer: {
    tagline: "// Escribo código limpio, construyo ideas reales.",
  },
  locale: {
    label: "Idioma",
    es: "ES",
    en: "EN",
  },
  hero: {
    role: "Fullstack Developer",
    titleStart: "Construyo ideas",
    titleMid: "que",
    titleEnd: "para tu proyecto.",
    words: ["cobran vida", "se despliegan", "escalan", "innovan"],
    description:
      "Aplicaciones web elegantes, eficientes y escalables. De la interfaz al servidor — y de vuelta al usuario.",
    ctaServices: "Ver servicios",
    ctaCv: "Ver CV",
  },
  servicesSummary: {
    label: "// servicios",
    title: "Soluciones fullstack para tu producto",
    description:
      "Desde la interfaz hasta la base de datos: diseño, construyo y despliego aplicaciones que resuelven problemas reales.",
    items: [
      {
        title: "Aplicaciones web a medida",
        description:
          "Productos completos con React y Next.js en el frontend y APIs robustas en Node o Python.",
      },
      {
        title: "Modernización de sistemas",
        description:
          "Auditoría y rediseño de aplicaciones existentes para hacerlas escalables, mantenibles y más rápidas.",
      },
      {
        title: "Automatización e integraciones",
        description:
          "Conecto tus herramientas y automatizo flujos manuales para que tu equipo se enfoque en lo importante.",
      },
    ],
  },
  servicesPage: {
    eyebrow: "Servicios",
    title: "Desarrollo a medida para avanzar con claridad.",
    description: "Trabajo contigo desde la definición del problema hasta una solución lista para usarse y crecer.",
    items: [
      { id: "web-apps", title: "Aplicaciones web", description: "Productos web completos, pensados para las personas que los usan y el equipo que los mantiene.", deliverables: ["Interfaz adaptable y accesible", "API y base de datos", "Despliegue y documentación"] },
      { id: "modernization", title: "Modernización de sistemas", description: "Mejoras concretas para aplicaciones existentes que necesitan ser más rápidas, seguras o fáciles de mantener.", deliverables: ["Revisión técnica y prioridades", "Refactor gradual", "Mejoras de rendimiento y seguridad"] },
      { id: "integrations", title: "Automatización e integraciones", description: "Conexiones entre herramientas y flujos que reducen trabajo manual y errores repetitivos.", deliverables: ["Integración entre servicios", "Automatización de tareas", "Registro y manejo de errores"] },
    ],
    cta: "Presupuesto a medida",
    contactTitle: "Cuéntame qué necesitas",
  },
  cvPage: {
    eyebrow: "Perfil profesional",
    title: "Paulo Castillo",
    role: "Desarrollador fullstack",
    description: "Diseño y construyo productos digitales desde la interfaz hasta la infraestructura, con foco en soluciones claras y sostenibles.",
    experience: "Trayectoria",
    skills: "Tecnologías",
    current: "Actualidad",
    download: "Descargar CV",
  },
  stack: {
    label: "// tecnologías",
    title: "Stack & herramientas",
    description:
      "Las tecnologías con las que construyo día a día — desde el frontend hasta el backend y mobile.",
  },
  projects: {
    label: "// proyectos",
    title: "Otros Proyectos Destacados",
    description:
      "Una muestra de los proyectos que he construido — cada uno con su propia historia y desafíos.",
    viewProject: "ver proyecto ↗",
    loading: "Cargando proyectos...",
    error: "Error al cargar proyectos.",
    metricsLabel: "métricas",
    moreProjects: "Ver más proyectos →",
  },
  projectsPage: {
    eyebrow: "Trabajo seleccionado",
    title: "Proyectos",
    description: "Productos y soluciones construidos para resolver problemas concretos.",
    moreSoon: "Más proyectos se sumarán aquí.",
    noProjects: "No hay proyectos publicados todavía.",
    visit: "Ver proyecto",
    source: "Ver código",
  },
  process: {
    label: "// proceso",
    title: "Cómo trabajamos",
    description:
      "Un proceso claro y transparente, desde la primera conversación hasta el lanzamiento.",
    steps: [
      {
        title: "Descubrimiento",
        description:
          "Entiendo tu objetivo, alcance y restricciones antes de escribir la primera línea de código.",
      },
      {
        title: "Plan y diseño",
        description:
          "Definimos arquitectura, hitos y entregables con plazos realistas y visibles para ti.",
      },
      {
        title: "Desarrollo iterativo",
        description:
          "Construyo en ciclos cortos con demostraciones frecuentes para ajustar pronto y sin sorpresas.",
      },
      {
        title: "Entrega y acompañamiento",
        description:
          "Despliego, documento y te acompaño después del lanzamiento para que todo siga en marcha.",
      },
    ],
  },
  testimonials: {
    label: "// testimonios",
    title: "Lo que dicen de mí",
    description: "Historias reales de clientes con los que he trabajado.",
    loading: "Cargando testimonios...",
    error: "Error al cargar testimonios.",
  },
  values: {
    clean: {
      title: "Código limpio",
      description:
        "No solo que funcione — que sea mantenible, legible y escalable. Cada línea cuenta.",
    },
    community: {
      title: "Comunidad primero",
      description:
        "Aprendo en público, comparto lo que descubro y contribuyo para que todxs crezcamos.",
    },
    growth: {
      title: "Mejora continua",
      description:
        "Cada proyecto es una oportunidad de ser mejor developer que ayer. Siempre en evolución.",
    },
  },
  about: {
    label: "sobre mí",
    location: "Bolivia · remoto disponible",
    projectsCount: "proyectos",
    paragraphs: [
      [
        { t: "text", v: "Mi viaje en la tecnología comenzó con un simple " },
        { t: "em", v: '"Hola Mundo"' },
        {
          t: "text",
          v: ", y ha evolucionado hacia un profundo amor por construir aplicaciones web elegantes, eficientes y escalables. Cada proyecto es una oportunidad para crear ",
        },
        { t: "em", v: "experiencias de usuario significativas" },
        { t: "text", v: "." },
      ],
      [
        {
          t: "text",
          v: "Como desarrollador fullstack, disfruto tanto del diseño de interfaces pulidas como de la arquitectura de sistemas robustos en el backend. Mi enfoque está en ",
        },
        { t: "em", v: "resolver problemas reales" },
        { t: "text", v: " con código limpio y bien estructurado." },
      ],
      [
        { t: "text", v: "Creo firmemente en el poder del " },
        { t: "em", v: "trabajo en equipo" },
        {
          t: "text",
          v: " por eso aporto a la comunidad open source. Aprendo en público, comparto conocimientos y contribuyo para que todos crezcamos. Fuera del código, me encuentras explorando nuevas tecnologías o escribiendo sobre lo nuevo que aprendo del desarrollo con IA.",
        },
      ],
    ],
  },
  blog: {
    label: "// blog",
    title: "Últimos artículos",
    description: "Pensamientos, tutoriales y descubrimientos.",
    viewAll: "Ver todos los posts →",
  },
  blogPage: {
    title: "Blog",
    description: "Pensamientos, tutoriales y descubrimientos.",
    empty: "Aún no hay posts. Vuelve pronto.",
  },
  postPage: {
    notFound: "Post no encontrado.",
    back: "← Volver al blog",
    draft: "· BORRADOR",
  },
  contact: {
    label: "// contacto",
    title: "¿Tienes un proyecto en mente?",
    description:
      "Ya sea freelance, colaboración o simplemente charlar de tech — estoy a un mensaje de distancia.",
    cta: "Enviar mensaje",
    name: "Nombre",
    email: "Correo electrónico",
    service: "Tipo de servicio",
    servicePlaceholder: "Selecciona una opción (opcional)",
    serviceOptions: ["Aplicaciones web", "Modernización de sistemas", "Automatización e integraciones", "Otro"],
    message: "¿En qué te puedo ayudar?",
    send: "Enviar mensaje",
    sending: "Enviando…",
    success: "Mensaje enviado. Te responderé pronto.",
    error: "No se pudo enviar el mensaje. Inténtalo de nuevo.",
    rateLimit: "Has enviado varios mensajes. Espera un momento e inténtalo de nuevo.",
    honeypot: "Deja este campo vacío",
  },
};

export type Dictionary = typeof es;
export type NavKey = keyof Dictionary["nav"];

const en: Dictionary = {
  nav: {
    home: "Home",
    services: "Services",
    projects: "Projects",
    cv: "CV",
    blog: "Blog",
    stack: "Stack",
    about: "About",
    contact: "Contact",
    cta: "Let's talk →",
    menuLabel: "Toggle navigation menu",
  },
  footer: {
    tagline: "// I write clean code, build real ideas.",
  },
  locale: {
    label: "Language",
    es: "ES",
    en: "EN",
  },
  hero: {
    role: "Fullstack Developer",
    titleStart: "I build ideas",
    titleMid: "that",
    titleEnd: "for your project.",
    words: ["come to life", "get deployed", "scale", "innovate"],
    description:
      "Elegant, efficient, scalable web applications. From the interface to the server — and back to the user.",
    ctaServices: "View services",
    ctaCv: "View CV",
  },
  servicesSummary: {
    label: "// services",
    title: "Fullstack solutions for your product",
    description:
      "From interface to database: I design, build and ship applications that solve real problems.",
    items: [
      {
        title: "Custom web applications",
        description:
          "End-to-end products with React and Next.js on the frontend and solid Node or Python APIs.",
      },
      {
        title: "System modernization",
        description:
          "Auditing and redesigning existing applications to make them scalable, maintainable and faster.",
      },
      {
        title: "Automation and integrations",
        description:
          "I connect your tools and automate manual workflows so your team can focus on what matters.",
      },
    ],
  },
  servicesPage: {
    eyebrow: "Services",
    title: "Custom development to move forward with clarity.",
    description: "I work with you from defining the problem to delivering a solution ready to use and grow.",
    items: [
      { id: "web-apps", title: "Web applications", description: "Complete web products designed for the people who use them and the team that maintains them.", deliverables: ["Responsive, accessible interface", "API and database", "Deployment and documentation"] },
      { id: "modernization", title: "System modernization", description: "Focused improvements for existing applications that need to be faster, safer, or easier to maintain.", deliverables: ["Technical review and priorities", "Gradual refactoring", "Performance and security improvements"] },
      { id: "integrations", title: "Automation and integrations", description: "Connections between tools and workflows that reduce manual work and repetitive errors.", deliverables: ["Service integrations", "Task automation", "Error logging and handling"] },
    ],
    cta: "Request a tailored estimate",
    contactTitle: "Tell me what you need",
  },
  cvPage: {
    eyebrow: "Professional profile",
    title: "Paulo Castillo",
    role: "Fullstack developer",
    description: "I design and build digital products from interface to infrastructure, focusing on clear and sustainable solutions.",
    experience: "Experience",
    skills: "Technologies",
    current: "Present",
    download: "Download CV",
  },
  stack: {
    label: "// stack",
    title: "Stack & tools",
    description:
      "The technologies I build with every day — from frontend to backend and mobile.",
  },
  projects: {
    label: "// projects",
    title: "Featured projects",
    description:
      "A sample of the projects I've built — each with its own story and challenges.",
    viewProject: "view project ↗",
    loading: "Loading projects...",
    error: "Error loading projects.",
    metricsLabel: "metrics",
    moreProjects: "See more projects →",
  },
  projectsPage: {
    eyebrow: "Selected work",
    title: "Projects",
    description: "Products and solutions built to solve concrete problems.",
    moreSoon: "More projects will be added here.",
    noProjects: "There are no published projects yet.",
    visit: "Visit project",
    source: "View source",
  },
  process: {
    label: "// process",
    title: "How we work",
    description:
      "A clear, transparent process from the first conversation to launch.",
    steps: [
      {
        title: "Discovery",
        description:
          "I understand your goal, scope and constraints before writing the first line of code.",
      },
      {
        title: "Plan and design",
        description:
          "We define architecture, milestones and deliverables with realistic timelines you can see.",
      },
      {
        title: "Iterative development",
        description:
          "I build in short cycles with frequent demos so we adjust early and without surprises.",
      },
      {
        title: "Delivery and follow-up",
        description:
          "I deploy, document and stay with you after launch so everything keeps running.",
      },
    ],
  },
  testimonials: {
    label: "// testimonials",
    title: "What they say about me",
    description: "Real stories from clients I've worked with.",
    loading: "Loading testimonials...",
    error: "Error loading testimonials.",
  },
  values: {
    clean: {
      title: "Clean code",
      description:
        "Not just working — maintainable, readable, and scalable. Every line counts.",
    },
    community: {
      title: "Community first",
      description:
        "I learn in public, share what I discover, and contribute so we all grow.",
    },
    growth: {
      title: "Continuous improvement",
      description:
        "Every project is a chance to be a better developer than yesterday. Always evolving.",
    },
  },
  about: {
    label: "about me",
    location: "Bolivia · available remote",
    projectsCount: "projects",
    paragraphs: [
      [
        { t: "text", v: "My journey in tech started with a simple " },
        { t: "em", v: '"Hello World"' },
        {
          t: "text",
          v: ", and has evolved into a deep love for building elegant, efficient, scalable web applications. Every project is a chance to create ",
        },
        { t: "em", v: "meaningful user experiences" },
        { t: "text", v: "." },
      ],
      [
        {
          t: "text",
          v: "As a fullstack developer, I enjoy polished interface design as much as robust backend architecture. I focus on ",
        },
        { t: "em", v: "solving real problems" },
        { t: "text", v: " with clean, well-structured code." },
      ],
      [
        { t: "text", v: "I strongly believe in the power of " },
        { t: "em", v: "teamwork" },
        {
          t: "text",
          v: ", which is why I contribute to open source. I learn in public, share knowledge, and contribute so we all grow. Outside code, you'll find me exploring new tech or writing about what I learn from AI-assisted development.",
        },
      ],
    ],
  },
  blog: {
    label: "// blog",
    title: "Latest Posts",
    description: "Thoughts, tutorials, and discoveries.",
    viewAll: "View All Posts →",
  },
  blogPage: {
    title: "Blog",
    description: "Thoughts, tutorials, and discoveries.",
    empty: "No posts yet. Stay tuned.",
  },
  postPage: {
    notFound: "Post not found.",
    back: "← Back to blog",
    draft: "· DRAFT",
  },
  contact: {
    label: "// contact",
    title: "Have a project in mind?",
    description:
      "Whether freelance, collaboration, or just talking tech — I'm one message away.",
    cta: "Send message",
    name: "Name",
    email: "Email address",
    service: "Service type",
    servicePlaceholder: "Select an option (optional)",
    serviceOptions: ["Web applications", "System modernization", "Automation and integrations", "Other"],
    message: "How can I help?",
    send: "Send message",
    sending: "Sending…",
    success: "Message sent. I’ll get back to you soon.",
    error: "Your message could not be sent. Please try again.",
    rateLimit: "You have sent several messages. Wait a moment and try again.",
    honeypot: "Leave this field empty",
  },
};

export const dictionaries: Record<Locale, Dictionary> = { es, en };

/** Devuelve el diccionario del locale pedido, con fallback a español. */
export function getDictionary(locale: string): Dictionary {
  return dictionaries[isLocale(locale) ? locale : DEFAULT_LOCALE];
}
