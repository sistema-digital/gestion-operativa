# Localizadores de UI — Diseño C

## U1 — Referencia visual

`referencias/Personal_Zafra_Incidencias_Diseno_C.html` (341 líneas). Conservar estética compacta, icono único de movimiento, tres organizaciones, filtros y menú flotante entre frentes. Capturas `Zafra_Diseno_C_Menu.png` y `Zafra_Diseno_C_Cobertura.png`.

## U2 — Localizadores por spec

| Spec | Funciones y líneas |
|---|---|
| Z17 | `sets` 248; `can` 254; `clearState` 265; `typeNames` 268; `projectHistory/latestUndo` 269–270; `applyDelta/applyContext` 278–279; `writeAllowed/operationError/writeRPC/retryWrite` 283–286; `reverseMovement` 287. |
| Z18 | `tablePerson` 74; `openPerson` 96; `floatingMove` 104; `paintMove` 108–111; `targetMove` 112; `commitMove` 116; `moveClick` 120–129; drag/drop 132–137; `closeMoveChoice/permanentMove/openMoveChoice` 300–302; eventos 303–305; `incidentEnabled` 316; `incidentDrawer` 319; `incidentOpen` 324; `incidentFormMode/incidentSave` 326–327; eventos 333–336. |
| Z19 | `drawMatrix` 76 y siguientes; `quickbar/distribution` 93–94; `incidentToday` 310; `incidentRows/incidentFor` 314–315; `incidentControls/incidentCell` 317–318; `incidentDetail/incidentList` 328–329; cambio de fecha/filtro 337; `projectHistory/latestUndo` 269–270. |

CSS de incidencias línea 51; CSS del menú contextual y etiqueta inline línea 54. Buscar por función/clase si se modifican las líneas. Leer solo las secciones indicadas, no toda la línea de datos ni todo el HTML.

## U3 — Diferencias obligatorias respecto al mock

El HTML usa `incidentRecords`, `incidentDemo`, `COBERTURA_PARCIAL` y cancelación en memoria; NO portar esas implementaciones. En Vue usar la colección `incidencias` y el permiso específico. Enviar `COBERTURA` con timestamps para parcial. La fecha de vista no reconstruye una distribución histórica: las plazas muestran la planificación vigente, la lista histórica conserva rutas originales. No reproducir un login independiente, claves, temporada hardcodeada ni demo como fuente productiva. No agregar icono adicional a cada persona. El menú usa la misma selección destino para click y drop; mismo lugar para drag, otro frente por menú flotante. Verificar permisos antes de mostrar cada opción. Conservar acciones de plaza nueva y movimiento sin turno actuales.
