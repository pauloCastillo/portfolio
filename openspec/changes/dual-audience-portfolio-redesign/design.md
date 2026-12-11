# Design

## Context

Ver proposal.md (Why). Estado y restricciones relevantes para el enfoque:

- Home actual: secciones en `src/app/components/sections/` + `shared/ui/`, montadas en `src/app/page.tsx` con `<hr>` separadores; hero 3D lazy (`HeroScene/`).
- Datos: proyectos y posts se fetchan **client-side** (`useEffect` + axios) — mal SEO en listados; skills y experiencia tienen modelo/API/admin pero la home no los consume; SuperMoxie y About están hardcoded.
- Specs existentes (`project-publishing`, `post-publishing`, `admin-user-management`) no cambian: el nuevo listado consume el mismo feed `GET projects/published`.
- Change `hybrid-3d-home-redesign` completo (14/14) pero sin archivar.
- Backend FastAPI con patrón `routers → services → repositories + schemas`; Alembic para migraciones; tests con SQLite en `tests/conftest.py`.
- `i18n.test.ts` exige claves idénticas es/en; `npm run lint` roto (ESLint 10) → verificación con `tsc --noEmit` + `build` + `vitest run` + `pytest`.
- El usuario aún no tiene CV en PDF ni dominio/correo propio: la marca definitiva es **Kastify**.

## Goals / Non-Goals

**Goals:**

- Home que convierte al cliente freelance en ≤1 clic de servicios y contacto, con `/cv` a 1 clic para el recruiter.
- Backend listo para rellenar contenido social (testimonios, métricas, mensajes) **sin tocar código** después.
- Cero secciones fantasma: el sitio se ve completo con datos vacíos.
- Capacidades nuevas con specs propias verificables (`openspec verify`).

**Non-Goals:**

- Arreglar `npm run lint` (otro change).
- SEO/rendimiento global ni SSR de blog (fuera de alcance).
- Pasarela de pago, agenda de citas o envío de email real (los mensajes viven en la BD + admin).
- Cambiar specs existentes de publishing/admin.

## Decisions

### D1 — Arquitectura de páginas: home + páginas hermanas (Opción C)

Home mantiene el relato con CTAs duales; `/servicios`, `/cv` y `/projects` son páginas hermanas. *Alternativa descartada: dos landings (`/` y `/hire`) — duplica secciones, rompe la navbar y canibaliza SEO.*

### D2 — Render server-side para las páginas nuevas (SEO)

Las páginas nuevas (`/projects`, `/cv`, `/servicios`) renderizan en el servidor (RSC) y fetchan FastAPI directamente en servidor (URL interna vía env, sin exponer credenciales); solo lo interactivo (formulario, botones) queda en componentes cliente. *Alternativa descartada: seguir el patrón client-side actual de `getPublishedPosts` — inaceptable para un index de proyectos que debe posicionar.*

### D3 — Anti-spam sin dependencias nuevas: honeypot + rate-limit en memoria

Middleware FastAPI: campo oculto (si tiene valor → responder éxito sin persistir) + ventana deslizante por IP en memoria (429 al exceder). *Alternativa: `slowapi`/Redis — dependencia externa innecesaria para un tráfico de portfolio; se registra en Open Questions si algún día hay múltiples instancias.*

### D4 — Modelos nuevos alineados a patrones existentes

- `messages`: `id, name, email, service_type?, body, is_read, created_at`.
- `testimonials`: `id, author_name, author_role?, body, published, created_id/user_id?` (mismo patrón de publicación que projects/posts: borrador/publicado).
- `projects.metrics`: columna JSON nullable (MySQL `JSON`), solo lectura en público si existe.
- Migración única con `alembic revision --autogenerate` + `upgrade head` (revisar diff: `String(n)` obligatorio).

### D5 — Render condicional como patrón compartido

