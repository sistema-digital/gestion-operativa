import { acceptHMRUpdate, defineStore } from "pinia";
import { computed, shallowRef } from "vue";

import {
  indexarZafraPorId,
  proyectarContextoZafra,
  type ZafraContextoProyectado,
} from "./zafra.mappers";
import { zafraService } from "./zafra.service";
import type {
  ZafraCargo,
  ZafraContextoCompleto,
  ZafraEquipo,
  ZafraFiltroFilas,
  ZafraMovimientoHistorial,
  ZafraPersona,
  ZafraPersonal,
  ZafraPermisos,
  ZafraPlaza,
  ZafraTemporada,
  ZafraTurnoContexto,
  ZafraUbicacion,
} from "./zafra.types";

function crearPermisosVacios(): ZafraPermisos {
  return {
    ver: false,
    editar_personal: false,
    cubrir_vacante: false,
    registrar_personal: false,
    mover_personal: false,
    mover_equipo: false,
    gestionar_equipo: false,
    gestionar_plaza: false,
    revertir: false,
  };
}

function normalizarBusqueda(valor: string): string {
  return valor.trim().toLocaleLowerCase();
}

function textoFilaParaBusqueda(
  fila: ZafraContextoProyectado["filasMatriz"][number],
): string {
  return normalizarBusqueda(
    [
      fila.nombre,
      fila.numeroEmpleado ?? "",
      fila.cedula ?? "",
      fila.cargoActual,
      fila.departamentoActual,
      fila.equipoOPuesto,
      fila.supervisor ?? "",
      ...fila.telefonos,
    ].join(" "),
  );
}

