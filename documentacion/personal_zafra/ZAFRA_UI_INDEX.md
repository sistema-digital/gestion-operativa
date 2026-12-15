# Zafra — mapa de navegación del HTML V19

## U0. Referencia visual congelada

Archivo: `referencias/Personal_Zafra_2027_Supabase_V19.html` (294 líneas, 144901 bytes). SHA-256: `bdad2945494ac9400d308000936d767ecc583956f673b71aeca7864274a33415`. Copia íntegra, no reformatar: las líneas son referencias a esta versión. `referencias/zafra_v19_prueba_ui.png` es captura de prueba de interfaz, no evidencia de datos actuales ni de HTTP autenticado. El HTML contiene conexión pública y login propio de prueba: copiar apariencia y comportamiento, no ejecutar ni reutilizar su autenticación, clave, listeners globales o `innerHTML` en Vue. No incluir este HTML en `public/`, build o navegación productiva.

Usar `rg -n 'function NOMBRE\(' documentacion/specs/zafra/referencias/Personal_Zafra_2027_Supabase_V19.html` para localizar; después extraer únicamente líneas de la función o fragmento necesario. Muchas líneas tienen varias funciones; evitar imprimir líneas enormes de CSS/JS completas. Extraer selector exacto (por ejemplo con script local) y sus media queries. No pegar el HTML completo al modelo. Las funciones son anclas estables, los rangos son ayudas para la copia congelada.

## U1. Aspecto y composición transversal

- Fuente visual: HTML, no diseñar nueva UI. Mantener módulo integrado en shell ERP existente, sin agregar sidebar, login independiente ni duplicar layout global. Canvas beige, tarjetas blancas, acentos verde petróleo, bordes sutiles, textos densos xs/sm, títulos sobrios. Leer tokens `:root`, selectores de `.module`, `.card`, `.modulehead`, `.modulebar`, `.nav`, `.kpi`, `.toolbar`, `.field` (líneas 1–8, 49, 52). Tomar colores, proporciones y espaciado del CSS específico, no inventarlos.
- Usar Vue template, reactividad, Pinia, clases Tailwind y componentes del proyecto; no copiar JS monolítico, IDs DOM numéricos temporales, `innerHTML`, estilos globales ni experimentos antiguos. Conservar jerarquía visual, textos, iconos Lucide, estados de foco/hover, orden, responsive y densidad. No añadir pantallas, opciones o acciones que no figuren en V19. Usar Vue Multiselect para selects y tags donde aplique, respetando apariencia. Scroll de tablas horizontal en móvil, evitar que todo el viewport desborde.
- Modos seleccionados: F3 filtros rápidos, T3 matriz, E1 modal de equipos, EQ3 acciones inline; M2 clic + M3 arrastre. No portar alternativas F1/F2/F4, T1/T2, E2/E3, compare/lanes/overview, modos de prototipo ni funciones antiguas no alcanzables. “Clásica/Por departamento/Consolidada” sí son modos vigentes de agrupación T3.

## U2. Localizadores por spec

