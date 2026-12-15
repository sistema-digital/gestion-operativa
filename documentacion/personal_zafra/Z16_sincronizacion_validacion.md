# Z16 — Sincronización incremental y validación integral

## Objetivo y dependencias

Implementar exclusivamente esta entrega de B8, manteniendo fidelidad funcional y visual a V19. Dependencias: Z01–Z15 (en especial Z15). Comprobar que la entrega anterior y los contratos pertinentes existen y pasan sus criterios; no implementar dependencias faltantes por iniciativa propia.

## Fuentes acotadas

- `ZAFRA_BACKEND.md`: B0, B2, B3, B8, B9.
- `ZAFRA_UI_INDEX.md`: U2 Z16 + U3; HTML `referencias/Personal_Zafra_2027_Supabase_V19.html`: applyContext (273), syncContext (276), retryWrite (280), eventos 288–291.
- Repositorio: leer AGENTS y convenciones; inspeccionar solo archivos relevantes al alcance y dependencia inmediata. Localizar por nombre si número de línea cambió.

## Archivos autorizados (rutas propuestas)

`src/stores/dbequipos/zafra/zafra.store.ts, helpers, shell Z04, tests de integración zafra y documentación de resultados`. Crear/editar únicamente archivos de esta responsabilidad y tests directos. Los nombres son propuestas adaptables a convenciones reales; reportar rutas finales. No reestructurar otros módulos ni tocar specs siguientes. Si una modificación de archivo compartido es imprescindible, limitarla al punto de integración y documentarla.

## Implementación y reglas específicas

Conectar botón Sincronizar del shell a contexto con temporada y revisión local; estados sin_cambios (metadatos, no vaciar), incremental (validar lote completo y continuidad antes de aplicar), completo (reemplazar estado); caída/revisión incompatible solicita completo sin bucle. Cerrar/invalidar selección y modales obsoletos, conservar filtros válidos y resetear historial según contexto. Bloquear sync/cambio temporada mientras escritura incierta; reintento mismo payload. No polling ni Realtime. Ejecutar regresión de Z01–Z15 y revisar coincidencia visual de las cuatro vistas y modales vs HTML/captura. Prueba HTTP autenticada y concurrencia de dos conexiones solo con autorización y entorno de prueba; no inventar credenciales ni modificar datos reales, usar fixtures aislados o revertir con permiso. Si no hay acceso documentar pendiente y entregar pasos reproducibles al usuario. No cambiar backend ni quitar restricción PRUEBA; no actualizar version.json/commit sin aprobación.

## Criterios de aceptación y pruebas

Pruebas sin cambios, lote consecutivo, salto/100+ fallback, revisión futura, metadatos/permisos, carrera de respuesta y cierre sesión. Confirmar contabilidad RPC: carga 1, consultas/filtros 0, cada escritura 1, historial/sync bajo demanda. Suite de tests dirigida, comparar UI móvil/web. Informe distingue mocks, PostgreSQL y HTTP real; no declarar B8 completo si gates obligatorios fallan.

- El resultado respeta los contratos existentes y el alcance. Los casos de rechazo no modifican estado local ni remoto; las pruebas mock no se presentan como pruebas reales.
- En entregas visuales, comparar con fragmentos V19 indicados y adjuntar evidencia o declarar por qué no fue posible. En entregas de infraestructura, demostrar contrato con tests sin UI artificial.

## Reglas de ejecución

1. Leer `AGENTS.md` y `documentacion/promptFilesProject.md`; seguir sus reglas y las instrucciones de repositorio que estén vigentes. Verificar `pnpm exec prettier --version`, Zod y dependencias existentes antes de modificar; no instalar sin aprobación. Usar TS estricto, Zod, Lucide, Vue Multiselect para listas/selectores, utilidad `formatCompactPanamaDate.ts` para UTC, tamaños xs/sm y responsive. No usar `any`/`unknown` explícitos sin autorización según AGENTS.
2. Leer solo las secciones/anclas indicadas, no todos los specs ni HTML completo. Inspeccionar archivos creados por dependencias, `git status` y pruebas pertinentes; no asumir que una fase anterior existe por nombre. Si ruta propuesta no encaja, localizar convención real y reportar ajuste mínimo. No reescribir módulos existentes.
3. El spec fija alcance; backend verificado fija contrato, repositorio fija arquitectura y HTML V19 fija diseño. Si hay contradicción, reportarla con evidencia y resolver solo si es compatible y dentro del alcance; no inventar RPC/campos/reglas. No cambiar Supabase, RLS, auth, esquema, dependencias, ni otros módulos. No importar datos del HTML a Supabase. Escrituras de validación solo en PRUEBA, previa autorización de pruebas remotas. Usar mocks ficticios para unit tests.
4. Formatear archivos modificados con Prettier. Ejecutar pruebas dirigidas Vitest de esta entrega y regresiones directas cuando sea posible, registrar comandos/resultados. `pnpm lint` es `vue-tsc --noEmit` de proyecto completo; no inventar lint por archivo ni ejecutarlo contra AGENTS. Entregar comando real de verificación de tipos para que el usuario lo ejecute y lista de archivos afectados. No modificar `version.json`, commits, specs previos ni publicar cambios sin aprobación.
5. UI: copiar jerarquía, densidad, textos, iconos, spacing, estados y responsive del HTML, no rediseñar. No copiar login, clave, datos embebidos, `innerHTML`, listeners globales, CSS experimental ni el HTML dentro de código productivo. Reutilizar componentes existentes; no hacer componentes o stores redundantes. No afirmar comparación visual sin evidencia.

## Cierre obligatorio y continuidad

Reportar: criterios uno por uno (PASS/FAIL/NO EJECUTADO con evidencia), archivos creados/modificados, comandos de prueba y formateo, instrucciones reales de typecheck, diferencias de UI/backend, pendientes y decisiones. No declarar éxito si falta criterio obligatorio. Preguntar por actualización de specs/version.json según AGENTS; no hacerlo automáticamente. No ejecutar el siguiente spec en esta sesión.

Generar **un prompt autocontenido listo para copiar/pegar en un chat nuevo**, en bloque de código de texto, adaptando el siguiente modelo a las rutas reales y agregando únicamente los hechos de esta entrega que necesita la siguiente. Si hay un criterio obligatorio pendiente, generar prompt para corregir Z16, no avanzar.

```text
Valida exclusivamente los pendientes documentados de Z16 en una ejecución nueva. No inicies otro módulo, ni despliegues ni habilites producción sin autorización. Reporta evidencia real de cada pendiente y solicita decisión sobre el cierre de B8.
```
