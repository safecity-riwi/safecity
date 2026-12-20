
# ADR-003 — Utilizar PostgreSQL y TypeORM

## Estado

Propuesto, pendiente de revisión del equipo.

## Contexto

SafeCity necesita persistir usuarios, roles, categorías, reportes, asignaciones, evidencias, historial de estados y notificaciones.

Estas entidades presentan relaciones que requieren integridad referencial, restricciones y operaciones transaccionales.

## Alternativas consideradas

### MongoDB

- Flexibilidad del esquema.
- Modelo orientado a documentos.
- Menor ajuste directo al modelo relacional planteado.

### PostgreSQL con SQL directo

- Control detallado de las consultas.
- Acceso directo a las funcionalidades del motor.
- Mayor trabajo manual de mapeo y persistencia.

### PostgreSQL con TypeORM

- Integración con el backend NestJS.
- Mapeo entre objetos y registros relacionales.
- Soporte para relaciones, transacciones y migraciones.
- Necesidad de controlar las consultas generadas por el ORM.

## Decisión

Utilizar PostgreSQL como motor de base de datos y TypeORM como mecanismo de persistencia.

TypeORM se mantendrá dentro de Infrastructure mediante adaptadores de repositorios.

Las entidades de persistencia estarán separadas de las entidades de dominio.

El esquema será gestionado mediante migraciones versionadas.

No se utilizará synchronize: true en producción.

## Decisiones complementarias

- Utilizar claves primarias UUID como propuesta inicial.
- Mantener las fechas en UTC.
- Aplicar convenciones SQL snake_case.
- Utilizar transacciones en cambios de estado y asignaciones.
- Mantener restricciones de integridad en PostgreSQL.
- Almacenar las fotografías fuera de PostgreSQL.
- Persistir los metadatos y referencias de las fotografías.

Para el MVP se propone almacenar latitud y longitud mediante columnas numéricas.

PostGIS se considerará posteriormente si aparecen requisitos espaciales que lo justifiquen.

## Consecuencias positivas

- Integridad referencial.
- Persistencia consistente.
- Facilidad para consultar información relacionada.
- Control del esquema mediante migraciones.
- Integración con el stack definido.

## Consecuencias negativas

- Necesidad de gestionar migraciones.
- Posibles problemas de rendimiento por consultas ineficientes.
- Requerimiento de administrar la infraestructura PostgreSQL.

## Validación

Coordinar entidades, relaciones, restricciones y tipos de datos con SC-010.

Verificar la conexión, migraciones y persistencia durante SC-015.

## Referencias internas

- SC-010 — Diseñar modelo relacional.
- SC-015 — Configurar PostgreSQL, Docker y migraciones.
- docs/architecture/architecture.md
