# Diccionario de Datos — SafeCity (SC-010)

Este documento describe en detalle las tablas, columnas, tipos de datos PostgreSQL, restricciones, índices recomendados, justificación de normalización hasta Tercera Forma Normal (3FN) y decisiones pendientes para el MVP de **SafeCity**.

> **Nota sobre convenciones y estado documental:**
> - Todas las tablas y columnas siguen `snake_case` en inglés, estándar recomendado para PostgreSQL y compatible con el mapeo de TypeORM (sujeto a confirmación documental).
> - Las marcas de tiempo utilizan `TIMESTAMPTZ` (UTC).
> - Los elementos marcados como **[PROPUESTA]** o **[SUPUESTO]** requieren validación del equipo al no estar definidos en `SC-006`, `SC-007`, `SC-008` o `SC-009` dentro del repositorio.

---

## 1. Decisiones transversales de diseño

| Aspecto | Decisión adoptada | Estado | Justificación |
| :--- | :--- | :--- | :--- |
| **Motor de BD** | PostgreSQL | Confirmado | Definido en `README.md` y `.env.example`. |
| **ORM** | TypeORM | Propuesta / Pendiente | Previsto en el stack; pendiente de ADR o inicialización de `backend/`. |
| **Identificadores (PK)** | `UUID` (`gen_random_uuid()`) | Supuesto | Evita enumeración de IDs en APIs públicas, soporta generación distribuida y se integra de forma nativa con PostgreSQL 13+ y TypeORM. |
| **Geolocalización** | `latitude` / `longitude` (`NUMERIC(9,6)`) | Supuesto | Precisión submétrica suficiente para reportes urbanos (~0.11 m) sin requerir la extensión `PostGIS` en el MVP. |
| **Fotografías** | Almacenamiento externo + URL/clave | Supuesto | Evita inflar PostgreSQL con datos binarios (`BYTEA`) y facilita servir imágenes vía CDN/object storage. |
| **Eliminación** | Soft delete (`deleted_at`) en `users` y `reports`; `is_active` en catálogos | Supuesto | Preserva la integridad referencial y la trazabilidad histórica de reportes y auditoría. |

---

## 2. Descripción funcional y diccionario por tabla

### 2.1. `roles`

**Descripción funcional:** Catálogo de roles de acceso del sistema para diferenciar ciudadanos, operadores municipales simulados y administradores.

| Columna | Tipo PostgreSQL | Nulabilidad | Valor por defecto | Claves / Restricciones | Descripción funcional |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `UUID` | `NOT NULL` | `gen_random_uuid()` | `PK` | Identificador único del rol. |
| `code` | `VARCHAR(50)` | `NOT NULL` | — | `UNIQUE`, `CHECK (code <> '')` | Código técnico inmutable del rol (ej. `citizen`, `operator`, `admin`). **[PROPUESTA]** |
| `name` | `VARCHAR(100)` | `NOT NULL` | — | `CHECK (name <> '')` | Nombre legible del rol para interfaz y administración. |
| `description` | `TEXT` | `NULL` | `NULL` | — | Descripción del alcance y permisos del rol. |
| `is_active` | `BOOLEAN` | `NOT NULL` | `TRUE` | — | Indica si el rol está habilitado para nuevas asignaciones. |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `NOW()` | — | Fecha y hora de creación del registro (UTC). |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL` | `NOW()` | — | Fecha y hora de última actualización (UTC). |

**Índices recomendados:**
- `PK`: `roles_pkey` sobre `(id)` — acceso directo por clave primaria y joins desde `users.role_id`.
- `UNIQUE`: `uq_roles_code` sobre `(code)` — garantiza unicidad de códigos de rol y acelera búsquedas por código (`citizen`, `operator`, `admin`).

---

### 2.2. `users`

**Descripción funcional:** Almacena las cuentas de ciudadanos que registran reportes y de operadores/administradores que gestionan su resolución.

| Columna | Tipo PostgreSQL | Nulabilidad | Valor por defecto | Claves / Restricciones | Descripción funcional |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `UUID` | `NOT NULL` | `gen_random_uuid()` | `PK` | Identificador único del usuario. |
| `role_id` | `UUID` | `NOT NULL` | — | `FK` → `roles(id)` (`ON UPDATE CASCADE ON DELETE RESTRICT`) | Rol asignado al usuario en el MVP. |
| `email` | `VARCHAR(255)` | `NOT NULL` | — | `CHECK (position('@' in email) > 1 AND email = LOWER(email))` | Correo electrónico único entre cuentas activas (normalizado a minúsculas) utilizado para autenticación y contacto. |
| `password_hash` | `VARCHAR(255)` | `NOT NULL` | — | `CHECK (password_hash <> '')` | Hash seguro de la contraseña (ej. bcrypt/argon2). |
| `full_name` | `VARCHAR(150)` | `NOT NULL` | — | `CHECK (full_name <> '')` | Nombre completo del ciudadano u operador. |
| `phone` | `VARCHAR(30)` | `NULL` | `NULL` | — | Teléfono de contacto opcional. **[SUPUESTO]** |
| `is_active` | `BOOLEAN` | `NOT NULL` | `TRUE` | — | Indica si la cuenta puede iniciar sesión. |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `NOW()` | — | Fecha y hora de registro del usuario (UTC). |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL` | `NOW()` | — | Fecha y hora de última modificación (UTC). |
| `deleted_at` | `TIMESTAMPTZ` | `NULL` | `NULL` | — | Marca de borrado lógico; `NULL` si el registro está vigente. |

