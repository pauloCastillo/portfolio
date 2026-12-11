# home-presentation Specification

## Purpose
Define el comportamiento de presentación de la home pública del portfolio: los efectos 3D (escena WebGL en el hero y capa de profundidad CSS/motion en las secciones), sus mecanismos de degradación accesible y el control de rendimiento que asegura que nunca bloqueen la carga del contenido.

## Requirements

### Requirement: Escena 3D en el hero
La home pública SHALL mostrar en el hero un objeto 3D de material glass/metálico (geometría icosaédrica) iluminado con la paleta cian/índigo del design system, que reacciona al movimiento del puntero en desktop y rota sutilmente en respuesta al scroll.

#### Scenario: Usuario mueve el puntero en el hero
- **WHEN** el usuario mueve el puntero sobre la sección del hero en un dispositivo con puntero
- **THEN** el objeto 3D responde con una rotación/inclinación suave y acotada hacia el puntero, sin bajar la interactividad del contenido HTML superpuesto

#### Scenario: Usuario hace scroll dentro del rango del hero
- **WHEN** el usuario desplaza la página mientras el hero es visible
- **THEN** el objeto 3D rota suavemente en función del scroll de forma perceptible pero moderada

### Requirement: Degradación accesible del hero 3D
El hero 3D SHALL degradarse a un fondo estático (gradiente/poster coherente con el design system) cuando el entorno no soporta WebGL o el usuario tiene `prefers-reduced-motion: reduce`, y la capa de profundidad CSS SHALL desactivar sus animaciones en ese caso.

#### Scenario: Usuario con preferencia de movimiento reducido
- **WHEN** el sistema declara `prefers-reduced-motion: reduce`
- **THEN** no se inicializa la escena WebGL ni las animaciones de tilt/parallax, y el hero muestra el fondo estático en su lugar

#### Scenario: Entorno sin soporte WebGL
- **WHEN** el navegador no soporta WebGL o falla la inicialización del canvas
- **THEN** el hero muestra el fondo estático y el resto de la página funciona con normalidad, sin errores visibles

### Requirement: El contenido del hero no se bloquea por la escena 3D
El contenido principal del hero (títulos, CTAs, panel de código) SHALL renderizarse como HTML/CSS inmediatamente y no depende de la carga, inicialización o disponibilidad del canvas 3D.

#### Scenario: Carga inicial de la home
- **WHEN** la home se abre por primera vez
- **THEN** el contenido textual del hero es visible y clicable sin esperar al chunk de la escena 3D, y el canvas ocupa un rol decorativo (fondo)

### Requirement: Presupuesto de rendimiento del canvas 3D
La escena 3D SHALL cargar en un chunk diferido no bloqueante, SHALL pausar el render loop cuando el hero no es visible, y SHALL limitar la resolución del render en pantallas de alta densidad para mantener un uso razonable de batería y CPU en dispositivos móviles.

#### Scenario: El usuario abandona el hero con scroll
- **WHEN** el hero sale por completo del viewport
- **THEN** el render loop del canvas se detiene hasta que el hero vuelve a entrar en el viewport

#### Scenario: Primera visita en un dispositivo móvil
- **WHEN** la home se carga en un dispositivo móvil
- **THEN** el bundle de la escena 3D no bloquea la renderización inicial de la página y no se ejecuta si el entorno declara degradación

### Requirement: Capa de profundidad en las secciones de la home
Las secciones de la home pública (Navbar, Stack, Projects, Values, About, Blog, Contact) SHALL incorporar efectos de profundidad ligeros basados en CSS/Framer Motion: navbar con efecto glass al hacer scroll, parallax de profundidad en las pills de Stack, y tilt 3D con sombra elevada en las cards de Projects en dispositivos con puntero, con elevación simple en táctil.

#### Scenario: Hover sobre una card de proyecto en escritorio
- **WHEN** el usuario pasa el puntero sobre una card de proyecto en un dispositivo con puntero
- **THEN** la card se inclina en 3D siguiendo el puntero y su sombra aumenta percibiendo elevación, manteniendo los links internos funcionales

#### Scenario: Navegación táctil sobre las cards de proyectos
- **WHEN** el usuario accede a la home desde un dispositivo táctil
- **THEN** las cards no aplican tilt y responden con una elevación estática, sin impedir el tap sobre sus enlaces

#### Scenario: La ventana pierde el foco o el tab pasa a segundo plano
- **WHEN** la pestaña no es visible
- **THEN** las animaciones de la escena 3D y de la capa de profundidad no consumen CPU visible

### Requirement: Alcance de los efectos de presentación
Los efectos de presentación 3D SHALL aplicarse únicamente a la home pública (`/`); las vistas `/blog`, `/blog/[slug]` y `/admin/**` SHALL mantener su presentación actual sin cambios de comportamiento.

#### Scenario: Navegación a una vista fuera de la home
- **WHEN** el usuario navega a `/blog` o a una página de administración
- **THEN** no se carga el bundle de la escena 3D ni se aplican los nuevos efectos de profundidad