export const useZafraStore = defineStore("dbequipos_zafra", () => {
  const temporada = shallowRef<ZafraTemporada | null>(null);
  const temporadas = shallowRef<ZafraTemporada[]>([]);
  const revision = shallowRef<number | null>(null);
  const permisos = shallowRef<ZafraPermisos>(crearPermisosVacios());
  const departamentosContexto = shallowRef<string[]>([]);
  const turnos = shallowRef<ZafraTurnoContexto[]>([]);
  const personasPorId = shallowRef<Record<string, ZafraPersona>>({});
  const personalPorId = shallowRef<Record<string, ZafraPersonal>>({});
  const cargosPorId = shallowRef<Record<string, ZafraCargo>>({});
  const ubicacionesPorId = shallowRef<Record<string, ZafraUbicacion>>({});
  const equiposPorId = shallowRef<Record<string, ZafraEquipo>>({});
  const plazasPorId = shallowRef<Record<string, ZafraPlaza>>({});
  const historialPorId = shallowRef<Record<string, ZafraMovimientoHistorial>>(
    {},
  );
  const contextoCargado = shallowRef(false);
  const loading = shallowRef(false);
  const error = shallowRef<string | null>(null);

  let cargaEnCurso: Promise<void> | null = null;
  let temporadaEnCarga: string | null = null;
  let sesionContexto = 0;

  const proyeccion = computed(() => {
    if (!temporada.value) {
      return null;
    }

    const contexto: ZafraContextoCompleto = {
      ok: true,
      modo: "completo",
      zafra: temporada.value,
      temporadas: temporadas.value,
      departamentos: departamentosContexto.value,
      permisos: permisos.value,
      revision: revision.value ?? temporada.value.revision,
      ubicaciones: Object.values(ubicacionesPorId.value),
      cargos: Object.values(cargosPorId.value),
      personas: Object.values(personasPorId.value),
      personal: Object.values(personalPorId.value),
      equipos: Object.values(equiposPorId.value),
      plazas: Object.values(plazasPorId.value),
      turnos: turnos.value,
      movimientos: Object.values(historialPorId.value),
      resumen: {
        personal: 0,
        plazas: 0,
        ocupadas: 0,
        vacantes: 0,
        sin_plaza: 0,
        equipos: 0,
        equipos_sin_ubicacion: 0,
      },
    };

    return proyectarContextoZafra(contexto, {
      cargos: cargosPorId.value,
      equipos: equiposPorId.value,
      movimientos: historialPorId.value,
      personas: personasPorId.value,
      personal: personalPorId.value,
      plazas: plazasPorId.value,
      ubicaciones: ubicacionesPorId.value,
    });
  });
  const filasMatriz = computed(() => proyeccion.value?.filasMatriz ?? []);
  const vacantes = computed(() => proyeccion.value?.vacantes ?? []);
  const personalSinPlaza = computed(
    () => proyeccion.value?.personalSinPlaza ?? [],
  );
  const directorioExterno = computed(
    () => proyeccion.value?.directorioExterno ?? [],
  );
  const indicadores = computed(() => proyeccion.value?.indicadores ?? null);
  const referenciasInvalidas = computed(
    () => proyeccion.value?.referenciasInvalidas ?? [],
  );
  const cargosActivos = computed(() => proyeccion.value?.cargosActivos ?? []);
  const ubicacionesActivas = computed(
    () => proyeccion.value?.ubicacionesActivas ?? [],
  );
  const departamentos = computed(() => proyeccion.value?.departamentos ?? []);
  const equiposDisponiblesORetirados = computed(
    () => proyeccion.value?.equiposDisponiblesORetirados ?? [],
  );
  const equiposIncorporadosSinPlaza = computed(
    () => proyeccion.value?.equiposIncorporadosSinPlaza ?? [],
  );
  const historial = computed(() => proyeccion.value?.historial ?? []);

  function aplicarContextoCompleto(contexto: ZafraContextoCompleto): void {
    temporada.value = contexto.zafra;
    temporadas.value = [...contexto.temporadas];
    revision.value = contexto.revision;
    permisos.value = contexto.permisos;
    departamentosContexto.value = [...contexto.departamentos];
    turnos.value = [...contexto.turnos];
    personasPorId.value = indexarZafraPorId(contexto.personas);
    personalPorId.value = indexarZafraPorId(contexto.personal);
    cargosPorId.value = indexarZafraPorId(contexto.cargos);
    ubicacionesPorId.value = indexarZafraPorId(contexto.ubicaciones);
    equiposPorId.value = indexarZafraPorId(contexto.equipos);
    plazasPorId.value = indexarZafraPorId(contexto.plazas);
    historialPorId.value = indexarZafraPorId(contexto.movimientos);
    contextoCargado.value = true;
  }

  function limpiarContexto(): void {
    sesionContexto += 1;
    cargaEnCurso = null;
    temporadaEnCarga = null;
    temporada.value = null;
    temporadas.value = [];
    revision.value = null;
    permisos.value = crearPermisosVacios();
    departamentosContexto.value = [];
    turnos.value = [];
    personasPorId.value = {};
    personalPorId.value = {};
    cargosPorId.value = {};
    ubicacionesPorId.value = {};
    equiposPorId.value = {};
    plazasPorId.value = {};
    historialPorId.value = {};
    contextoCargado.value = false;
    loading.value = false;
    error.value = null;
  }

  async function cargarContextoInicial(zafraId?: string): Promise<void> {
    const temporadaSolicitada = zafraId ?? null;
    const yaEsElContextoActual =
      contextoCargado.value &&
      temporada.value !== null &&
      (temporadaSolicitada === null ||
        temporadaSolicitada === temporada.value.id);
    if (yaEsElContextoActual) {
      return;
    }

    if (cargaEnCurso !== null && temporadaEnCarga === temporadaSolicitada) {
      return cargaEnCurso;
    }

    const sesionSolicitud = sesionContexto;
    const carga = (async (): Promise<void> => {
      loading.value = true;
      error.value = null;

      try {
        const contexto = await zafraService.obtenerContexto(
          temporadaSolicitada ? { p_zafra_id: temporadaSolicitada } : {},
        );
        if (contexto.modo !== "completo") {
          throw new Error(
            "La carga inicial de Zafra debe recibir un contexto completo.",
          );
        }
        if (sesionSolicitud !== sesionContexto) {
          return;
        }

        aplicarContextoCompleto(contexto);
      } catch (causa) {
        if (sesionSolicitud !== sesionContexto) {
          return;
        }

        error.value =
          causa instanceof Error
            ? causa.message
            : "No se pudo cargar el contexto de Zafra.";
      } finally {
        if (sesionSolicitud === sesionContexto) {
          loading.value = false;
        }
      }
    })();

    cargaEnCurso = carga;
    temporadaEnCarga = temporadaSolicitada;
    try {
      await carga;
    } finally {
      if (cargaEnCurso === carga) {
        cargaEnCurso = null;
        temporadaEnCarga = null;
      }
    }
  }

  function filtrarFilas(filtro: ZafraFiltroFilas = {}) {
    const busqueda = filtro.busqueda ? normalizarBusqueda(filtro.busqueda) : "";

    return filasMatriz.value.filter((fila) => {
      if (
        filtro.ubicacionId !== undefined &&
        fila.ubicacionId !== filtro.ubicacionId
      ) {
        return false;
      }
      if (
        filtro.departamento !== undefined &&
        fila.departamentoActual !== filtro.departamento
      ) {
        return false;
      }
      if (filtro.turno !== undefined && fila.turno !== filtro.turno) {
        return false;
      }
      if (filtro.incluirVacantes === false && fila.esVacante) {
        return false;
      }

      return !busqueda || textoFilaParaBusqueda(fila).includes(busqueda);
    });
  }

  function buscarFilas(busqueda: string) {
    return filtrarFilas({ busqueda });
  }

  return {
    temporada,
    temporadas,
    revision,
    permisos,
    departamentosContexto,
    turnos,
    personasPorId,
    personalPorId,
    cargosPorId,
    ubicacionesPorId,
    equiposPorId,
    plazasPorId,
    historialPorId,
    contextoCargado,
    loading,
    error,
    proyeccion,
    filasMatriz,
    vacantes,
    personalSinPlaza,
    directorioExterno,
    indicadores,
    referenciasInvalidas,
    cargosActivos,
    ubicacionesActivas,
    departamentos,
    equiposDisponiblesORetirados,
    equiposIncorporadosSinPlaza,
    historial,
    cargarContextoInicial,
    limpiarContexto,
    filtrarFilas,
    buscarFilas,
  };
});

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useZafraStore, import.meta.hot));
}