**Índices recomendados:**
- `PK`: `users_pkey` sobre `(id)` — acceso directo por clave primaria y joins desde reportes, evidencias, asignaciones e historial.
- `UNIQUE` parcial: `uq_users_email_active` sobre `(LOWER(email)) WHERE deleted_at IS NULL` — garantiza unicidad insensible a mayúsculas entre usuarios activos, acelera el login por correo y es coherente con el borrado lógico (`deleted_at`).
- `INDEX`: `idx_users_role_id` sobre `(role_id) WHERE deleted_at IS NULL` — acelera el listado de usuarios activos por rol (ej. obtener operadores disponibles para asignación).

---

### 2.3. `categories`

**Descripción funcional:** Catálogo de categorías de incidentes de infraestructura urbana (ej. alumbrado público, baches, fugas de agua, señalización).

| Columna | Tipo PostgreSQL | Nulabilidad | Valor por defecto | Claves / Restricciones | Descripción funcional |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `UUID` | `NOT NULL` | `gen_random_uuid()` | `PK` | Identificador único de la categoría. |
| `code` | `VARCHAR(50)` | `NOT NULL` | — | `UNIQUE`, `CHECK (code <> '')` | Código técnico estable para filtros e integraciones (ej. `pothole`, `lighting`). **[PROPUESTA]** |
| `name` | `VARCHAR(100)` | `NOT NULL` | — | `UNIQUE`, `CHECK (name <> '')` | Nombre visible de la categoría en la interfaz. |
| `description` | `TEXT` | `NULL` | `NULL` | — | Descripción guía para ayudar al ciudadano a clasificar el reporte. |
| `is_active` | `BOOLEAN` | `NOT NULL` | `TRUE` | — | Permite retirar categorías sin afectar reportes históricos. |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `NOW()` | — | Fecha y hora de creación (UTC). |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL` | `NOW()` | — | Fecha y hora de última actualización (UTC). |

**Índices recomendados:**
- `PK`: `categories_pkey` sobre `(id)` — acceso directo por clave primaria y joins desde `reports.category_id`.
- `UNIQUE`: `uq_categories_code` sobre `(code)` — garantiza unicidad del código técnico y acelera filtros por categoría.
- `UNIQUE`: `uq_categories_name` sobre `(name)` — evita nombres duplicados en el catálogo visible.
- `INDEX`: `idx_categories_is_active` sobre `(is_active)` — optimiza la carga del catálogo de categorías activas en el formulario de creación de reportes.

---

### 2.4. `reports`

**Descripción funcional:** Entidad central del sistema que representa cada reporte ciudadano de incidente urbano con su descripción, categoría, ubicación geográfica y estado actual.

| Columna | Tipo PostgreSQL | Nulabilidad | Valor por defecto | Claves / Restricciones | Descripción funcional |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `UUID` | `NOT NULL` | `gen_random_uuid()` | `PK` | Identificador único interno del reporte. |
| `tracking_code` | `VARCHAR(20)` | `NOT NULL` | — | `UNIQUE`, `CHECK (tracking_code <> '')` | Código legible de seguimiento para el ciudadano (ej. `SC-2026-00001`). **[PROPUESTA]** |
| `reporter_id` | `UUID` | `NOT NULL` | — | `FK` → `users(id)` (`ON UPDATE CASCADE ON DELETE RESTRICT`) | Usuario ciudadano que registró el reporte. |
| `category_id` | `UUID` | `NOT NULL` | — | `FK` → `categories(id)` (`ON UPDATE CASCADE ON DELETE RESTRICT`) | Categoría del problema urbano reportado. |
| `title` | `VARCHAR(150)` | `NOT NULL` | — | `CHECK (title <> '')` | Resumen corto del incidente. |
| `description` | `TEXT` | `NOT NULL` | — | `CHECK (description <> '')` | Descripción detallada del problema reportado. |
| `current_status` | `VARCHAR(30)` | `NOT NULL` | `'pending'` | `CHECK (current_status IN ('pending', 'in_review', 'assigned', 'in_progress', 'resolved', 'rejected', 'closed'))` | Estado actual del reporte, sincronizado transaccionalmente con `report_status_history`. **[PROPUESTA]** |
| `priority` | `VARCHAR(20)` | `NOT NULL` | `'medium'` | `CHECK (priority IN ('low', 'medium', 'high', 'critical'))` | Nivel de prioridad operativa del incidente. **[PROPUESTA]** |
| `latitude` | `NUMERIC(9,6)` | `NOT NULL` | — | `CHECK (latitude BETWEEN -90 AND 90)` | Latitud geográfica en grados decimales (WGS84). |
| `longitude` | `NUMERIC(9,6)` | `NOT NULL` | — | `CHECK (longitude BETWEEN -180 AND 180)` | Longitud geográfica en grados decimales (WGS84). |
| `address_reference` | `VARCHAR(255)` | `NULL` | `NULL` | — | Dirección textual o punto de referencia cercano al incidente. |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `NOW()` | — | Fecha y hora de creación del reporte (UTC). |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL` | `NOW()` | — | Fecha y hora de última modificación (UTC). |
| `deleted_at` | `TIMESTAMPTZ` | `NULL` | `NULL` | — | Marca de borrado lógico; `NULL` si el reporte está activo. |

