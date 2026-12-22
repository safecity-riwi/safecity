
# SafeCity — Arquitectura del sistema

## 1. Información general

| Campo | Descripción |
|---|---|
| Proyecto | SafeCity |
| Tipo de aplicación | Plataforma web de reportes ciudadanos |
| Arquitectura | Monolito modular con Clean Architecture |
| Backend | NestJS y TypeScript |
| Frontend | React y Vite |
| Base de datos | PostgreSQL |
| Issue | SC-009 — Diseñar arquitectura y contratos REST |
| Versión | 1.0 |
| Estado | Propuesto, pendiente de revisión del equipo |

## 2. Propósito

SafeCity es una plataforma que permite a los ciudadanos reportar problemas de infraestructura urbana, adjuntar evidencias fotográficas, registrar su ubicación geográfica y realizar seguimiento al estado de sus reportes.

La plataforma proporciona un panel administrativo para que los funcionarios simulados puedan gestionar, clasificar, asignar y resolver los reportes registrados.

SafeCity corresponde a un MVP académico y no constituye un servicio oficial de emergencias ni una integración confirmada con entidades gubernamentales.

## 3. Objetivos arquitectónicos

- Mantener una separación clara de responsabilidades.
- Facilitar el trabajo colaborativo entre los integrantes.
- Reducir el acoplamiento entre módulos.
- Proteger las reglas de negocio de dependencias externas.
- Facilitar el mantenimiento y la evolución del sistema.
- Garantizar la seguridad y consistencia de los datos.
- Permitir una integración clara entre frontend y backend.
- Evitar complejidad arquitectónica innecesaria.

## 4. Stack tecnológico

| Tecnología | Responsabilidad |
|---|---|
| Node.js | Entorno de ejecución del backend |
| NestJS | Framework backend |
| TypeScript | Lenguaje de desarrollo backend |
| React | Interfaces de usuario |
| Vite | Herramienta de desarrollo frontend |
| PostgreSQL | Persistencia relacional |
| TypeORM | Adaptador de persistencia y migraciones |
| JWT | Autenticación |
| Swagger / OpenAPI | Documentación y contratos REST |
| Zod | Validación de variables de entorno |
| Docker Compose | Infraestructura local |
| GitHub Actions | Integración continua |
| GitHub Projects | Gestión del proyecto |

El proveedor de almacenamiento de fotografías, el servicio de mapas y la infraestructura de producción requieren evaluación y aprobación del equipo.

## 5. Estilo arquitectónico

SafeCity utilizará un monolito modular construido con NestJS.

El backend será una única aplicación desplegable, organizada internamente en módulos independientes que representan capacidades del negocio.

Cada módulo tendrá responsabilidades definidas y establecerá límites claros para comunicarse con otros módulos.

Se adopta este enfoque debido al tamaño del equipo, el alcance del MVP y la necesidad de reducir la complejidad de infraestructura.

No se utilizarán microservicios ni un segundo backend en Java durante el MVP.

## 6. Diagrama de contexto

```mermaid
flowchart LR
    C["Ciudadano"] -->|Registra y consulta reportes| SC["SafeCity"]
    F["Funcionario simulado"] -->|Gestiona y resuelve reportes| SC
    SC -->|Almacena y recupera fotografías| S["Servicio de almacenamiento"]
    SC -->|Consulta información cartográfica| M["Servicio de mapas"]
```

## 7. Diagrama de contenedores

```mermaid
flowchart TD
    C["Ciudadano"]
    F["Funcionario simulado"]

    C --> FE
    F --> FE

    subgraph SafeCity
        FE["Frontend Web - React"]
        BE["REST API - NestJS"]
        DB[("PostgreSQL")]

        FE -->|HTTP y JSON| BE
        BE -->|TypeORM| DB
    end

    BE --> STORAGE["Almacenamiento de fotografías"]
    FE --> MAPS["Servicio de mapas"]
```

La interfaz web será responsive y se comunicará con el backend mediante una API REST.

El frontend no tendrá acceso directo a la base de datos.

## 8. Clean Architecture

Los módulos de negocio podrán organizarse en cuatro capas.

### 8.1. Domain

Contiene las reglas fundamentales del negocio.

Responsabilidades:

- Entidades de dominio.
- Objetos de valor.
- Invariantes y reglas de negocio.
- Errores de dominio.

Esta capa no dependerá de NestJS, TypeORM, HTTP ni servicios externos.

### 8.2. Application

Coordina las operaciones del negocio.

Responsabilidades:

- Casos de uso.
- Puertos e interfaces.
- Orquestación de operaciones.
- Políticas de autorización relacionadas con el negocio.

### 8.3. Infrastructure

Implementa los mecanismos técnicos requeridos por los casos de uso.

Responsabilidades:

- Adaptadores de repositorios.
- Entidades de persistencia TypeORM.
- Mapeadores.
- Acceso a PostgreSQL.
- Integración con almacenamiento de fotografías.

### 8.4. Presentation

Representa el punto de entrada de las solicitudes.

Responsabilidades:

- Controladores REST.
- DTOs HTTP.
- Validación de entradas.
- Guards y autorización de rutas.
- Transformación de respuestas.

