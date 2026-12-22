
# SafeCity — Contratos REST

## 1. Objetivo

Definir los contratos de comunicación entre el frontend y el backend de SafeCity, estableciendo endpoints, métodos HTTP, parámetros, DTOs, respuestas, permisos y manejo de errores.

Estado: propuesta preliminar para revisión del equipo durante el Sprint 1.

## 2. Configuración general

| Propiedad | Valor |
|---|---|
| Arquitectura | REST |
| Protocolo | HTTP / HTTPS |
| Formato principal | application/json |
| Carga de archivos | multipart/form-data |
| Versión inicial | v1 |
| URL local | http://localhost:3000/api/v1 |
| Documentación Swagger | http://localhost:3000/docs |
| Autenticación | Bearer JWT |

## 3. Convenciones

- Los recursos utilizarán nombres en plural.
- Las propiedades JSON utilizarán camelCase.
- Los identificadores serán UUID como propuesta inicial.
- Las fechas utilizarán ISO 8601 en UTC.
- Los estados y roles utilizarán valores técnicos en inglés.
- El frontend traducirá los valores visibles al español.
- Las operaciones requerirán autenticación salvo aquellas declaradas públicas.
- La API no expondrá hashes de contraseñas ni datos personales innecesarios.

## 4. Roles del sistema

| Rol | Descripción |
|---|---|
| citizen | Ciudadano registrado |
| operator | Funcionario simulado encargado de gestionar reportes |
| admin | Administrador de la plataforma |

Los roles y permisos deberán validarse con las reglas de negocio de SC-008.

## 5. Autenticación

Las solicitudes protegidas deberán incluir:

```http
Authorization: Bearer <access_token>
```

El backend verificará:

- Validez y expiración del token.
- Estado activo del usuario.
- Rol autorizado.
- Propiedad del recurso cuando corresponda.

La autorización nunca dependerá exclusivamente del frontend.

## 6. Endpoints generales

| Método | Endpoint | Acceso | Respuesta |
|---|---|---|---|
| GET | /health | Público | 200 |

### GET /health

Permite verificar la disponibilidad de la API.

```json
{
  "status": "ok",
  "service": "safecity-api",
  "timestamp": "2026-12-19T15:00:00.000Z",
  "uptime": 120
}
```

Este endpoint verifica el funcionamiento del proceso de la API. No implica necesariamente que todos los servicios externos estén disponibles.

## 7. Módulo Auth

| Método | Endpoint | Acceso | Respuesta |
|---|---|---|---|
| POST | /auth/register | Público | 201 |
| POST | /auth/login | Público | 200 |

### POST /auth/register

Registra una nueva cuenta ciudadana.

DTO: RegisterDto.

```json
{
  "fullName": "Usuario Demo",
  "email": "citizen@example.com",
  "password": "ExamplePassword123!"
}
```

Validaciones propuestas:

- fullName: entre 2 y 150 caracteres.
- email: formato válido y único.
- password: entre 8 y 72 bytes UTF-8 si se utiliza bcrypt.

El rol será asignado por el servidor.

Respuesta HTTP 201:

```json
{
  "id": "b5d79ebf-1b27-4d99-aad4-56f67c479514",
  "fullName": "Usuario Demo",
  "email": "citizen@example.com",
  "role": "citizen"
}
```

Posibles errores:

- 400: datos inválidos.
- 409: correo registrado.

### POST /auth/login

DTO: LoginDto.

```json
{
  "email": "citizen@example.com",
  "password": "ExamplePassword123!"
}
```

Respuesta HTTP 200:

```json
{
  "accessToken": "<jwt>",
  "tokenType": "Bearer",
  "expiresIn": 3600
}
```

La duración del token será configurable.

Posibles errores:

- 400: datos inválidos.
- 401: credenciales incorrectas o cuenta no habilitada.

## 8. Módulo Users

| Método | Endpoint | Acceso | Respuesta |
|---|---|---|---|
| GET | /users/me | Autenticado | 200 |
| GET | /users/operators | operator, admin | 200 |

### GET /users/me

Devuelve el perfil del usuario autenticado.

```json
{
  "id": "b5d79ebf-1b27-4d99-aad4-56f67c479514",
  "fullName": "Usuario Demo",
  "email": "citizen@example.com",
  "role": "citizen"
}
```

### GET /users/operators

Devuelve una colección de operadores activos disponibles para asignación.

Cada elemento incluirá únicamente:

- id.
- fullName.

El endpoint no expondrá hashes, correos privados ni información innecesaria.

