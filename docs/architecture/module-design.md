
# SafeCity — Diseño de módulos

## 1. Objetivo

Definir la organización interna del backend de SafeCity, estableciendo responsabilidades, límites, dependencias y convenciones de desarrollo para todos los integrantes del equipo.

Este documento complementa la arquitectura general definida en `architecture.md`.

## 2. Estructura general del backend

```text
backend/
├── src/
│   ├── common/
│   │   ├── decorators/
│   │   ├── filters/
│   │   ├── guards/
│   │   ├── interceptors/
│   │   └── pipes/
│   ├── config/
│   │   ├── schemas/
│   │   ├── validators/
│   │   └── configuration.ts
│   ├── database/
│   │   ├── migrations/
│   │   └── seeds/
│   ├── modules/
│   │   ├── auth/
│   │   ├── users/
│   │   ├── reports/
│   │   ├── categories/
│   │   ├── evidence/
│   │   ├── notifications/
│   │   └── statistics/
│   ├── app.controller.ts
│   ├── app.service.ts
│   ├── app.module.ts
│   └── main.ts
├── package.json
└── README.md
```

La estructura representa el diseño objetivo del backend.

Las carpetas se crearán según las necesidades reales de cada módulo durante su implementación.

## 3. Estructura interna de un módulo

Se utilizará el módulo Reports como referencia para los módulos con reglas de negocio complejas.

```text
reports/
├── domain/
│   ├── entities/
│   │   └── report.entity.ts
│   ├── enums/
│   │   ├── report-status.enum.ts
│   │   └── report-priority.enum.ts
│   ├── value-objects/
│   │   └── coordinates.vo.ts
│   └── errors/
├── application/
│   ├── use-cases/
│   │   ├── create-report.use-case.ts
│   │   ├── get-report.use-case.ts
│   │   ├── list-reports.use-case.ts
│   │   ├── update-report.use-case.ts
│   │   └── change-report-status.use-case.ts
│   └── ports/
│       └── report-repository.port.ts
├── infrastructure/
│   └── persistence/
│       ├── entities/
│       │   └── report.orm-entity.ts
│       ├── mappers/
│       │   └── report.mapper.ts
│       └── repositories/
│           └── typeorm-report.repository.ts
├── presentation/
│   ├── controllers/
│   │   └── reports.controller.ts
│   └── dto/
│       ├── create-report.dto.ts
│       ├── update-report.dto.ts
│       ├── change-report-status.dto.ts
│       └── report-response.dto.ts
└── reports.module.ts
```

Los módulos sencillos podrán utilizar una estructura reducida siempre que respeten la separación de responsabilidades y la dirección de las dependencias.

## 4. Responsabilidades por capa

| Capa | Responsabilidad | Restricciones |
|---|---|---|
| Domain | Entidades y reglas de negocio | No depende de NestJS ni TypeORM |
| Application | Casos de uso y contratos | No accede directamente a la base de datos |
| Infrastructure | Adaptadores y persistencia | No define las reglas del negocio |
| Presentation | HTTP, DTOs y controladores | No ejecuta consultas directas a PostgreSQL |

El archivo `module.ts` se encargará de componer las dependencias mediante los mecanismos de NestJS.

## 5. Módulo Auth

### Responsabilidad

Gestionar el registro y autenticación de los usuarios.

### Capacidades

- Registro de ciudadanos.
- Inicio de sesión.
- Validación de credenciales.
- Generación y validación de JWT.
- Hash seguro de contraseñas.

### Casos de uso

- RegisterUser
- LoginUser

### Reglas

- El registro público únicamente permite ciudadanos.
- No se permite seleccionar roles privilegiados durante el registro.
- Las contraseñas nunca se almacenan en texto plano.
- El acceso requiere una cuenta activa.

### Dependencias

- Users.

### Issue relacionada

SC-016 — Implementar autenticación y autorización.

## 6. Módulo Users

### Responsabilidad

Gestionar los usuarios, sus perfiles y roles.

### Capacidades

- Consultar perfil.
- Consultar usuarios autorizados para asignación.
- Gestionar el estado de las cuentas cuando corresponda.
- Proporcionar información de identidad al módulo Auth.

