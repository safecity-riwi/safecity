
# Registro de uso de IA — SC-009

## Información general

- Proyecto: SafeCity.
- Issue: SC-009 — Diseñar arquitectura y contratos REST.
- Herramienta utilizada: ChatGPT.
- Responsable del desarrollo y revisión: Cesar Vega Morales.

## Uso de inteligencia artificial

La inteligencia artificial se utilizó como herramienta de apoyo para:

- Diseño de la arquitectura del sistema.
- Organización de módulos y capas.
- Elaboración de diagramas Mermaid.
- Definición preliminar de contratos REST.
- Generación de la especificación OpenAPI.
- Documentación de decisiones arquitectónicas.
- Interpretación de resultados de validación.

## Validación realizada

Se utilizó Redocly CLI para validar la especificación OpenAPI.

Comando ejecutado:

```powershell
npx --yes @redocly/cli lint docs/architecture/openapi.yaml
```

Resultados:

| Validación | Errores | Advertencias |
|---|---:|---:|
| Inicial | 0 | 11 |
| Posterior a correcciones | 0 | 3 |

La especificación OpenAPI es válida.

Las advertencias restantes corresponden a:

- Licencia del proyecto pendiente de aprobación.
- Uso de localhost como servidor de desarrollo.
- Ausencia de respuestas 4XX en el endpoint público de disponibilidad.

## Limitaciones y revisión humana

Los contratos, permisos, estados y decisiones técnicas generados con apoyo de IA deberán revisarse con los integrantes del equipo.

La validación OpenAPI no certifica que los endpoints estén implementados ni que las reglas de negocio hayan sido aprobadas.

No se han ejecutado pruebas funcionales de endpoints porque esta issue corresponde al diseño arquitectónico.

## Decisiones pendientes

- Validación de reglas de negocio con SC-008.
- Coordinación del modelo relacional con SC-010.
- Revisión de contratos con frontend.
- Confirmación del formato de errores con SC-013.
- Aprobación mediante Pull Request.
