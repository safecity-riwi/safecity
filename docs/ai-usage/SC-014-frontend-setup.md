# SC-014 · Uso de IA en la configuración del frontend

El 21 de diciembre de 2026 se utilizó Codex para revisar el frontend existente, corregir la integración, ejecutar comprobaciones funcionales y redactar documentación. Se consultaron los contratos y la arquitectura en `docs/architecture` y las decisiones de `docs/adr`.

## Decisiones

Se conservaron los layouts, los componentes, la paleta y los SVG existentes. Se separó el tipo de respuesta de la función HTTP porque estaban intercambiados. Se validan los campos recibidos antes de mostrar éxito, ya que TypeScript no comprueba el JSON en ejecución. El enlace y la ruta de diagnóstico dependen de `import.meta.env.DEV`. No se añadieron dependencias ni autenticación.

## Evidencia y límites

- Pasaron `npm run build` y `npm run lint` desde `frontend`.
- En Chrome sin interfaz se comprobaron los títulos de las once rutas a 360 y 1366 píxeles, la carga de ambas imágenes y la ausencia de desbordamiento horizontal. Se verificó la página 404 para una ruta desconocida y para el diagnóstico en la compilación de producción.
- Con la API apagada apareció el error. Un primer reintento falló. Al repetir la prueba tras confirmar la disponibilidad de NestJS, se observó el estado de carga con el botón deshabilitado y una respuesta HTTP 200 real de `safecity-api` con los cuatro campos. Se añadió latencia en Chrome para observar la carga.
- Las comprobaciones se hicieron con las dependencias instaladas y el backend compilado localmente. Quedan para revisión humana el diseño frente a los futuros mockups y la experiencia en dispositivos físicos. Las pruebas unitarias y las funcionalidades de negocio están fuera de esta entrega.