### Entidades de dominio

- User.
- Role.

### Roles propuestos

- citizen.
- operator.
- admin.

Los permisos definitivos deberán validarse con la issue SC-008.

### Issue relacionada

SC-016 — Implementar autenticación y autorización.

## 7. Módulo Reports

### Responsabilidad

Gestionar el ciclo de vida de los reportes ciudadanos.

### Capacidades

- Crear reportes.
- Consultar reportes propios.
- Consultar reportes según permisos.
- Editar reportes en estados autorizados.
- Clasificar y priorizar reportes.
- Asignar responsables.
- Gestionar cambios de estado.
- Registrar historial de cambios.

### Entidades de dominio

- Report.
- ReportAssignment.
- ReportStatusHistory.

### Estados propuestos

- pending.
- in_review.
- assigned.
- in_progress.
- resolved.
- rejected.
- closed.

### Prioridades propuestas

- low.
- medium.
- high.
- critical.

### Reglas

- El ciudadano debe estar autenticado para crear reportes.
- El propietario se obtiene de la identidad autenticada.
- Todo reporte comienza en estado pending.
- Los cambios de estado deben cumplir las transiciones permitidas.
- El rechazo requiere justificación.
- La resolución requiere evidencia válida.
- Los cambios relevantes deben quedar registrados en el historial.

### Dependencias

- Users.
- Categories.
- Contrato público de Evidence para verificar evidencias.

### Issues relacionadas

- SC-017 — Implementar categorías y creación de reportes.
- SC-019 — Implementar gestión de estados, prioridad y asignación.

## 8. Módulo Categories

### Responsabilidad

Proporcionar el catálogo de categorías de problemas urbanos.

### Categorías iniciales propuestas

- potholes: huecos.
- road_damage: daños en vías.
- street_lighting: luminarias dañadas.
- waste: acumulación de basuras.

### Capacidades

- Consultar categorías activas.
- Gestionar categorías mediante permisos administrativos.
- Proporcionar información para la validación y clasificación de reportes.

### Entidad de dominio

- Category.

### Issue relacionada

SC-017 — Implementar categorías y creación de reportes.

## 9. Módulo Evidence

### Responsabilidad

Gestionar las fotografías asociadas a los reportes.

### Capacidades

- Cargar imágenes.
- Validar tipo y tamaño de archivo.
- Asociar evidencias a reportes.
- Consultar fotografías según permisos.
- Gestionar referencias al almacenamiento.

### Entidad de dominio

- ReportEvidence.

### Tipos de evidencia

- initial.
- resolution.

### Puertos propuestos

- EvidenceRepository.
- FileStorage.

### Reglas

- Las fotografías deben asociarse a reportes existentes.
- La carga requiere autenticación y autorización.
- Las evidencias de resolución requieren permisos de gestión.
- Las credenciales del almacenamiento permanecen en el servidor.
- PostgreSQL almacena metadatos y referencias, no los archivos binarios.

### Dependencias

- Contrato público de Reports para verificar existencia y permisos.

La integración bidireccional entre Reports y Evidence deberá resolverse mediante contratos de aplicación o composición externa, evitando dependencias circulares entre módulos NestJS.

### Issue relacionada

SC-018 — Integrar evidencias fotográficas.

## 10. Módulo Notifications

### Responsabilidad

Informar a los ciudadanos sobre cambios relevantes de sus reportes.

### Capacidades

- Generar notificaciones internas.
- Consultar notificaciones propias.
- Marcar notificaciones como leídas.

### Entidad de dominio

- Notification.

### Reglas

- Cada notificación pertenece a un usuario.
- Los usuarios no pueden consultar notificaciones ajenas.
- La resolución de un reporte debe generar una notificación.
- No se incorporará correo electrónico o SMS como dependencia obligatoria del MVP.

### Comunicación

El módulo podrá consumir eventos internos emitidos después de cambios de estado confirmados.

### Issue relacionada

SC-020 — Implementar notificaciones internas e indicadores.

## 11. Módulo Statistics