| Spec | Funciones y líneas a leer | Selectores / referencia visual |
| --- | --- | --- |
| Z01 | http, rpc, writeAllowed: 255–258, 277 | Sin UI; usar cliente existente, no login V19 |
| Z02 | reproject, applyContext: 265–273; locId/locName: 249–251 | Proyección local; no estilos |
| Z03 | applyDelta, writeRPC, retryWrite, operationError: 272, 277–280; mergeMovement: 260 | `.livebar`, `.liveerror`, `.pending`, `.covererror`, `.movetoast` |
| Z04 | nav/state: 52; can: 248; liveRender: 274; estructura: 49 | `.modulehead`, `.modulebar`, `.nav`, `.searchwrap`, `.livebar` |
| Z05 | phoneInline, tablePerson, drawMatrix, quickShifts, qfiltered, quickbar, distribution: 67–88; eqPanelTitle/eqCell: 190–192 | `.quickcard.f3.simplefilters`, `.quickbtn`, `.newmatrix.t3`, `.matrixgroup`, `.eqcell`, `.cargocell`, `.shiftcell`, `.mperson`, `.personphones`, `.dash`, `.tableoptions` |
| Z06 | people, vacancies: 89; openPerson, closeDrawer, search: 90–91; eqGlobalMatches/Results: 206–207 | `.toolbar`, `.drawer`, `.drawerback`, `.searchresults`, `.result`, `.personphones` |
| Z07 | openCover, closeCover, paintCoverSearch, coverPriority, coverResultRow, paintCoverResults, paintCoverExisting: 137–165,170; commitMove: 110 | `.coverdialog`, `.coversearch`, `.coverresults`, `.coverpriority`, `.coverpriorityhead`, `.coverresult`, `.covercontext`, `.coverwarning` |
| Z08 | paintCoverNew, addPhone, coverError, registerCover: 166–169 | `.coverform`, `.coverfields`, `.phonefields`, `.phonehead`, `.coveractions` |
| Z09 | editPerson: 283, submit: 287 | `.coverdialog`, `.coverform`, `.coverfields`; teléfonos textarea por línea |
| Z10 | tablePerson: 68; pathOf, moveOptions, moveHint, floatingMove, closeMove, paintMove, targetMove, commitMove: 95–110; moveClick y drag: 114–131 | `.mwrap`, `.chosen`, `.target`, `.over`, `.mact`, `.floatingmove`, `.floatlocations`, `.moveback`, `.movepanel` |
| Z11 | moveDestinationRow: 69; drawMatrix: 70–81; paintMove: 102–105; commitMove: 110; moveClick: 114–128 | `.mdestrow`, `.mdestbtn` (47–48), `.movepanel`, `.movesource` |
| Z12 | eqAddBtn, eqPanelTitle, eqCell: 190–192; eqShow/eqContext/eqSearchMarkup/eqOpenAdd/eqPaintResults/eqNew/eqNewSubmit: 197–205; eqSave: 221 | `.eqadd`, `.eqrow`, `.eqsearch`, `.eqheadright`, `.eqdialog`, `.coverform`, `.covercontext` |
| Z13 | roleCanonical/roleCombo/roleOpen/roleChoose/eqConfig/eqSave: 214–221 | `.eqrolecombo`, `.eqrolelist`, `.eqslots`, `.eqrolehelp` |
| Z14 | eqMove, eqPaintMove, eqSummary, eqCommit: 223–226; eqCell: 192 | `.eqradio`, `.eqcrew`, `.eqselect`, `.eqactions`, `.covercontext` |
| Z15 | history: 89; mergeMovement/describePath/projectHistory/latestUndo: 260–264; reverseMovement/moreHistory: 281–282 | tabla de movimientos, `.movetoast`, botones reversión y cargar más |
| Z16 | applyContext: 273; syncContext: 276; retryWrite: 280; eventos 288–291 | `.livebar`, estado ocupado/error, reintentar, selector temporada |

## U3. Reglas de fidelidad y pruebas

Distribución principal con cuatro KPI globales (personal registrado, vacantes, sin frente, sin turno), filtro ubicación default Frente 1 si existe, filtros horizontales F3, botones activos verde suave sin contador en botones, opción varias ubicaciones, mostrar Todos/Personal/Vacantes; T3 cargo en columna propia y equipo rowspan, nombres y teléfonos inline, círculo ámbar para vacante, guion sin plaza, equipo sin plazas visible solo sin filtros de departamento/turno/mostrar restrictivos. Acciones equipo debajo del código, una vez por equipo y ubicación, nunca en puesto textual. No duplicar acciones en agrupaciones.

Cada spec visual debe adjuntar evidencia comparativa de la sección implementada: captura del componente en web y ancho móvil representativo, estado normal y caso vacío/error pertinente; indicar si no se pudo capturar. No afirmar coincidencia pixel a pixel sin comparación. Las reglas del ERP (shell, componentes comunes, responsive) prevalecen sobre implementación técnica del prototipo, no sobre su diseño funcional. Diferencias necesarias se reportan, no rediseñar por iniciativa propia.
