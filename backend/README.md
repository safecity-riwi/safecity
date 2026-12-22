# SafeCity API

Backend de SafeCity, plataforma de reportes ciudadanos para Barranquilla desarrollada como proyecto integrador de Riwi.

## Tecnologías

- Node.js 24.
- NestJS 12.
- TypeScript.
- PostgreSQL 16.
- TypeORM.
- Docker Compose.
- Zod.
- Argon2id.
- Swagger / OpenAPI.
- Oxlint y Prettier.

## Instalación

Clona el repositorio y ubícate en la rama develop cuando los cambios estén integrados.

```powershell
git clone https://github.com/safecity-riwi/safecity.git
cd safecity
git switch develop
```

Desde la raíz, crear el archivo de configuración local:

```powershell
if (!(Test-Path .env)) {
    Copy-Item .env.example .env
}
```

Completar DATABASE_PASSWORD con una contraseña local y, si se utilizarán los usuarios de demostración, SEED_DEMO_PASSWORD.

Nunca publicar las credenciales ni versionar el archivo `.env`.

Iniciar PostgreSQL:

```powershell
docker compose --env-file .env -f infrastructure/compose.yaml up -d
```

Instalar las dependencias y ejecutar las migraciones:

```powershell
cd backend
npm ci
npm run migration:run
```

Opcionalmente, cargar los datos de demostración:

```powershell
npm run seed
```

Iniciar el servidor:

```powershell
npm run start:dev
```

## Variables de entorno

| Variable | Descripción |
|---|---|
| NODE_ENV | Entorno de ejecución |
| APP_NAME | Nombre de la aplicación |
| PORT | Puerto HTTP |
| API_PREFIX | Prefijo de la API |
| CORS_ORIGIN | Origen autorizado |
| DATABASE_HOST | Host de PostgreSQL |
| DATABASE_PORT | Puerto de PostgreSQL |
| DATABASE_NAME | Nombre de la base de datos |
| DATABASE_USER | Usuario de PostgreSQL |
| DATABASE_PASSWORD | Contraseña de PostgreSQL |
| JWT_SECRET | Clave secreta del servidor para firmar y verificar JWT con HS256 |
| JWT_EXPIRES_IN | Duración del token en segundos (3600 por defecto) |
| SEED_DEMO_PASSWORD | Contraseña local de demostración |

Las variables de aplicación y base de datos se validan mediante Zod. La contraseña de demostración se valida al ejecutar el seeder.

### Evidencias fotográficas (SC-018)

Para iniciar la API, configura en el `.env` de la raíz `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY` y `CLOUDINARY_API_SECRET` con valores de tu entorno de desarrollo. Nunca los subas a Git ni los envíes al frontend. Migraciones y semillas usan el esquema de configuración de base de datos y no requieren Cloudinary.

El tamaño máximo es `EVIDENCE_MAX_FILE_SIZE_MB=5` y el cupo provisional es `EVIDENCE_MAX_PER_TYPE=3`. Para despliegues define `API_PUBLIC_ORIGIN` con el origen HTTPS público de la API sin ruta ni barra final. En local se usa localhost y el puerto configurado.

Consulta la [guía de SC-018](../docs/ai-usage/SC-018-photo-evidence.md) antes de probar en Swagger. Una carga manual consume almacenamiento real. Usa imágenes sintéticas sin datos personales.

## Scripts disponibles

| Comando | Responsabilidad |
|---|---|
| npm run start:dev | Iniciar modo desarrollo |
| npm run build | Compilar TypeScript |
| npm run lint | Analizar el código |
| npm run format | Formatear código |
| npm run migration:run | Aplicar migraciones |
| npm run migration:revert | Revertir la última migración |
| npm run migration:show | Consultar migraciones |
| npm run seed | Cargar datos de demostración |

Las migraciones se ejecutan manualmente. La sincronización automática de TypeORM está deshabilitada.

Las reversiones pueden eliminar tablas y datos. Deben probarse sobre una base de datos independiente.

## Modelo de base de datos

| Tabla | Responsabilidad |
|---|---|
| roles | Roles de acceso |
| users | Usuarios |
| categories | Categorías de incidentes |
| reports | Reportes ciudadanos |
| report_evidences | Referencias de fotografías |
| report_assignments | Asignaciones |
| report_status_history | Historial de estados |
| notifications | Notificaciones internas |
| migrations | Control de migraciones |

## Seeders

Los seeders generan tres roles, seis categorías y tres usuarios ficticios.

Los correos utilizados son admin@example.com, operator@example.com y citizen@example.com.