### Responsabilidad

Generar indicadores para el panel administrativo.

### Capacidades

- Consultar cantidad total de reportes.
- Agrupar reportes por estado.
- Agrupar reportes por categoría.
- Agrupar reportes por zona.
- Consultar indicadores de resolución.

### Reglas

- El acceso depende de los permisos establecidos.
- Las estadísticas deben utilizar información persistida.
- No se expondrán datos personales innecesarios.
- El criterio de agrupación por zonas deberá acordarse con el equipo.

### Diseño

Este módulo será principalmente de lectura y podrá utilizar puertos de consulta y adaptadores especializados sin crear entidades de dominio artificiales.

### Issue relacionada

SC-020 — Implementar notificaciones internas e indicadores.

## 12. Comunicación funcional entre módulos

```mermaid
flowchart TD
    Auth --> Users
    Reports --> Users
    Reports --> Categories
    Reports <-->|Contratos públicos| Evidence
    Reports -.->|Eventos de estado| Notifications
    Statistics -->|Consultas de lectura| Reports
    Statistics -->|Consultas de lectura| Categories
```

El diagrama representa colaboraciones funcionales, no imports directos entre módulos NestJS.

Cada módulo debe mantener sus detalles internos encapsulados.

## 13. Abstracción de repositorios

Los casos de uso dependerán de contratos definidos en Application.

Las implementaciones concretas residirán en Infrastructure.

Ejemplo conceptual:

```typescript
export interface ReportRepository {
  save(report: Report): Promise<Report>;
  findById(id: string): Promise<Report | null>;
}

export const REPORT_REPOSITORY = Symbol('REPORT_REPOSITORY');
```

El contrato y su token se ubicarán en Application y no dependerán de TypeORM.

El adaptador TypeORM implementará el contrato y se registrará mediante un provider en `ReportsModule`.

Como las interfaces de TypeScript no existen en tiempo de ejecución, NestJS utilizará tokens explícitos para resolver estas dependencias.

## 14. Convenciones de código

| Elemento | Convención | Ejemplo |
|---|---|---|
| Carpetas | kebab-case | use-cases |
| Archivos | kebab-case | create-report.use-case.ts |
| Clases | PascalCase | CreateReportUseCase |
| Métodos | camelCase | findById |
| Variables | camelCase | reportId |
| Constantes | UPPER_SNAKE_CASE | REPORT_REPOSITORY |
| Tablas SQL | snake_case | report_status_history |
| Campos JSON | camelCase | createdAt |

El código fuente utilizará nombres técnicos en inglés.

Las importaciones relativas respetarán la configuración ESM y NodeNext del proyecto.

## 15. Aplicación de SOLID

- SRP: cada clase tendrá una responsabilidad principal.
- OCP: se podrán incorporar adaptadores sin modificar innecesariamente los casos de uso.
- LSP: las implementaciones respetarán los contratos establecidos.
- ISP: las interfaces estarán enfocadas en las operaciones necesarias.
- DIP: los casos de uso dependerán de abstracciones y no de implementaciones concretas.

## 16. Restricciones de desarrollo

- No acceder directamente a PostgreSQL desde los controladores.
- No utilizar decoradores TypeORM en las entidades de dominio.
- No exponer entidades de persistencia directamente en respuestas HTTP.
- No duplicar reglas de negocio entre módulos.
- No incluir credenciales en el código fuente.
- No crear dependencias circulares.
- No crear abstracciones sin una necesidad real.
- No modificar contratos acordados sin coordinación con el equipo.

## 17. Validación

Antes de integrar un módulo se deberá verificar:

- Compilación exitosa.
- Lint sin errores.
- Cumplimiento de sus reglas de negocio.
- Validación de entradas.
- Control de roles y propiedad.
- Consistencia de los contratos REST.
- Pruebas funcionales y de integración aplicables.
- Revisión del código por otro integrante.

## 18. Estado

Diseño propuesto para el Sprint 1.

Los estados, permisos, entidades y relaciones deberán contrastarse con SC-008 y SC-010 antes de comenzar su implementación definitiva.
