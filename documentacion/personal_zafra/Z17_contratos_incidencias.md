# Z17 — Contratos, servicio y store de incidencias

## Objetivo y alcance

Extender Z01–Z03 y compatibilidad de Z15–Z16 para la RPC desplegada. No implementar UI ni SQL. No modificar rutas `/personal/zafra` ni feature keys.

## Fuentes acotadas

- `ZAFRA_INCIDENCIAS_BACKEND.md`: I1–I6 (modelo, RPC, respuesta, sincronización, autorización).
- `ZAFRA_INCIDENCIAS_UI_INDEX.md`: U2, fila Z17; U3 (diferencias del mock).
- HTML `referencias/Personal_Zafra_Incidencias_Diseno_C.html`: funciones listadas en U2 Z17, como referencia del patrón existente; no copiar el mock.
- Repositorio: `AGENTS.md`, convenciones y archivos de tipos/esquemas/servicios/store de Zafra, motor de escritura y auditoría existentes. Localizar nombres reales; no crear un segundo store.

## Implementación

1. Añadir DTO de incidencia y ruta histórica, schemas Zod para respuesta, args discriminados por modo y tipos inferidos. Tipar retorno de servicio `Promise<...>` y validar respuesta con Zod. Usar cliente autenticado y schema existentes.
2. Ampliar contextos completos y delta con `incidencias`, nuevos tipos de auditoría y `permisos.gestionar_incidencia`. Mantener compatibilidad con campos/arrays vacíos y las RPC anteriores. Una respuesta incremental sin filas no debe vaciar cache. Añadir reset por temporada/logout.
3. Añadir acción de store `gestionarIncidencia` que reutiliza motor de escritura común; no mutaciones optimistas, no petición extra tras éxito. Retry con UUID/payload exactos, conflicto 40001 sigue flujo de sync existente.
4. Mapear errores y proteger la reversión: los tres tipos de incidencia no son reversibles con RPC genérica. Evitar toast/global Deshacer para ellos. Conservar auditoría y no filtrar los eventos del historial.

## Archivos autorizados

Tipos, schemas, servicios, store y helpers de sincronización/historial existentes, pruebas unitarias correspondientes. Cambios mínimos de protección en consumidores de Deshacer si lo necesitan. No tocar componentes de distribución ni dependencias sin justificación.

## Aceptación

- Validación de DTO con nulos de vacante, ausencia, parcial, anulada y snapshots.
- Carga completa reemplaza colección; delta añade/actualiza una fila; anular no borra; sync sin cambios mantiene mapa; cambiar temporada limpia.
- Payload usa personalId, no personaId; fecha local, timestamps con offset; cobertura parcial se serializa `COBERTURA`.
- Retry conserva UUID y payload; error no cambia distribución; nuevo permiso respeta false; movimiento de incidencia se muestra sin opción de reversión genérica.
- Pruebas de contratos anteriores y `vue-tsc --noEmit`/lint según AGENTS. No modificar version.json automáticamente. Reportar bloqueos reales.

## Prompt siguiente

Implementa únicamente `documentacion/specs/zafra/Z18_menu_contextual_coberturas.md`. Usa el servicio/store ya validado en Z17 y los localizadores de UI. Conserva el icono y la lógica de movimiento, no cambies BD. Ejecuta pruebas; al terminar entrega prompt Z19 o corrección de Z18.
