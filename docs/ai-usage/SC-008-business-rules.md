# SC-008 · Uso de inteligencia artificial

**Fecha** 22 de diciembre de 2026 · **Issue** [#4](https://github.com/safecity-riwi/safecity/issues/4) · **Herramienta** OpenAI Codex · **Responsable de revisión** equipo SafeCity.

## Objetivo

Relacionar reglas, historias y escenarios de error del MVP para preparar la revisión del equipo y el desarrollo de SC-019.

## Fuentes consultadas

- [README](../../README.md), [contribución](../../CONTRIBUTING.md), [arquitectura](../architecture/architecture.md), [módulos](../architecture/module-design.md), [contratos](../architecture/api-contracts.md), [OpenAPI](../architecture/openapi.yaml) y [ADR](../adr/).
- [Diccionario](../database/data-dictionary.md), [diagrama de datos](../database/erd.md), [módulos](../../backend/src/modules/), [migraciones](../../backend/src/infrastructure/database/migrations/) y [semillas](../../backend/src/infrastructure/database/seeds/).
- [Producto](../product/) y [requisitos](../requirements/) solo contenían archivos de reserva al iniciar. Se revisaron los [registros de IA](./), incluidos [SC-016](SC-016-authentication.md) y [SC-017](SC-017-reports.md).
- Issues [#2](https://github.com/safecity-riwi/safecity/issues/2), [#3](https://github.com/safecity-riwi/safecity/issues/3), [#4](https://github.com/safecity-riwi/safecity/issues/4), [#12](https://github.com/safecity-riwi/safecity/issues/12), [#13](https://github.com/safecity-riwi/safecity/issues/13), [#14](https://github.com/safecity-riwi/safecity/issues/14), [#15](https://github.com/safecity-riwi/safecity/issues/15), [#16](https://github.com/safecity-riwi/safecity/issues/16). Se consultó SC-018 mediante `origin/feature/SC-018-photo-evidence` en `26cd810` sin cambiar de rama. La referencia local de origin/develop solo contenía el módulo base de evidencias.

## Actividades y propuestas

Codex contrastó los DTO, permisos, estados, prioridades, índices y categorías. Redactó las [reglas](../requirements/business-rules.md) y las [historias](../requirements/user-stories.md) con trazabilidad. Propuso seis transiciones, autoasignación controlada, cierre administrativo, foto inicial opcional, áreas simuladas y prioridades revisables. La priorización MoSCoW queda sujeta a acuerdo.

## Diferencias detectadas

- El ERD propuso excluir notificaciones. La migración ya crea la tabla y #16 prevé implementar el comportamiento. Falta definir cómo identificar cada evento para evitar duplicados.
- El contrato deja pendiente el alcance del funcionario. SC-017 permite consultar el detalle por rol de gestión y SC-018 exige asignación para ver fotos como funcionario. La bandeja restringida es una propuesta.
- La creación actual establece medium. Las recomendaciones por categoría de #15 se aplican durante revisión humana. No existe tabla de áreas responsables.
- El contrato condiciona la evidencia inicial del personal a permisos específicos. SC-018 solo permite initial al ciudadano propietario pendiente. La resolución sí admite administrador sin asignación personal.
- OpenAPI requiere operatorId en la asignación. Para autoasignación debe coincidir con el funcionario autenticado. El contrato contempla zonas sin modelo aprobado y no define un endpoint de agrupación por prioridad.

## Verificaciones y limitaciones

Se contrastaron los identificadores, las referencias, la cobertura de las historias, el diagrama, la matriz, los valores de PostgreSQL, los enlaces locales y el formato de los archivos nuevos. Los 19 escenarios son simulaciones de escritorio con resultados esperados. No se ejecutaron pruebas de API, interfaz, base de datos ni Cloudinary en esta issue. La revisión de Mermaid fue estructural, sin renderizado en GitHub.

## Validación humana pendiente

Revisar con producto los permisos y prioridades, con arquitectura las transiciones y con datos los conflictos simultáneos, la trazabilidad y las zonas. Recorrer los casos de error con el equipo y registrar los acuerdos antes de considerar cerrado el último criterio de #4.
