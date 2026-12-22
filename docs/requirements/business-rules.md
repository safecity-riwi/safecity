# SC-008 · Reglas de negocio de SafeCity

## 1. Introducción

SafeCity permite reportar incidentes urbanos en Barranquilla y seguir su atención en un ejercicio académico. Las áreas son simuladas. No existe un compromiso de atención municipal.

## 2. Objetivo

Precisar quién puede actuar, en qué momento y qué resultado debe observarse. Usar estas reglas junto con las [historias](user-stories.md), el [contrato API](../architecture/api-contracts.md) y [OpenAPI](../architecture/openapi.yaml). **Actual** describe código revisado, **contrato** expresa diseño y **propuesta** requiere acuerdo. Una tabla en PostgreSQL por sí sola no demuestra que exista una operación disponible.

## 3. Alcance del MVP

Registro, autenticación, reporte geolocalizado, fotografías, gestión, seguimiento, avisos internos e indicadores. Quedan fuera la atención institucional real y los canales externos. La exigencia de IA en el producto sigue pendiente en #3.

## 4. Actores

El ciudadano (`citizen`) informa y sigue el incidente. El funcionario (`operator`) revisa y atiende dentro de su alcance. El administrador (`admin`) supervisa y distribuye el trabajo. El servidor valida cada solicitud, incluso si la interfaz oculta la acción.

## 5. Matriz de permisos

Síntesis de las secciones 10 a 17 del contrato, SC-018 y la propuesta de gestión de SC-019. «Autorizado» requiere alcance de consulta definido por el equipo. La asignación añade permisos específicos de atención.

| Operación | Ciudadano | Funcionario | Administrador |
|---|---|---|---|
| Perfil y categorías activas | Propio y catálogo | Propio y catálogo | Propio y catálogo |
| Crear / editar descripción y ubicación | Crear / propio pendiente | No | No |
| Consultar reportes e historial | Propios | Autorizados | Todos vigentes |
| Asignar / reasignar | No | Solo autoasignación inicial | Sí |
| Revisar y rechazar | No | Autorizados en revisión o para iniciarla | Sí, según estado |
| Cambiar prioridad | No | Autorizado | Sí |
| Iniciar atención y resolver | No | Asignado | Sí, según estado |
| Cerrar | No | No | Tras validar |
| Adjuntar inicial | Propio pendiente | No | No |
| Adjuntar solución | No | Asignado en atención | En atención |
| Consultar fotos | Propias del reporte | Asignación activa | Todos vigentes |
| Consultar y leer avisos | Propios | Propios | Propios |
| Estadísticas | No | Sí | Sí |

## 6. Autenticación y autorización · actual

- RN-001 El registro público crea únicamente ciudadanos. Nombre de 2 a 150 caracteres tras recorte, correo válido único de hasta 255 y contraseña de al menos 8. Se almacena su hash Argon2id.
- RN-002 Credenciales válidas permiten iniciar sesión. En rutas protegidas se exige JWT vigente, usuario existente y activo y rol activo. Un cambio de rol surte efecto al volver a comprobar permisos.
- RN-003 La identidad proviene de la sesión validada. El perfil propio se consulta con GET /users/me. Validar rol y acceso al recurso en cada operación. Un identificador conocido no concede acceso.

## 7. Propiedad · actual y alcance propuesto

- RN-004 El servidor fija el propietario al crear. El ciudadano solo lista y consulta sus reportes. El código de seguimiento no sustituye la autenticación.
- RN-005 Excluir reportes eliminados lógicamente de consultas, mutaciones e indicadores. Responder 404 si el reporte no está disponible.
- RN-006 El detalle actual permite acceso de gestión a funcionarios y administradores. Para SC-019 se propone una bandeja de pendientes y casos en revisión accesibles para clasificación, más casos asignados al funcionario. Acordar el alcance restante antes de limitar el detalle. El administrador supervisa todos los vigentes. Ver un reporte no concede acceso automático a sus fotos.

## 8. Creación y edición · actual salvo indicación