## 9. Regla de dependencias

```mermaid
flowchart TD
    P["Presentation"]
    A["Application"]
    D["Domain"]
    I["Infrastructure"]

    P --> A
    A --> D
    I --> A
    I --> D
```

Las dependencias del código deben orientarse hacia las capas internas.

La capa Application declara los puertos que necesita y la capa Infrastructure proporciona sus implementaciones.

NestJS realizará la composición e inyección de dependencias mediante los módulos y providers correspondientes.

El dominio no dependerá de los detalles de persistencia.

## 10. Módulos funcionales

| Módulo | Responsabilidad |
|---|---|
| Auth | Registro, autenticación y generación de tokens |
| Users | Usuarios, roles y perfiles |
| Reports | Reportes, estados, prioridades y asignaciones |
| Categories | Clasificación de problemas urbanos |
| Evidence | Gestión de evidencias fotográficas |
| Notifications | Avisos internos asociados a cambios relevantes |
| Statistics | Indicadores por estado, categoría y zona |

Los módulos evitarán acceder directamente a los repositorios internos de otros módulos.

La comunicación se realizará mediante contratos públicos, servicios de aplicación o eventos internos cuando resulte necesario.

## 11. Flujo de una solicitud

```mermaid
sequenceDiagram
    actor C as Ciudadano
    participant F as Frontend
    participant P as ReportsController
    participant A as CreateReportUseCase
    participant D as Report
    participant R as RepositoryAdapter
    participant DB as PostgreSQL

    C->>F: Completa formulario
    F->>P: POST /api/v1/reports
    P->>P: Autenticación y validación
    P->>A: Ejecutar caso de uso
    A->>D: Crear reporte según reglas de negocio
    A->>R: Persistir reporte
    R->>DB: Guardar información
    DB-->>R: Registro persistido
    R-->>A: Reporte creado
    A-->>P: Resultado
    P-->>F: HTTP 201 Created
    F-->>C: Confirmación del reporte
```

El flujo de fotografía se gestionará mediante el contrato de evidencias correspondiente.

## 12. Seguridad

El sistema contemplará:

- Autenticación mediante JWT.
- Almacenamiento de contraseñas mediante hash seguro.
- Autorización basada en roles y propiedad de recursos.
- Validación de datos de entrada.
- Validación de formato y tamaño de fotografías.
- Configuración restrictiva de CORS.
- Protección de variables de entorno.
- Uso de HTTPS en producción.
- Prevención de exposición de información personal.
- Limitación de solicitudes en endpoints sensibles.

Los permisos serán verificados desde el backend.

Las restricciones visuales del frontend no reemplazan las validaciones de autorización.

## 13. Persistencia y consistencia

PostgreSQL será la fuente principal de persistencia.

TypeORM se utilizará dentro de la capa Infrastructure.

El esquema de base de datos se gestionará mediante migraciones versionadas.

Los cambios de estado de un reporte y su correspondiente historial deberán persistirse de manera transaccional.

Las fotografías se almacenarán fuera de la base de datos. PostgreSQL conservará sus metadatos y referencias.

El modelo de datos definitivo deberá coordinarse con la issue SC-010, incluyendo entidades responsables, notificaciones y el criterio de agrupación por zonas.

## 14. Estándares de la API

- Prefijo global: `/api/v1`.
- Comunicación mediante HTTP y JSON.
- Convenciones REST.
- Identificadores UUID como propuesta de integración.
- Códigos HTTP según el resultado de cada operación.
- Fechas en formato ISO 8601.
- Paginación y filtros en colecciones.
- Manejo centralizado de excepciones.
- Documentación mediante OpenAPI.
- Endpoint de disponibilidad: `GET /api/v1/health`.
- Documentación Swagger: `/docs` en desarrollo.

Los contratos detallados se definirán en `api-contracts.md` y `openapi.yaml`.

## 15. Calidad y mantenimiento

El desarrollo deberá aplicar:

- Principios SOLID.
- Separación de responsabilidades.
- Convenciones de nombres consistentes.
- Validación mediante lint y compilación.
- Revisiones de código mediante Pull Requests.
- Validaciones funcionales y pruebas de integración aplicables.
- Documentación de decisiones arquitectónicas mediante ADR.

Se evitará incorporar dependencias, abstracciones o patrones que no aporten valor al MVP.

## 16. Decisiones pendientes

- Validación de las reglas de negocio de SC-008.
- Revisión del modelo relacional de SC-010.
- Selección del proveedor de almacenamiento.
- Selección del servicio de mapas.
- Definición de zonas geográficas.
- Validación de contratos con el equipo frontend.
- Selección de infraestructura de despliegue.

## 17. Documentos relacionados

- [Diseño de módulos](module-design.md)
- [Contratos REST](api-contracts.md)
- [Especificación OpenAPI](openapi.yaml)
- [ADR 001 — Monolito modular](../adr/001-modular-monolith.md)
- [ADR 002 — Clean Architecture](../adr/002-clean-architecture.md)
- [ADR 003 — Persistencia](../adr/003-database-persistence.md)
- [ADR 004 — Autenticación y autorización](../adr/004-authentication-authorization.md)