## 9. Módulo Categories

| Método | Endpoint | Acceso | Respuesta |
|---|---|---|---|
| GET | /categories | Autenticado | 200 |
| GET | /categories/:id | Autenticado | 200 |
| POST | /categories | admin | 201 |
| PATCH | /categories/:id | admin | 200 |

### POST /categories

DTO: CreateCategoryDto.

```json
{
  "code": "potholes",
  "name": "Huecos",
  "description": "Huecos presentes en las vías urbanas"
}
```

Validaciones propuestas:

- code: único, formato snake_case.
- name: obligatorio y único.
- description: opcional.

### PATCH /categories/:id

DTO: UpdateCategoryDto.

Permite modificar:

- name.
- description.
- isActive.

No se eliminarán físicamente categorías asociadas a reportes históricos.

## 10. Módulo Reports

| Método | Endpoint | Acceso | Respuesta |
|---|---|---|---|
| POST | /reports | citizen | 201 |
| GET | /reports/me | citizen | 200 |
| GET | /reports | operator, admin | 200 |
| GET | /reports/:id | Propietario, operator, admin | 200 |
| PATCH | /reports/:id | Propietario autorizado | 200 |
| PATCH | /reports/:id/status | operator, admin autorizados | 200 |
| PATCH | /reports/:id/priority | operator, admin autorizados | 200 |
| POST | /reports/:id/assignments | operator, admin autorizados | 201 |
| GET | /reports/:id/history | Propietario, operator, admin | 200 |

### POST /reports

DTO: CreateReportDto.

```json
{
  "title": "Hueco en la vía principal",
  "description": "Existe un hueco que dificulta el tránsito vehicular.",
  "categoryId": "54966e3e-3a70-4c92-a844-146bf5ce0d81",
  "latitude": 10.9639,
  "longitude": -74.7964,
  "addressReference": "Cerca de la vía principal"
}
```

Validaciones propuestas:

- title: entre 5 y 150 caracteres.
- description: entre 10 y 2000 caracteres.
- categoryId: UUID correspondiente a una categoría activa.
- latitude: entre -90 y 90.
- longitude: entre -180 y 180.
- addressReference: opcional, máximo 255 caracteres.

El servidor asignará:

- Identificador.
- Código de seguimiento.
- Propietario autenticado.
- Estado inicial pending.
- Prioridad inicial según reglas aprobadas.
- Fecha de creación.

Respuesta HTTP 201:

```json
{
  "id": "ae33a3a1-47df-45db-ad14-7227d8d7d0c2",
  "trackingCode": "SC-2026-00001",
  "title": "Hueco en la vía principal",
  "description": "Existe un hueco que dificulta el tránsito vehicular.",
  "categoryId": "54966e3e-3a70-4c92-a844-146bf5ce0d81",
  "status": "pending",
  "priority": "medium",
  "latitude": 10.9639,
  "longitude": -74.7964,
  "addressReference": "Cerca de la vía principal",
  "createdAt": "2026-12-19T15:00:00.000Z",
  "updatedAt": "2026-12-19T15:00:00.000Z"
}
```

Las fotografías se asociarán mediante el módulo Evidence después de crear el reporte.

La obligatoriedad de una fotografía inicial deberá acordarse con SC-008. Si se establece como obligatoria, deberá definirse una estrategia de creación que evite reportes incompletos.

### GET /reports/me

Devuelve exclusivamente los reportes del ciudadano autenticado.

Filtros disponibles:

- status.
- categoryId.
- page.
- limit.

El propietario no se recibirá como parámetro proporcionado por el cliente.

### GET /reports

Devuelve los reportes disponibles para funcionarios autorizados.

Filtros propuestos:

- status.
- priority.
- categoryId.
- zone.
- fromDate.
- toDate.
- page.
- limit.

El filtro zone requiere la aprobación del modelo de zonas.

### PATCH /reports/:id

DTO: UpdateReportDto.

```json
{
  "title": "Descripción actualizada del problema",
  "description": "Se actualiza la información del incidente."
}
```

Campos editables propuestos:

- title.
- description.
- categoryId.
- latitude.
- longitude.
- addressReference.

El propietario únicamente podrá editar un reporte en estado pending, sujeto a la aprobación de SC-008.

No se permitirá modificar directamente:

- Propietario.
- Estado.
- Prioridad.
- Código de seguimiento.

### PATCH /reports/:id/status

DTO: ChangeReportStatusDto.

