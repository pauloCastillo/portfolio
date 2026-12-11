# Proposal

## Why

La home pública del portfolio es 2D plano (tema oscuro + acentos cian/índigo, solo animaciones de entrada con Framer Motion). Los clientes potenciales la perciben como "otro portfolio dev" de la misma categoría estética que miles; el propietario quiere una primera impresión premium y diferenciada para reforzar la percepción de calidad profesional del servicio.

## What Changes

- Se introduce un momento WebGL real en el hero: un objeto 3D (icosaedro con material glass, iluminación cian/índigo) que reacciona al mouse y rota sutilmente con el scroll. Geometría procedural, sin assets GLTF externos.
- El momento 3D se degrada con elegancia: fallback estático cuando no hay WebGL o el usuario tiene `prefers-reduced-motion`; canvas en pausa cuando el hero sale del viewport; bundle 3D cargado lazy (`dynamic` con `ssr: false`), nunca bloqueando el FCP.
- Se añade una capa de profundidad 3D vía CSS/Framer Motion al resto de la home pública: navbar con glassmorphism al hacer scroll, pills de Stack con parallax de profundidad, cards de Projects con tilt-3D + sombra elevada (solo hover en desktop; elevación simple en táctil), micro-profundidad en Values/About/Blog/Contact.
- Se queda fuera de alcance: `/blog`, `/admin`, tokens de color del design system, diccionarios i18n, y cambios a la lógica de datos/fetching actual.
- Deps nuevas: `@react-three/fiber`, `three` (+ `@types/three` en dev).

## Capabilities

### New Capabilities

- `home-presentation`: comportamiento de presentación de la home pública: efectos 3D (WebGL y CSS/motion), sus mecanismos de fallback/degradación, control de rendimiento y cumplimiento de `prefers-reduced-motion`.

### Modified Capabilities

(ninguna — las specs existentes (`project-publishing`, `post-publishing`, `admin-user-management`) no cambian a nivel de requerimiento; la一路 de datos y publishing queda intacta)

## Impact

- Código: `src/app/page.tsx`, `src/app/shared/ui/` (Navbar, StackSection, nuevos componentes de escena hero), `src/app/components/sections/` (ProjectsSection, ValuesSection, AboutSection, BlogSection, ContactSection).
- Nuevos componentes previstos: escena hero 3D (client component, lazy) + utilidades CSS/motion de profundidad.
- Dependencias: `three` (~150KB gzip en chunk diferido), `@react-three/fiber` (~50KB). No afecta server (API FastAPI), ni SEO renderizado (el contenido principal del hero es HTML/CSS; el canvas es fondo/decorativo).
- Riesgo principal: rendimiento móvil y tests existentes de componentes (jsdom no渲染 WebGL — la escena debe poder montar en modo degradado en tests).
