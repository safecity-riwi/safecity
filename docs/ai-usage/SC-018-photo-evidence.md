# SC-018 — Evidencias fotográficas

## Objetivo

Adjuntar y consultar fotos del incidente y su solución según la [issue #14](https://github.com/safecity-riwi/safecity/issues/14). La carga no modifica el estado del reporte.

## Actividades realizadas

Codex ayudó a revisar contratos y migraciones, implementar el módulo y ejecutar comprobaciones temporales. Se usaron las dependencias existentes de NestJS, TypeORM, Zod, Multer, Sharp, Cloudinary v2, class-validator y Swagger. No se agregaron paquetes ni pruebas permanentes.

### Archivos creados en backend/src/modules/evidence

| Capa | Archivos y responsabilidad |
| --- | --- |
| domain/models | `evidence.model.ts` define los metadatos y los dos tipos admitidos. |
| application | `evidence-access.ts` centraliza permisos. `errors/evidence.errors.ts` define fallos controlados. `use-cases/evidence.use-cases.ts` coordina carga, lista y descarga. |
| application/ports | `evidence.repository.ts`, `image-processor.port.ts` e `image-storage.port.ts` definen las operaciones y sus tokens Symbol. |
| infrastructure/persistence | `entities/evidence.entity.ts` mapea las columnas y relaciones. `repositories/typeorm-evidence.repository.ts` consulta asignaciones, cuenta y guarda. |
| infrastructure | `processing/sharp-image-processor.service.ts` valida y convierte la foto. `storage/cloudinary-storage.service.ts` sube, recupera y elimina. |
| presentation | `controllers/evidence.controller.ts` recibe HTTP y selecciona los campos públicos. `dto/evidence.dto.ts` define entrada y respuesta. `evidence-links.ts` firma y verifica enlaces del backend. |

Se modificaron `evidence.module.ts` para conectar puertos y adaptadores, `reports.module.ts` para exportar el repositorio, `configuration.ts`, `env.schema.ts`, `.env.example` y el README del backend. El validador existente ya ejecuta apiEnvSchema. El esquema base de migraciones y semillas se conserva.

## Decisiones técnicas

### Configuración

Cada integrante debe obtener las credenciales de su entorno de desarrollo en la consola de Cloudinary o mediante el gestor de secretos del equipo. Completar localmente CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY y CLOUDINARY_API_SECRET en el .env raíz. Compartir únicamente la plantilla vacía por GitHub. Reiniciar Nest después de los cambios. No se requiere preset sin firma ni ping. Usar API_PUBLIC_ORIGIN en despliegues con HTTPS, sin ruta ni barra final.

### Permisos según la matriz de la sección 17 de api-contracts.md

| Usuario | POST | GET de lista y archivo |
| --- | --- | --- |
| Ciudadano | initial propio en pending | Reportes propios |
| Operador | resolution en in_progress con asignación activa sin fecha de retiro | Misma asignación activa |
| Administrador | resolution en in_progress sin exigir asignación | Todos los reportes vigentes |

Se exige cuenta y rol activos. El administrador queda registrado como autor de la carga y no puede aportar evidencia inicial. El controlador aplica los roles de clase y la misma política de aplicación se verifica antes de subir y dentro de la transacción. No se administra la asignación. Se propone EVIDENCE_MAX_PER_TYPE=3 por reporte para cada tipo. EVIDENCE_MAX_FILE_SIZE_MB admite enteros de 1 a 5 MiB.

### Flujo y privacidad

1. JWT identifica al usuario. Multer limita en memoria un archivo file y un campo type. El DTO rechaza campos ajenos al contrato.
2. Se verifica reporte vigente, permiso, estado y cupo antes de procesar y subir.
3. Sharp inspecciona y decodifica JPEG, PNG o WebP. Se compara el MIME, se rechazan animaciones, más de 25 millones de píxeles o un lado superior a 10 000 px. Se orienta y reduce a 2048 px por lado como máximo sin ampliar. La salida es JPEG calidad 88 con fondo blanco y sin conservar EXIF ni GPS. También se limita el tamaño final. Evitar rostros, documentos y datos privados visibles. Quitar metadatos no anonimiza la escena.
4. El SDK usa upload_stream, secure, authenticated y overwrite desactivado. La clave sigue safecity/reports/{reportId}/{type}/{uuid}. Se contrastan formato y bytes devueltos. PostgreSQL conserva la referencia estable y la clave interna.
5. Tras la espera externa, una transacción READ COMMITTED bloquea la fila del reporte, verifica usuario, rol y asignación bajo bloqueo, repite la política y cuenta antes de insertar. La siguiente carga espera y ve el nuevo conteo.
6. Ante fallo de persistencia se intenta destruir solo la clave recién creada. Un corte antes de confirmar la subida, caída del proceso o fallo de limpieza puede dejar huérfanos. Si se pierde la confirmación del commit puede haber una referencia sin archivo. Revisar registros internos y cotejar con PostgreSQL y Cloudinary antes de cualquier limpieza manual. No hay transacción distribuida ni reintento en segundo plano.
7. La API firma con HMAC-SHA256 una ruta vinculada al usuario, reporte, foto y vencimiento. Se valida por cinco minutos y se exige JWT y autorización vigente en cada descarga. La firma de entrega del SDK queda en el servidor. La respuesta binaria utiliza no-store. Evitar registrar consultas firmadas en proxies.

## Validaciones realizadas

### Pruebas reales confirmadas por el desarrollador

El desarrollador confirmó mediante Swagger y PostgreSQL la subida real, el almacenamiento en Cloudinary, la persistencia y asociación al reporte, la consulta, la descarga autenticada y la expiración de enlaces. También confirmó la restricción entre ciudadanos y el rechazo de archivos inválidos o superiores al límite.

### Comprobaciones locales con almacenamiento simulado

En Node 24 se ejecutaron format, build, lint, migration:show (tres aplicadas), npm audit --omit=dev (cero vulnerabilidades) y revisión de Git. Se usaron esquemas PostgreSQL aleatorios eliminados al terminar, Nest en localhost e imágenes sintéticas. Se simuló primero el puerto y después el transporte del proveedor con el adaptador real.

| Grupo | Resultado comprobado |
| --- | --- |
| Configuración | API válida, rechazo al quitar el secreto, esquema base válido sin él, arranque de Nest y migraciones en esquema aislado. |
| Archivos | JPEG, PNG y WebP aceptados. Ausente, vacío, PDF, SVG, GIF, MIME falso, JPEG truncado y lado excesivo rechazados. Más de 5 MiB produjo 413. Se comprobó orientación, ausencia de EXIF, MIME y bytes finales. |
| Acceso | Sin JWT e inválido dieron 401. UUID inválido 400. Inexistente y eliminado 404. Propietario autorizado, tercero y resolución ciudadana rechazados. Operador sin asignación rechazado y asignado autorizado. Administrador sin asignación consultó y cargó resolution en in_progress (201). Se verificó la autoría en PostgreSQL. Se rechazaron initial (403), resolution en pending (409) y exceso de cupo (409). La pérdida del rol o la desactivación de la cuenta durante la subida impidieron guardar (403). Estado incompatible 409. Cambios de estado y rol durante la carga impidieron guardar. |
| Consulta | Lista vacía, lista autorizada, siete campos públicos, descarga con JWT, rechazo de otro usuario y expiración con reloj adelantado 301 segundos. |
| Fallos | Proveedor simulado 502 sin fila. URL de prueba demasiado larga provocó error real de PostgreSQL y compensación. Se simuló error al eliminar y se observó el registro de diagnóstico. Dos WebP simultáneos para una plaza dieron 201 y 409 y quedaron tres imágenes. |
| Regresión | Health, registro, login, creación, reportes propios, /docs y esquema multipart con archivo binario y enum correctos. En /docs-json, page y limit de GET /api/v1/reports/me aparecen como integer. La consulta con page=1 y limit=10 devolvió 200. |

## Limitaciones

La revisión del adaptador verificó el uso de authenticated en la subida y recuperación, la validación del tipo devuelto y el uso de HTTPS. Las respuestas de carga y listado se limitaron a los siete campos públicos. En esta revisión no se hicieron llamadas externas a Cloudinary.

Queda pendiente comprobar directamente en la consola el tipo de entrega de las fotos existentes y verificar que la referencia del proveedor sin firma deniegue acceso. La carga de resolución por administrador y operador se comprobó únicamente con almacenamiento simulado.

Como pruebas complementarias quedan APNG, WebP animado, límite exacto, foto sintética con GPS ficticio. Revisar el JPEG descargado con Sharp metadata y verificar ausencia de EXIF. No se ejecutó el seeder sobre datos reales.

### Verificación SQL de solo lectura

Sustituir $1 por el UUID del reporte como parámetro.

```sql
SELECT id, report_id, evidence_type, mime_type, file_size_bytes, created_at
FROM report_evidences WHERE report_id = $1 ORDER BY created_at, id;

SELECT evidence_type, count(*) AS total
FROM report_evidences WHERE report_id = $1 GROUP BY evidence_type;
```

El frontend debe enviar FormData sin fijar manualmente Content-Type. Descargar fileUrl con fetch y Bearer, mostrar el Blob mediante URL.createObjectURL y liberar la URL al desmontar. Ante expiración renovar la lista. No guardar enlaces firmados ni incluir JWT en la URL.
