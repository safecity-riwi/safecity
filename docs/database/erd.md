# Modelo Entidad-Relación (ERD) — SafeCity (SC-010)

Este documento define el modelo relacional propuesto para el MVP de **SafeCity** en PostgreSQL, alineado con la historia **SC-010**.

> **Nota de trazabilidad:** Al momento de redactar este documento, las historias `SC-006`, `SC-007`, `SC-008` y `SC-009` no se encuentran publicadas en el repositorio, y el uso de **TypeORM** figura como previsto pendiente de confirmación documental. Por ello, este diseño diferencia explícitamente entre **requisitos confirmados** en el repositorio (`README.md`, `.env.example`, `CONTRIBUTING.md`) y **propuestas/supuestos** sujetos a validación del equipo.

---

## 1. Requisitos confirmados vs. supuestos del modelo

### Confirmados en el repositorio
- **Dominio:** Plataforma ciudadana para reportar incidentes de infraestructura urbana con fotografías y ubicación, y hacer seguimiento de su resolución (`README.md`).
- **Actores:** Ciudadanos y operadores municipales simulados para el MVP académico (`README.md`).
- **Base de datos:** PostgreSQL (`.env.example`, `README.md`).
- **Autenticación prevista:** Variable `JWT_SECRET` presente en `.env.example`.

### Propuestas y supuestos del modelo
- **[SUPUESTO] Identificadores UUID:** Se adopta `UUID` (`gen_random_uuid()` en PostgreSQL 13+) como clave primaria estándar en todas las tablas para evitar enumeración de recursos en la API REST y facilitar la integración con NestJS/TypeORM.
- **[SUPUESTO] Coordenadas simples:** Se utilizan columnas `latitude` y `longitude` (`NUMERIC(9,6)`) con restricciones `CHECK` en lugar de `PostGIS`, al no existir evidencia en el repositorio de consultas espaciales complejas en el MVP.
- **[SUPUESTO] Evidencias en almacenamiento externo:** Las fotografías se almacenan fuera de PostgreSQL (objeto/CDN) y la base de datos persiste únicamente metadatos y la referencia (`storage_key` / `file_url`).
- **[PROPUESTA] Ciclo de vida de reportes:** Estados propuestos: `pending`, `in_review`, `assigned`, `in_progress`, `resolved`, `rejected`, `closed`.
- **[PROPUESTA] Exclusión de tablas no justificadas en el MVP:** No se incluyen `responsible_entities` (los operadores municipales son simulados en el MVP) ni `notifications` (el seguimiento se cubre mediante `reports.current_status` y `report_status_history`).

---

## 2. Diagrama Entidad-Relación (Mermaid)

```mermaid
erDiagram
    roles {
        uuid id PK
        varchar code UK
        varchar name
        text description
        boolean is_active
        timestamptz created_at
        timestamptz updated_at
    }

    users {
        uuid id PK
        uuid role_id FK
        varchar email
        varchar password_hash
        varchar full_name
        varchar phone
        boolean is_active
        timestamptz created_at
        timestamptz updated_at
        timestamptz deleted_at
    }

    categories {
        uuid id PK
        varchar code UK
        varchar name UK
        text description
        boolean is_active
        timestamptz created_at
        timestamptz updated_at
    }

    reports {
        uuid id PK
        varchar tracking_code UK
        uuid reporter_id FK
        uuid category_id FK
        varchar title
        text description
        varchar current_status
        varchar priority
        numeric latitude
        numeric longitude
        varchar address_reference
        timestamptz created_at
        timestamptz updated_at
        timestamptz deleted_at
    }

    report_evidences {
        uuid id PK
        uuid report_id FK
        uuid uploaded_by_id FK
        varchar file_url
        varchar storage_key UK
        varchar mime_type
        integer file_size_bytes
        varchar evidence_type
        timestamptz created_at
    }

    report_assignments {
        uuid id PK
        uuid report_id FK
        uuid operator_id FK
        uuid assigned_by_id FK
        boolean is_active
        text notes
        timestamptz assigned_at
        timestamptz unassigned_at
    }

    report_status_history {
        uuid id PK
        uuid report_id FK
        uuid changed_by_id FK
        varchar previous_status
        varchar new_status
        text comment
        timestamptz created_at
    }

    roles ||--o{ users : "clasifica"
    users ||--o{ reports : "registra (reporter_id)"
    categories ||--o{ reports : "categoriza"
    reports ||--o{ report_evidences : "adjunta"
    users ||--o{ report_evidences : "carga (uploaded_by_id)"
    reports ||--o{ report_assignments : "tiene historial de"
    users ||--o{ report_assignments : "atiende (operator_id)"
    users ||--o{ report_assignments : "asigna (assigned_by_id)"
    reports ||--o{ report_status_history : "registra transiciones"
    users ||--o{ report_status_history : "ejecuta cambio (changed_by_id)"
```