**Índices recomendados:**
- `PK`: `reports_pkey` sobre `(id)` — acceso directo por clave primaria y joins desde tablas hijas.
- `UNIQUE`: `uq_reports_tracking_code` sobre `(tracking_code)` — garantiza unicidad del código ciudadano y optimiza la consulta de seguimiento por código.
- `INDEX`: `idx_reports_reporter_id` sobre `(reporter_id) WHERE deleted_at IS NULL` — acelera la vista "Mis reportes" de cada ciudadano.
- `INDEX`: `idx_reports_category_id` sobre `(category_id) WHERE deleted_at IS NULL` — optimiza filtros por categoría en listados y métricas.
- `INDEX`: `idx_reports_status_created_at` sobre `(current_status, created_at DESC) WHERE deleted_at IS NULL` — optimiza la bandeja operativa de reportes activos filtrados por estado y ordenados del más reciente al más antiguo.

---

### 2.5. `report_evidences`

**Descripción funcional:** Registra los metadatos y referencias a las fotografías adjuntas a un reporte, tanto las iniciales del ciudadano como las de evidencia de resolución cargadas por el operador.

| Columna | Tipo PostgreSQL | Nulabilidad | Valor por defecto | Claves / Restricciones | Descripción funcional |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `UUID` | `NOT NULL` | `gen_random_uuid()` | `PK` | Identificador único de la evidencia. |
| `report_id` | `UUID` | `NOT NULL` | — | `FK` → `reports(id)` (`ON UPDATE CASCADE ON DELETE RESTRICT`) | Reporte al que pertenece la fotografía. |
| `uploaded_by_id` | `UUID` | `NOT NULL` | — | `FK` → `users(id)` (`ON UPDATE CASCADE ON DELETE RESTRICT`) | Usuario (ciudadano u operador) que subió la imagen. |
| `file_url` | `VARCHAR(500)` | `NOT NULL` | — | `CHECK (file_url <> '')` | URL pública o firmada de acceso al recurso en almacenamiento externo. |
| `storage_key` | `VARCHAR(255)` | `NOT NULL` | — | `UNIQUE`, `CHECK (storage_key <> '')` | Clave/ruta interna única del objeto en el proveedor de almacenamiento (ej. S3/bucket). |
| `mime_type` | `VARCHAR(100)` | `NOT NULL` | — | `CHECK (mime_type IN ('image/jpeg', 'image/png', 'image/webp'))` | Tipo MIME validado de la fotografía. **[PROPUESTA]** |
| `file_size_bytes` | `INTEGER` | `NOT NULL` | — | `CHECK (file_size_bytes > 0)` | Tamaño del archivo en bytes. |
| `evidence_type` | `VARCHAR(30)` | `NOT NULL` | `'initial'` | `CHECK (evidence_type IN ('initial', 'resolution'))` | Clasifica si la foto corresponde al reporte inicial o a la resolución. **[PROPUESTA]** |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `NOW()` | — | Fecha y hora de carga de la evidencia (UTC). |

