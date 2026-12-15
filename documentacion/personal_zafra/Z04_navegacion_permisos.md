# Z04 — Shell, navegación y permisos

## Objetivo y dependencias

Implementar exclusivamente esta entrega de B8, manteniendo fidelidad funcional y visual a V19. Dependencias: Z01–Z03 (en especial Z03). Comprobar que la entrega anterior y los contratos pertinentes existen y pasan sus criterios; no implementar dependencias faltantes por iniciativa propia.

## Fuentes acotadas

- `ZAFRA_BACKEND.md`: B0, B2, B9; U1.
- `ZAFRA_UI_INDEX.md`: U1, U2 Z04; HTML `referencias/Personal_Zafra_2027_Supabase_V19.html`: estructura (49), nav (52), can (248), liveRender (274).
- Repositorio: leer AGENTS y convenciones; inspeccionar solo archivos relevantes al alcance y dependencia inmediata. Localizar por nombre si número de línea cambió.

## Archivos autorizados (rutas propuestas)

`src/router/index.ts, navegación/guard reales localizados, src/views/zafra/ZafraView.vue y componentes shell zafra`. Crear/editar únicamente archivos de esta responsabilidad y tests directos. Los nombres son propuestas adaptables a convenciones reales; reportar rutas finales. No reestructurar otros módulos ni tocar specs siguientes. Si una modificación de archivo compartido es imprescindible, limitarla al punto de integración y documentarla.

## Implementación y reglas específicas

Consultar `src/layouts/DefaultLayout.vue`, `src/router/index.ts`, `src/stores/userStore.ts` y reglas de navegación existentes; localizar módulo Engrase como ejemplo, no leer todo repo. Integrar módulo Personal de zafra con acceso `zafra.acceder`/lectura según patrón real; si navegación se define en otro archivo, localizar y justificar. Crear shell con encabezado temporada, cuatro pestañas Distribución/Personal/Vacantes/Movimientos (usar patrón rutas o tabs existente), buscador reservado, barra de conexión/estado mínima, selector temporada. Distribución default; conectar carga inicial deduplicada y selector con contexto completo; no doble llamada por cada pestaña. Estados loading/error/sin autorización y cierre sesión; no copiar login V19 ni cliente nuevo. Montar placeholders no interactivos para vistas aún no implementadas. No reordenar navegación ajena.

## Criterios de aceptación y pruebas

Usuario autorizado entra y ve shell, no autorizado no accede ni carga datos. Cambiar pestaña no vuelve a cargar contexto. Selector real usa ID y bloquea durante pendiente. Cerrar sesión limpia store. Visual comparativo header/nav escritorio y móvil; no sidebar duplicado.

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

Generar **un prompt autocontenido listo para copiar/pegar en un chat nuevo**, en bloque de código de texto, adaptando el siguiente modelo a las rutas reales y agregando únicamente los hechos de esta entrega que necesita la siguiente. Si hay un criterio obligatorio pendiente, generar prompt para corregir Z04, no avanzar.

```text
Implementa exclusivamente `documentacion/personal_zafra/Z05_distribucion_filtros.md`. Comprueba Z04 y sus dependencias en el repositorio. Lee AGENTS.md, las secciones del contrato y las anclas del HTML que indica ese spec; no leas el HTML completo. Reutiliza los archivos y pruebas ya implementados; no modifiques el backend ni otros módulos. Conserva la UI de V19. Aplica sus criterios de aceptación y genera el prompt de continuidad al finalizar.
```