Las contraseñas se almacenan mediante Argon2id. Los usuarios de demostración solo pueden generarse en entornos development y test.

Ejecutar nuevamente el seeder no duplica ni sobrescribe los registros existentes.

## Arquitectura

```text
src/
├── common/
├── config/
├── infrastructure/
│   └── database/
│       ├── migrations/
│       ├── seeds/
│       ├── data-source.ts
│       └── database.module.ts
├── modules/
│   ├── auth/
│   ├── users/
│   ├── reports/
│   ├── categories/
│   ├── evidence/
│   ├── notifications/
│   └── statistics/
├── app.module.ts
└── main.ts
```

Se mantiene una arquitectura de monolito modular con separación de responsabilidades y Clean Architecture.

## URLs locales

- API: http://localhost:3000/api/v1
- Swagger: http://localhost:3000/docs
- Health: http://localhost:3000/api/v1/health

Swagger está deshabilitado en producción. El endpoint health verifica la disponibilidad del proceso HTTP, no realiza una consulta directa a PostgreSQL.

### Autenticación en Swagger

1. Usa `POST /api/v1/auth/register` con `fullName`, `email` y `password` para crear un ciudadano. El servidor asigna el rol.
2. Ejecuta `POST /api/v1/auth/login` con correo y contraseña.
3. En **Authorize**, pega solo el valor de `accessToken`. Swagger añade el prefijo Bearer.
4. Consulta `GET /api/v1/users/me` para ver tu perfil. En `GET /api/v1/users/operators` un ciudadano recibe 403 y los roles operator y admin reciben el listado de operadores activos.
5. Usa **Logout** en Authorize para retirar el token de Swagger. Ambas consultas deben responder 401 sin token.

## Manejo de errores

La aplicación utiliza un filtro global de excepciones para estandarizar las respuestas HTTP y evitar exponer detalles sensibles de errores internos.

## Validaciones

```powershell
npm run build
npm run lint
npm audit --omit=dev
npm run migration:show
```

Las pruebas funcionales incluyen la conexión a PostgreSQL, ejecución y reversión de migraciones sobre una base de datos de prueba, persistencia y carga repetida de datos iniciales.

Las pruebas unitarias no forman parte del alcance acordado de esta entrega.

## Convenciones

- Nombres técnicos en inglés.
- Principios SOLID y separación de responsabilidades.
- Importaciones compatibles con ESM y NodeNext.
- Conventional Commits.
- Ramas independientes y revisión mediante Pull Requests.

## Estado del proyecto

Configuración base del backend y persistencia implementadas mediante SC-013 y SC-015.

### Categorías y reportes en Swagger

Usa **Authorize** con el token de un ciudadano. Las rutas usan el prefijo `/api/v1`.

1. Consulta `GET /categories` y copia un UUID activo. Puedes verificarlo en `GET /categories/{id}`.
2. En `POST /reports`, sustituye el valor de `categoryId` por ese UUID.

```json
{
  "title": "Hueco en la carrera 43",
  "description": "Un hueco ocupa el carril derecho cerca de la intersección.",
  "categoryId": "00000000-0000-4000-8000-000000000001",
  "latitude": 10.9639,
  "longitude": -74.7964,
  "addressReference": "Frente al parque"
}
```

3. Guarda el `id` devuelto. Consulta `GET /reports/me?page=1&limit=20&status=pending`. También puedes filtrar por `categoryId`. La respuesta incluye `data` y `meta`. El límite máximo es 100.
4. Abre `GET /reports/{id}` como propietario, funcionario o administrador.
5. Como propietario, prueba `PATCH /reports/{id}` con `{"addressReference":"Frente a la entrada norte del parque"}`. Solo se admite mientras el estado sea `pending`.

Los datos inválidos y las categorías no disponibles al guardar producen 400. La falta de autenticación produce 401, el acceso denegado 403, un recurso inexistente 404 y un conflicto de estado 409.

### SC-019 · Gestión de reportes, fase 1

En Swagger (`/docs`), usa Authorize con una sesión vigente. Las rutas siguientes llevan el prefijo `/api/v1`.

- `GET /reports` lista los reportes vigentes para el administrador. Según la propuesta RN-006, el funcionario ve los pendientes, los que están en revisión y los que tienen una asignación activa a su nombre. El ciudadano recibe 403.
- `GET /reports/{id}/history` entrega un arreglo cronológico al propietario y al personal autorizado. El primer estado anterior es nulo. El ciudadano ve el comentario estándar de creación, el rechazo y la resolución. Los demás comentarios se ocultan con null. El detalle de SC-017 conserva sus permisos anteriores.