**Índices recomendados:**
- `PK`: `report_evidences_pkey` sobre `(id)` — acceso directo por clave primaria.
- `UNIQUE`: `uq_report_evidences_storage_key` sobre `(storage_key)` — impide que dos evidencias apunten al mismo objeto físico en el almacenamiento externo.
- `INDEX`: `idx_report_evidences_report_id` sobre `(report_id)` — acelera la carga de fotografías al consultar el detalle de un reporte.
- `INDEX`: `idx_report_evidences_uploaded_by_id` sobre `(uploaded_by_id)` — facilita auditoría de cargas por usuario.

---

### 2.6. `report_assignments`

**Descripción funcional:** Modela la asignación de operadores municipales a un reporte, conservando el historial de reasignaciones y garantizando como máximo una asignación activa simultánea por reporte.

| Columna | Tipo PostgreSQL | Nulabilidad | Valor por defecto | Claves / Restricciones | Descripción funcional |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `UUID` | `NOT NULL` | `gen_random_uuid()` | `PK` | Identificador único del registro de asignación. |
| `report_id` | `UUID` | `NOT NULL` | — | `FK` → `reports(id)` (`ON UPDATE CASCADE ON DELETE RESTRICT`) | Reporte asignado. |
| `operator_id` | `UUID` | `NOT NULL` | — | `FK` → `users(id)` (`ON UPDATE CASCADE ON DELETE RESTRICT`) | Usuario con rol de operador asignado al caso. |
| `assigned_by_id` | `UUID` | `NOT NULL` | — | `FK` → `users(id)` (`ON UPDATE CASCADE ON DELETE RESTRICT`) | Usuario que ejecutó la asignación. |
| `is_active` | `BOOLEAN` | `NOT NULL` | `TRUE` | `CHECK ((is_active = TRUE AND unassigned_at IS NULL) OR (is_active = FALSE AND unassigned_at IS NOT NULL))` | Indica si es la asignación vigente del reporte. |
| `notes` | `TEXT` | `NULL` | `NULL` | — | Observaciones operativas sobre la asignación o reasignación. |
| `assigned_at` | `TIMESTAMPTZ` | `NOT NULL` | `NOW()` | — | Fecha y hora en que inició la asignación (UTC). |
| `unassigned_at` | `TIMESTAMPTZ` | `NULL` | `NULL` | `CHECK (unassigned_at IS NULL OR unassigned_at >= assigned_at)` | Fecha y hora de cierre o reasignación; `NULL` mientras esté activa. |

**Índices recomendados:**
- `PK`: `report_assignments_pkey` sobre `(id)` — acceso directo por clave primaria.
- `UNIQUE` parcial: `uq_report_assignments_active_report` sobre `(report_id) WHERE is_active = TRUE` — garantiza como máximo un operador activo simultáneo por reporte.
- `INDEX`: `idx_report_assignments_operator_active` sobre `(operator_id) WHERE is_active = TRUE` — optimiza la bandeja de "Mis casos asignados" para cada operador.
- `INDEX`: `idx_report_assignments_report_id` sobre `(report_id)` — acelera la consulta del historial completo de asignaciones de un reporte.

---

### 2.7. `report_status_history`

**Descripción funcional:** Bitácora inmutable de auditoría que registra cada transición de estado de un reporte, quién la realizó y el comentario asociado.

| Columna | Tipo PostgreSQL | Nulabilidad | Valor por defecto | Claves / Restricciones | Descripción funcional |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `UUID` | `NOT NULL` | `gen_random_uuid()` | `PK` | Identificador único del evento de historial. |
| `report_id` | `UUID` | `NOT NULL` | — | `FK` → `reports(id)` (`ON UPDATE CASCADE ON DELETE RESTRICT`) | Reporte cuyo estado cambió. |
| `changed_by_id` | `UUID` | `NOT NULL` | — | `FK` → `users(id)` (`ON UPDATE CASCADE ON DELETE RESTRICT`) | Usuario que realizó la transición de estado. |
| `previous_status` | `VARCHAR(30)` | `NULL` | `NULL` | `CHECK (previous_status IS NULL OR previous_status IN ('pending', 'in_review', 'assigned', 'in_progress', 'resolved', 'rejected', 'closed'))` | Estado anterior del reporte; `NULL` en el evento inicial de creación. **[PROPUESTA]** |
| `new_status` | `VARCHAR(30)` | `NOT NULL` | — | `CHECK (new_status IN ('pending', 'in_review', 'assigned', 'in_progress', 'resolved', 'rejected', 'closed'))` | Nuevo estado asignado al reporte. **[PROPUESTA]** |
| `comment` | `TEXT` | `NULL` | `NULL` | — | Justificación o nota visible/operativa del cambio de estado. |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `NOW()` | — | Fecha y hora exacta de la transición (UTC). |