- RN-007 Título de 5 a 150 caracteres y descripción de 10 a 2000 tras recorte. Referencia de dirección opcional, de 1 a 255 si se envía como texto. Categoría mediante UUID.
- RN-008 Latitud numérica entre −90 y 90 y longitud entre −180 y 180, extremos incluidos. Se propone confirmar el punto por GPS o selección manual si se deniega el permiso. No hay límite municipal confirmado.
- RN-009 El servidor genera un código de seguimiento único, inicia en `pending` con prioridad `medium` y registra la creación. Se propone mantener opcional la foto inicial, adjunta después de crear.
- RN-010 Solo el propietario en `pending` cambia título, descripción, categoría, coordenadas o referencia. Exigir al menos un campo y validar de nuevo al guardar. Rechazar campos ajenos al DTO, incluidos propietario, estado, prioridad y código de seguimiento.
- RN-011 GET /reports/me admite filtros de estado y categoría. Página entera de 1 a 2147483647 y tamaño de 1 a 100, con valores iniciales 1 y 20. Para gestión el contrato plantea además prioridad, fechas y zona cuando se defina.

## 9. Categorías de incidentes

- RN-012 Mostrar categorías activas. Al crear o cambiar categoría, comprobar que existe y sigue activa. El catálogo inicial proviene de las semillas.
- RN-013 Para SC-019 se propone orientar el caso con esta tabla. El área simulada no es una cuenta ni una entidad persistida. La sugerencia no asigna a nadie.

| Código | Incidente | Área simulada | Prioridad sugerida |
|---|---|---|---|
| pothole | Huecos | Obras Públicas | high |
| road_damage | Daños en vías | Obras Públicas | high |
| lighting | Alumbrado público | Alumbrado Público | medium |
| waste | Basuras | Aseo | medium |
| drainage | Drenajes y alcantarillado | Saneamiento y Drenaje | high |
| signage | Señalización vial | Movilidad | medium |

## 10. Prioridades · valores actuales y uso propuesto

- RN-014 `low` indica afectación menor, `medium` atención ordinaria, `high` afectación importante y `critical` riesgo grave que requiere revisión preferente. Son criterios académicos sin plazos institucionales.
- RN-015 Mostrar la sugerencia al revisar sin sobrescribir el valor inicial. Funcionario autorizado o administrador puede confirmarla o corregirla en casos abiertos antes de resolver. Si falta una sugerencia, conservar la prioridad vigente y pedir revisión. Cambiar prioridad no cambia estado.

## 11. Estados y transiciones · propuesta para aprobación

- RN-016 Usar únicamente las seis transiciones de la matriz. La creación inicia en `pending`. Rechazar saltos, retrocesos y repeticiones. `rejected` y `closed` son terminales, sin edición, nuevas asignaciones ni cambios de estado o prioridad. Se conserva la consulta autorizada.

| Actual | Siguiente | Actor autorizado | Condiciones | Resultado | Restricciones |
|---|---|---|---|---|---|
| pending | in_review | Funcionario autorizado o administrador | Reporte vigente y pendiente | Comienza la revisión | Se bloquea la edición ciudadana |
| in_review | assigned | Administrador o funcionario que se autoasigna | Sin responsable activo y destinatario habilitado | Se crea la primera asignación | Solo mediante la operación de asignación |
| in_review | rejected | Funcionario revisor autorizado o administrador | Motivo válido tras quitar espacios | Se registra el rechazo | Terminal, sin asignar ni resolver |
| assigned | in_progress | Funcionario asignado o administrador | Existe asignación activa a funcionario habilitado | Comienza la atención | Otro funcionario no puede iniciar |
| in_progress | resolved | Funcionario asignado o administrador | Hay evidencia de solución válida almacenada | Se registra la solución | Una foto inicial no basta |
| resolved | closed | Administrador | Solución y evidencia revisadas | Se cierra definitivamente | Terminal, sin reapertura |

```mermaid
stateDiagram-v2
    [*] --> pending
    pending --> in_review
    in_review --> assigned
    in_review --> rejected
    assigned --> in_progress
    in_progress --> resolved
    resolved --> closed
    rejected --> [*]
    closed --> [*]
```

