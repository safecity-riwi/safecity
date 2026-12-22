# SC-017 — Uso de inteligencia artificial

## Objetivo

Permitir que el ciudadano consulte categorías activas, registre un incidente y consulte o edite sus propios reportes según la [issue #13](https://github.com/safecity-riwi/safecity/issues/13).

## Actividades realizadas

Codex revisó las dependencias de la issue, los contratos, las migraciones y la autenticación de SC-016. Implementó los módulos, documentó Swagger y ejecutó comprobaciones locales por HTTP y SQL.

- En categories se implementaron Category, CategoryEntity, CategoryRepository, TypeOrmCategoryRepository, ListCategoriesUseCase, GetCategoryUseCase, CategoriesController y CategoryResponseDto.
- En reports se implementaron Report, ReportStatus, ReportPriority, ReportEntity, ReportStatusHistoryEntity, ReportRepository y TypeOrmReportRepository. Los casos de uso CreateReport, ListMyReports, GetReport y UpdateReport separan las operaciones. ReportsController traduce los errores de aplicación y usa DTO de entrada, consulta y respuesta.
- CategoriesModule y ReportsModule registran entidades y conectan las interfaces mediante Symbol y fábricas. El dominio y los casos de uso son independientes de NestJS y TypeORM.

## Decisiones técnicas

Todas las rutas requieren JWT y usan el prefijo `/api/v1`.

| Operación | Permiso |
| --- | --- |
| GET /categories y GET /categories/{id} | Cualquier usuario autenticado |
| POST /reports y GET /reports/me | Ciudadano autenticado |
| GET /reports/{id} | Propietario, operator o admin |
| PATCH /reports/{id} | Propietario ciudadano en estado pending |

El servidor toma el propietario de CurrentUser. El listado filtra por ese identificador, admite status y categoryId y ordena por fecha de creación e id descendentes. Usa 20 elementos por defecto y un máximo de 100. El detalle comprueba la propiedad en el caso de uso. No se encontró una restricción aprobada de lectura por asignación para operator.

El repositorio comprueba la categoría activa con bloqueo de lectura dentro de la transacción. Guarda el reporte con prioridad medium y el historial inicial de null a pending con el mismo EntityManager. Si falla una escritura se revierten ambas. Cada código combina SC, año UTC y cuatro bytes aleatorios de node:crypto en hexadecimal. El ejemplo secuencial del diccionario figura como propuesta. Solo se reintenta el error 23505 de uq_reports_tracking_code, hasta tres intentos totales.

El PATCH comprueba la propiedad y el estado antes de escribir. El UPDATE vuelve a exigir propietario, estado pending y deleted_at nulo. Una edición descriptiva conserva el historial. OpenAPI usa status para current_status e incluye isActive en categorías. El mapper convierte las coordenadas a números y excluye los datos del propietario. La SC-018 podrá usar el UUID del reporte.

## Validaciones realizadas

Pasaron npm run format, build y lint. migration:show indicó tres migraciones aplicadas. Se comprobaron los 43 escenarios solicitados con NestJS y tablas temporales de PostgreSQL aisladas en una conexión.

| Grupo | Resultado |
| --- | --- |
| Categorías (1–6) | 200 con JWT, 401 sin JWT, 400 con UUID inválido, 404 si no está disponible. Se excluyeron las inactivas. |
| Creación (7–24) | 201 con propietario, estado, prioridad, código e historial correctos. Datos inválidos o protegidos dieron 400, sin JWT 401 y roles no permitidos 403. Un fallo forzado del historial produjo 500 y no quedó el reporte. |
| Consulta (25–32) | Paginación, filtros, colección vacía y detalle correctos. Acceso ajeno 403, gestión 200 y baja lógica 404 en detalle. |
| Edición (33–38) | 200 sin alterar propietario ni crear historial. Petición vacía o campos protegidos 400, otro ciudadano 403 y estado no permitido 409. |
| Regresión (39–43) | Login 200, registro 201, perfil y health 200. Swagger disponible y Bearer en las seis operaciones. |

La copia temporal generó un nombre distinto para la restricción única. Una colisión con ese nombre dio 500. Al igualar el nombre temporal al de la migración, el segundo intento devolvió 201. También se comprobó el redondeo a seis decimales y el rechazo de una escritura directa en estado assigned.

## Limitaciones

Las comprobaciones fueron temporales y no se añadieron pruebas automatizadas. Las tablas copiadas con LIKE no reproducen las claves foráneas. Se verificó la condición de actualización sin simular dos sesiones simultáneas. Quedan la revisión visual de Swagger, la revisión por pares y la integración. Las evidencias corresponden a SC-018.
