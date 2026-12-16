# Z19 — Visualización, fecha, detalle e historial

## Objetivo

Superponer excepciones sobre la distribución vigente, no generar una distribución diaria. Mantener densidad de la matriz y única acción de traslado.

## Fuentes acotadas

- `ZAFRA_INCIDENCIAS_BACKEND.md`: I1, I3–I6 (identidad, delta, auditoría y límites).
- `ZAFRA_INCIDENCIAS_UI_INDEX.md`: U1, U2 fila Z19, U3.
- HTML `referencias/Personal_Zafra_Incidencias_Diseno_C.html`: `tablePerson` 74, `quickbar/distribution` 93–94, `incidentToday` 310, `incidentRows/incidentFor` 314–315, `incidentControls/incidentCell` 317–318, `incidentDetail/incidentList` 328–329, filtros 337. CSS 51/54. Captura resultado.
- Repositorio: AGENTS, matriz y filtros Z05, ficha Z06, historial Z15, sincronización Z16 y acciones de Z17/Z18.

## Implementación

1. Barra compacta de fecha (hoy por defecto en America/Panama), botón Hoy, contador de incidencias activas de la fecha/temporada y filtro Solo incidencias. No hacer fetch al cambiar fecha. Respetar filtros actuales y desactivar filtro de incidencias durante movimiento para no ocultar destinos. Mantener KPIs de planificación sin cambios.
2. En las tres organizaciones, añadir texto inline solo para plaza afectada: `Cubre: {cobertura_nombre}` azul, horario si parcial; `Ausencia sin cobertura` ámbar. No sustituir nombre titular ni agregar icono. Para vacante cubierta mantener etiqueta Vacante más cobertura. Coincidencia: plaza ID, titular ID, ubicación/equipo/turno histórico y fecha. Si cambió distribución no colocar etiqueta sobre un titular nuevo; mantener accesible en lista histórica de fecha. No representar una planificación histórica como reconstruida.
3. Listado/diálogo de incidencias del día (todas las ubicaciones de temporada, coherente con contador). Mostrar snapshots, fecha, tipo, titular, sustituto, horario, observación. Anuladas excluidas de indicadores; en historial conservar registro/anulación. Desde detalle ofrecer editar/anular según permiso y estado; usar Z18, mostrar conflictos de cambios de distribución con claridad. Sin permiso de escritura, solo consulta.
4. Integrar tres tipos de auditoría con etiquetas y detalles útiles. No Deshacer genérico en incidencias. Evitar esconder eventos por el hecho de estar anulados. Mostrar actor, fecha y ruta histórica. Paginación existente no cambia.
5. Verificar sincronización: segunda sesión actualiza incidencia, primera recibe delta por flujo normal; refresco completo recupera persistencia. Incidencias no comparten datos entre temporadas. No añadir polling automático sin autorización. Formatear fechas con helpers del proyecto y zona Panamá.

## Archivos autorizados

Componentes matriz/filtros/lista/detalle/historial, composables de presentación, pruebas unitarias y de integración. No modificar SQL, reglas de planificación o catálogo.

## Aceptación

- Cobertura visible en su fecha y destino, desaparece al cambiar fecha sin borrar; ausencia y vacante temporal; cambio permanente posterior no reasigna una incidencia histórica a otra persona.
- Contador y lista coinciden; filtro combinado con ubicación/departamento/turno y selector de organización; no rompe modo traslado. Sin incidencias mantiene aspecto original.
- Persistencia verificada con RPC real solo en temporada PRUEBA y datos autorizados; dos sesiones, conflicto 40001 y reintento. No crear pruebas persistentes en producción; anular registros de prueba si se autoriza. Si no hay credenciales, reportar pruebas HTTP/concurrencia pendientes.
- Revisión de accesibilidad, responsive, errores, lint/typecheck y pruebas Z01–Z19 aplicables. No declarar tests no ejecutados.

## Cierre

Entrega resumen de archivos, pruebas y pendientes; sin nuevo spec automático. Si falla algún criterio, genera prompt acotado para corregir Z19 antes de declarar terminada la extensión.
