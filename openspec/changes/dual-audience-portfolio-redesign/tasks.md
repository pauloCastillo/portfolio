# Tasks

## 1. Preparación (housekeeping)

- [x] 1.1 Ejecutar `openspec verify` y `openspec archive` sobre `hybrid-3d-home-redesign`; verificar con `openspec list --json` que ya no queda ningún change abierto antes de tocar la home.

## 2. Backend: modelos y migración

- [x] 2.1 Crear modelos `Message` (name, email, service_type nullable, body, is_read, created_at), `Testimonial` (author_name, author_role nullable, body, published) y columna `projects.metrics` (JSON nullable) en `api/app/db/models/`, con `String(n)` en todos los campos; verificar con `alembic revision --autogenerate -m "..."` que el diff solo contiene esos cambios (sin cambios de drift histórico) y `alembic upgrade head` aplica limpio (`alembic current` == head).
- [x] 2.2 Añadir tests de modelos/schemas en `api/tests/` (creación de cada entidad, `metrics` nullable, `published` por defecto); verificar con `pytest` en verde.

## 3. Backend: endpoints de contacto, mensajes y testimonios

- [x] 3.1 Endpoint público `POST /api/v1/contact` con validación de campos requeridos, honeypot (responde éxito sin persistir) y rate-limit en memoria por IP (429); verificar con `pytest` que cubre: válido → 201 + persiste, campo vacío/ email inválido → error nombrando el campo, honeypot → 201 sin persistir, exceso de intentos → 429.
- [x] 3.2 Endpoints admin de mensajes: listado (con fecha y estado de lectura) y borrado; verificar con `pytest` que sin credenciales → 401 y autenticado → 200 con datos.
- [x] 3.3 Endpoints de testimonios: feed público `published` y CRUD admin (borrador/publicado); verificar con `pytest` que los borradores no aparecen en el feed público y el CRUD exige autenticación.
- [x] 3.4 Incluir `metrics` en el payload de `GET projects/published`; verificar con `pytest` que un proyecto sin métricas lo devuelve `null` y que los drafts siguen excluidos.

- [x] 3.5 Hacer consumibles de forma anónima los feeds de skills y experiences (lo exigen `public-home` y `professional-cv`): quitar `current_user` SOLO del `GET /` list en `api/app/api/v1/endpoints/skills.py` y `experiences.py` (detalle `/level|/{id}` y CRUD siguen protegidos) y quitar la guarda de auth del GET en los proxies `src/app/api/admin/skills/route.ts` y `src/app/api/admin/experiences/route.ts` (POST sigue protegido); verificar con `pytest` (anónimo → 200 en listas, anónimo → 401 en POST/borrado) y `npx tsc --noEmit` en verde. Verificado: suite completa backend 172/172.

## 4. Navegación global (site-navigation)

- [x] 4.1 Actualizar `Navbar.tsx`: enlaces Home, Servicios, Proyectos, CV, Blog + CTA "Hablemos" → `/#contacto` off-home (anchor en home, sin `scrollTo()` fuera de `/`), manteniendo estética y menú mobile actual; añadir claves de nav en `lib/i18n.ts` (es y en) y actualizar la convención de navbar en `AGENTS.md`; verificar con `npx vitest run src/app/shared/ui/Navbar.test.tsx` (cleanup manual + stub de IntersectionObserver) en verde y `npx tsc --noEmit` sin errores.
- [x] 4.2 Actualizar `AppFooter.tsx`: marca "Kastify", enlaces GitHub/LinkedIn, sin "próximamente"; verificar con test de componente que no renderiza placeholders y `npx vitest run` en verde (incluye `i18n.test.ts` con claves idénticas).

## 5. Home de audiencia dual (public-home)

- [x] 5.1 Escribir el copy nuevo en `es` y `en` en `lib/i18n.ts` (hero, servicios resumidos, proceso de trabajo, stats) con glosario Kastify/SuperMoxie; verificar con `npx vitest run src/lib/i18n.test.ts` en verde.
- [x] 5.2 Reordenar `src/app/page.tsx`: hero → servicios → proyectos/caso destacado → proceso → sobre-mi → blog → contacto, con hero de CTA dual (primario Servicios, secundario `/cv`); verificar con `npm run build` y test de componente que ambos CTAs apuntan a sus rutas.
- [x] 5.3 Crear `ServicesSummarySection` y `ProcessSection` reutilizando `SectionHeading`/`TiltCard`/tokens existentes; verificar con tests de render y `npx tsc --noEmit`.
- [x] 5.4 Implementar render condicional de secciones sociales (testimonios, métricas de proyecto, "más proyectos") ausentes con `length === 0`; verificar con tests que: lista vacía → `null` sin placeholders y lista con datos → sección renderiza.
- [x] 5.5 Conectar `StackSection` a la API de skills con fallback al array estático; verificar con tests: API vacía → array estático, API con datos → solo datos API.
- [x] 5.6 Eliminar los números hardcodeados del About (`6+`/`10+`) y derivar stats de datos reales (proyectos publicados) u omitirlas; verificar con test que el componente no emite cifras fijas con feed mockeado de 1 proyecto.