```json
{
  "status": "resolved",
  "comment": "Se realizó la reparación correspondiente."
}
```

| Desde | Hacia | Permiso y condición |
|---|---|---|
| pending | in_review | Funcionario de revisión o administrador |
| in_review | rejected | Mismos roles, motivo público obligatorio sin contar espacios |
| assigned | in_progress | Funcionario asignado o administrador |
| in_progress | resolved | Funcionario asignado o administrador, con evidencia resolution |
| resolved | closed | Administrador, previa comprobación de evidencia y finalización de la asignación |

El paso de in_review a assigned solo se realiza mediante POST de asignaciones. No hay reaperturas ni repeticiones. Se conserva una asignación activa desde assigned hasta el cierre. La evidencia debe estar registrada en el mismo reporte. Se confirma el historial junto con el estado y se publica un evento interno posterior a la confirmación para SC-020.

El propietario ve el comentario inicial estándar, el motivo de rechazo y el comentario de resolución. No incluir datos internos en esos textos. Los demás comentarios se devuelven como null al ciudadano. Las notas de asignación no forman parte del historial.

Posibles errores:

- 400: estado o datos inválidos.
- 403: permisos insuficientes.
- 404: reporte no encontrado.
- 409: transición no permitida o requisito de resolución incumplido.

### PATCH /reports/:id/priority

En fase 2 se propone permitir cambios en in_review al personal de revisión y en assigned o in_progress al funcionario asignado. El administrador puede cambiar la prioridad en esos tres estados. Repetir el valor devuelve 200 sin escritura. Otro estado devuelve 409. No se cambia el historial.

DTO: UpdateReportPriorityDto.

```json
{
  "priority": "high"
}
```

Prioridades permitidas:

- low.
- medium.
- high.
- critical.

### POST /reports/:id/assignments

DTO: AssignReportDto.

```json
{
  "operatorId": "835a13bc-f738-4003-8b28-7bd7f85228da",
  "notes": "Asignación para revisión del problema."
}
```

Reglas:

- El operador seleccionado debe estar activo.
- Un reporte tendrá como máximo una asignación activa.
- Se conservará el historial de asignaciones.
- El actor y la fecha serán registrados por el servidor.

Una reasignación deberá desactivar la asignación anterior y crear la nueva dentro de la misma transacción.

**Ampliación propuesta para SC-019.** Sin `expectedAssignmentId` el POST solo intenta la primera asignación en in_review. Un funcionario solo puede elegirse a sí mismo. Dos intentos iniciales no deben interpretarse como una reasignación. Por ello, para reemplazar a un responsable en assigned o in_progress el administrador debe añadir `expectedAssignmentId` con el UUID de la asignación vigente. Puede obtenerlo del id de la respuesta 201 o de `activeAssignmentId` en su listado GET /reports. Una asignación ausente, duplicada o desactualizada produce 409. Volver a consultar antes de decidir si se reintenta.

### GET /reports/:id/history

Devuelve el historial de estados del reporte.

Cada registro incluirá:

- previousStatus.
- newStatus.
- comment de seguimiento visible según permisos.
- createdAt.

El actor se conservará para auditoría interna. Los ciudadanos no recibirán información personal innecesaria de funcionarios.

## 11. Módulo Evidence

| Método | Endpoint | Acceso | Respuesta |
|---|---|---|---|
| POST | /reports/:id/evidence | Propietario, funcionario asignado o administrador según el tipo | 201 |
| GET | /reports/:id/evidence | Propietario, funcionario asignado o administrador | 200 |
| GET | /reports/:id/evidence/:imageId/file | Misma cuenta que recibió el enlace, con permisos vigentes | 200 |

### POST /reports/:id/evidence

Content-Type: multipart/form-data.

DTO: UploadEvidenceDto.

| Campo | Tipo | Obligatorio |
|---|---|---|
| file | Archivo binario | Sí |
| type | initial o resolution | Sí |

Restricciones de carga:

- Formatos permitidos: JPEG, PNG y WebP.
- Tamaño máximo: 5 MiB por archivo. Por defecto se admiten tres imágenes por tipo y reporte.
- Validación del contenido real del archivo.
- Nombres y claves de almacenamiento generados por el servidor.
- Acceso controlado a las imágenes.
- Eliminación de metadatos sensibles cuando sea técnicamente viable.

El ciudadano propietario puede cargar `initial` mientras el reporte está en `pending`.
El funcionario con asignación activa y el administrador pueden cargar `resolution` en `in_progress`. El administrador no necesita estar asignado.
El servidor procesa la imagen y la guarda como JPEG.

