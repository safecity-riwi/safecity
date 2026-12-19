
# ADR-002 — Aplicar Clean Architecture

## Estado

Propuesto, pendiente de revisión del equipo.

## Contexto

SafeCity requiere implementar reglas de negocio relacionadas con permisos, propiedad de reportes, transiciones de estado, asignaciones y resolución de incidentes.

Acoplar estas reglas directamente a los controladores HTTP o a TypeORM dificultaría su mantenimiento y evolución.

## Alternativas consideradas

### Arquitectura tradicional Controller-Service-Repository

- Menor cantidad de archivos.
- Implementación inicial rápida.
- Posibilidad de acoplar las reglas de negocio a frameworks y mecanismos de persistencia.

### Clean Architecture

- Separación de responsabilidades.
- Independencia de las reglas de negocio.
- Mayor facilidad para sustituir componentes técnicos.
- Mayor cantidad de contratos y componentes.

## Decisión

Aplicar Clean Architecture de manera pragmática mediante cuatro capas:

- Domain.
- Application.
- Infrastructure.
- Presentation.

Las entidades del dominio no dependerán de NestJS, TypeORM ni HTTP.

Los casos de uso dependerán de contratos y abstracciones definidos en Application.

Infrastructure implementará los adaptadores correspondientes.

Presentation gestionará las entradas y salidas HTTP.

La composición de dependencias se realizará mediante los módulos y providers de NestJS.

## Consecuencias positivas

- Menor acoplamiento.
- Reglas de negocio reutilizables.
- Mejor organización del código.
- Mayor facilidad de mantenimiento.
- Facilidad para validar componentes y casos de uso.

## Consecuencias negativas

- Mayor cantidad de archivos en módulos complejos.
- Curva de aprendizaje para los integrantes.
- Posibilidad de sobreingeniería si se crean abstracciones innecesarias.

## Restricciones

No se crearán capas, interfaces o abstracciones sin una necesidad concreta.

Los módulos sencillos podrán utilizar estructuras reducidas, siempre que respeten la separación de responsabilidades.

Los controladores no accederán directamente a la base de datos.

## Validación

Revisar la dirección de las dependencias y verificar que el dominio no dependa de detalles técnicos.

## Referencias internas

- SC-009 — Diseñar arquitectura y contratos REST.
- SC-013 — Inicializar backend NestJS.
- docs/architecture/module-design.md
