# SC-015 — Uso de inteligencia artificial

**Fecha:** 21 de diciembre de 2026  
**Responsable:** Cesar Vega Morales  
**Herramienta:** ChatGPT

## Objetivo

Apoyar la configuración del entorno de persistencia de SafeCity mediante PostgreSQL, Docker Compose y TypeORM.

## Actividades realizadas

- Configuración de PostgreSQL 16 con Docker Compose.
- Variables de entorno y validaciones con Zod.
- Integración de TypeORM con NestJS.
- Configuración del DataSource.
- Implementación de tres migraciones.
- Incorporación de la tabla de notificaciones.
- Implementación de seeders de roles, categorías y usuarios ficticios.
- Almacenamiento de contraseñas mediante Argon2id.
- Revisión de dependencias y documentación técnica.

## Decisiones técnicas

Se utilizaron migraciones explícitas con SQL para conservar las restricciones, relaciones e índices establecidos en el diccionario de datos.

Se incorporó la tabla notifications para cubrir una funcionalidad prevista en la arquitectura. La actualización del modelo documental queda coordinada con el responsable del diseño de base de datos.

Se retiró @nestjs/mau por no ser necesario para el entorno actual y por introducir dependencias vulnerables.

## Validaciones realizadas por el desarrollador

| Validación | Resultado |
|---|---|
| Compilación de TypeScript | Correcto |
| Oxlint | 0 errores y advertencias |
| Conexión NestJS y PostgreSQL | Correcto |
| Ejecución de las tres migraciones | Correcto |
| Reversión en base de datos independiente | Correcto |
| Reconstrucción del esquema | Correcto |
| Tablas creadas | 9, incluida migrations |
| Seeders | 3 roles, 6 categorías y 3 usuarios |
| Ejecución repetida del seeder | Sin duplicados observados |
| Persistencia al recrear el contenedor | Correcto |
| Auditoría de producción | 0 vulnerabilidades detectadas |
| Auditoría completa | 2 advertencias de severidad baja |

## Limitaciones

Las advertencias restantes corresponden a una dependencia indirecta de NestJS CLI. No se aplicaron actualizaciones forzadas.

La autenticación, las reglas de negocio y el envío de notificaciones se implementarán posteriormente.

Las sugerencias de IA fueron revisadas y ejecutadas localmente por el desarrollador. No se publicaron credenciales ni datos personales.