## 6. Página /servicios (services-landing)

- [x] 6.1 Crear `src/app/servicios/page.tsx` (RSC) con servicios, entregables y copy es/en, **sin precios**; verificar con test de página que no aparece ningún símbolo de precio/`€`/tarifa y `npm run build` en verde. Vitest y build de producción con Webpack pasan.
- [x] 6.2 Añadir CTA "Presupuesto a medida" que hace scroll al formulario con el tipo de servicio preseleccionado; verificar con test que al pulsar el CTA el campo del formulario queda preseleccionado.

## 7. Página /cv (professional-cv)

- [x] 7.1 Crear `src/app/cv/page.tsx` (RBD server-side) que consume experiencia (orden descendente) y skills (con fallback) con render condicional, enlaces GitHub/LinkedIn y botón "Descargar CV" que solo se renderiza si el PDF existe en `/public/assets/cv.pdf`; verificar con tests: BD vacía → sin sección experiencia ni placeholders, con datos → timeline ordenada, PDF ausente → botón oculto, PDF presente → enlace correcto.
- [x] 7.2 (Entrega) Colocar el archivo CV del usuario en `public/assets/cv.pdf`; verificar con `test -f public/assets/cv.pdf` o que el botón quede oculto si aún no existe. El PDF no está disponible; la página oculta el botón y el test cubre ese estado.

## 8. Listado /projects (project-showcase)

- [x] 8.1 Crear `src/app/projects/page.tsx` (RSC) que consume `GET projects/published` en servidor y renderiza grid responsivo con card destacada para un único proyecto + nota discreta "más proyectos pronto"; verificar con tests: 1 proyecto → card ancha + nota, 0 proyectos → sin placeholders vacíos, draft excluido, y `npm run build` en verde. Vitest y build de producción con Webpack pasan.

## 9. Formulario de contacto (contact-messaging, frontend)

- [x] 9.1 Convertir `ContactSection` en formulario real (nombre, email, tipo de servicio opcional, mensaje) con validación, estado de éxito/error y honeypot oculto, presente en home (`#contacto`) y en `/servicios`; verificar con tests de componente: campos requeridos validados, envío exitoso muestra confirmación, honeypot invisible para el usuario.
- [x] 9.2 Conectar el formulario a `POST /api/v1/contact` vía proxy existente con manejo de 429 (mensaje de reintento); verificar con test mockeando axios: 201 → éxito, 429 → aviso de espera, red caída → error recuperable.

## 10. Admin: mensajes y testimonios

- [x] 10.1 Crear vista de mensajes en `src/app/admin/` (listado con fecha/estado, detalle, borrado) siguiendo el patrón de `admin/projects`; verificar con test de componente del listado y `npx tsc --noEmit`.
- [x] 10.2 Crear vista CRUD de testimonios con estado borrador/publicado siguiendo el patrón de publicación existente; verificar con test de flujo publicar → aparece en feed mockeado.

## 11. i18n, sitemap y marca

- [x] 11.1 Añadir `/servicios`, `/cv` y `/projects` al `sitemap.ts` como URLs absolutas con el host público resuelto y sin fragmentos; tests verifican localhost y dominio de producción Vercel aunque `NEXT_PUBLIC_BASE_URL` apunte al API.
- [x] 11.2 Revisar metadatos/títulos con la marca "Kastify" y eliminar restos de "próximamente"; verificar con `npx tsc --noEmit` y búsqueda en el repo sin resultados de "próximamente" en rutas públicas.

## 12. Verificación final (integración)

- [x] 12.1 Pipeline completo en verde: `npx tsc --noEmit` → `npm run build` → `npx vitest run` → `cd api && pytest`; adjuntar resumen de salida. TSC pasa, Vitest 136/136, pytest 172/172 y `npm run build -- --webpack` pasa. El build predeterminado de Turbopack falla al enlazar un puerto (`Operation not permitted`) aun fuera del sandbox; se verificó con la opción Webpack documentada por Next 16.
- [ ] 12.2 `openspec validate --strict dual-audience-portfolio-redesign` sin errores ni warnings.

## Workflow follow-up

- Ejecutar `/openspec-verify-change` sobre `dual-audience-portfolio-redesign` y, con evidencia, archivarlo con `/openspec-archive-change`.