Respuesta HTTP 201:

```json
{
  "id": "c9e7aa3a-aa4a-4415-aa81-d6d8331687cd",
  "reportId": "ae33a3a1-47df-45db-ad14-7227d8d7d0c2",
  "fileUrl": "https://example.com/evidence/photo",
  "type": "initial",
  "mimeType": "image/jpeg",
  "fileSizeBytes": 245000,
  "createdAt": "2026-12-19T15:05:00.000Z"
}
```

La URL del ejemplo es ilustrativa. En la aplicación usa la `fileUrl` devuelta por SafeCity.

La carga devuelve 400 si el UUID, el tipo de evidencia o el archivo son inválidos, incluido un formato no permitido. Devuelve 409 si el estado impide la carga o se alcanzó el límite, 413 si la imagen es demasiado grande y 502 si falla el almacenamiento.

### GET /reports/:id/evidence

Devuelve un arreglo de evidencias con los mismos campos de la respuesta de carga. Si no hay imágenes devuelve `[]`. Cada consulta genera enlaces nuevos para la cuenta autenticada.

### GET /reports/:id/evidence/:imageId/file

Usa la `fileUrl` completa con el encabezado `Authorization: Bearer <token>` de la misma cuenta. En Swagger, copia `id`, `imageId`, `expires` y `signature` desde esa URL. El servidor genera el vencimiento en milisegundos Unix y la firma. El enlace dura cinco minutos y la descarga vuelve a comprobar los permisos.

La respuesta 200 contiene la imagen binaria con `Cache-Control: private, no-store`. Si el enlace venció, consulta de nuevo el listado. Si falla la recuperación de la imagen, la API devuelve 502.

Las tres operaciones requieren autenticación (401). Un UUID inválido devuelve 400, la falta de permisos o un enlace inválido o vencido devuelve 403 y un recurso inexistente devuelve 404.

## 12. Módulo Notifications

| Método | Endpoint | Acceso | Respuesta |
|---|---|---|---|
| GET | /notifications | Autenticado, propias | 200 |
| GET | /notifications/unread-count | Autenticado, propias | 200 |
| PATCH | /notifications/:id/read | Propietario | 200 |

### GET /notifications

Cada transición confirmada a in_review, assigned, in_progress, resolved, rejected o closed genera un aviso al propietario dentro de la misma transacción. Los reintentos del mismo movimiento no lo duplican. No hay aviso por creación, prioridad ni reasignación sin cambio de estado.

Se devuelve una página con data y meta, ordenada por createdAt e id descendentes. El filtro isRead acepta true o false. El contador independiente de paginación devuelve por ejemplo `{"unreadCount":2}`.

Filtros opcionales:

- isRead.
- page.
- limit.

Ejemplo de una notificación:

```json
{
  "id": "2fd4c7ae-c114-41db-8351-39ceb3335ba7",
  "reportId": "ae33a3a1-47df-45db-ad14-7227d8d7d0c2",
  "title": "Reporte resuelto",
  "message": "Tu reporte ha sido marcado como resuelto.",
  "isRead": false,
  "readAt": null,
  "createdAt": "2026-12-19T16:00:00.000Z"
}
```

### PATCH /notifications/:id/read

Marca una notificación propia como leída.

Se conserva la primera fecha readAt incluso con lecturas simultáneas. Un UUID inválido devuelve 400, la ausencia de sesión 401, un aviso ajeno 403 y uno inexistente 404.

## 13. Módulo Statistics

| Método | Endpoint | Acceso | Respuesta |
|---|---|---|---|
| GET | /statistics/summary | operator, admin | 200 |
| GET | /statistics/by-status | operator, admin | 200 |
| GET | /statistics/by-category | operator, admin | 200 |
| GET | /statistics/by-zone | operator, admin | 200 |

Filtros opcionales:

- fromDate.
- toDate.
- categoryId.
- zone.

Todos los indicadores usan reportes vigentes de la bandeja de gestión. El administrador ve todos y el funcionario ve pending, in_review y los asignados activamente a su cuenta. Las fechas de creación son inclusivas, con hora y zona explícitas. categoryId es UUID. El único filtro territorial admitido es `Sin clasificar` mientras no exista zonificación aprobada. Un filtro inválido devuelve 400. Sin coincidencias el resumen contiene ceros y las distribuciones devuelven arreglos vacíos.

### GET /statistics/summary

