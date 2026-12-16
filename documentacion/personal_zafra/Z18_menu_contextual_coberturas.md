# Z18 — Menú contextual C y gestión de incidencias

## Objetivo

Usar el único icono existente de traslado y el drag/drop para elegir acciones temporales o permanentes. No agregar iconos de incidencia a las celdas. Reutilizar Z17, no llamar directamente a tablas.

## Fuentes acotadas

- `ZAFRA_INCIDENCIAS_BACKEND.md`: I1–I3, I5 (RPC, escritura, permisos y restricciones).
- `ZAFRA_INCIDENCIAS_UI_INDEX.md`: U1, U2 fila Z18, U3.
- HTML `referencias/Personal_Zafra_Incidencias_Diseno_C.html`: `targetMove` 112, `commitMove` 116, `moveClick` 120–129, arrastre 132–137, menú 300–305, formulario 324/326–327. `openPerson` 96 y `incidentDrawer` 319 para ausencia. CSS 51/54. Captura menú.
- Repositorio: AGENTS, componentes de distribución y movimiento Z10/Z11 y ficha Z06/Z09, acciones de Z17.

## Implementación

1. Al seleccionar una plaza ocupada con turno: menú anclado a destino con Intercambiar, Cubrir turno, Cancelar. Vacante con turno: Trasladar, Cubrir turno, Cancelar. Permanente utiliza el flujo anterior (intercambio confirmado, traslado directo). Nueva plaza y sin turno conservan el comportamiento anterior; no ofrecer cobertura sin plaza/turno. Nunca ofrecer cobertura de sí mismo.
2. Permisos independientes: opción permanente exige `mover_personal`; cobertura exige `gestionar_incidencia` y `ver`. Si solo hay permiso de incidencia, habilitar el mismo selector de origen y destino para coberturas, no habilitar movimientos permanentes ni nueva plaza. No permitir drag fuera de ubicación. Mantener menú flotante para otro frente. No abrir menú si no hay acción válida.
3. Menú compacto en destino, acotado al viewport, cierre con Escape/exterior/scroll/cancelación, restaurar foco al destino. Validar que origen y destino siguen vigentes al confirmar.
4. Formulario de cobertura: destino/titular y sustituto ya fijados, fecha por defecto hoy (Panamá) o fecha de consulta si está disponible, turno completo/parcial, horas requeridas solo en parcial, observación opcional. Horas iguales inválidas; fin menor significa día siguiente. Enviar RPC REGISTRAR a través de Z17. No cambiar plazas. Si se cancela el formulario, no guardar nada.
5. Ausencia sin cobertura accesible únicamente desde ficha de titular con plaza y turno, no desde icono nuevo. No permitir ausencia en vacante. Gestionar edición de incidencia existente y anulación con confirmación desde el detalle; fecha/plaza no editables. Mantener el ID y datos originales. Puede dejarse el detalle visual definitivo para Z19, pero preparar acciones/formulario.
6. Durante busy/pending, bloquear acciones incompatibles; reintento y errores via motor común. Al éxito limpiar selección y cerrar formulario sin recargar toda la distribución. No inventar permisos/horarios.

## Archivos autorizados

Componentes y composables de movimiento, menú y formulario de incidencias, ficha personal, integración mínima con distribución, pruebas. No crear una nueva vista diaria.

## Aceptación

- Click icono y drop convergen en la misma elección. Menú muestra acciones correctas por permiso/destino; foco y Escape funcionan.
- Traslado/intercambio invocan exclusivamente RPC anterior; cobertura usa ID de personal origen y plaza destino; no cambia el titular o plaza del sustituto.
- Cobertura completa/parcial y vacante, ausencia, edición/anulación, error de duplicado, reintento. No solicitar sustituto de nuevo al cubrir desde movimiento.
- Movimiento entre frentes conserva menú flotante; drag fuera se rechaza. Sin iconos nuevos en matriz. Prueba desktop/móvil y regresiones de Z10/Z11.

## Prompt siguiente

Implementa únicamente `documentacion/specs/zafra/Z19_visualizacion_historial_incidencias.md`. Usa el backend/store de Z17 y las acciones de Z18. Conserva matriz y KPIs; agrega fecha/filtro/etiqueta inline, historial y pruebas. No cambies Supabase. Si hay fallo de Z18, corrígelo primero.
