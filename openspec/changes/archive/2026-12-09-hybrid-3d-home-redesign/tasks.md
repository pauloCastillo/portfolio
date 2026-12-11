# Tasks

## 1. Dependencias y andaime de la escena

- [x] 1.1 Añadir `three`, `@react-three/fiber` y `@types/three` (dev) a `package.json` (npm) y verificar que `npm install` completa sin conflictos con React 19
- [x] 1.2 Crear `src/app/shared/ui/HeroScene/` con el canvas de R3F: icosaedro procedural + material glass + luces cian/índigo; verificar que monta sin errores en `npm run dev`

## 2. Degradación y gating de rendimiento

- [x] 2.1 Implementar fallback estático (gradiente CSS cian/índigo) para `prefers-reduced-motion: reduce` y entornos sin WebGL, y verificar en la UI que el hero muestra el fondo estático en ambos casos
- [x] 2.2 Cargar `HeroScene` desde `Heroe.tsx` con `next/dynamic` + `ssr: false`, canvas como capa decorativa detrás del contenido HTML existente; verificar que el contenido del hero es visible y clicable y que el chunk no aparece en la carga inicial de la página
- [x] 2.3 Implementar pausa del render loop cuando el hero no es visible (IntersectionObserver) y con la pestaña oculta, y capar el DPR (~1.75); verificar con DevTools que el canvas deja de dibujar al hacer scroll fuera del hero

## 3. Interacción de la escena

- [x] 3.1 Añadir reactividad al puntero (rotación suave y acotada del objeto en desktop con puntero fino) y rotación sutil ligada al scroll; verificar a mano en desktop que responde sin saltos y sin robar clics al HTML superpuesto
- [x] 3.2 Verificar en móvil/emulación que la escena carga en chunk diferido tras el primer render y rinde sin bloquear el scroll (inspección manual + throttling de CPU en DevTools)

## 4. Capa de profundidad CSS/FM por secciones

- [x] 4.1 Navbar: efecto glass al hacer scroll (`backdrop-blur` + fondo semi-translúcido solo en `/`) y verificar que los tests de `Navbar.test.tsx` pasan tras el cambio
- [x] 4.2 StackSection: parallax de profundidad por pill con `useScroll/useTransform` (stagger existente sin romperse); verificar visualmente en `/` y en modo `prefers-reduced-motion` (parallax desactivado)
- [x] 4.3 ProjectsSection: tilt 3D en hover desktop (`perspective` + `rotateX/rotateY` por posición del puntero) con sombra de elevación, y elevación simple en táctil; verificar que los links de las cards siguen funcionando en ambos dispositivos
- [x] 4.4 ValuesSection/AboutSection/BlogSection/ContactSection: micro-profundidad (hover lift por capas) sin 3D nuevo; verificar visualmente que las secciones no cambian de layout

## 5. Verificación integrada

- [x] 5.1 `"use client"` boundaries y `npm run build` en verde; verificar que mantienen la home server-indexable y sin errores de hydration
- [x] 5.2 `npx vitest run` en verde (crear/ajustar tests si los componentes exact-match cambian) y `pytest` en verde (no debería necesitar cambios en `api/`)
- [x] 5.3 QA final: Lighthouse manual de FCP/LCP en desktop y móvil, y recorrido completo `/` → `/blog` verificando que fuera de la home no se aplica ningún efecto 3D ni se carga el chunk de la escena

## Workflow follow-up

- Archive el change cuando el proyecto complete su revisión (`/openspec-verify-change` y `/openspec-archive-change`).