```json
{
  "totalReports": 50,
  "pendingReports": 15,
  "activeReports": 20,
  "resolvedReports": 12,
  "rejectedReports": 3
}
```

Definiciones de los indicadores:

- pendingReports: estado pending.
- activeReports: in_review, assigned e in_progress.
- resolvedReports: resolved y closed.
- rejectedReports: rejected.

Los datos anteriores son ejemplos ficticios del contrato.

### GET /statistics/by-status

```json
[
  {
    "status": "pending",
    "total": 15
  },
  {
    "status": "in_progress",
    "total": 10
  },
  {
    "status": "resolved",
    "total": 12
  }
]
```

Las estadísticas deberán utilizar consultas reales y respetar el alcance de acceso del usuario autenticado.

## 14. Paginación

Las colecciones paginadas utilizarán:

```http
GET /api/v1/reports?page=1&limit=20
```

Valores propuestos:

- page: mínimo 1.
- limit: valor predeterminado 20.
- limit máximo: 100.

Formato de respuesta:

```json
{
  "data": [],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 0,
    "totalPages": 0
  }
}
```

Las colecciones utilizarán un orden determinista para facilitar la navegación.

Las respuestas de recursos individuales devolverán directamente el objeto solicitado.

## 15. Manejo de errores

La API utilizará un filtro global de excepciones para mantener respuestas consistentes.

Formato preliminar:

```json
{
  "statusCode": 400,
  "message": [
    "title must be longer than or equal to 5 characters"
  ],
  "error": "Bad Request",
  "timestamp": "2026-12-19T15:00:00.000Z",
  "path": "/api/v1/reports"
}
```

El contrato definitivo deberá coincidir con el filtro global implementado en SC-013.

No se expondrán trazas de ejecución, consultas SQL, credenciales ni detalles internos de infraestructura.

## 16. Códigos de respuesta HTTP

| Código | Significado | Uso |
|---|---|---|
| 200 | OK | Consulta o actualización exitosa |
| 201 | Created | Recurso creado |
| 204 | No Content | Operación exitosa sin respuesta |
| 400 | Bad Request | Validación incorrecta |
| 401 | Unauthorized | Autenticación ausente o inválida |
| 403 | Forbidden | Operación no autorizada |
| 404 | Not Found | Recurso inexistente o no visible |
| 409 | Conflict | Conflictos con reglas de negocio |
| 413 | Content Too Large | Archivo demasiado grande |
| 415 | Unsupported Media Type | Formato no admitido |
| 429 | Too Many Requests | Límite de solicitudes excedido |
| 500 | Internal Server Error | Error interno inesperado |
| 502 | Bad Gateway | Fallo del almacenamiento de evidencias |
| 503 | Service Unavailable | Servicio temporalmente no disponible |

## 17. Matriz de permisos

| Operación | Citizen | Operator | Admin |
|---|---|---|---|
| Crear reporte | Sí | No | No |
| Consultar reporte propio | Sí | Según permiso | Según permiso |
| Consultar reportes ajenos | No | Según alcance | Sí |
| Editar reporte inicial | Propio | No | No |
| Cargar evidencia inicial | Propio en pending | No | No |
| Cargar evidencia de resolución | No | Asignación activa en in_progress | En in_progress |
| Consultar o descargar evidencias | Propio | Asignación activa | Sí |
| Cambiar estado | No | Sí | Sí |
| Asignar responsable | No | Según permiso | Sí |
| Cambiar prioridad | No | Sí | Sí |
| Consultar categorías | Sí | Sí | Sí |
| Gestionar categorías | No | No | Sí |
| Consultar estadísticas | No | Sí | Sí |
| Consultar notificaciones | Propias | Propias | Propias |

Todos los permisos están sujetos a las reglas del recurso y al estado correspondiente.

## 18. Versionamiento

Los contratos iniciales utilizarán el prefijo /api/v1.

Los cambios incompatibles deberán revisarse con el equipo frontend antes de implementarse.

Cualquier modificación de endpoints, DTOs, permisos o formatos de respuesta deberá reflejarse en la documentación y especificación OpenAPI.

## 19. Pendientes de validación

- Aprobar roles y transiciones con SC-008.
- Coordinar identificadores, campos y restricciones con SC-010.
- Confirmar entidades responsables y modelo de zonas.
- Confirmar política de fotografías iniciales.
- Verificar compatibilidad del formato de errores con SC-013.
- Aprobar los contratos con el equipo frontend.

Este documento representa un contrato de diseño y no certifica que los endpoints estén implementados.