## 12. Asignación y reasignación · propuesta sobre la estructura vigente

- RN-017 Solo un funcionario activo con rol habilitado puede recibir el caso. En revisión, el administrador elige destinatario o el funcionario se autoasigna si está libre. En autoasignación, operatorId debe coincidir con el actor autenticado. Primera asignación, cambio a assigned e historial se confirman juntos.
- RN-018 En report_assignments guardar report_id, operator_id, assigned_by_id, assigned_at y notes opcionales. Una fila activa tiene is_active verdadero y unassigned_at nulo. El índice único parcial uq_report_assignments_active_report limita a una activa por reporte. idx_report_assignments_operator_active permite buscar por funcionario activo en la asignación e idx_report_assignments_report_id por reporte.
- RN-019 Solo el administrador reasigna en assigned o in_progress a otro funcionario habilitado. En una transacción, desactivar la fila anterior, fijar unassigned_at igual o posterior a assigned_at e insertar la nueva. Conservar estado e historial. El anterior pierde de inmediato los permisos de la asignación.
- RN-020 Bloquear el reporte, volver a validar estado y responsable y rechazar duplicados o solicitudes desactualizadas. Si dos intentan la primera asignación, confirmar solo una. Si falla cualquier paso, revertir el conjunto.

## 13. Evidencias fotográficas · implementación de SC-018 en rama remota

- RN-021 El ciudadano aporta `initial` en su propio pending. En in_progress, el funcionario con asignación activa o el administrador sin necesidad de asignación personal aporta `resolution`. Se registra al autor autenticado. Subir una foto no resuelve el caso.
- RN-022 Recibir un archivo por solicitud, JPEG, PNG o WebP de hasta 5 MiB. Validar contenido, MIME, tamaño y decodificación. Rechazar archivos vacíos, corruptos o animados. El cupo predeterminado es tres fotos por tipo y reporte, configurable.
- RN-023 Corregir orientación, eliminar metadatos EXIF y GPS y convertir a JPEG. Registrar tamaño y tipo finales. Guardar en Cloudinary con acceso authenticated y clave aleatoria. En PostgreSQL guardar referencias y metadatos.
- RN-024 Consultar y descargar solo como propietario ciudadano, funcionario asignado activo o administrador. El enlace firmado del backend dura cinco minutos y exige autenticación y permisos vigentes. Renovar mediante nueva consulta.
- RN-025 Validar antes de subir y repetir controles de rol, estado, asignación y cupo bajo bloqueo antes de persistir. Si falla el proveedor no crear evidencia. Si falla la persistencia intentar eliminar únicamente el archivo recién creado y registrar fallos de limpieza.

## 14. Resolución y rechazo · contrato y propuesta de cierre

- RN-026 Exigir al menos una evidencia resolution válida, almacenada y vinculada al mismo reporte antes de resolver. La inicial, una carga fallida o una foto de otro reporte no sirven.
- RN-027 Para rechazar en revisión exigir un comentario que explique el motivo. Rechazar texto vacío o solo espacios. Conservar la justificación en el historial.
- RN-028 Proponer que solo el administrador valide la solución y cierre desde resolved. Si no puede validarla, conservar resolved y elevar el caso para revisión humana. No inventar una transición de reapertura.

## 15. Historial y trazabilidad

- RN-029 Conservar report_status_history con previous_status, new_status, changed_by_id, created_at y comment. El alta actual registra anterior nulo y nuevo pending. Cada transición debe confirmar estado e historial en la misma transacción o revertir ambos.
- RN-030 El propietario y el personal autorizado pueden consultar los movimientos en orden cronológico. Preservar el historial. Ediciones descriptivas, cambios de prioridad y reasignaciones sin cambio de estado no crean transiciones ficticias.

## 16. Notificaciones · propuesta SC-020

- RN-031 Generar un aviso interno al propietario por cada transición confirmada de la matriz. Ninguno por una reversión. Evitar duplicados al reintentar identificando destinatario y movimiento de historial. Acordar cómo conservar esa relación. Sin correo ni WhatsApp en el MVP.
- RN-032 Cada usuario consulta y marca solo avisos propios. Al crear, is_read es falso y read_at nulo. Al leer, guardar verdadero y fecha de lectura igual o posterior a la creación. Repetir la acción conserva la primera fecha.

