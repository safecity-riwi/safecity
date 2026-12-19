
# ADR-001 — Adoptar una arquitectura de monolito modular

## Estado

Propuesto, pendiente de revisión del equipo.

## Contexto

SafeCity es un MVP académico desarrollado por cinco integrantes con conocimientos principalmente en Node.js y Java.

El proyecto requiere implementar autenticación, gestión de reportes, evidencias fotográficas, notificaciones e indicadores dentro de un tiempo limitado.

Se necesita una arquitectura mantenible que permita el desarrollo colaborativo sin introducir complejidad operativa innecesaria.

## Alternativas consideradas

### Monolito tradicional

- Facilidad de implementación inicial.
- Infraestructura sencilla.
- Riesgo de acoplamiento si no se establecen límites internos.

### Microservicios

- Despliegue independiente de servicios.
- Escalabilidad individual.
- Mayor complejidad de infraestructura, comunicación y mantenimiento.

### Monolito modular

- Una única aplicación desplegable.
- Separación funcional mediante módulos.
- Menor complejidad operativa.
- Posibilidad de evolucionar hacia servicios independientes cuando exista una necesidad real.

## Decisión

Adoptar un monolito modular utilizando NestJS y TypeScript como único backend del MVP.

La aplicación se organizará en los módulos Auth, Users, Reports, Categories, Evidence, Notifications y Statistics.

Los compañeros con conocimientos en Java aplicarán sus habilidades de programación orientada a objetos, SOLID, modelado de datos y lógica de negocio dentro del stack acordado.

No se incorporará Spring Boot ni una arquitectura de microservicios durante el MVP.

## Consecuencias positivas

- Menor complejidad de despliegue.
- Facilidad de integración entre módulos.
- Desarrollo colaborativo mediante responsabilidades definidas.
- Menor esfuerzo de infraestructura.
- Mayor facilidad para depurar el sistema.

## Consecuencias negativas

- Los módulos comparten el proceso de ejecución.
- El backend se despliega como una sola unidad.
- Se requiere disciplina para evitar dependencias circulares y acoplamiento interno.

## Validación

Revisar los límites de los módulos y sus contratos antes de implementar las funcionalidades.

## Referencias internas

- SC-009 — Diseñar arquitectura y contratos REST.
- docs/architecture/architecture.md
- docs/architecture/module-design.md
