# Zafra — contrato de backend B1–B7

## B0. Fuente y alcance

Verificado mediante consulta de solo lectura a `information_schema` y `pg_proc`, base `equipos`, el 15/12/2026. Ocho tablas en `zafra` y siete RPC públicas. La temporada `Zafra 2027 — PRUEBA` estaba en revisión 10 durante esta consulta. No asumir revisión 0, cantidades iniciales ni UUID fijos. La exposición del esquema fue confirmada por el usuario, no mediante una prueba HTTP autenticada en esta sesión. `zafra_internal` no se expone. Este documento resume las interfaces existentes; no es una migración ni autoriza cambios de BD.

Reutilizar el cliente autenticado de equipos en `src/lib/supabase.ts`, verificando nombre de exportación y sesión. Llamar `.schema('zafra').rpc(...)`. No usar la clave de servicio, llamadas directas a tablas, tokens del HTML, autenticación paralela ni llamadas a funciones internas. Usar exclusivamente temporada PRUEBA para escrituras de validación; no crear o importar datos reales. No ejecutar cambios remotos sin autorización específica.

## B1. Tablas y tipos exactos

Notación: `?` significa nullable (no necesariamente opcional en respuesta); `ts` = timestamptz como string ISO; `uuid` = string UUID; `bigint` = revisión numérica entera segura validada; `turno` = 1 | 2 | 3 | null. Contrato = Eventual | Permanente | null. Todas las columnas siguientes existen; no inventar otras.

| Tabla | Columnas |
| --- | --- |
| `temporada` | id uuid, nombre text, fecha_inicio date?, fecha_fin date?, activo bool, revision bigint, created_at ts |
| `persona` | id uuid, nombre text, numero_empleado text?, cedula text?, telefonos text[], activo bool, created_at ts, updated_at ts |
| `personal` | id uuid, zafra_id uuid, persona_id uuid, tipo_contrato text?, cargo_original_id uuid?, departamento_original text?, ubicacion_sin_plaza_id uuid?, turno_sin_plaza smallint?, cargo_sin_plaza_id uuid?, departamento_sin_plaza text?, supervisor_sin_plaza text?, activo bool, created_at ts |
| `cargo` | id uuid, nombre text, nombre_normalizado text, activo bool, created_at ts |
| `ubicacion` | id uuid, zafra_id uuid, nombre text, orden smallint, activo bool |
| `equipo` | id uuid, zafra_id uuid, ubicacion_id uuid?, codigo text, codigo_normalizado text, descripcion text?, activo bool, created_at ts, updated_at ts |
| `plaza` | id uuid, zafra_id uuid, ubicacion_id uuid?, equipo_id uuid?, personal_id uuid?, cargo_id uuid, departamento text?, turno smallint?, puesto text?, supervisor text?, contrato_previsto text?, activo bool, created_at ts, updated_at ts |
| `movimiento` | id uuid, zafra_id uuid, operacion_id uuid, tipo text, revision bigint, datos_anteriores jsonb, datos_nuevos jsonb, huella_operacion text, realizado_por uuid, realizado_por_nombre text, realizado_at ts, motivo text?, reversion_de_id uuid? |

### B1.1 Identidad e integridad

- `persona.id`: identidad global, contactos; `personal.id`: pertenencia a temporada; `plaza.personal_id` apunta a `personal.id`. Un trabajador puede tener como máximo una plaza activa en la temporada. `personal.persona_id` apunta a persona. `equipo.id` no es ID de equipo operativo: catálogo autónomo, código único normalizado por temporada, una ubicación física por equipo.
- Plaza activa con `personal_id = null` es vacante; no existir plaza significa guion, no vacante. Plaza inactiva no se proyecta. Personal activo sin plaza se proyecta con campos `_sin_plaza` y fallback de cargo/departamento original. Personas activas que no pertenecen a la temporada son directorio para cobertura, no KPI de personal. No confundir sin equipo, sin plaza y sin ubicación.
- `ubicacion_id = null` → “Sin frente”; ubicación virtual, no UUID. `turno = null` → “Sin turno”; no enviar 0 ni texto. `equipo_id = null` con `puesto` puede ser puesto no maquinaria. Código visible no sustituye UUID. FK internas aseguran temporada y ubicación congruentes; no FK externas.
- `operacion_id` UUID único, no FK; representa una escritura. `movimiento.id` identifica auditoría; `reversion_de_id` referencia movimiento anterior. No enviar actor ni fecha inventados. Los nombres normalizados y timestamps los controla el servidor.
- Identificadores de empleado y cédula únicos si no nulos (según normalización del servidor); homónimos permitidos con confirmación al registrar. Teléfonos 7 u 8 dígitos como strings, sin duplicados por persona, preservar ceros.