Regla única: sección `null` si `items.length === 0` (sin placeholders "próximamente"). Aplica a testimonios, métricas, experiencia en `/cv`, proyectos adicionales. La home se diseña para estar **completa con 0 testimonios y 1 proyecto** (SuperMoxie destacado + nota discreta).

### D6 — Skills: API con fallback al array estático

Hook/helper `getSkills()`: si la API devuelve `[]` → array hardcodeado actual. Mismo comportamiento en home y `/cv`.

### D7 — Navbar completa, estética intacta

Mismos tokens Tailwind (`void/surface/border`, acentos cian/índigo) y patrón mobile-menu actual; solo se añaden enlaces. La convención de `AGENTS.md` ("navbar minimalista off-home") se actualiza en este mismo change. CTA "Hablemos" → `/#contacto` off-home, anchor en home (sin `scrollTo()` fuera de `/`, conforme a la regla existente).

### D8 — i18n en la misma sesión de escritura

Todo copy nuevo se escribe en `es` y se traduce a `en` en el mismo bloque de trabajo; `i18n.test.ts` como gate. Glosario: Kastify, SuperMoxie, nombres de servicios estables en ambos idiomas.

### D9 — Precondición de housekeeping

Antes de tocar la home: `openspec verify` + `archive` de `hybrid-3d-home-redesign` (evita conflictos de diff y verify simultáneo sobre la misma superficie).

## Risks / Trade-offs

- **[Change abierto sobre la home]** → D9: verificar y archivar antes de la primera tarea de frontend.
- **[BD vacía deja la home "corta"]** → D5: el diseño base (hero, servicios, proceso, about, SuperMoxie) ya es autosuficiente; testimonios entran cuando existan. Cargar skills reales desde admin como seed legítimo.
- **[Rate-limit en memoria se resetea al reiniciar / no escala a múltiples instancias]** → aceptable para el tráfico actual; honeypot cubre el caso bot. Documentar en comentario del middleware.
- **[Mensajes = datos personales en BD]** → solo legibles autenticados (401 sin sesión), sin export público; nota de retención en comentario (borrado manual desde admin).
- **[Migración rompe deploy]** → migración aditiva (tablas nuevas + columna nullable); rollback con `alembic downgrade -1`; desplegar backend primero, frontend después.
- **[Doble copy es/en se queda corto]** → gate automático `i18n.test.ts` en `vitest run`.
- **[CV PDF inexistente]** → el botón se implementa apuntando a una ruta fija; si el archivo falta, el task de entrega exige que el usuario lo copie a `/public/assets/` (o el botón queda oculto hasta que exista — decisión de task, misma regla de render condicional).
- **[Lint roto en CI]** → pipeline de verificación explícito: `npx tsc --noEmit` → `npm run build` → `npx vitest run` → `pytest`.

## Migration Plan

1. Housekeeping: verify + archive `hybrid-3d-home-redesign`.
2. Backend: modelos → `alembic revision --autogenerate` → revisar diff → `upgrade head` → routers/services/schemas → `pytest` (tests nuevos con SQLite).
3. Frontend: specs de capacidades en orden `site-navigation` → `public-home` → páginas hermanas → formulario; i18n y sitemap en cada bloque.
4. Verificación final: `tsc --noEmit` + `build` + `vitest run` + `pytest`.
5. Rollback: `alembic downgrade -1` + revert del commit frontend (frontend sin backend nuevo degrada a render condicional — el sitio sigue funcionando).

## Open Questions

- **Límite de rate y ventana** (p. ej. 3 msg/10 min/IP): valores por defecto razonables en implementación; ajustables sin cambiar specs.
- **CRUD de testimonios en admin**: asumido con el patrón borrador/publicado existente; si se quiere editar sin publicar, se toca solo admin (spec no lo ata).
- **Fecha de publicación del CV PDF**: depende de que el usuario entregue el archivo — se resuelve en tasks, no cambia el diseño.
