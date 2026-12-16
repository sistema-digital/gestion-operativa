# Contrato de incidencias de turno — backend desplegado

## I1 — Modelo e identidad

`zafra.incidencia_turno`: `id uuid`, `zafra_id uuid`, `plaza_id uuid`, `personal_titular_id uuid|null`, `personal_cobertura_id uuid|null`, `tipo 'COBERTURA'|'AUSENCIA'`, `fecha date`, `inicio timestamptz|null`, `fin timestamptz|null`, `observacion text|null`, `destino jsonb`, `origen jsonb|null`, `titular_nombre text|null`, `cobertura_nombre text|null`, `registrado_por uuid`, `created_at timestamptz`, `updated_at timestamptz`, `anulado_at timestamptz|null`, `anulado_por uuid|null`, `motivo_anulacion text|null`.
Los IDs de titular y cobertura son `zafra.personal.id`, NO `persona.id`. La plaza pertenece a la temporada; el servidor obtiene y guarda titular y destino. Los nombres y ruta son instantáneas históricas; el titular puede ser nulo si la plaza estaba vacante. `destino` y `origen` tienen las claves `plaza_id`, `ubicacion_id`, `ubicacion`, `equipo_id`, `equipo`, `cargo`, `departamento`, `turno` (1,2,3 o null). `registrado_por` y `anulado_por` identifican al usuario de autorización interno.

## I2 — RPC pública

Cliente autenticado existente de equipos: `.schema('zafra').rpc('rpc_gestionar_incidencia_turno', payload)`.

```ts
type IncidenciaArgs = {
  p_zafra_id: string;
  p_operacion_id: string;
  p_revision_esperada: number;
  p_modo: 'REGISTRAR' | 'EDITAR' | 'ANULAR';
  p_plaza_id?: string | null;
  p_incidencia_id?: string | null;
  p_tipo?: 'COBERTURA' | 'AUSENCIA' | null;
  p_fecha?: string | null;
  p_personal_cobertura_id?: string | null;
  p_inicio?: string | null;
  p_fin?: string | null;
  p_observacion?: string | null;
  p_motivo_anulacion?: string | null;
};
```

REGISTRAR: enviar plaza destino, tipo, fecha YYYY-MM-DD y personal de cobertura cuando corresponda. No enviar titular ni ruta calculada por cliente. AUSENCIA requiere titular y sustituto/horas nulos. COBERTURA de turno completo lleva inicio/fin nulos; parcial usa ambos timestamps ISO con offset `-05:00` de Panamá. Si hora fin < hora inicio, fin pertenece al día siguiente; horas iguales no válidas. No enviar `COBERTURA_PARCIAL` como tipo del backend. Observación opcional máx. 500 caracteres.

EDITAR: enviar incidencia ID, tipo y conjunto completo de valores editables (sustituto, inicio, fin, observación). Fecha/plaza/titular originales inmutables. Si cambió la asignación o ubicación original, no se permite edición: anular y registrar de nuevo si procede. No borrar el registro original. ANULAR: ID de incidencia, motivo opcional máx. 500; no enviar otros valores de modificación. Conserva registro con anulado_at/anulado_por. No usar DELETE directo.

## I3 — Respuesta y motor de escritura

Respuesta `ok, operacion_id, revision, cambios, eliminados, movimiento`. `cambios.incidencias` contiene las filas completas modificadas; `eliminados.incidencias` es un arreglo de UUID (actualmente vacío: anulación lógica). Las otras seis colecciones mantienen su contrato. Aplicar delta atómico; no mutar optimistamente `plaza` o `personal`. UUID de operación único y payload exacto para retry. Una operación nueva válida incrementa revisión una vez. Reintento idéntico retorna la respuesta anterior. Error 40001 requiere sincronizar; no repetir con una revisión distinta bajo el mismo UUID.

## I4 — Contexto, sincronización y auditoría

`rpc_obtener_contexto` conserva los mismos parámetros. Modo completo añade `incidencias` con todas las filas de la temporada, incluidas anuladas. No pedir el contexto por cada cambio de fecha: seleccionar localmente por `fecha` y `anulado_at===null`. Modo incremental entrega incidencias en las operaciones consecutivas. `sin_cambios` no tiene arreglo de incidencias. Añadir la séptima colección al store normalizado, reset y delta; aceptar arrays vacíos. No tratar un delta sin incidencias como borrado de toda la colección.

Nuevos tipos de movimiento: `REGISTRAR_INCIDENCIA_TURNO`, `EDITAR_INCIDENCIA_TURNO`, `ANULAR_INCIDENCIA_TURNO`. `detalle`: `incidencia_id`, `tipo`, `fecha`, `titular`, `sustituto`, `origen`, `destino`, `inicio`, `fin`, `observacion`, `motivo_anulacion`. Se registran antes/después en el mismo historial. La RPC de reversión genérica NO admite estos tipos. Ocultar Deshacer para ellos, incluido toast y botón global. Anular mediante RPC propia. No modificar retroactivamente las instantáneas.

## I5 — Autorización y límites

Permiso `zafra.distribucion.gestionar_incidencia`; contexto `permisos.gestionar_incidencia`. Se exige también `zafra.distribucion.ver`. Inicialmente se asignó al rol que ya posee mover_personal (administrador); no se concedió escritura a todos. `module_personal` y `personal_zafra` son visibilidad, no autorización de datos. RLS habilitado sin acceso directo anon/authenticated. El cliente usa la RPC, no una política abierta.

Una incidencia activa por plaza y fecha; si hace falta una segunda, primero anular la anterior. El backend acepta fechas dentro de los límites de temporada si existen. Verifica sustituto activo, misma temporada, distinto titular, intervalos positivos de hasta 24 h y fecha local de inicio. Rechaza solapamiento entre intervalos explícitos incluso cruzando medianoche, y combinaciones sin horario explícito para mismo trabajador, fecha y turno (o sin turno). No se conocen las horas oficiales de T1/T2/T3: NO garantiza conflictos entre horario habitual y coberturas ni entre turnos completos de distinto número y horarios parciales de otros turnos. No inventar horas ni reglas laborales. UI del diseño C ofrece cobertura solo para plazas existentes con turno numérico. Se permite que el sustituto conserve su plaza habitual. Sin registro diario de asistencia. La BD puede bloquear la reversión de una asignación que requiera eliminar una plaza/persona referenciada por incidencias; informar conflicto de dependencias y conservar el historial.

Errores a tratar: `42501` (permiso/autenticación), `40001` (revisión desactualizada), `P0002` (plaza/sustituto/incidencia no disponible), `22023` (modo/tipo/horario/fecha inválidos, auto cobertura, duplicado, superposición, ausencia en vacante, incidencia anulada, destino/fecha inmutables, distribución original cambió, sin cambios). Mostrar mensaje específico y no alterar estado ante error.

## I6 — Estado de verificación

Migración aplicada. Prueba transaccional revertida: registrar cobertura, reintento idéntico, lectura completa, delta, duplicado rechazado, edición parcial, anulación y comparación íntegra de plazas. RLS y privilegios comprobados. Temporada de prueba conservó revisión 10 y cero incidencias. Pruebas HTTP reales desde cliente, concurrencia entre sesiones y validación con turnos oficiales pendientes; no declarar cobertura total de QA.
