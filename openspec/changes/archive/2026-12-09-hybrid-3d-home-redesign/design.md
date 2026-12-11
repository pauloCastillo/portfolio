# Design

## Context

La home pública (`src/app/page.tsx`) compone secciones: `Heroe` → `StackSection` → `ProjectsSection` → `ValuesSection` → `AboutSection` → `BlogSection` → `ContactSection`, sobre un tema oscuro con acentos cian/índigo (tokens en `globals.css` vía Tailwind v4 `@theme`). La animación actual es solo Framer Motion (entradas + reveal on scroll). No existe ninguna dependencia 3D. El enfoque elegido es híbrido (ver proposal.md): un único momento WebGL en el hero + capa de profundidad CSS/FM en el resto. Requisitos normativos en `specs/home-presentation/spec.md`.

## Goals / Non-Goals

**Goals:**
- Máxima diferencia visual con el menor riesgo posible a contenido, SEO y datos.
- Escena 3D encapsulada en un componente propio, fácil de apagar (helpers de degradación centralizados).
- Mantener tests de componentes verde con la escena montada en modo degradado (jsdom no renderiza WebGL).

**Non-Goals:**
- Tokization/diseño de color nuevo, rediseño de layout o de contenido de secciones.
- Cambios en `/blog`, `/admin`, i18n, servicios de datos o API FastAPI.
- Escenas cinematográficas, shaders a medida de autoría compleja, modelos GLTF.

## Decisions

### D1 — R3F + three, geometría procedural, sin GLTF
`@react-three/fiber` + `three` (+ `@types/three`). El objeto es una `icosahedronGeometry` con material glass (`MeshPhysicalMaterial`: transmisión, roughness bajo, iridiscencia sutil) y 2–3 luces direcionales/point en cian e índigo.
- *Por qué no drei completo*: setila todo con `useFrame` y stándar de R3F; evitar la dependencia extra si no hace falta (se añade solo si un helper lo justifica, p.ej. `Environment`).
- *Por qué no partículas/plexus (opciones A/C de la exploración)*: se leía como "otro portfolio dev" en vez de "producto premium"; decisión validada con el usuario en la fase de exploración.
- *Por qué geometría procedural y no GLTF*: sin pipeline de assets, 0 KB de binarios, bundle mínimo, y la identidad no requiere loading de modelos.

### D2 — Carga diferida y aislada del canvas
La escena vive en `src/app/shared/ui/HeroScene/` (client component) y se monta desde `Heroe.tsx` con `next/dynamic` y `ssr: false`. El hero mantiene su HTML actual (texto + panel `kastidev.ts`) encima, con el canvas como capa decorativa (`position: absolute`, `pointer-events: none` en el contenedor salvo interacción puntual).
- *Por qué no SSR de la escena*: no aporta (canvas no renderiza en server), y educita margin de error; el HTML del hero es el contenido indexable.
- *Por qué no `IntersectionObserver` sobre el hero y render* condicional del canvas completo: se prefiere mantener montado y pausar el render loop vía `useFrame` (chequeo de visibilidad existente) para evitar re-initialization costosa en el scroll de vuelta.

### D3 — Degradación centralizada con un solo hook
Un hook propio (`useSceneMode`, en `HeroScene/useSceneMode.ts`) decide modo animado vs estático combinando `prefers-reduced-motion` con detección WebGL:
- `prefers-reduced-motion: reduce` → fallback estático (gradiente CSS radial cian/índigo coherente con el tema) y sin animaciones FM de tilt/parallax (respetando `MotionConfig reducedMotion` ya disponible en el stack). El hook escucha cambios de la media query en runtime, no solo al montar.
- Sin WebGL (o error de inicialización) → el mismo fallback estático. La sonda libera el contexto temporal (`WEBGL_lose_context`) y un error boundary (`SceneErrorBoundary`) cubre fallos posteriores del canvas/GPU.
Ambos caminos se resuelven antes de montar el canvas; el fallback es markup CSS local, no una imagen nueva (evita LCP extra y assets).

### D4 — Capa de profundidad CSS/FM sin librerías nuevas
- Navbar: `backdrop-blur` + fondo semi-translúcido al hacer scroll (CSS; el IntersectionObserver existente del navbar solo corre en `/`).
- Stack: parallax de profundidad con `motion.div` + `useScroll/useTransform` (stagger actual + offset Z sutil por pill).
- Projects: tilt 3D en hover (transform `perspective + rotateX/rotateY` calculado con la posición del puntero, sin `react-tilt*`) + sombra de elevación; se desactiva en táctil (`(hover: hover) and (pointer: fine)`) según spec.
- Values/About/Blog/Contact: elezación por capas al hover (offset `translateZ`/sombra) y reveal on scroll que ya existe; no se añade 3D nuevo donde no suma.
- *Por qué no una librería de tilt*: la lógica es ~30 líneas y evita una dependencia más para un comportamiento simple.

### D5 — Performance gating
- Chunk de la escena: `three` + R3F en un chunk diferido (imports sólo desde `HeroScene`); el hero carga primero sin él.
- DPR capado (p.ej. `Math.min(devicePixelRatio, 1.75)`).
- Render loop se detiene cuando el hero no es visible (visibilidad via `IntersectionObserver` sobre el contenedor) y cuando `document.hidden` es true.
- En móvil: misma escena pero geometría y dpr moderados; no se renderiza si hay degradación.

## Risks / Trade-offs

- [Bundle extra (~200KB gzip en chunk diferido)] → ES lazy, no bloquea FCP; aceptable en la home.
- [jsdom no renderiza WebGL] → los tests de componentes suelen dejar la escena en modo degradado; el fallback estático hace el render testeable. Si algún test exact-match falla, se actualiza el test.
- [Transmisión/material glass puede ser costosa en GPUs old mobile] → si el rendimiento lo impide (evaluación en QA con `PerformanceObserver`/inspección manual), swaps a material metalness/opacity sin transmisión; silo detrás de D5.
- [Nuevos transforms CSS pueden desincronizar animaciones existentes de FM] → los efectos nuevos se inspect por composición (wrapper) salvo Navbar/Stack para minimizar colisiones con anims existentes.
- [Panel `kastidev.ts` y el objeto 3D podrían competir por la atención] → el objeto se deposite sobre capas de fondo; opacidad/composición a calibrar en implementation review visual.

## Migration Plan

1. Añadir deps + `HeroScene` con degradación (no afecta nada existente).
2. Integrar en `Heroe.tsx` (canvas decorativo).
3. Capa de profundidad por secciones (Navbar → Stack → Projects → resto).
4. QA visual desktop/mobile + verificación de `prefers-reduced-motion` + Lighthouse manual de FCP/LCP.
5. Rollback: revert del change (feature contained; sin migraciones de datos ni API).

## Open Questions

- Ajuste fino de intensidad de tilt/parallax (grados, amplitudes) — se calibran en implementation con QA visual, no afecta specs.
