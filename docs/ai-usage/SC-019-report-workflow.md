# SC-019 · Fase 1 de gestión de reportes

**Fecha** 22 de diciembre de 2026 · **Issue** [#15](https://github.com/safecity-riwi/safecity/issues/15) · **Herramienta** OpenAI Codex.

## Objetivo y alcance

Consultar la bandeja de gestión y el historial, con filtros, paginación y sugerencias por categoría. La fase es de lectura. SC-019 continúa abierta a revisión y desarrollo.

## Actividades realizadas

Codex revisó la arquitectura, los contratos, los módulos de autenticación, usuarios, categorías y reportes, las semillas, migraciones y la issue. Consultó las referencias remotas de SC-008 y SC-018 sin integrarlas. Ayudó a implementar las consultas, documentar Swagger y ejecutar verificaciones HTTP aisladas.

Archivos creados en `backend/src/modules/reports`:

| Archivo | Responsabilidad |
|---|---|
| application/use-cases/list-reports.use-case.ts | Validar rol y rango, aplicar sugerencias y calcular metadatos. |
| application/use-cases/get-report-history.use-case.ts | Distinguir denegación de ausencia y controlar comentarios visibles. |
| domain/models/report-status-history.model.ts | Definir los cuatro campos públicos y el texto estándar de creación. |
| domain/policies/report-priority.policy.ts | Asociar seis códigos a sugerencias y conservar la prioridad en casos desconocidos. |
| presentation/dto/admin-report-query.dto.ts | Reutilizar validaciones de SC-017 y declarar los filtros administrativos. |
| presentation/dto/admin-report-response.dto.ts | Describir la página administrativa y el historial en Swagger. |

Se extendieron el puerto de reportes, el adaptador TypeORM, los errores, el controlador y el módulo. Se actualizaron el [README del backend](../../backend/README.md) y [OpenAPI](../architecture/openapi.yaml) para las dos consultas.

## Decisiones técnicas

- El alcance de RN-006 es provisional. El administrador consulta todos los vigentes. El funcionario consulta pending, in_review y sus asignaciones activas. TypeORM excluye eliminados mediante DeleteDateColumn. EXISTS consulta report_assignments sin crear una entidad adicional ni duplicar filas. La misma condición protege el historial. El propietario ciudadano solo puede consultar el historial de sus propios reportes.
- Los filtros de creación usan instantes ISO 8601 con zona y extremos inclusivos. La paginación ordena por fecha e ID descendentes y el historial en sentido ascendente. No se devuelve la identidad de quien realizó el movimiento.
- La tabla no distingue notas internas y comentarios públicos. Provisionalmente solo se muestra al ciudadano el comentario estándar de creación. Los gestores autorizados reciben los comentarios de seguimiento. Acordar la visibilidad de futuros motivos de rechazo antes de escribirlos.
- Las áreas simuladas de SC-008 son orientativas. Se mantiene medium al crear y la respuesta ciudadana original. El DTO administrativo declara page y limit como integer sin editar el DTO que SC-018 corrige en su rama.

## Verificaciones realizadas

En Node 24 se ejecutaron formato, compilación y lint sin errores. migration:show indicó tres migraciones aplicadas. La auditoría de producción informó cero vulnerabilidades. Se comprobó la lectura del YAML y sus referencias locales.

Las pruebas HTTP se ejecutaron con NestJS en localhost y PostgreSQL en un esquema aleatorio, con migraciones y datos sintéticos. Se comprobó el esquema efectivo antes de usar la API y se eliminó al terminar. La primera ejecución comparó un conteo de PostgreSQL devuelto como texto con un número. Se convirtió el conteo a entero en el verificador temporal y la repetición completa pasó.

| Grupo | Resultado observado |
|---|---|
| Regresión | Health, registro, inicio de sesión, creación, edición, detalle y listado propio funcionaron. El listado propio conservó su formato. |
| Permisos | Sin JWT 401, ciudadano en gestión 403, administrador y funcionario 200. Siete vigentes para administración y seis para el funcionario. Una asignación retirada no dio acceso al caso de otro funcionario. |
| Filtros | Estado, prioridad, UUID de categoría, fechas equivalentes con zonas distintas, combinación, orden, paginación y conjunto vacío correctos. Estado, prioridad, UUID, tamaño, página, fechas y rango inválidos devolvieron 400. El filtro de zona se rechazó. |
| Historial | Propietario, funcionario asignado y administrador autorizados. Ciudadano ajeno y funcionario sin alcance recibieron 403. UUID inválido 400, inexistente y eliminado 404. Se comprobó orden, estado anterior nulo, ocultación de notas y conservación del conteo. |
| Sugerencias | Se validaron las seis categorías y una desconocida con prioridad critical. Se comprobó que las prioridades persistidas se conservaron. |
| Swagger | /docs respondió 200 y /docs-json declaró dos enteros y cinco cadenas para el listado de gestión. |

## Limitaciones y siguientes fases

Pendientes de validación humana el alcance de funcionarios, las áreas, la política de comentarios y el modelo de zonas. La referencia local de origin/develop aún no incorporaba las reglas de SC-008 ni la implementación completa de SC-018. Al integrarlas revisar los proveedores de ReportsModule, la herencia del DTO y los permisos del detalle, que siguen siendo más amplios que los de la bandeja para funcionarios.

Se propone abordar en fase 2 la revisión humana de prioridad, asignaciones y reasignaciones con control de concurrencia. En fase 3 quedarían transiciones, historial transaccional, rechazo justificado, resolución con evidencia y cierre. No se probaron esos flujos ni se realizaron integraciones externas en esta fase.

## Fase 2 · Prioridad y asignación

**Fecha** 22 de diciembre de 2026. OpenAI Codex ayudó a revisar el merge de SC-008 y SC-018, diseñar el control de concurrencia, implementar dos operaciones y verificar su comportamiento. La [issue #15](https://github.com/safecity-riwi/safecity/issues/15) continúa en desarrollo.

### Alcance y archivos

Dentro de backend/src/modules/reports se crearon los siguientes archivos.

| Archivo | Función |
|---|---|
| application/use-cases/update-report-priority.use-case.ts | Admitir personal de gestión y solicitar el cambio bajo bloqueo. |
| application/use-cases/assign-report.use-case.ts | Normalizar UUID y limitar al funcionario a la autoasignación. |
| domain/models/report-assignment.model.ts | Definir datos solicitados y respuesta pública. |
| domain/policies/report-assignment.policy.ts | Verificar actor, estado y coincidencia de la asignación esperada. |
| infrastructure/persistence/entities/report-assignment.entity.ts | Mapear la tabla existente y sus tres relaciones. |
| presentation/dto/report-workflow.dto.ts | Validar entradas y documentar la respuesta. |

Se ampliaron la política de prioridades, el puerto y adaptador de reportes, los errores, el listado y su DTO, el controlador y el módulo. Se actualizaron el README, [OpenAPI](../architecture/openapi.yaml) y el [contrato API](../architecture/api-contracts.md). Evidence sigue consultando la misma tabla.

### Decisiones y límites

- Aplicación provisional de RN-006 y RN-015. Los funcionarios activos con acceso a la bandeja de revisión pueden ajustar la prioridad en in_review. En assigned e in_progress necesitan ser responsables activos. El administrador puede hacerlo en los tres estados. Repetir la prioridad evita la escritura. Las sugerencias permanecen informativas.
- RN-017 a RN-020. Sin expectedAssignmentId se solicita exclusivamente una asignación inicial. Un reemplazo requiere administrador y el UUID vigente, disponible en la respuesta 201 o en activeAssignmentId del listado administrativo. La ampliación propuesta impide que dos asignaciones iniciales se conviertan en una reasignación accidental. El frontend debe volver a consultar al recibir un conflicto.
- Un único EntityManager bloquea el reporte, comprueba usuario y rol activos y bloquea la asignación vigente. El destinatario se verifica con bloqueo compartido. Se utiliza la hora de PostgreSQL tras la espera. Solo el error 23505 del índice uq_report_assignments_active_report se traduce en conflicto de unicidad.
- RN-029 y RN-030. El alta crea una fila activa y un único movimiento in_review a assigned con actor autenticado y comentario fijo. Las notas internas nunca se copian al historial. Se mantiene el filtro ciudadano de fase 1. El reemplazo desactiva la fila anterior con fecha de retiro y crea otra sin cambiar estado. Ambos actualizan updated_at y revierten todos los pasos en caso de fallo.

### Verificaciones realizadas

Se ejecutaron solicitudes HTTP reales contra NestJS local con PostgreSQL aislado en esquemas temporales eliminados al terminar. Se prepararon estados de prueba únicamente en esos esquemas. No se hicieron solicitudes a Cloudinary ni se ejecutaron semillas en la base principal.

| Grupo | Resultado observado |
|---|---|
| Prioridad | Administrador y funcionario autorizado recibieron 200. Se verificaron cambios de updated_at, conservación de campos protegidos, misma versión de fila al repetir, historial sin cambios y errores 400, 401, 403, 404 y 409 según entrada, rol y estado. |
| Asignación | Alta administrativa y autoasignación dieron 201. Se comprobó autoría, estado, movimiento y respuesta sin notas. Se rechazaron campos internos, UUID inválidos, cuentas inactivas o eliminadas, rol deshabilitado, ciudadano y administrador como destinatarios. |
| Reasignación | Se verificaron assigned e in_progress, conservación de filas, permisos de prioridad y consulta de evidencias antes y después, misma persona, versión vencida y ausencia de transición ficticia. |
| Concurrencia | Se retuvo el bloqueo del reporte y se observaron dos conexiones independientes esperando en PostgreSQL. Al liberarlo, tanto entre funcionarios como entre administradores se obtuvieron 201 y 409, una fila y un movimiento. |
| Fallos inducidos | Restricciones temporales provocaron fallos al insertar historial y al crear la asignación de reemplazo. Ambos devolvieron 500 y conservaron el estado previo. Un disparador temporal forzó el índice único real y se obtuvo 409 sin filas parciales. |
| Regresión | Health, registro, login, creación, edición, detalle, bandejas, historial, sugerencias, filtros y paginación pasaron. Se verificó la consulta de Evidence con cambio de responsable y su esquema multipart. No se repitió la transferencia externa de imágenes. |
| Documentación y calidad | Swagger generó UUID, enum, booleano, fecha y dos ejemplos de asignación. YAML y referencias locales válidas. Formato, build y lint correctos, tres migraciones aplicadas y auditoría de producción sin vulnerabilidades. |

### Pendientes

Confirmar con el equipo los permisos de revisión, el nuevo campo de concurrencia y qué comentarios serán públicos. En fase 3 quedan las transiciones generales, el rechazo justificado, la resolución condicionada a evidencia y el cierre. El único cambio de estado incorporado en fase 2 es el asociado a la primera asignación.

## Fase 3 · Transiciones y cierre

El 22 de diciembre de 2026, OpenAI Codex revisó SC-008, los contratos y los módulos Reports, Evidence, Auth y Users. Se implementó PATCH de estado y se actualizaron Swagger, OpenAPI, el contrato y el README.

- Se crearon `report-status.policy.ts`, `change-report-status.use-case.ts` y `report-status.events.ts`. La política comparte la matriz de seis pasos con asignaciones. El caso de uso exige justificación al rechazar. El historial ciudadano muestra los textos de rechazo y resolución y el comentario estándar de alta.
- El adaptador bloquea el reporte y revalida actor, rol y asignación. Resolver y cerrar comprueban una fila resolution del mismo reporte con formato permitido, tamaño positivo, clave y URL HTTPS. Se consulta dentro de la transacción sin importar EvidenceModule, que ya depende de Reports. No se verifica la existencia remota del archivo.
- Estado, historial y retiro del responsable al cerrar se confirman juntos. ReportStatusEvents emite changed con identificadores de movimiento y reporte y ambos estados tras confirmar cada transición, incluida la primera asignación. La entrega es local en memoria, sin persistencia, reintentos ni notificaciones. SC-020 deberá decidir cómo garantizar entrega y evitar duplicados.
- Se probaron en NestJS y esquemas PostgreSQL temporales las 49 combinaciones del PATCH como administrador, el flujo completo con asignación, permisos, justificación, comentarios, errores HTTP, ausencia de evidencia, foto inicial y evidencia ajena. Se usaron metadatos sintéticos sin llamadas externas. Dos solicitudes bloqueadas en conexiones independientes dieron 200 y 409 con un solo movimiento. Un fallo inducido al registrar el cierre conservó resolved y la asignación activa sin emitir evento. Se cotejaron eventos con historial.
- Pasaron las regresiones de fases 1 y 2, formato, compilación y lint. Tres migraciones aplicadas y auditoría de producción sin vulnerabilidades. Se eliminaron los esquemas de prueba. Queda pendiente la revisión humana de los textos públicos, incluida cualquier fila histórica de rechazo o resolución, y el alcance de revisión de RN-006.
