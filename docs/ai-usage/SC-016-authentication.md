# SC-016 — Uso de inteligencia artificial

## Objetivo

Proteger las consultas de usuarios de SafeCity y aplicar los permisos definidos en el ADR-004 y el contrato OpenAPI.

## Actividades realizadas

Con asistencia de Codex se revisaron el registro y el login existentes, se implementaron las rutas protegidas y se ejecutaron comprobaciones HTTP locales.

- En `common` se crearon los tipos RoleCode y AuthenticatedUser, los decoradores CurrentUser y Roles y los guards JwtAuthGuard y RolesGuard.
- En `auth` se añadió JwtStrategy y se registró junto con Passport en AuthModule.
- En `users` se añadieron ListActiveOperatorsUseCase, UsersController y los DTO UserProfileResponseDto y OperatorResponseDto. UsersModule conecta el caso de uso con USER_REPOSITORY.
- Se actualizó la guía de Swagger en el README del backend.

## Decisiones técnicas

El registro público asigna citizen. El login genera un JWT. JwtAuthGuard activa Passport, que extrae el Bearer y verifica HS256, firma y vigencia. JwtStrategy exige un identificador UUID y expiración, consulta el usuario con su rol y comprueba que ambos estén activos. TypeORM excluye las bajas lógicas. El perfil de la solicitud contiene únicamente id, fullName, email y role.

RolesGuard lee los permisos del método o controlador. Sin una restricción adicional, cualquier usuario autenticado puede consultar su perfil mediante CurrentUser. El listado requiere operator o admin y reutiliza findActiveOperators. Los guards se aplican en UsersController y UsersModule conserva su independencia de AuthModule.

## Validaciones realizadas

Codex ejecutó format, build y lint desde el backend sin errores. Se probó NestJS por HTTP con una clave efímera y tablas temporales de PostgreSQL en una sola conexión.

| Comprobación | Resultado |
| --- | --- |
| GET /health, POST /auth/register y POST /auth/login sin token | 200, 201 y 200 |
| Registro con rol enviado por el cliente | 400 |
| GET /users/me con JWT válido | 200 y solo los cuatro campos del perfil |
| Token ausente, inválido, expirado, firmado con HS384, con sub inválido o usuario inexistente | 401 en el perfil |
| Usuario inactivo, eliminado o con rol inactivo | 401 |
| GET /users/operators sin token | 401 |
| Mismo token tras cambiar de citizen a operator y luego a admin | 403, 200 y 200 en el listado |
| Operadores inactivos, eliminados o con rol inactivo | Excluidos del listado, que solo devuelve id y fullName |
| Swagger | /docs disponible y esquema Bearer asociado a ambas consultas en /docs-json |

## Limitaciones

Queda pendiente la comprobación visual de los candados y del botón Authorize en el navegador. Las pruebas fueron funcionales y temporales. La propiedad de reportes se validará en sus futuros casos de uso.