---

## 3. Explicación de entidades y relaciones

| Relación | Cardinalidad | Descripción funcional |
| :--- | :--- | :--- |
| `roles` → `users` | `1 : N` (`1` a `0..*`) | Cada usuario pertenece a un único rol en el MVP (`citizen`, `operator`, `admin`). Un rol puede estar asignado a cero o muchos usuarios. |
| `users` → `reports` | `1 : N` (`1` a `0..*`) | Un ciudadano (`reporter_id`) puede registrar cero o muchos reportes. Todo reporte pertenece obligatoriamente a un usuario creador. |
| `categories` → `reports` | `1 : N` (`1` a `0..*`) | Cada reporte pertenece a una única categoría de infraestructura urbana (ej. alumbrado, bacheo, drenaje). |
| `reports` → `report_evidences` | `1 : N` (`1` a `0..*`) | Un reporte puede tener cero o múltiples evidencias fotográficas (iniciales del ciudadano o de resolución del operador). |
| `users` → `report_evidences` | `1 : N` (`1` a `0..*`) | Registra qué usuario subió cada evidencia fotográfica (`uploaded_by_id`). |
| `reports` → `report_assignments` | `1 : N` (`1` a `0..*`) | Modela el historial de asignaciones de operadores a un reporte. Un índice único parcial garantiza máximo una asignación activa por reporte. |
| `users` → `report_assignments` (`operator_id`) | `1 : N` (`1` a `0..*`) | Un usuario con rol de operador puede recibir cero o múltiples asignaciones de reportes a lo largo del tiempo. |
| `users` → `report_assignments` (`assigned_by_id`) | `1 : N` (`1` a `0..*`) | Registra qué usuario (administrador u operador) realizó la asignación. |
| `reports` → `report_status_history` | `1 : N` (`1` a `0..*`) | Bitácora inmutable de todos los cambios de estado de un reporte desde su creación hasta su cierre. |
| `users` → `report_status_history` | `1 : N` (`1` a `0..*`) | Identifica al usuario que ejecutó cada transición de estado (`changed_by_id`). |

---

## 4. Restricciones e integridad referencial relevantes

1. **Integridad de claves primarias y únicas:**
   - Todas las tablas usan `id UUID PRIMARY KEY DEFAULT gen_random_uuid()`.
   - Claves naturales únicas globales: `roles.code`, `categories.code`, `categories.name`, `reports.tracking_code`, `report_evidences.storage_key`.
   - Unicidad condicional en `users.email`: índice único parcial `CREATE UNIQUE INDEX uq_users_email_active ON users (LOWER(email)) WHERE deleted_at IS NULL;` para evitar colisiones insensibles a mayúsculas y permitir coherencia con el borrado lógico (`deleted_at`).
2. **Integridad referencial (`ON DELETE` / `ON UPDATE`):**
   - `ON UPDATE CASCADE` en todas las claves foráneas.
   - `ON DELETE RESTRICT` en **todas** las claves foráneas (`roles`, `users`, `categories` y `reports` hacia `report_evidences`, `report_assignments` y `report_status_history`) para impedir a nivel de motor la eliminación física accidental de reportes o usuarios con trazabilidad histórica. En operación normal se utiliza borrado lógico (`deleted_at`).
3. **Reglas de dominio (`CHECK`):**
   - Coordenadas válidas: `latitude BETWEEN -90 AND 90`, `longitude BETWEEN -180 AND 180`.
   - Tamaño de archivo positivo: `report_evidences.file_size_bytes > 0`.
   - Estados válidos en `reports.current_status`, `report_status_history.previous_status` y `report_status_history.new_status`.
   - Prioridades válidas en `reports.priority` (`low`, `medium`, `high`, `critical`).
   - Tipos de evidencia válidos en `report_evidences.evidence_type` (`initial`, `resolution`).
   - Consistencia temporal en asignaciones: `unassigned_at IS NULL OR unassigned_at >= assigned_at`, y coherencia con `is_active` (`(is_active = TRUE AND unassigned_at IS NULL) OR (is_active = FALSE AND unassigned_at IS NOT NULL)`).
4. **Unicidad de asignación activa:**
   - Índice único parcial en PostgreSQL: `CREATE UNIQUE INDEX uq_report_assignments_active_report ON report_assignments (report_id) WHERE is_active = TRUE;`.
5. **Estrategia de eliminación:**
   - **Borrado lógico (`deleted_at`)** en `users` y `reports` para conservar integridad histórica y auditoría.
   - **Desactivación (`is_active = FALSE`)** en catálogos (`roles`, `categories`).
   - **Inmutabilidad** en `report_status_history` y `report_assignments` (no se eliminan registros en flujo normal).