## B2. Lectura: rpc_obtener_contexto

Firma: `p_zafra_id uuid DEFAULT NULL, p_desde_revision bigint DEFAULT NULL`. Si se omite ID, temporada activa más reciente; para cambiar temporada enviar ID y omitir revisión. Primera carga completa:

```json
{"ok":true,"modo":"completo","revision":0,"zafra":{},"temporadas":[],"ubicaciones":[],"cargos":[],"personas":[],"personal":[],"equipos":[],"plazas":[],"departamentos":[],"turnos":[{"id":1,"nombre":"Turno 1"},{"id":2,"nombre":"Turno 2"},{"id":3,"nombre":"Turno 3"},{"id":null,"nombre":"Sin turno"}],"movimientos":[],"permisos":{},"resumen":{"personal":0,"plazas":0,"ocupadas":0,"vacantes":0,"sin_plaza":0,"equipos":0,"equipos_sin_ubicacion":0}}
```

Ejemplo estructural (no fixture válido, objetos vacíos representan filas B1). Los catálogos incluyen registros inactivos referenciados; filtrar localmente sin perder integridad. `departamentos` es array de strings, no tabla. `movimientos` últimos hasta 50, orden descendente por revisión. `resumen` solo contexto completo; recalcular tras delta. Permisos booleanos: `ver`, `editar_personal`, `cubrir_vacante`, `registrar_personal`, `mover_personal`, `mover_equipo`, `gestionar_equipo`, `gestionar_plaza`, `revertir`.

## B3. Contrato común de escritura

Todas las escrituras tienen `p_zafra_id`, `p_operacion_id`, `p_revision_esperada` obligatorios. UUID generado una sola vez por acción; retry tras resultado incierto conserva toda la carga exacta (incluida revisión). Nunca usar otro UUID automáticamente ni guardar optimistamente. Serializar escrituras por store. Respuesta:

```json
{"ok":true,"operacion_id":"uuid","revision":1,"cambios":{"personas":[],"personal":[],"cargos":[],"equipos":[],"plazas":[],"ubicaciones":[]},"eliminados":{"personas":[],"personal":[],"cargos":[],"equipos":[],"plazas":[],"ubicaciones":[]},"movimiento":{}}
```

`cambios` filas completas; `eliminados` arrays de UUID. Upsert por ID, quitar eliminados, proyectar una vez. `movimiento` es DTO de auditoría sin huella/snapshots: id, zafra_id, operacion_id, tipo, revision, realizado_por, realizado_por_nombre, realizado_at, motivo, reversion_de_id, detalle (objeto según tipo); historial añade `revertido` boolean. No exponer snapshots internos. Tipar detalle con variantes por tipo y fallback validado, no inventar campos obligatorios para todos.

Si revisión recibida <= local, ignorar delta ya aplicado sin regresar estado; si > local+1, solicitar sincronización, no aplicar parcialmente. Validar respuesta entera antes de mutar. Error `40001` (revisión obsoleta o conflicto) requiere sincronizar y reconfirmar; `23505` duplicado/ocupación; `22023` parámetros; `P0002` inexistente; `42501` permiso insuficiente. Mensaje SQL específico manda. Error de red, timeout, 408/429/5xx puede significar guardado confirmado: retener payload, bloquear nuevas escrituras y ofrecer reintento. No recargar contexto después de éxito ordinario. No registrar tokens ni datos personales en logs.

## B4. rpc_asignar_personal — B3/B4

Además de parámetros comunes: `p_plaza_id uuid DEFAULT NULL`, `p_persona_id uuid DEFAULT NULL`, `p_datos_persona jsonb DEFAULT NULL`, `p_plaza_origen_id uuid DEFAULT NULL`, `p_confirmar_homonimo boolean DEFAULT false`, `p_modo text DEFAULT 'CUBRIR_VACANTE'`, `p_persona_destino_id uuid DEFAULT NULL`, `p_destino jsonb DEFAULT NULL`.

