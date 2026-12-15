# Z07 — Cobertura con trabajador existente

## Objetivo y dependencias

Implementar exclusivamente esta entrega de B8, manteniendo fidelidad funcional y visual a V19. Dependencias: Z01–Z06 (en especial Z06). Comprobar que la entrega anterior y los contratos pertinentes existen y pasan sus criterios; no implementar dependencias faltantes por iniciativa propia.

## Fuentes acotadas

### Backend — `ZAFRA_BACKEND.md`

Consultar exclusivamente:

- B1.1 — Identidad e integridad.
- B3 — Contrato común de escritura.
- B4 — `rpc_asignar_personal`, modalidad `CUBRIR_VACANTE`.
- B9 — Permisos y errores de integración.

### Interfaz — `ZAFRA_UI_INDEX.md`

Consultar la fila Z07 de la sección U2 — Localizadores por spec.

### HTML de referencia

Archivo: `referencias/Personal_Zafra_2027_Supabase_V19.html`.

Inspeccionar únicamente las siguientes funciones:

| Función              | Líneas  | Responsabilidad             |
| -------------------- | ------- | --------------------------- |
| `openCover`          | 137–165 | Apertura del modal.         |
| `paintCoverSearch`   | 137–165 | Interfaz de búsqueda.       |
| `coverPriority`      | 137–165 | Priorización de candidatos. |
| `paintCoverResults`  | 137–165 | Resultados de búsqueda.     |
| `paintCoverExisting` | 170     | Confirmación de asignación. |
| `commitMove`         | 110     | Integración del movimiento. |

Consultar únicamente los estilos CSS asociados a estas funciones, identificados en el índice de UI.

### Repositorio

Leer `AGENTS.md` y las convenciones aplicables. Inspeccionar únicamente los archivos relacionados con Z07 y sus dependencias inmediatas.

No leer el HTML completo ni implementar funcionalidades de otros specs.

## Archivos autorizados (rutas propuestas)

`src/components/zafra/vacancies/CubrirVacanteModal.vue y piezas de búsqueda, enlaces en distribución y vacantes; store acción delegada`. Crear/editar únicamente archivos de esta responsabilidad y tests directos. Los nombres son propuestas adaptables a convenciones reales; reportar rutas finales. No reestructurar otros módulos ni tocar specs siguientes. Si una modificación de archivo compartido es imprescindible, limitarla al punto de integración y documentarla.

## Implementación y reglas específicas

Modal unificado V19: contexto de plaza, búsqueda en personal + directorio, grupos disjuntos prioritarios sin frente, sin equipo, mismo cargo, mismo departamento; cada candidato solo primer grupo, orden alfabético. Otros candidatos por búsqueda; búsqueda hasta 30, no truncar grupos iniciales por cap global. Sin equipo no equivale disponible. Seleccionar persona existente, mostrar origen y confirmar si corresponde (V19 muestra confirmación de asignación). Con plaza de origen exigir mover_personal además de cubrir; sin plaza/directorio no generar vacante anterior. Enviar personaId y plazaId reales, origen null o UUID. Usar motor Z03; conservar modal/error en rechazo. CTA registrar nuevo reservado para Z08. No implementar intercambio o destino nuevo.

## Criterios de aceptación y pruebas

Casos sin frente, sin equipo, mismo cargo/depto, externo y ocupado; prioridad sin duplicados. Confirmación/cancelación no escritura prematura. Payload CUBRIR_VACANTE, permisos según origen, actualización de matriz y listados con una RPC y sin recarga.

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

Generar **un prompt autocontenido listo para copiar/pegar en un chat nuevo**, en bloque de código de texto, adaptando el siguiente modelo a las rutas reales y agregando únicamente los hechos de esta entrega que necesita la siguiente. Si hay un criterio obligatorio pendiente, generar prompt para corregir Z07, no avanzar.

```text
Implementa exclusivamente `documentacion/personal_zafra/Z08_registrar_personal.md`. Comprueba Z07 y sus dependencias en el repositorio. Lee AGENTS.md, las secciones del contrato y las anclas del HTML que indica ese spec; no leas el HTML completo. Reutiliza los archivos y pruebas ya implementados; no modifiques el backend ni otros módulos. Conserva la UI de V19. Aplica sus criterios de aceptación y genera el prompt de continuidad al finalizar.
```
