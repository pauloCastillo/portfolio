# Proposal — dual-audience-portfolio-redesign

## Why

El portfolio actual no convierte ninguna de sus dos audiencias: el visitante freelance-cliente encuentra un hero genérico, sin servicios, sin precios ni forma real de contacto (el CTA "Hablemos" termina en un enlace a LinkedIn con un "próximamente"), y el recruiter no encuentra trayectoria ni CV aunque el modelo `Experience` ya existe en la BD sin vista pública. Además, el change `hybrid-3d-home-redesign` está completo (14/14) pero sin archivar, lo que bloquea limpiamente un rediseño sobre la misma home.

## What Changes

- **Home reorientada al cliente freelance**: hero con propuesta de valor y CTA dual (primario "Servicios", secundario "Ver CV/Trayectoria"), nuevas secciones de servicios resumidos, proceso de trabajo y casos, reordenando el peso actual hacia servicios/sobre-mi (hoy el sitio depende de un único proyecto, SuperMoxie).
- **Navbar completa y siempre visible** (`Inicio · Servicios · Proyectos · CV · Blog` + CTA "Hablemos") manteniendo la estética minimalista. **BREAKING** para la convención documentada en `AGENTS.md` (navbar minimalista off-home), que debe actualizarse.
- **Página `/servicios`**: servicios con entregables, sin precios públicos (decisión de negocio: "Presupuesto a medida"), CTA hacia el formulario con desplegable de tipo de servicio.
- **Página `/cv`**: trayectoria y skills renderizadas desde la API (hoy la BD está vacía → render condicional, aparecerá sola al cargar datos desde `/admin/experiences` y `/admin/skills`) + botón de descarga del CV en PDF estático.
- **Listado `/projects`**: página índice de proyectos desde `GET projects/published` (hoy solo existe el caso `/projects/supermoxie`), grid responsivo escalable a un único proyecto.
- **Formulario de contacto real**: nueva tabla `messages` en FastAPI (endpoint público con validación y anti-spam) + vista de lectura en admin. El contacto deja de depender de LinkedIn.
- **Modelos de contenido para demo social**: `testimonials` y campo `metrics` en proyectos, con secciones **ocultas si no hay datos** (render condicional; sin placeholders de "próximamente").
- **StackSection conectada a la API de skills** con fallback al array hardcodeado actual si la BD está vacía.
- **Marca "Kastify" confirmada** como nombre definitivo (footer, títulos SEO, `siteConfig`); se elimina el "correo/dominio · próximamente" del footer.

## Capabilities

### New Capabilities

- `site-navigation`: navegación pública completa y consistente en todas las páginas (navbar con enlaces a secciones/páginas clave, CTA de contacto, footer con marca y enlaces sociales), manteniendo estética minimalista.
- `public-home`: home de audiencia dual optimizada al cliente freelance — hero con CTA dual, secciones de servicios/proceso/casos/sobre-mi, y comportamiento de render condicional para contenido sin datos (testimonios, métricas, proyectos destacados).
- `services-landing`: página `/servicios` con servicios, entregables y captación de leads vía "Presupuesto a medida" sin exponer precios públicos.
- `professional-cv`: página `/cv` con trayectoria y skills servidas desde la API (render condicional con datos vacíos) más descarga del CV en PDF.
- `project-showcase`: listado público `/projects` alimentado por proyectos publicados, escalable desde un único proyecto.
- `contact-messaging`: recepción pública de mensajes de contacto (formulario con validación y anti-spam) y su gestión desde el panel admin.

### Modified Capabilities

- (ninguna — `project-publishing`, `post-publishing` y `admin-user-management` mantienen sus requisitos; el listado `/projects` consume el mismo feed `GET projects/published` sin cambiar su semántica)

## Impact

- **Frontend (Next.js 16)**: `src/app/page.tsx` (home reordenada), nuevas rutas `servicios/`, `cv/`, `projects/page.tsx`; `shared/ui/Navbar.tsx`, `AppFooter`, `siteConfig.ts`; componentes de secciones en `components/sections/`; `lib/i18n.ts` (copy es/en — `i18n.test.ts` exige claves idénticas); `sitemap.ts` (añadir rutas nuevas con `NEXT_PUBLIC_BASE_URL`).
- **Backend (FastAPI + Alembic)**: nuevo modelo `messages` y `testimonials`, campo `metrics` en `projects`; migración `alembic revision --autogenerate` + `upgrade head`; endpoints públicos de formulario (anti-spam) y lectura admin; `String` con longitud obligatoria.
- **Admin**: vista de mensajes recibidos; testimonios y métricas reutilizan patrones de publicación existentes.
- **Documentación**: actualizar convención de navbar en `AGENTS.md`.
- **Verificación**: `npx tsc --noEmit` + `npm run build` + `npx vitest run` + `pytest` (el lint permanece roto por incompatibilidad ESLint 10, fuera de alcance de este cambio).
- **Precondición**: verificar y archivar `hybrid-3d-home-redesign` antes de tocar la home.
