import type { NavKey } from "~/lib/i18n";

export const siteConfig = {
  name: "Kastify",
  description: "Desarrollador especializado en aplicaciones web y móviles escalables.",
  // `key` es la clave de traducción en `lib/i18n.ts` (t.nav[key]);
  // `title` queda como texto por defecto y para `key` de React.
  // `href` es la ruta real; `homeHref` (opcional) es el anchor in-page que se
  // usa SOLO en `/`, porque las secciones `#...` solo existen en la home.
  mainNav: [
    {
      key: "home",
      title: "Home",
      href: "/",
    },
    {
      key: "services",
      title: "Servicios",
      href: "/servicios",
      homeHref: "#servicios",
    },
    {
      key: "projects",
      title: "Proyectos",
      href: "/projects",
      homeHref: "#proyectos",
    },
    {
      key: "cv",
      title: "CV",
      href: "/cv",
    },
    {
      key: "blog",
      title: "Blog",
      href: "/blog",
    },
  ] satisfies Array<{
    key: NavKey;
    title: string;
    href: string;
    homeHref?: string;
  }>,
  socialLinks: [
    {
      name: "GitHub",
      href: "https://github.com/pauloCastillo",
      icon: "faGithub",
    },
    {
      name: "LinkedIn",
      href: "https://www.linkedin.com/in/paulocastillomonroy",
      icon: "faLinkedin",
    },
    {
      name: "Medium",
      href: "https://www.medium.com/@Paulo_Castillo",
      icon: "faMedium",
    },
  ],
};
