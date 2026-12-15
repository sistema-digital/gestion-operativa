# Paquete de implementación B8 — Personal de zafra

**Objetivo:** portar fielmente la UI del HTML V19 a Vue/Pinia dentro de gestion-operativa, usando el backend ya implementado. No es código de aplicación ni migración. Contiene 16 specs, 2 referencias Markdown, este índice de inicio y 2 archivos visuales de referencia. Preparado el 15/12/2026. El esquema consultado estaba en revisión 10; no fijar valores de fixtures.

## Instalación y uso

Extraer el ZIP en la raíz de `gestion-operativa`, conservando `documentacion/personal_zafra/`. No copiar el HTML a `public/` ni ejecutarlo como aplicación integrada. No sobrescribir otros specs existentes sin revisar. En cada conversación usar un único spec y sus secciones de referencia. El agente debe leer archivos locales selectivamente, no cargar el ZIP entero ni el HTML completo a contexto. El ZIP no contiene credenciales de servicio; el HTML original sí conserva su configuración pública de prueba, que no debe copiarse al código Vue. Usar la sesión existente de CADASA.

## Secuencia obligatoria

| Spec | Entrega                                          | Archivo                                                              |
| ---- | ------------------------------------------------ | -------------------------------------------------------------------- |
| Z01  | Contratos TypeScript y servicios                 | [Z01_contratos_servicios.md](Z01_contratos_servicios.md)             |
| Z02  | Store y proyección del contexto                  | [Z02_store_contexto.md](Z02_store_contexto.md)                       |
| Z03  | Motor de escritura, deltas e idempotencia        | [Z03_motor_escritura.md](Z03_motor_escritura.md)                     |
| Z04  | Shell, navegación y permisos                     | [Z04_navegacion_permisos.md](Z04_navegacion_permisos.md)             |
| Z05  | Distribución T3 y filtros F3                     | [Z05_distribucion_filtros.md](Z05_distribucion_filtros.md)           |
| Z06  | Personal, vacantes, búsqueda y ficha             | [Z06_consultas_personal.md](Z06_consultas_personal.md)               |
| Z07  | Cobertura con trabajador existente               | [Z07_cubrir_vacantes.md](Z07_cubrir_vacantes.md)                     |
| Z08  | Registro de trabajador para cubrir vacante       | [Z08_registrar_personal.md](Z08_registrar_personal.md)               |
| Z09  | Edición desde ficha                              | [Z09_editar_personal.md](Z09_editar_personal.md)                     |
| Z10  | Traslados e intercambios M2/M3                   | [Z10_trasladar_personal.md](Z10_trasladar_personal.md)               |
| Z11  | Crear plaza de destino                           | [Z11_plaza_destino.md](Z11_plaza_destino.md)                         |
| Z12  | Catálogo e incorporación de equipos E1           | [Z12_catalogo_equipos.md](Z12_catalogo_equipos.md)                   |
| Z13  | Configuración abierta de cargos y plazas         | [Z13_cargos_plazas.md](Z13_cargos_plazas.md)                         |
| Z14  | Trasladar y retirar equipo                       | [Z14_movimientos_equipos.md](Z14_movimientos_equipos.md)             |
| Z15  | Historial y reversiones                          | [Z15_historial_reversiones.md](Z15_historial_reversiones.md)         |
| Z16  | Sincronización incremental y validación integral | [Z16_sincronizacion_validacion.md](Z16_sincronizacion_validacion.md) |

Fuentes compartidas: [ZAFRA_BACKEND.md](ZAFRA_BACKEND.md), [ZAFRA_UI_INDEX.md](ZAFRA_UI_INDEX.md). Prototipo: `referencias/Personal_Zafra_2027_Supabase_V19.html`. Captura: `referencias/zafra_v19_prueba_ui.png` (prueba visual simulada, no prueba de HTTP).

## Prompt inicial (copiar y pegar)

```text
Implementa exclusivamente Z01 — Contratos TypeScript y servicios, siguiendo `documentacion/personal_zafra/Z01_contratos_servicios.md`.

La meta de B8 es reproducir fielmente la UI del HTML V19 en Vue/Pinia y conectar las siete RPC existentes de la base equipos, esquema zafra. No rediseñes, no modifiques Supabase ni hagas otras fases. Lee AGENTS.md y documentacion/promptFilesProject.md y únicamente las secciones de ZAFRA_BACKEND.md y anclas del HTML que indica Z01. Reutiliza el cliente autenticado real del proyecto. No leas el HTML entero ni inventes contratos. Valida dependencias, formatea y ejecuta las pruebas dirigidas del spec. Reporta evidencias y pendientes reales; al finalizar genera un prompt listo para copiar y pegar para Z02, solo si Z01 cumple los criterios obligatorios. No implementes Z02 en esta ejecución. Si falta un criterio, genera el prompt de corrección de Z01.
```

## Control de continuidad

Guardar el reporte de cada fase en el chat o registro del proyecto, incluyendo rutas reales y evidencias, y usar el prompt de cierre en una conversación nueva. No marcar fases como completadas por el mero hecho de existir su MD. No pedir al modelo resolver simultáneamente los 16 specs. Las entregas Z01–Z04 no requieren una UI funcional completa; Z05–Z06 dejan consulta operativa y Z07–Z15 agregan acciones. Z16 exige regresión y distingue validación mock de HTTP real. Concurrencia real, HTTP y eventual paso a producción quedan pendientes hasta verificación explícita. No levantar la restricción de escritura PRUEBA sin autorización.