## 17. Estadísticas · definiciones del contrato

- RN-033 Solo funcionario y administrador consultan indicadores. Contar una vez cada ID de reporte vigente con los mismos filtros de fecha, categoría y zona. Agrupar antes de unir fotos o historial, o contar IDs distintos.

| Indicador | Cálculo |
|---|---|
| totalReports | Todos los casos filtrados |
| pendingReports | pending |
| activeReports | in_review, assigned e in_progress |
| resolvedReports | resolved y closed |
| rejectedReports | Solo rejected, nunca solucionados |
| Por estado, categoría o prioridad | Un grupo por valor actual de cada dimensión |
| Por zona | Un grupo por zona una vez definida su delimitación |

- RN-034 La suma de pendientes, activos, solucionados y rechazados debe igualar el total. El desglose por prioridad se propone como extensión sin ruta aprobada. Faltan límites geográficos, fuente de zonas y tratamiento de puntos fuera del área.

## 18. Seguridad y privacidad

- RN-035 Excluir secretos, claves privadas de almacenamiento y datos personales innecesarios de respuestas y registros. No publicar imágenes. Evitar rostros, documentos y placas visibles. Quitar metadatos no anonimiza el contenido.
- RN-036 Exigir permisos también en operaciones concurrentes. No aceptar identificadores de actor enviados por el cliente. Devolver errores controlados sin detalles del proveedor ni de PostgreSQL.

## 19. Casos de error y escenarios funcionales

Ejercicios de escritorio con datos ficticios. A y B son ciudadanos distintos, F y G funcionarios activos y M administrador. Los códigos son resultados esperados, sujetos a confirmar para operaciones futuras. No se ejecutaron solicitudes HTTP en SC-008. Sin autenticación se espera 401.

| Entrada o acción simulada | Resultado esperado | HTTP |
|---|---|---|
| B lee el reporte de A | Acceso denegado | 403 |
| B edita el pendiente de A | Sin cambios | 403 |
| A edita su caso en in_review | Conflicto de estado | 409 |
| M intenta pending → resolved | Sin salto ni historial nuevo | 409 |
| F asignado resuelve sin fotos en in_progress | Sigue en atención | 409 |
| F intenta resolver con solo una initial | Falta resolution | 409 |
| F rechaza con tres espacios como motivo | Solicitar justificación | 400 |
| M asigna a funcionario inactivo | Destinatario inválido | 400 |
| M asigna al ciudadano B | Rol inválido | 400 |
| F y G se autoasignan el mismo caso libre | Una asignación y una transición | 201 y 409 |
| M reasigna de F a G en in_progress | F inactivo en la asignación, G activo, mismo estado | 201 |
| F consulta fotos después de perder la asignación | Sin acceso | 403 |
| M cambia prioridad en closed | Se conserva el cierre | 409 |
| A envía reporterId de B al crear | Campo prohibido | 400 |
| B adjunta initial al caso de A | Sin subida | 403 |
| B intenta marcar como leído un aviso de A | Denegar y conservar lectura | 403 |
| B solicita su bandeja con avisos de A existentes | Solo recibe los propios | 200 |
| A adjunta 6 MiB | Sin almacenamiento | 413 |
| F resuelve con una resolution válida y asignación activa en in_progress | Estado e historial confirmados | 200 |

## 20. Decisiones pendientes de aprobación

1. Acordar con producto y arquitectura la matriz, alcance del funcionario, autoasignación, cierre y manejo de asignaciones tras resolver.
2. Confirmar foto inicial opcional, cupos, revisión humana de prioridades y áreas simuladas. Definir cómo mostrar sugerencias sin crear una entidad institucional.
3. Acordar alcance geográfico, zonas, fecha de referencia de indicadores y desglose por prioridad.
4. Precisar con datos y API la prevención de avisos duplicados, conflictos de reasignación y códigos de error. Revisar con el equipo los escenarios antes de aprobar SC-019.