| Modo | Parámetros específicos y reglas |
| --- | --- |
| CUBRIR_VACANTE existente | plaza destino vacante + persona ID; origen si ocupa plaza; datos_persona omitido. Cubre con persona sin plaza o incorpora directorio de otra temporada. Si ocupa plaza, confirmar origen; origen queda vacante. Permiso cubrir + mover cuando tiene origen. |
| CUBRIR_VACANTE nuevo | plaza destino + datos_persona `{nombre, numero_empleado?, cedula?, telefonos?, tipo_contrato?}`; sin persona_id ni origen. Nombre obligatorio; otros opcionales. Confirmar homónimo solo tras aceptación explícita. Permiso cubrir + editar. |
| TRASLADAR | persona ID + plaza destino vacante + origen ID o null. Permiso mover. |
| INTERCAMBIAR | persona ID + origen ID o null + plaza destino ocupada + persona_destino_id exacto. Permiso mover. Si origen sin plaza, el ocupante recibe los datos operativos sin plaza del origen. Si destino sin plaza y origen con plaza, invertir orientación del payload (V19 commitMove). Dos sin plaza no soportado. |
| CREAR_PLAZA | persona ID + origen ID o null + `p_destino:{ubicacion_id, equipo_id?, puesto?, turno}`; sin plaza_id ni persona_destino_id. Cargo/departamento se conservan; supervisor lo resuelve servidor. Origen con plaza → vacante y +1 plaza; sin plaza → +1 plaza sin vacante de origen. No crear en destino idéntico. `equipo_id` y `puesto` excluyentes. Puesto textual debe existir en ubicación; equipo debe estar incorporado en ella. |

En plazas existentes cargo, departamento, supervisor y turno corresponden al destino; identidad, contrato real y datos personales se conservan. Contrato previsto pertenece a plaza, no a persona. `p_persona_id` siempre ID de persona. No agregar modalidad de reubicar plaza, eliminar plaza o intercambiar dos sin plaza.

## B5. rpc_actualizar_personal — edición

Comunes + `p_persona_id uuid, p_datos jsonb`. Solo `nombre`, `numero_empleado`, `cedula`, `telefonos`, `tipo_contrato`. Campo omitido conserva; null en identificadores/contrato limpia; teléfonos [] limpia; nombre no vacío; sin cambios puede devolver `SIN_CAMBIOS`. Requiere personal activo de temporada y permiso editar. No modificar plaza ni cargo operativo. Persona global, contrato por temporada. No editar directorio externo sin pertenencia.

## B6. rpc_guardar_equipo_plazas — B5

Comunes + `p_modo text, p_ubicacion_id uuid, p_equipo_id uuid DEFAULT NULL, p_codigo text DEFAULT NULL, p_descripcion text DEFAULT NULL, p_cargo_id uuid DEFAULT NULL, p_cargo_nombre text DEFAULT NULL, p_departamento text DEFAULT NULL, p_cantidades jsonb DEFAULT '{}'`.

- `REGISTRAR_EQUIPO`: código 1–40 caracteres, inicial alfanumérica, resto alfanumérico, espacio, punto, guion, underscore o barra; normalizar mayúsculas/espacios. Descripción opcional ≤100. No enviar equipo_id. Rechazar código duplicado y puestos reservados (Planta, Administrativo, Cuarto de herramientas, Sin asignar, Sin equipo, Sin frente, Camión alquilado, Cambios de turno, Sin tipo definido). No copiar catálogo operativo ni inferir tipos.
- `INCORPORAR_EQUIPO`: equipo_id disponible o retirado sin ubicación y sin plazas activas; sin código/descripción. Equipo ya incorporado → no repetir; en otro frente → B7 movimiento. `AGREGAR_PLAZAS`: equipo activo en ubicación seleccionada, al menos una plaza. No enviar código/descripción.
- `p_cantidades` objeto con `t1`, `t2`, `t3`, `sin_turno`, enteros 0–50 por turno; omitir claves equivale a cero. Total positivo requiere exactamente cargo_id o cargo_nombre y departamento del contexto. Cargo abierto, normalización y reutilización por servidor; no crear cargo si total cero. Cero permitido en registrar/incorporar, no en agregar plazas. Contrato previsto de plazas nuevas null. Una sola escritura después de confirmar configuración; cancelar no escribe. No guardar en “Sin frente”.
- Permisos: gestionar_equipo para registrar/incorporar; gestionar_plaza para agregar o cualquier total positivo. El traslado requiere mover_equipo. No editar catálogo, plazas individuales ni cantidad existente; solo agregar.

## B7. rpc_mover_equipo — B6