**Índices recomendados:**
- `PK`: `report_status_history_pkey` sobre `(id)` — acceso directo por clave primaria.
- `INDEX`: `idx_report_status_history_report_created` sobre `(report_id, created_at ASC)` — optimiza la línea de tiempo cronológica de estados en el detalle del reporte.
- `INDEX`: `idx_report_status_history_changed_by` sobre `(changed_by_id)` — facilita auditoría de cambios realizados por un operador o usuario.

---

## 3. Justificación de normalización hasta 3FN

1. **Primera Forma Normal (1FN):**
   - Todos los atributos son atómicos y no existen grupos repetitivos ni arreglos dentro de una misma columna.
   - Las múltiples fotografías de un reporte se separan en `report_evidences`.
   - Las múltiples transiciones de estado y asignaciones se modelan en `report_status_history` y `report_assignments`, respectivamente.
2. **Segunda Forma Normal (2FN):**
   - Todas las tablas poseen una clave primaria simple (`id UUID`), por lo que no existen dependencias funcionales parciales respecto a claves compuestas.
   - Cada atributo no clave depende completamente del identificador único de su tabla.
3. **Tercera Forma Normal (3FN):**
   - Se eliminan dependencias transitivas separando los catálogos `roles` y `categories` en tablas propias referenciadas por clave foránea (`role_id`, `category_id`). De este modo, si cambia el nombre o descripción de un rol o una categoría, no se actualizan múltiples filas en `users` o `reports`.
   - Los datos de asignación (`operator_id`, `assigned_by_id`, `assigned_at`, `unassigned_at`) no se incrustan en `reports`, evitando dependencias transitivas y nulos repetidos cuando un reporte cambia de operador.
   - **Desnormalización controlada y justificada:** `reports.current_status` replica el último `new_status` de `report_status_history` para permitir listados, conteos y filtros rápidos en el MVP sin subconsultas o *window functions* en cada lectura. Debe actualizarse siempre dentro de la misma transacción que inserta el registro en `report_status_history`.

---

## 4. Decisiones pendientes de validación del equipo

1. **Confirmación de TypeORM:** Validar mediante ADR si el backend NestJS utilizará TypeORM (previsto) u otro ORM/query builder antes de implementar entidades y migraciones.
2. **Catálogo definitivo de estados y transiciones (`SC-006`–`SC-009`):** Confirmar si los estados propuestos (`pending`, `in_review`, `assigned`, `in_progress`, `resolved`, `rejected`, `closed`) y prioridades (`low`, `medium`, `high`, `critical`) coinciden con las historias funcionales.
3. **Política de unicidad de `users.email` con borrado lógico:** Confirmar el índice único parcial `uq_users_email_active` (`WHERE deleted_at IS NULL`) para permitir reutilizar correos tras baja lógica, o definir si `email` debe permanecer bloqueado globalmente incluso tras `deleted_at`.
4. **Multiplicidad de roles:** Confirmar si en el MVP cada usuario tiene exactamente un rol (`users.role_id`, `1:N`) o si se requiere soporte multi-rol (`user_roles`, `M:N`).
5. **Validación de rol en asignaciones:** Definir en la capa de aplicación (o mediante trigger/regla de dominio) que `report_assignments.operator_id` corresponda únicamente a usuarios con rol `operator`.
6. **Límites de evidencias fotográficas:** Confirmar obligatoriedad mínima de foto al crear un reporte (regla de aplicación) y límites de cantidad/tamaño por reporte.
7. **Entidades responsables y notificaciones:** Confirmar que `responsible_entities` y `notifications` quedan fuera del alcance del MVP; en caso contrario, incorporarlas antes de congelar las migraciones iniciales.
8. **Registro anónimo vs. autenticado:** Confirmar que todo reporte requiere un usuario autenticado (`reporter_id NOT NULL`), consistente con `JWT_SECRET` en `.env.example`.
