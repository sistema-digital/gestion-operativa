import { computed, ref } from "vue";
import { defineStore } from "pinia";
import {
  filtrarEquipos,
  initialFiltrosEngraseQuery,
} from "./filtrosEngrase.helpers";
import { filtrosEngraseService } from "./filtrosEngrase.service";
import type {
  EquipoEngraseListItem,
  EquipoAceiteDetalle,
  EquipoDetalleFull,
  EquipoFiltroDetalle,
  FiltroCodigoSugerencia,
  FiltroEquivalenciaRow,
  FiltrosEngraseQuery,
  EtapaEngrase,
} from "./filtrosEngrase.types";
import type { EquipoImagenPersistida } from "./edicion/equipoEngraseEdicion.types";

export type ResultadoAplicarEquipoCreado =
  { kind: "applied" } | { kind: "code_conflict"; mensaje: string };

const copiarEquipoLista = (
  equipo: EquipoEngraseListItem,
): EquipoEngraseListItem => ({
  ...equipo,
  etapas: equipo.etapas.map((etapa) => ({ ...etapa })),
});

const normalizarCodigo = (codigo: string): string =>
  codigo.trim().toLocaleLowerCase();
const normalizarNombre = (nombre: string): string =>
  nombre.trim().toLocaleLowerCase();