Prueba `GET /reports?page=1&limit=20&status=pending&priority=medium`. Puedes añadir `categoryId` con el UUID de una categoría. La página comienza en 1, el tamaño predeterminado es 20 y el máximo es 100. Los filtros se combinan y se aplican antes de contar. El orden es fecha de creación e identificador descendentes.

En Swagger usa por ejemplo `fromDate=2026-12-01T00:00:00-05:00` y `toDate=2026-12-22T23:59:59.999-05:00`. Ambos extremos son inclusivos sobre la fecha de creación. Se requieren fecha, hora con segundos y zona Z o desplazamiento explícito. Se admiten hasta tres decimales de segundo. Un intervalo invertido devuelve 400. No se acepta zona geográfica.

La respuesta de gestión añade `suggestedPriority` y `suggestedArea`. Un hueco puede tener prioridad vigente medium y sugerencia high para Obras Públicas. Una categoría desconocida conserva el valor vigente y muestra «Revisión manual». Estas consultas no cambian datos. Para ampliar, consulta el [registro de fase 1](../docs/ai-usage/SC-019-report-workflow.md).

### SC-019 · Prioridad y asignaciones, fase 2

En Swagger usa las operaciones de Reports con JWT. Para la primera asignación pasa el reporte de pending a in_review mediante el PATCH de estado.

1. En `PATCH /reports/{id}/priority` envía `{"priority":"high"}`. Elige low, medium, high o critical. En revisión pueden actuar el administrador y el funcionario autorizado. En assigned e in_progress solo el administrador o el funcionario asignado. Repetir el valor devuelve 200 y conserva updatedAt.
2. En `POST /reports/{id}/assignments` elige el ejemplo inicial. Sustituye operatorId por un UUID de funcionario activo. El administrador elige el destinatario y el funcionario solo puede elegirse a sí mismo. Omite expectedAssignmentId. Las notas opcionales son internas. La respuesta 201 contiene el id de la asignación. El reporte pasa a assigned.
3. Para reasignar en assigned o in_progress, usa el ejemplo de reasignación con sesión administrativa. Envía otro operatorId y el expectedAssignmentId de la fila vigente. Se obtiene del id anterior o de activeAssignmentId en GET /reports como administrador. Ante 409 consulta de nuevo el reporte y revisa el responsable antes de reintentar. La reasignación conserva el estado.

La validación de prioridad por estado y la ampliación para detectar solicitudes desactualizadas están pendientes de acuerdo del equipo. Consulta el [registro de fase 2](../docs/ai-usage/SC-019-report-workflow.md).

### SC-019 · Cambios de estado, fase 3

En Swagger, `PATCH /api/v1/reports/{id}/status` recibe por ejemplo `{"status":"in_review","comment":"Reporte recibido para revisión."}` y devuelve el reporte actualizado. Un funcionario autorizado o administrador puede iniciar revisión o rechazar desde revisión con motivo no vacío.

Para continuar, usa POST de asignaciones. El responsable o administrador inicia `in_progress`, adjunta una foto `resolution` mediante Evidence y solicita `resolved`. Solo el administrador pasa de resolved a closed. Ambos pasos comprueban los metadatos de evidencia del reporte. La asignación se desactiva al cerrar. No se puede reabrir un caso cerrado o rechazado.

Los textos de rechazo y resolución son públicos para el propietario. Reserva las notas internas para la asignación. Consulta la [matriz de transiciones](../docs/architecture/api-contracts.md) antes de probar.

### SC-020 · Avisos internos e indicadores

Antes de arrancar esta versión ejecuta `npm run migration:show` y `npm run migration:run` en backend sobre la base de desarrollo prevista. La migración NotificationHistory añade la referencia única al movimiento. Sin ella las transiciones y la primera asignación no podrán completarse.

1. En Swagger, cambia un reporte pendiente a in_review como funcionario o administrador. Como propietario, consulta `GET /notifications?page=1&limit=20&isRead=false` y `GET /notifications/unread-count`.
2. Usa el id del aviso en `PATCH /notifications/{id}/read` sin cuerpo. Repite y comprueba que readAt se conserva. Los avisos se generan al cambiar de estado, sin copiar comentarios ni notas internas.
3. Como administrador o funcionario, consulta `GET /statistics/summary`, `/statistics/by-status`, `/statistics/by-category` y `/statistics/by-zone`. Comparten el alcance de GET /reports y sus filtros de creación fromDate y toDate y de categoría categoryId. El único valor admitido de zone es `Sin clasificar`. Las rutas usan el prefijo `/api/v1`.

Consulta las [decisiones y verificaciones de SC-020](../docs/ai-usage/SC-020-notifications-metrics.md).
