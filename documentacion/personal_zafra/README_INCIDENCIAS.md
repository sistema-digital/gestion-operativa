# Extensión de incidencias de turno — Z17 a Z19

Backend desplegado en `equipos`, esquema `zafra`, migración `zafra_incidencias_turno_y_sincronizacion`.
Este paquete es una extensión de los 16 specs anteriores: no sustituye las funcionalidades existentes. Copiar el contenido de `documentacion/specs/zafra/` al directorio equivalente del repositorio. El HTML es referencia de diseño, no código a portar literalmente ni un archivo de producción.

## Orden

| Spec | Alcance | Dependencias |
|---|---|---|
| Z17 | Contrato, servicio, store y compatibilidad con auditoría | Z01–Z03, Z15–Z16 |
| Z18 | Menú contextual C, formulario y acciones | Z07, Z09–Z11, Z17 |
| Z19 | Fecha, filtro, visualización, historial y pruebas | Z05, Z06, Z15–Z18 |

Si Z01–Z16 aún no están completos, aplicar el documento `ZAFRA_INCIDENCIAS_BACKEND.md` como adenda a los contratos desde Z01. No ejecutar Z18 ni Z19 antes de sus dependencias. No hay que redeplegar SQL desde Vue. No generar tipos a partir del mock. No usar las referencias defectuosas de los specs anteriores para esta extensión.

## Referencias

- `ZAFRA_INCIDENCIAS_BACKEND.md`: contrato real, errores, límites y sincronización.
- `ZAFRA_INCIDENCIAS_UI_INDEX.md`: localizadores exactos del diseño C.
- `referencias/Personal_Zafra_Incidencias_Diseno_C.html` (341 líneas). SHA-256: `e30642d4aa7ed6670496d89f785aecb5daa3b7ee1281c155fa07f4d58580ef6c`.
- Capturas de menú y resultado en `referencias/`.

## Prompt inicial

Implementa únicamente `documentacion/specs/zafra/Z17_contratos_incidencias.md`. Lee sus fuentes acotadas y `AGENTS.md`. Respeta los módulos existentes y el esquema `zafra`. No modifiques la BD, no uses mock en producción, no implementes Z18/Z19 todavía. Ejecuta pruebas y verificación TypeScript; reporta archivos y criterios comprobados. Al terminar, entrega el prompt de Z18 (o de corrección de Z17 si quedan fallos).