export const useFiltrosEngraseStore = defineStore(
  "dbequipos_engrase_filtros",
  () => {
    const equipos = ref<EquipoEngraseListItem[]>([]),
      etapas = ref<EtapaEngrase[]>([]),
      filtrosEquipo = ref<EquipoFiltroDetalle[]>([]),
      aceitesEquipo = ref<EquipoAceiteDetalle[]>([]),
      datosGeneralesEquipo = ref<EquipoDetalleFull | null>(null),
      equivalenciasPorFiltroId = ref<Record<number, FiltroEquivalenciaRow[]>>(
        {},
      ),
      sugerenciasCodigo = ref<FiltroCodigoSugerencia[]>([]),
      busquedaEquipos = ref(""),
      equipoSeleccionadoId = ref<number | null>(null),
      filtroSeleccionadoId = ref<number | null>(null),
      filtrosAplicados = ref<FiltrosEngraseQuery>(initialFiltrosEngraseQuery()),
      loadingInicial = ref(false),
      loadingEquipos = ref(false),
      loadingDetalleEquipo = ref(false),
      loadingAceitesEquipo = ref(false),
      loadingDatosGeneralesEquipo = ref(false),
      loadingCambioEstado = ref(false),
      loadingSugerencias = ref(false),
      errorInicial = ref<string | null>(null),
      errorEquipos = ref<string | null>(null),
      errorDetalle = ref<string | null>(null),
      errorAceitesEquipo = ref<string | null>(null),
      errorDatosGeneralesEquipo = ref<string | null>(null),
      errorCambioEstado = ref<string | null>(null),
      errorIntegracionCreacion = ref<string | null>(null);
    let etapasCargadas = false,
      idsCodigo = ref<Set<number> | null>(null),
      filtrosCache = new Map<number, EquipoFiltroDetalle[]>(),
      aceitesCache = new Map<number, EquipoAceiteDetalle[]>(),
      datosGeneralesCache = new Map<string, EquipoDetalleFull | null>(),
      imagenesRequest = new Map<string, Promise<void>>(),
      equiposRequest: Promise<void> | null = null,
      request: Promise<void> | null = null,
      sugerenciasRequest = 0;
    const equiposVisibles = computed(() =>
      filtrarEquipos(
        equipos.value,
        filtrosAplicados.value,
        idsCodigo.value,
        filtrosAplicados.value.tipoFiltroId
          ? new Set(
              filtrosEquipo.value
                .filter(
                  (x) =>
                    x.tipo_filtro_id === filtrosAplicados.value.tipoFiltroId,
                )
                .map((x) => x.equipo_id),
            )
          : null,
      ),
    );
    const equipoSeleccionado = computed(
        () =>
          equipos.value.find((x) => x.id === equipoSeleccionadoId.value) ??
          null,
      ),
      filtroSeleccionado = computed(
        () =>
          filtrosEquipo.value.find(
            (x) => x.id === filtroSeleccionadoId.value,
          ) ?? null,
      ),
      conteoPorTipoEquipo = computed(() =>
        Object.entries(
          equiposVisibles.value.reduce<Record<string, number>>((a, x) => {
            a[x.tipo_equipo] = (a[x.tipo_equipo] ?? 0) + 1;
            return a;
          }, {}),
        ),
      ),
      totalFiltrosEquipo = computed(() => filtrosEquipo.value.length),
      totalConEquivalencias = computed(
        () =>
          filtrosEquipo.value.filter(
            (x) => (equivalenciasPorFiltroId.value[x.filtro_id] ?? []).length,
          ).length,
      ),
      totalEnListaCompras = computed(
        () =>
          filtrosEquipo.value.filter((x) => x.filtro.esta_en_lista_compras)
            .length,
      ),
      hayFiltrosActivos = computed(() =>
        Object.values(filtrosAplicados.value).some(
          (x) => x !== null && x !== "" && x !== "activo",
        ),
      );
    async function cargarEtapas(force = false) {
      if (etapasCargadas && !force) return;
      etapas.value = await filtrosEngraseService.obtenerEtapas();
      etapasCargadas = true;
    }
    async function solicitarEquipos() {
      if (equiposRequest) return equiposRequest;
      equiposRequest = (async () => {
        loadingEquipos.value = true;
        errorEquipos.value = null;
        try {
          equipos.value = await filtrosEngraseService.obtenerEquipos();
        } catch (e) {
          errorEquipos.value =
            e instanceof Error ? e.message : "No se pudieron cargar equipos";
        } finally {
          loadingEquipos.value = false;
          equiposRequest = null;
        }
      })();
      return equiposRequest;
    }
    async function cargarEquipos() {
      await solicitarEquipos();
      await asegurarSeleccion();
    }
    async function asegurarEquiposCargados() {
      if (equipos.value.length > 0) return;
      await solicitarEquipos();
    }
    async function cargarImagenEquipo(equipoId: number): Promise<void> {
      const equipo = equipos.value.find((item) => item.id === equipoId);
      if (
        !equipo ||
        !equipo.tiene_imagen_main ||
        !equipo.main_storage_path ||
        equipo.imageUrl
      )
        return;
      const pathSolicitado = equipo.main_storage_path;
      const requestKey = `${equipoId}:${pathSolicitado}`;
      const pendiente = imagenesRequest.get(requestKey);
      if (pendiente) return pendiente;
      const solicitud = (async () => {
        try {
          const imageUrl =
            await filtrosEngraseService.crearUrlFirmadaImagen(pathSolicitado);
          const indice = equipos.value.findIndex(
            (item) => item.id === equipoId,
          );
          if (
            indice < 0 ||
            equipos.value[indice]?.main_storage_path !== pathSolicitado
          )
            return;
          equipos.value[indice] = { ...equipos.value[indice], imageUrl };
        } catch {
          // La imagen es complementaria: un fallo no debe romper el listado.
        } finally {
          imagenesRequest.delete(requestKey);
        }
      })();
      imagenesRequest.set(requestKey, solicitud);
      return solicitud;
    }
    function limpiarDatosEquipoSeleccionado(): void {
      filtroSeleccionadoId.value = null;
      filtrosEquipo.value = [];
      aceitesEquipo.value = [];
      datosGeneralesEquipo.value = null;
      equivalenciasPorFiltroId.value = {};
      errorDetalle.value = null;
      errorAceitesEquipo.value = null;
      errorDatosGeneralesEquipo.value = null;
    }
    function limpiarSeleccionEquipo(): void {
      equipoSeleccionadoId.value = null;
      limpiarDatosEquipoSeleccionado();
    }
    async function asegurarSeleccion() {
      if (
        equipoSeleccionadoId.value !== null &&
        !equiposVisibles.value.some((x) => x.id === equipoSeleccionadoId.value)
      ) {
        limpiarSeleccionEquipo();
      }
    }
    async function cargarFiltrosEquipo(id: number, force = false) {
      if (equipoSeleccionadoId.value !== id) return;
      loadingDetalleEquipo.value = true;
      errorDetalle.value = null;
      try {
        const filtros =
          !force && filtrosCache.has(id)
            ? filtrosCache.get(id)!
            : await filtrosEngraseService.obtenerFiltrosDeEquipo(id);
        filtrosCache.set(id, filtros);
        if (equipoSeleccionadoId.value === id) {
          filtrosEquipo.value = filtros;
          const eq = await filtrosEngraseService.obtenerEquivalenciasActivas(
            filtros.map((x) => x.filtro_id),
          );
          equivalenciasPorFiltroId.value = eq.reduce<
            Record<number, FiltroEquivalenciaRow[]>
          >((a, x) => {
            (a[x.filtro_original_id] ??= []).push(x);
            return a;
          }, {});
        }
      } catch (e) {
        if (equipoSeleccionadoId.value === id)
          errorDetalle.value =
            e instanceof Error
              ? e.message
              : "No se pudieron cargar los filtros";
      } finally {
        if (equipoSeleccionadoId.value === id)
          loadingDetalleEquipo.value = false;
      }
    }
    async function cargarAceitesEquipo(
      id: number,
      force = false,
    ): Promise<void> {
      if (equipoSeleccionadoId.value !== id) return;
      loadingAceitesEquipo.value = true;
      errorAceitesEquipo.value = null;
      try {
        const aceites =
          !force && aceitesCache.has(id)
            ? aceitesCache.get(id)!
            : await filtrosEngraseService.obtenerAceitesDeEquipo(id);
        aceitesCache.set(id, aceites);
        if (equipoSeleccionadoId.value === id) aceitesEquipo.value = aceites;
      } catch (e) {
        if (equipoSeleccionadoId.value === id)
          errorAceitesEquipo.value =
            e instanceof Error
              ? e.message
              : "No se pudieron cargar los aceites";
      } finally {
        if (equipoSeleccionadoId.value === id)
          loadingAceitesEquipo.value = false;
      }
    }
    async function cargarDatosGeneralesEquipo(
      id: number,
      numeroEquipo: string,
      force = false,
    ): Promise<void> {
      if (equipoSeleccionadoId.value !== id) return;
      loadingDatosGeneralesEquipo.value = true;
      errorDatosGeneralesEquipo.value = null;
      datosGeneralesEquipo.value = null;
      try {
        const detalle =
          !force && datosGeneralesCache.has(numeroEquipo)
            ? datosGeneralesCache.get(numeroEquipo)!
            : await filtrosEngraseService.obtenerDatosGeneralesEquipo(
                numeroEquipo,
              );
        datosGeneralesCache.set(numeroEquipo, detalle);
        if (equipoSeleccionadoId.value === id)
          datosGeneralesEquipo.value = detalle;
      } catch (e) {
        if (equipoSeleccionadoId.value === id)
          errorDatosGeneralesEquipo.value =
            e instanceof Error
              ? e.message
              : "No se pudieron cargar los datos generales del equipo";
      } finally {
        if (equipoSeleccionadoId.value === id)
          loadingDatosGeneralesEquipo.value = false;
      }
    }
    async function inicializar() {
      if (request) return request;
      request = (async () => {
        loadingInicial.value = true;
        errorInicial.value = null;
        try {
          await Promise.all([cargarEtapas(), cargarEquipos()]);
        } catch (e) {
          errorInicial.value =
            e instanceof Error ? e.message : "No se pudo iniciar la vista";
        } finally {
          loadingInicial.value = false;
          request = null;
        }
      })();
      return request;
    }
    async function buscarSugerencias(texto: string) {
      const requestId = ++sugerenciasRequest;
      loadingSugerencias.value = true;
      try {
        const sugerencias =
          await filtrosEngraseService.buscarSugerenciasCodigo(texto);
        if (requestId === sugerenciasRequest)
          sugerenciasCodigo.value = sugerencias;
      } finally {
        if (requestId === sugerenciasRequest) loadingSugerencias.value = false;
      }
    }
    function limpiarSugerencias() {
      sugerenciasRequest++;
      sugerenciasCodigo.value = [];
      loadingSugerencias.value = false;
    }
    async function seleccionarCodigoExacto(s: FiltroCodigoSugerencia) {
      filtrosAplicados.value = {
        ...filtrosAplicados.value,
        codigoExactoSeleccionado: s.codigo,
      };
      idsCodigo.value = new Set(
        await filtrosEngraseService.resolverEquiposPorCodigoExacto(s.codigo),
      );
      await asegurarSeleccion();
    }
    async function limpiarCodigoSeleccionado() {
      filtrosAplicados.value = {
        ...filtrosAplicados.value,
        codigoExactoSeleccionado: null,
      };
      idsCodigo.value = null;
      await asegurarSeleccion();
    }
    async function actualizarFiltros(partial: Partial<FiltrosEngraseQuery>) {
      filtrosAplicados.value = { ...filtrosAplicados.value, ...partial };
      if (
        "codigoExactoSeleccionado" in partial &&
        partial.codigoExactoSeleccionado === null
      )
        idsCodigo.value = null;
      await asegurarSeleccion();
    }
    function actualizarBusquedaEquipos(texto: string): void {
      busquedaEquipos.value = texto;
    }
    async function limpiarFiltros() {
      filtrosAplicados.value = initialFiltrosEngraseQuery();
      busquedaEquipos.value = "";
      idsCodigo.value = null;
      limpiarSugerencias();
      await asegurarSeleccion();
    }
    function seleccionarEquipo(id: number): void {
      if (equipoSeleccionadoId.value === id) return;
      if (!equipos.value.some((item) => item.id === id)) return;
      equipoSeleccionadoId.value = id;
      limpiarDatosEquipoSeleccionado();
      void cargarImagenEquipo(id);
    }
    function seleccionarFiltro(id: number | null) {
      filtroSeleccionadoId.value = id;
    }
    async function cambiarEstadoEquipo(
      codigo: string,
      estado: "activo" | "descartado",
    ): Promise<void> {
      if (loadingCambioEstado.value) return;
      const indice = equipos.value.findIndex(
        (equipo) => equipo.codigo === codigo,
      );
      if (indice < 0) {
        errorCambioEstado.value = "No se encontró el equipo para actualizar.";
        return;
      }
      loadingCambioEstado.value = true;
      errorCambioEstado.value = null;
      try {
        const estadoConfirmado =
          await filtrosEngraseService.cambiarEstadoEquipo(codigo, estado);
        equipos.value[indice] = {
          ...equipos.value[indice],
          estado: estadoConfirmado,
        };
      } catch (e) {
        errorCambioEstado.value =
          e instanceof Error
            ? e.message
            : "No se pudo cambiar el estado del equipo.";
      } finally {
        loadingCambioEstado.value = false;
      }
    }
    function aplicarEquipoActualizado(equipo: EquipoEngraseListItem): void {
      const indice = equipos.value.findIndex((item) => item.id === equipo.id);
      if (indice < 0) equipos.value.push(equipo);
      else equipos.value[indice] = equipo;
      if (
        equipoSeleccionadoId.value !== null &&
        !equiposVisibles.value.some(
          (item) => item.id === equipoSeleccionadoId.value,
        )
      ) {
        limpiarSeleccionEquipo();
      }
    }
    function aplicarEquipoCreado(
      equipo: EquipoEngraseListItem,
    ): ResultadoAplicarEquipoCreado {
      const copia = copiarEquipoLista(equipo);
      const mismoId = equipos.value.findIndex((item) => item.id === copia.id);
      const conflictoCodigo = equipos.value.find(
        (item) =>
          item.id !== copia.id &&
          normalizarCodigo(item.codigo) === normalizarCodigo(copia.codigo),
      );
      if (conflictoCodigo) {
        const mensaje =
          "La lista local ya contiene otro equipo con este código; se sincronizará al recargar.";
        errorIntegracionCreacion.value = mensaje;
        return { kind: "code_conflict", mensaje };
      }
      errorIntegracionCreacion.value = null;
      if (mismoId < 0) equipos.value.push(copia);
      else equipos.value[mismoId] = copia;

      copia.etapas.forEach((etapa) => {
        if (
          !etapas.value.some((item) => item.id === etapa.id) &&
          !etapas.value.some(
            (item) =>
              normalizarNombre(item.nombre) === normalizarNombre(etapa.nombre),
          )
        ) {
          etapas.value.push({ ...etapa });
        }
      });
      filtrosCache.delete(copia.id);
      aceitesCache.delete(copia.id);
      datosGeneralesCache.delete(copia.codigo);
      return { kind: "applied" };
    }
    function invalidarDetalleEquipo(equipoId: number): void {
      filtrosCache.delete(equipoId);
      aceitesCache.delete(equipoId);
      const equipo = equipos.value.find((item) => item.id === equipoId);
      if (equipo) datosGeneralesCache.delete(equipo.codigo);
      if (equipoSeleccionadoId.value !== equipoId) return;
      filtrosEquipo.value = [];
      aceitesEquipo.value = [];
      datosGeneralesEquipo.value = null;
      filtroSeleccionadoId.value = null;
      equivalenciasPorFiltroId.value = {};
      errorDetalle.value = null;
      errorAceitesEquipo.value = null;
      errorDatosGeneralesEquipo.value = null;
    }
    function actualizarImagenEquipo(
      equipoId: number,
      imagen: EquipoImagenPersistida,
    ): void {
      const indice = equipos.value.findIndex(
        (equipo) => equipo.id === equipoId,
      );
      if (indice < 0) return;
      equipos.value[indice] = {
        ...equipos.value[indice],
        main_storage_path: imagen.mainStoragePath,
        tiene_imagen_main: imagen.tieneImagenMain,
        imagen_actualizada_en: imagen.imagenActualizadaEn,
        imageUrl: null,
      };
    }
    async function reintentarCarga() {
      await inicializar();
    }
    function reset() {
      equipos.value = [];
      etapas.value = [];
      filtrosEquipo.value = [];
      aceitesEquipo.value = [];
      datosGeneralesEquipo.value = null;
      equivalenciasPorFiltroId.value = {};
      limpiarSugerencias();
      equipoSeleccionadoId.value = null;
      filtroSeleccionadoId.value = null;
      filtrosAplicados.value = initialFiltrosEngraseQuery();
      busquedaEquipos.value = "";
      etapasCargadas = false;
      filtrosCache.clear();
      aceitesCache.clear();
      datosGeneralesCache.clear();
      imagenesRequest.clear();
      idsCodigo.value = null;
    }
    return {
      equipos,
      etapas,
      filtrosEquipo,
      aceitesEquipo,
      datosGeneralesEquipo,
      equivalenciasPorFiltroId,
      sugerenciasCodigo,
      busquedaEquipos,
      equipoSeleccionadoId,
      filtroSeleccionadoId,
      filtrosAplicados,
      loadingInicial,
      loadingEquipos,
      loadingDetalleEquipo,
      loadingAceitesEquipo,
      loadingDatosGeneralesEquipo,
      loadingCambioEstado,
      loadingSugerencias,
      errorInicial,
      errorEquipos,
      errorDetalle,
      errorAceitesEquipo,
      errorDatosGeneralesEquipo,
      errorCambioEstado,
      errorIntegracionCreacion,
      equiposVisibles,
      equipoSeleccionado,
      filtroSeleccionado,
      conteoPorTipoEquipo,
      totalFiltrosEquipo,
      totalConEquivalencias,
      totalEnListaCompras,
      hayFiltrosActivos,
      inicializar,
      cargarEtapas,
      cargarEquipos,
      asegurarEquiposCargados,
      cargarImagenEquipo,
      cargarFiltrosEquipo,
      cargarAceitesEquipo,
      cargarDatosGeneralesEquipo,
      buscarSugerencias,
      limpiarSugerencias,
      seleccionarCodigoExacto,
      limpiarCodigoSeleccionado,
      actualizarFiltros,
      actualizarBusquedaEquipos,
      limpiarFiltros,
      seleccionarEquipo,
      seleccionarFiltro,
      cambiarEstadoEquipo,
      aplicarEquipoActualizado,
      aplicarEquipoCreado,
      invalidarDetalleEquipo,
      actualizarImagenEquipo,
      reintentarCarga,
      reset,
    };
  },
);
