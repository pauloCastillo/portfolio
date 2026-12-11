# Demos para el portfolio Kastify

Estado al 1 de diciembre de 2026. Esta lista registra preparación; no certifica que los recorridos hayan pasado.

## SuperMoxie — entorno local

El marketplace público está disponible en https://moxiemkt.com/. El backoffice multirol existe en el repositorio `supermarket-moxie`, pero su documentación indica que todavía no se instaló ni validó en WordPress de staging. La demo del backoffice debe ejecutarse en un entorno local aislado, con datos y cuentas ficticios.

Recorridos de aceptación propuestos:

1. Comprador: explorar categorías, abrir un producto, añadirlo al carrito y revisar el resumen antes de cualquier compra. No efectuar pagos reales.
2. Administrador MoxieMarket: iniciar sesión con cuenta de prueba y consultar el resumen y directorio de tiendas.
3. Operador de tienda A: consultar únicamente su tienda. Intentar acceder por URL o API a la tienda B y comprobar rechazo.
4. Soporte: comprobar que no recibe datos de pedidos o tiendas hasta que sus permisos estén definidos.

Registrar para cada recorrido: entorno, versión, fecha, datos ficticios usados, resultado esperado, resultado observado y captura sin datos personales. No publicar acceso de prueba ni afirmar que el backoffice funciona en producción antes de completar la validación.

## NexoApp — demo pendiente de seguridad

No hay entorno ni cuentas de prueba proporcionados. Antes de preparar la demo, revisar autorización en las rutas de permisos y vacaciones: los filtros actuales por empresa no comprueban por sí solos el alcance del empleado o departamento, y `requireDeptScope` recibe en algunas rutas el ID de la solicitud, no el ID del empleado.

Recorridos propuestos tras corregir y probar esa frontera:

1. Administrador: crear una empresa y un colaborador de prueba mediante invitación.
2. Colaborador: iniciar sesión, registrar una marcación y ver solo sus propios datos.
3. Responsable autorizado: revisar una solicitud de permiso o vacación del equipo.
4. Control negativo: intentar leer o modificar datos de otra empresa y de otro colaborador sin permiso; comprobar rechazo.

Usar nombres y coordenadas ficticias. No mostrar ubicaciones ni datos de empleados reales.

## PagosYa

La ruta facilitada, `projects/POS_mobile`, está vacía en esta revisión. Añadir el proyecto al portfolio cuando exista al menos un flujo funcional verificable del POS móvil, con capturas y estado explícito de desarrollo.

## Validación de Kastify

Pedir a una persona con perfil de reclutamiento y a otra con perfil de cliente que recorran la web en móvil y escritorio. Sin explicar la página, solicitarles que indiquen: qué construye Paulo, cuál fue su aporte en SuperMoxie, qué sigue en desarrollo y cómo contactar. Registrar confusiones y tiempo hasta encontrar el contacto. Esta validación con participantes reales sigue pendiente.
