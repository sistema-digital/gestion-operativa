# Z01 — Contratos TypeScript y servicios

## Objetivo y dependencias

Implementar exclusivamente esta entrega de B8, manteniendo fidelidad funcional y visual a V19. Dependencias: Ninguna; preparar base del módulo.

## Fuentes acotadas

- `ZAFRA_BACKEND.md`: B0–B9 (solo contratos).
- `ZAFRA_UI_INDEX.md`: U2 Z01; HTML `referencias/Personal_Zafra_2027_Supabase_V19.html`: http, rpc, writeAllowed (255–258, 277).
- Repositorio: leer AGENTS y convenciones; inspeccionar solo archivos relevantes al alcance y dependencia inmediata. Localizar por nombre si número de línea cambió.

## Archivos autorizados (rutas propuestas)

`src/stores/dbequipos/zafra/zafra.types.ts, zafra.schemas.ts, zafra.service.ts y pruebas asociadas`. Crear/editar únicamente archivos de esta responsabilidad y tests directos. Los nombres son propuestas adaptables a convenciones reales; reportar rutas finales. No reestructurar otros módulos ni tocar specs siguientes. Si una modificación de archivo compartido es imprescindible, limitarla al punto de integración y documentarla.

## Implementación y reglas específicas

Definir DTO de ocho tablas, identidad, filas proyectadas y respuesta discriminada de contexto completo/incremental/sin_cambios, respuesta de escritura e historial. Definir entradas discriminadas de las siete RPC, respetando defaults, opcionalidad y null; usar Zod para frontera de datos sin any/unknown explícitos (seguir AGENTS.md; si resulta imprescindible, pedir autorización). Validar revisiones enteras seguras, UUID, turnos y contratos; detalle de auditoría según tipo, sin exigir campos inexistentes. Crear servicio sin estado que use el cliente equipos ya existente y `.schema('zafra').rpc()`. Resolver export real leyendo `src/lib/supabase.ts` y patrón `src/stores/dbequipos/engrase/filtrosEngrase.service.ts` y types. No modificar cliente común salvo bloqueo y autorización. Servicio no genera UUID ni hace retry de escrituras; devuelve respuesta validada/error tipado. No store ni UI.

## Criterios de aceptación y pruebas

Pruebas de servicio mock: siete nombres exactos y schema; ausencia de `.from`, uso de null/omisión correcto, errores de respuesta inválida propagados. Zod rechaza UUID/turno/revisión inválidos y distingue contexto incremental sin arrays completas. Verificar payload de mover equipo con personal IDs y no persona IDs. Los contratos no inventan parámetros; no credenciales hardcodeadas.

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

Generar **un prompt autocontenido listo para copiar/pegar en un chat nuevo**, en bloque de código de texto, adaptando el siguiente modelo a las rutas reales y agregando únicamente los hechos de esta entrega que necesita la siguiente. Si hay un criterio obligatorio pendiente, generar prompt para corregir Z01, no avanzar.

```text
Implementa exclusivamente `documentacion/personal_zafra/Z02_store_contexto.md`. Comprueba Z01 y sus dependencias en el repositorio. Lee AGENTS.md, las secciones del contrato y las anclas del HTML que indica ese spec; no leas el HTML completo. Reutiliza los archivos y pruebas ya implementados; no modifiques el backend ni otros módulos. Conserva la UI de V19. Aplica sus criterios de aceptación y genera el prompt de continuidad al finalizar.
```
