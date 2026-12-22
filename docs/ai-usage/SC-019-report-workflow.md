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
