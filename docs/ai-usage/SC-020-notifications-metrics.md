# SC-020 · Notificaciones internas e indicadores

**22 de diciembre de 2026** · [Issue #16](https://github.com/safecity-riwi/safecity/issues/16) · OpenAI Codex

## Objetivo y uso de IA

Codex ayudó a revisar SC-019, RN-031 a RN-034, HU-013, HU-014, HU-025 y HU-031, los módulos, migraciones y contratos. Se implementaron siete operaciones de consulta y lectura en Notifications y Statistics, con modelos, casos de uso, adaptadores TypeORM, controladores y DTO. Se actualizaron el [README](../../backend/README.md), el [contrato](../architecture/api-contracts.md) y [OpenAPI](../architecture/openapi.yaml).

## Decisiones

- Reports entrega el mismo evento ReportStatusChanged de SC-019 al adaptador de avisos antes de confirmar, con el propietario del reporte bloqueado y el EntityManager de la transacción. La emisión en memoria posterior al commit se conserva. Persistir únicamente desde ese emisor dejaría una ventana de pérdida ante una caída del proceso.
- La migración reversible 1798000000000-NotificationHistory añade history_id con clave foránea única. Un movimiento corresponde a un único propietario. Los avisos anteriores admiten null. Repetir el movimiento conserva el aviso original. Al revertir la migración se mantienen las filas pero se pierde su vínculo de deduplicación.
- Si falla el aviso se revierte también el cambio y debe reintentarse la operación. No hay cola externa, reintento automático ni generación retroactiva. Los mensajes fijos evitan revelar notas internas. Una actualización condicional conserva la primera lectura.
- Statistics comparte la consulta de visibilidad de Reports. El resumen suma los conteos agrupados por estado en PostgreSQL. La distribución usa la categoría actual. No se unen colecciones de fotos ni historial. Sin modelo territorial se usa un único grupo Sin clasificar.

## Pruebas y límites

Se utilizaron NestJS local, PostgreSQL y esquemas temporales eliminados al terminar. Las transiciones y lecturas se probaron por HTTP. Se verificaron los seis destinos, propietario, privacidad de campos, paginación, filtros, contador, lectura simultánea y denegación de acceso ajeno. Dos transacciones reprodujeron el mismo evento sin duplicar el aviso. Una restricción temporal forzó el fallo de persistencia. La transición y el historial se revirtieron y el reintento posterior generó un solo aviso.

Con siete casos vigentes y uno eliminado, el administrador vio cuatro pendientes y tres activos, y el funcionario seis casos. Se contrastaron estados, categorías, zonas, filtros, resultados vacíos y totales con historial y evidencias múltiples. Pasaron las regresiones de autenticación, reportes, asignaciones, concurrencia y permisos de Evidence. Se usaron metadatos sintéticos sin llamadas a Cloudinary.

Se verificaron Swagger, formato, build, lint y auditoría de producción sin vulnerabilidades. La migración se probó en ambos sentidos en el esquema aislado. En la base habitual migration:show indicó tres aplicadas y una pendiente. Quedan la revisión humana y la aprobación del modelo de zonas.
