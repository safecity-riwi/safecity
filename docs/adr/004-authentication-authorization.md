
# ADR-004 — Adoptar autenticación JWT y autorización por roles

## Estado

Propuesto, pendiente de revisión del equipo.

## Contexto

SafeCity requiere proteger la información de los ciudadanos y restringir las operaciones administrativas.

Los usuarios deben acceder únicamente a funcionalidades y recursos permitidos por su rol, propiedad y estado del reporte.

## Alternativas consideradas

### Autenticación basada en sesiones

- Facilita la invalidación inmediata de sesiones.
- Requiere gestionar el estado de las sesiones en el servidor.

### Autenticación mediante JWT

- Adecuada para la integración de una API REST con un frontend independiente.
- Permite transportar información de identidad mediante tokens firmados.
- Requiere controlar expiración, almacenamiento y revocación.

### Proveedor externo de identidad

- Reduce parte de la implementación de autenticación.
- Introduce dependencia de un proveedor externo.
- Puede incorporar costos o restricciones adicionales.

## Decisión

Utilizar autenticación basada en JWT y autorización mediante roles y propiedad de recursos.

Roles iniciales propuestos:

- citizen.
- operator.
- admin.

Las contraseñas deberán almacenarse mediante un algoritmo de hash seguro, como Argon2id o bcrypt, sujeto a la decisión de implementación.

Los tokens incluirán únicamente las declaraciones necesarias para identificar al usuario.

Las claves de firma se almacenarán mediante variables de entorno.

La API verificará la firma, expiración y demás condiciones configuradas para aceptar un token.

## Autorización

Las rutas protegidas utilizarán guards de autenticación y roles.

Los casos de uso verificarán las reglas de propiedad y permisos específicos del negocio.

El sistema deberá consultar el estado vigente del usuario cuando sea necesario para impedir el acceso de cuentas deshabilitadas.

## Restricciones

- El registro público asignará exclusivamente el rol citizen.
- El frontend no podrá otorgar privilegios.
- No se almacenarán contraseñas en texto plano.
- No se enviarán credenciales a los logs.
- La producción utilizará HTTPS.
- Se evitará almacenar tokens persistentes en localStorage como opción predeterminada.
- La estrategia definitiva de sesión del frontend deberá acordarse antes de implementar la autenticación.

## Consecuencias positivas

- Integración clara con una API REST.
- Separación entre autenticación y autorización.
- Control de acceso por roles y propiedad.
- Posibilidad de incorporar nuevos permisos.

## Consecuencias negativas

- Necesidad de controlar expiración de tokens.
- Riesgo de exposición si el almacenamiento del token es inseguro.
- Los JWT no ofrecen revocación inmediata por sí solos.
- Posibilidad de información desactualizada dentro de un token.

## Validación

Durante SC-016 se comprobarán:

- Registro válido.
- Credenciales incorrectas.
- Tokens inválidos y expirados.
- Acceso sin autenticación.
- Acceso con roles incorrectos.
- Acceso a recursos de otros usuarios.
- Intentos de elevación de privilegios.

## Referencias internas

- SC-008 — Definir reglas de negocio.
- SC-016 — Implementar autenticación y autorización.
- docs/architecture/api-contracts.md
