# Z13 — Configuración abierta de cargos y plazas

## Objetivo y dependencias

Implementar exclusivamente esta entrega de B8, manteniendo fidelidad funcional y visual a V19. Dependencias: Z01–Z12 (en especial Z12). Comprobar que la entrega anterior y los contratos pertinentes existen y pasan sus criterios; no implementar dependencias faltantes por iniciativa propia.

## Fuentes acotadas

- `ZAFRA_BACKEND.md`: B3, B6 completo, B9.
- `ZAFRA_UI_INDEX.md`: U2 Z13; HTML `referencias/Personal_Zafra_2027_Supabase_V19.html`: roleCanonical/roleCombo/roleOpen/roleChoose (214–218), eqConfig/eqSave (220–221).
- Repositorio: leer AGENTS y convenciones; inspeccionar solo archivos relevantes al alcance y dependencia inmediata. Localizar por nombre si número de línea cambió.

## Archivos autorizados (rutas propuestas)

`src/components/zafra/equipment/ConfigurarPlazasModal.vue y modal Z12, schemas/acciones existentes`. Crear/editar únicamente archivos de esta responsabilidad y tests directos. Los nombres son propuestas adaptables a convenciones reales; reportar rutas finales. No reestructurar otros módulos ni tocar specs siguientes. Si una modificación de archivo compartido es imprescindible, limitarla al punto de integración y documentarla.

## Implementación y reglas específicas

Completar paso de configuración compartido para registro/incorporación/agregar plazas. Una fila cargo editable con sugerencias activas, permitir texto nuevo (vue-multiselect tags o patrón existente), teclado, normalizar para sugerir canónico sin crear antes de guardar; departamento cerrado desde contexto. Cantidades T1/T2/T3/Sin turno 0–50 enteros, default cero, total dinámico; cargo solo requerido con total positivo. Si equipo nuevo/disponible, permitir cero; agregar existentes exige positivo. Una única RPC REGISTRAR_EQUIPO/INCORPORAR_EQUIPO/AGREGAR_PLAZAS, enviar cargo nombre o ID nunca ambos; permiso equipo + plaza si corresponde. Activar Plaza EQ3. No editar/eliminar plazas existentes ni crear cargo suelto; no consultas para sugerencias.

## Criterios de aceptación y pruebas

Nueva maquinaria + nuevo cargo + varias plazas por turno en una RPC; normalización reutiliza cargo; cero no crea cargo; cantidades negativas/fraccionarias/51 rechazadas; departamento inválido y sin permiso no escribe; agregar conserva filas existentes. Comparación visual del formulario.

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

Generar **un prompt autocontenido listo para copiar/pegar en un chat nuevo**, en bloque de código de texto, adaptando el siguiente modelo a las rutas reales y agregando únicamente los hechos de esta entrega que necesita la siguiente. Si hay un criterio obligatorio pendiente, generar prompt para corregir Z13, no avanzar.

```text
Implementa exclusivamente `documentacion/personal_zafra/Z14_movimientos_equipos.md`. Comprueba Z13 y sus dependencias en el repositorio. Lee AGENTS.md, las secciones del contrato y las anclas del HTML que indica ese spec; no leas el HTML completo. Reutiliza los archivos y pruebas ya implementados; no modifiques el backend ni otros módulos. Conserva la UI de V19. Aplica sus criterios de aceptación y genera el prompt de continuidad al finalizar.
```