Comunes + `p_equipo_id uuid, p_ubicacion_origen_id uuid, p_modo text, p_ubicacion_destino_id uuid DEFAULT NULL, p_personal_ids uuid[] DEFAULT []`.

| Modo | Efecto |
| --- | --- |
| TODOS | Equipo y todas las plazas activas (incluidas vacantes) al destino; todos ocupantes acompañan. |
| NINGUNO | Equipo y plazas al destino, todas las plazas quedan vacantes; trabajadores permanecen en origen sin plaza/equipo. |
| SELECCION | Como TODOS pero ocupantes no elegidos permanecen en origen; sus plazas quedan vacantes en destino. Selección no vacía, IDs de `personal`, no persona, sin repetidos. |
| RETIRAR | Sin destino ni selección; equipo queda en catálogo disponible sin ubicación, plazas se desactivan y desvinculan, ocupantes permanecen sin plaza conservando datos operativos de origen. |

Destino real, activo, misma temporada, distinto del origen, no “Sin frente”. Selección debe pertenecer a equipo. Permiso mover_equipo. Equipo sin plazas admite traslado. Supervisor destino decidido por servidor. Aplicar filas completas (incluidas inactivas) y derivar UI; no borrar catálogo por retiro.

## B8. Auditoría y sincronización — B7

`rpc_revertir_movimiento`: comunes + `p_movimiento_id uuid, p_motivo text DEFAULT NULL` (≤500). Permiso revertir. No revertir reversión ni movimiento ya revertido. Servidor verifica conflictos posteriores y dependencias; respuesta incluye restauraciones y posibles IDs eliminados. Marcar original revertido por `reversion_de_id`, conservar ambos movimientos.

`rpc_obtener_movimientos`: `p_zafra_id uuid, p_antes_revision bigint DEFAULT NULL, p_limite integer DEFAULT 50` (1–100). Devuelve `{ok,zafra_id,movimientos,hay_mas,siguiente_cursor}`. Cursor exclusivo, orden descendente. Deduplicar por movimiento.id; no reemplazar historia cargada. No consultar al abrir pestaña si ya hay historial del contexto.

`rpc_obtener_contexto` con revisión actual local devuelve:
- `sin_cambios`: misma revisión, `operaciones:[]`, metadatos `zafra`, `temporadas`, `departamentos`, `permisos`, `desde_revision`, `revision`. No vaciar caches.
- `incremental`: `operaciones` (respuestas B3) consecutivas ascendentes hasta 100; validar lote completo y aplicar de forma atómica. Actualizar metadatos/permisos. No suponer `resumen` ni arrays completas.
- `completo`: fallback por salto, >100 pendientes, revisión futura, o carga inicial. Reemplazar datos e historia de temporada; invalidar selecciones que ya no existan. Cambio de temporada siempre completo.

No Realtime ni polling automático en V19. Sincronización manual y recuperación ante conflicto; impedir cambiar temporada mientras hay escritura incierta. No afirmar que concurrencia real o HTTP ya están validados: verificar en Z16 con cuentas autorizadas y prueba aislada, previa autorización para escrituras. Nunca usar credenciales de pruebas en archivos.

## B9. Permisos y errores de integración

Códigos existentes: `zafra.acceder`, `zafra.distribucion.ver`, `.editar_personal`, `.cubrir_vacante`, `.mover_personal`, `.gestionar_equipo`, `.gestionar_plaza`, `.mover_equipo`, `.revertir` (prefijo `zafra.distribucion` para los últimos). `registrar_personal` es boolean derivado editar + cubrir, no nuevo permiso. Reutilizar guard y navegación existentes; decisiones de UI no sustituyen autorización del servidor. Mantener la restricción de V19 de escrituras solo para temporada PRUEBA durante esta integración; levantarla requiere decisión separada. Sesión expirada → flujo existente de autenticación y limpiar datos al cerrar/cambiar usuario. No publicar información personal en fixtures.

### Verificación puntual, solo si hay discrepancia

Consulta de solo lectura: `SELECT proname, pg_get_function_arguments(p.oid) FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace WHERE n.nspname='zafra' AND proname='NOMBRE_RPC';` Sustituir nombre por la RPC del spec. Para una tabla consultar `information_schema.columns` con `table_schema='zafra' AND table_name='NOMBRE'`. No leer todas las funciones internas ni modificar el contrato. Reportar discrepancias con evidencia y detener únicamente el flujo afectado.
