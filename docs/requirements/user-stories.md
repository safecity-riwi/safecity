# SC-008 · Historias de usuario

Estas historias describen el comportamiento esperado del MVP según las [reglas de negocio](business-rules.md). La prioridad MoSCoW es una propuesta. **Must** identifica lo indispensable y **Should** lo importante que puede aplazarse. Las dependencias indican capacidades previas o una vía habitual para preparar el caso.

Las issues indican el trabajo relacionado. En particular, #13 cubre la persistencia de coordenadas. La captura GPS y la selección manual son propuestas de interfaz sin una issue específica verificada. Las historias de gestión y avisos describen trabajo futuro.

## Ciudadano

### HU-001 · Registro

**Rol** ciudadano · **MoSCoW** Must · **Issue** [#12](https://github.com/safecity-riwi/safecity/issues/12)

**Dependencias** Ninguna

**Reglas** RN-001

**Como** ciudadano, **quiero** crear mi cuenta **para** acceder como ciudadano.

- **Dado que** el correo está disponible,
- **cuando** envío datos válidos,
- **entonces** se crea una cuenta ciudadana.
- **Alternativa** Correo repetido o rol impuesto impiden el registro.

### HU-002 · Inicio de sesión

**Rol** ciudadano · **MoSCoW** Must · **Issue** [#12](https://github.com/safecity-riwi/safecity/issues/12)

**Dependencias** Cuenta activa

**Reglas** RN-002, RN-003

**Como** ciudadano, **quiero** iniciar sesión **para** usar funciones protegidas.

- **Dado que** mi cuenta está activa,
- **cuando** presento credenciales válidas,
- **entonces** obtengo acceso temporal.
- **Alternativa** Credenciales incorrectas o cuenta inactiva impiden el acceso.

### HU-003 · Perfil propio

**Rol** ciudadano · **MoSCoW** Should · **Issue** [#12](https://github.com/safecity-riwi/safecity/issues/12)

**Dependencias** HU-002

**Reglas** RN-002, RN-003, RN-035

**Como** ciudadano, **quiero** consultar mi perfil **para** verificar mi identidad.

- **Dado que** tengo sesión vigente,
- **cuando** abro mi perfil,
- **entonces** veo mis datos sin información secreta.
- **Alternativa** Una sesión vencida exige autenticarse de nuevo.

### HU-004 · Catálogo

**Rol** ciudadano · **MoSCoW** Must · **Issue** [#13](https://github.com/safecity-riwi/safecity/issues/13)

**Dependencias** HU-002

**Reglas** RN-012

**Como** ciudadano, **quiero** ver categorías activas **para** clasificar el incidente.

- **Dado que** existen categorías activas e inactivas,
- **cuando** consulto el catálogo,
- **entonces** solo aparecen las activas.
- **Alternativa** Si una se desactiva antes de guardar debo elegir otra.

### HU-005 · Reporte ciudadano

**Rol** ciudadano · **MoSCoW** Must · **Issue** [#13](https://github.com/safecity-riwi/safecity/issues/13)

**Dependencias** HU-004

**Reglas** RN-004, RN-007, RN-008, RN-009, RN-012, RN-029

**Como** ciudadano, **quiero** registrar un incidente **para** obtener un código de seguimiento.

- **Dado que** tengo categoría y punto válidos,
- **cuando** envío título y descripción válidos sin foto,
- **entonces** recibo código único y un caso propio pending con prioridad medium e historial inicial.
- **Alternativa** Un título de cuatro caracteres impide el alta.

### HU-006 · Ubicación GPS

**Rol** ciudadano · **MoSCoW** Should · **Issue** [#13](https://github.com/safecity-riwi/safecity/issues/13)

**Dependencias** HU-002

**Reglas** RN-008, RN-035

**Como** ciudadano, **quiero** confirmar la posición GPS **para** ubicar el incidente en el mapa.

- **Dado que** autoricé el acceso a mi ubicación,
- **cuando** confirmo una lectura válida,
- **entonces** el formulario conserva las coordenadas seleccionadas.
- **Alternativa** Si deniego el permiso puedo seleccionar el punto manualmente.

### HU-007 · Ubicación manual

**Rol** ciudadano · **MoSCoW** Must · **Issue** [#13](https://github.com/safecity-riwi/safecity/issues/13)

**Dependencias** HU-002

**Reglas** RN-008

**Como** ciudadano, **quiero** marcar un punto manualmente **para** reportar sin GPS.

- **Dado que** el mapa está disponible,
- **cuando** marco y confirmo un punto,
- **entonces** el formulario usa ese punto para el reporte.
- **Alternativa** Una latitud de 91 grados impide guardar.

### HU-008 · Fotografía inicial

**Rol** ciudadano · **MoSCoW** Must · **Issue** [#14](https://github.com/safecity-riwi/safecity/issues/14)

**Dependencias** HU-005

**Reglas** RN-021, RN-022, RN-023, RN-025, RN-035

**Como** ciudadano, **quiero** adjuntar una foto inicial **para** mostrar el daño.

- **Dado que** mi caso está pendiente,
- **cuando** envío una imagen válida dentro del cupo,
- **entonces** queda asociada como initial con acceso protegido.
- **Alternativa** Un archivo corrupto o superior al límite se rechaza.

### HU-009 · Mis reportes

**Rol** ciudadano · **MoSCoW** Must · **Issue** [#13](https://github.com/safecity-riwi/safecity/issues/13)

**Dependencias** HU-005

**Reglas** RN-004, RN-005, RN-011

**Como** ciudadano, **quiero** listar mis reportes **para** encontrar casos por estado.

- **Dado que** hay casos de varios ciudadanos,
- **cuando** filtro mis pendientes y pido la primera página,
- **entonces** solo recibo mis pendientes vigentes.
- **Alternativa** Sin coincidencias veo una lista vacía.

### HU-010 · Detalle del incidente

**Rol** ciudadano · **MoSCoW** Must · **Issue** [#13](https://github.com/safecity-riwi/safecity/issues/13)

**Dependencias** HU-009

**Reglas** RN-003, RN-004, RN-005, RN-024

**Como** ciudadano, **quiero** abrir un reporte propio **para** consultar estado y fotos.

- **Dado que** soy propietario del caso vigente,
- **cuando** abro su detalle y solicito evidencias,
- **entonces** veo el estado y las fotos autorizadas.
- **Alternativa** Un caso ajeno devuelve acceso denegado.

### HU-011 · Corrección del reporte

**Rol** ciudadano · **MoSCoW** Must · **Issue** [#13](https://github.com/safecity-riwi/safecity/issues/13)

**Dependencias** HU-005

**Reglas** RN-007, RN-008, RN-010, RN-012, RN-030

**Como** ciudadano, **quiero** corregir la descripción **para** aclarar el problema.

- **Dado que** mi reporte sigue pendiente,
- **cuando** envío una descripción válida,
- **entonces** se actualiza sin cambiar estado ni seguimiento.
- **Alternativa** Si comenzó la revisión el cambio se rechaza.

### HU-012 · Seguimiento

**Rol** ciudadano · **MoSCoW** Must · **Issue** [#15](https://github.com/safecity-riwi/safecity/issues/15)

**Dependencias** HU-005

**Reglas** RN-004, RN-029, RN-030

**Como** ciudadano, **quiero** consultar el historial **para** conocer la evolución del caso.

- **Dado que** mi reporte tiene cambios registrados,
- **cuando** abro su historial,
- **entonces** veo los movimientos cronológicos desde el alta.
- **Alternativa** Si solo hubo creación aparece un movimiento.

### HU-013 · Avisos internos

**Rol** ciudadano · **MoSCoW** Must · **Issue** [#16](https://github.com/safecity-riwi/safecity/issues/16)

**Dependencias** HU-005

**Reglas** RN-031, RN-032

**Como** ciudadano, **quiero** consultar mis notificaciones **para** conocer avances.

- **Dado que** mi reporte cambió de estado,
- **cuando** abro la bandeja después de un reintento del evento,
- **entonces** veo un único aviso del cambio.
- **Alternativa** Un cambio revertido no genera aviso.

### HU-014 · Lectura de avisos

**Rol** ciudadano · **MoSCoW** Must · **Issue** [#16](https://github.com/safecity-riwi/safecity/issues/16)

**Dependencias** HU-013

**Reglas** RN-032

**Como** ciudadano, **quiero** marcar un aviso como leído **para** distinguir lo pendiente.

- **Dado que** tengo un aviso nuevo,
- **cuando** lo marco como leído,
- **entonces** queda registrada la fecha de lectura.
- **Alternativa** Repetir la acción conserva la fecha original.

## Funcionario

### HU-015 · Bandeja de trabajo

**Rol** funcionario · **MoSCoW** Must · **Issue** [#15](https://github.com/safecity-riwi/safecity/issues/15)

**Dependencias** HU-002

**Reglas** RN-005, RN-006

**Como** funcionario, **quiero** consultar casos autorizados **para** organizar mi trabajo.

- **Dado que** hay reportes vigentes y eliminados,
- **cuando** abro la bandeja,
- **entonces** veo los vigentes de mi alcance.
- **Alternativa** Los casos fuera del alcance quedan excluidos.

### HU-016 · Filtros de gestión

**Rol** funcionario · **MoSCoW** Should · **Issue** [#15](https://github.com/safecity-riwi/safecity/issues/15)

**Dependencias** HU-015

**Reglas** RN-006, RN-011

**Como** funcionario, **quiero** filtrar por estado y prioridad **para** localizar incidentes urgentes.

- **Dado que** dispongo de casos con distintas prioridades,
- **cuando** selecciono in_review y high,
- **entonces** recibo solo casos que cumplen ambos filtros.
- **Alternativa** Una prioridad desconocida se rechaza.

### HU-017 · Revisión inicial

**Rol** funcionario · **MoSCoW** Must · **Issue** [#15](https://github.com/safecity-riwi/safecity/issues/15)

**Dependencias** HU-015

**Reglas** RN-006, RN-013, RN-016, RN-029

**Como** funcionario, **quiero** iniciar la revisión **para** clasificar el incidente.

- **Dado que** tengo acceso a un pendiente de tipo pothole,
- **cuando** inicio la revisión,
- **entonces** queda in_review con historial y se sugiere Obras Públicas y high.
- **Alternativa** No puedo pasar directamente a resolved.

### HU-018 · Autoasignación

**Rol** funcionario · **MoSCoW** Must · **Issue** [#15](https://github.com/safecity-riwi/safecity/issues/15)

**Dependencias** HU-017

**Reglas** RN-016, RN-017, RN-018, RN-020

**Como** funcionario, **quiero** asumir un caso libre **para** hacerme responsable de la atención.

- **Dado que** un caso está en revisión sin responsable,
- **cuando** me selecciono como funcionario,
- **entonces** existe una asignación activa a mi nombre y el caso queda assigned.
- **Alternativa** Si otro se adelanta recibo conflicto.

### HU-019 · Consulta de fotografías

**Rol** funcionario · **MoSCoW** Must · **Issue** [#14](https://github.com/safecity-riwi/safecity/issues/14)

**Dependencias** HU-018

**Reglas** RN-021, RN-024, RN-035

**Como** funcionario, **quiero** ver fotografías autorizadas **para** evaluar el incidente.

- **Dado que** mi asignación está activa,
- **cuando** solicito las fotos y uso un enlace vigente con mi sesión,
- **entonces** recibo la imagen protegida.
- **Alternativa** Al perder la asignación se deniega la descarga.

### HU-020 · Ajuste de prioridad

**Rol** funcionario · **MoSCoW** Must · **Issue** [#15](https://github.com/safecity-riwi/safecity/issues/15)

**Dependencias** HU-017

**Reglas** RN-013, RN-014, RN-015, RN-030

**Como** funcionario, **quiero** revisar la prioridad sugerida **para** reflejar el impacto observado.

- **Dado que** tengo permiso sobre un caso en revisión,
- **cuando** confirmo high para un daño vial,
- **entonces** se guarda high sin alterar el estado.
- **Alternativa** Una prioridad fuera del catálogo no se guarda.

### HU-021 · Inicio de atención

**Rol** funcionario · **MoSCoW** Must · **Issue** [#15](https://github.com/safecity-riwi/safecity/issues/15)

**Dependencias** HU-018

**Reglas** RN-016, RN-017, RN-029, RN-036

**Como** funcionario, **quiero** iniciar la atención **para** registrar el comienzo del trabajo.

- **Dado que** soy responsable activo de un caso assigned,
- **cuando** inicio el trabajo,
- **entonces** queda in_progress con actor y fecha.
- **Alternativa** Si fui reemplazado se rechaza la operación.

### HU-022 · Foto de solución

**Rol** funcionario · **MoSCoW** Must · **Issue** [#14](https://github.com/safecity-riwi/safecity/issues/14)

**Dependencias** HU-021

**Reglas** RN-021, RN-022, RN-023, RN-025

**Como** funcionario, **quiero** adjuntar la solución **para** demostrar el trabajo realizado.

- **Dado que** estoy asignado al caso en atención,
- **cuando** subo una imagen válida de solución,
- **entonces** queda como resolution sin cambiar el estado.
- **Alternativa** Un fallo del proveedor impide guardar la evidencia.

### HU-023 · Resolución

**Rol** funcionario · **MoSCoW** Must · **Issue** [#15](https://github.com/safecity-riwi/safecity/issues/15)

**Dependencias** HU-022

**Reglas** RN-016, RN-026, RN-029, RN-031

**Como** funcionario, **quiero** registrar la solución **para** informar al ciudadano.

- **Dado que** estoy asignado en in_progress con evidencia de solución válida,
- **cuando** confirmo la solución,
- **entonces** el caso pasa a resolved con historial y aviso interno.
- **Alternativa** Una inicial por sí sola no habilita resolver.

### HU-024 · Rechazo justificado

**Rol** funcionario · **MoSCoW** Must · **Issue** [#15](https://github.com/safecity-riwi/safecity/issues/15)

**Dependencias** HU-017

**Reglas** RN-016, RN-027, RN-029, RN-031

**Como** funcionario, **quiero** rechazar con motivo **para** explicar por qué no procede el caso.

- **Dado que** reviso un incidente improcedente,
- **cuando** registro el motivo y rechazo,
- **entonces** queda rejected con motivo y aviso.
- **Alternativa** Un motivo en blanco mantiene in_review.

### HU-025 · Indicadores operativos

**Rol** funcionario · **MoSCoW** Must · **Issue** [#16](https://github.com/safecity-riwi/safecity/issues/16)

**Dependencias** HU-015

**Reglas** RN-033, RN-034

**Como** funcionario, **quiero** consultar carga de trabajo **para** conocer pendientes y activos.

- **Dado que** hay un pending y un assigned con varias fotos,
- **cuando** consulto el resumen de esos casos,
- **entonces** veo dos reportes, uno pendiente y uno activo.
- **Alternativa** Sin casos los totales son cero.

## Administrador

### HU-026 · Supervisión

**Rol** administrador · **MoSCoW** Must · **Issue** [#15](https://github.com/safecity-riwi/safecity/issues/15)

**Dependencias** HU-002

**Reglas** RN-005, RN-006, RN-024, RN-030

**Como** administrador, **quiero** supervisar reportes e historial **para** verificar el trabajo realizado.

- **Dado que** hay casos de varios funcionarios,
- **cuando** abro un caso vigente sin estar asignado,
- **entonces** puedo consultar historial y evidencias.
- **Alternativa** Un reporte eliminado no está disponible.

### HU-027 · Asignación de responsable

**Rol** administrador · **MoSCoW** Must · **Issue** [#15](https://github.com/safecity-riwi/safecity/issues/15)

**Dependencias** HU-017

**Reglas** RN-013, RN-016, RN-017, RN-018, RN-020

**Como** administrador, **quiero** designar un funcionario **para** distribuir el trabajo.

- **Dado que** un caso en revisión está libre,
- **cuando** elijo un funcionario activo tras revisar el área sugerida,
- **entonces** se registra el responsable y mi intervención con fecha y estado assigned.
- **Alternativa** Una cuenta ciudadana o inactiva se rechaza.

### HU-028 · Reasignación

**Rol** administrador · **MoSCoW** Must · **Issue** [#15](https://github.com/safecity-riwi/safecity/issues/15)

**Dependencias** HU-027

**Reglas** RN-018, RN-019, RN-020, RN-030

**Como** administrador, **quiero** cambiar de responsable **para** mantener la atención.

- **Dado que** un funcionario atiende el caso,
- **cuando** selecciono otro funcionario activo,
- **entonces** se conserva la fila anterior inactiva y continúa in_progress con un solo responsable.
- **Alternativa** Si falla la nueva asignación se conserva la anterior.

### HU-029 · Supervisión de prioridades

**Rol** administrador · **MoSCoW** Should · **Issue** [#15](https://github.com/safecity-riwi/safecity/issues/15)

**Dependencias** HU-026

**Reglas** RN-013, RN-014, RN-015, RN-016

**Como** administrador, **quiero** corregir una prioridad **para** ajustar la atención al riesgo.

- **Dado que** un caso en revisión requiere atención preferente,
- **cuando** cambio medium a critical,
- **entonces** se actualiza la prioridad por decisión humana.
- **Alternativa** Un caso cerrado impide el cambio.

### HU-030 · Validación y cierre

**Rol** administrador · **MoSCoW** Must · **Issue** [#15](https://github.com/safecity-riwi/safecity/issues/15)

**Dependencias** HU-023

**Reglas** RN-016, RN-021, RN-026, RN-028, RN-029

**Como** administrador, **quiero** validar y cerrar la solución **para** concluir el seguimiento.

- **Dado que** un caso está resolved con evidencia revisada,
- **cuando** apruebo el cierre,
- **entonces** queda closed con historial conservado.
- **Alternativa** Sin validar conservo resolved y no puedo cerrar desde in_progress.

### HU-031 · Indicadores de gestión

**Rol** administrador · **MoSCoW** Must · **Issue** [#16](https://github.com/safecity-riwi/safecity/issues/16)

**Dependencias** HU-026

**Reglas** RN-033, RN-034

**Como** administrador, **quiero** comparar resultados por categoría, zona y prioridad **para** identificar patrones de atención.

- **Dado que** hay un resolved, un closed y un rejected,
- **cuando** aplico los mismos filtros en los desgloses disponibles,
- **entonces** cuento dos solucionados y un rechazado sobre tres reportes.
- **Alternativa** Sin modelo de zonas se informa que ese desglose está pendiente.

### HU-032 · Evidencia de gestión

**Rol** administrador · **MoSCoW** Must · **Issue** [#14](https://github.com/safecity-riwi/safecity/issues/14)

**Dependencias** HU-021

**Reglas** RN-021, RN-022, RN-024, RN-025, RN-036

**Como** administrador, **quiero** documentar una solución sin estar asignado **para** respaldar la atención supervisada.

- **Dado que** el caso está en in_progress,
- **cuando** adjunto una foto válida como resolution,
- **entonces** se registra mi identidad como autor sin modificar la asignación.
- **Alternativa** No puedo cargar initial en nombre del ciudadano.

## Matriz de trazabilidad

El análisis completo corresponde a [#4](https://github.com/safecity-riwi/safecity/issues/4) y depende de [#2](https://github.com/safecity-riwi/safecity/issues/2) y [#3](https://github.com/safecity-riwi/safecity/issues/3). La tabla indica la issue técnica principal por historia.

| Historia | Reglas | Issue |
|---|---|---|
| HU-001 · Registro | RN-001 | [#12](https://github.com/safecity-riwi/safecity/issues/12) |
| HU-002 · Inicio de sesión | RN-002, RN-003 | [#12](https://github.com/safecity-riwi/safecity/issues/12) |
| HU-003 · Perfil propio | RN-002, RN-003, RN-035 | [#12](https://github.com/safecity-riwi/safecity/issues/12) |
| HU-004 · Catálogo | RN-012 | [#13](https://github.com/safecity-riwi/safecity/issues/13) |
| HU-005 · Reporte ciudadano | RN-004, RN-007, RN-008, RN-009, RN-012, RN-029 | [#13](https://github.com/safecity-riwi/safecity/issues/13) |
| HU-006 · Ubicación GPS | RN-008, RN-035 | [#13](https://github.com/safecity-riwi/safecity/issues/13) |
| HU-007 · Ubicación manual | RN-008 | [#13](https://github.com/safecity-riwi/safecity/issues/13) |
| HU-008 · Fotografía inicial | RN-021, RN-022, RN-023, RN-025, RN-035 | [#14](https://github.com/safecity-riwi/safecity/issues/14) |
| HU-009 · Mis reportes | RN-004, RN-005, RN-011 | [#13](https://github.com/safecity-riwi/safecity/issues/13) |
| HU-010 · Detalle del incidente | RN-003, RN-004, RN-005, RN-024 | [#13](https://github.com/safecity-riwi/safecity/issues/13) |
| HU-011 · Corrección del reporte | RN-007, RN-008, RN-010, RN-012, RN-030 | [#13](https://github.com/safecity-riwi/safecity/issues/13) |
| HU-012 · Seguimiento | RN-004, RN-029, RN-030 | [#15](https://github.com/safecity-riwi/safecity/issues/15) |
| HU-013 · Avisos internos | RN-031, RN-032 | [#16](https://github.com/safecity-riwi/safecity/issues/16) |
| HU-014 · Lectura de avisos | RN-032 | [#16](https://github.com/safecity-riwi/safecity/issues/16) |
| HU-015 · Bandeja de trabajo | RN-005, RN-006 | [#15](https://github.com/safecity-riwi/safecity/issues/15) |
| HU-016 · Filtros de gestión | RN-006, RN-011 | [#15](https://github.com/safecity-riwi/safecity/issues/15) |
| HU-017 · Revisión inicial | RN-006, RN-013, RN-016, RN-029 | [#15](https://github.com/safecity-riwi/safecity/issues/15) |
| HU-018 · Autoasignación | RN-016, RN-017, RN-018, RN-020 | [#15](https://github.com/safecity-riwi/safecity/issues/15) |
| HU-019 · Consulta de fotografías | RN-021, RN-024, RN-035 | [#14](https://github.com/safecity-riwi/safecity/issues/14) |
| HU-020 · Ajuste de prioridad | RN-013, RN-014, RN-015, RN-030 | [#15](https://github.com/safecity-riwi/safecity/issues/15) |
| HU-021 · Inicio de atención | RN-016, RN-017, RN-029, RN-036 | [#15](https://github.com/safecity-riwi/safecity/issues/15) |
| HU-022 · Foto de solución | RN-021, RN-022, RN-023, RN-025 | [#14](https://github.com/safecity-riwi/safecity/issues/14) |
| HU-023 · Resolución | RN-016, RN-026, RN-029, RN-031 | [#15](https://github.com/safecity-riwi/safecity/issues/15) |
| HU-024 · Rechazo justificado | RN-016, RN-027, RN-029, RN-031 | [#15](https://github.com/safecity-riwi/safecity/issues/15) |
| HU-025 · Indicadores operativos | RN-033, RN-034 | [#16](https://github.com/safecity-riwi/safecity/issues/16) |
| HU-026 · Supervisión | RN-005, RN-006, RN-024, RN-030 | [#15](https://github.com/safecity-riwi/safecity/issues/15) |
| HU-027 · Asignación de responsable | RN-013, RN-016, RN-017, RN-018, RN-020 | [#15](https://github.com/safecity-riwi/safecity/issues/15) |
| HU-028 · Reasignación | RN-018, RN-019, RN-020, RN-030 | [#15](https://github.com/safecity-riwi/safecity/issues/15) |
| HU-029 · Supervisión de prioridades | RN-013, RN-014, RN-015, RN-016 | [#15](https://github.com/safecity-riwi/safecity/issues/15) |
| HU-030 · Validación y cierre | RN-016, RN-021, RN-026, RN-028, RN-029 | [#15](https://github.com/safecity-riwi/safecity/issues/15) |
| HU-031 · Indicadores de gestión | RN-033, RN-034 | [#16](https://github.com/safecity-riwi/safecity/issues/16) |
| HU-032 · Evidencia de gestión | RN-021, RN-022, RN-024, RN-025, RN-036 | [#14](https://github.com/safecity-riwi/safecity/issues/14) |
