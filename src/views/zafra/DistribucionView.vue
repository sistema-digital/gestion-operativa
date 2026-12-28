<script setup lang="ts">
import { computed, nextTick, ref, watch } from "vue";

import DistribucionFilters from "@/components/zafra/distribution/DistribucionFilters.vue";
import DistribucionKpis from "@/components/zafra/distribution/DistribucionKpis.vue";
import DistribucionMatrix from "@/components/zafra/distribution/DistribucionMatrix.vue";
import TrasladoPersonal from "@/components/zafra/personal/TrasladoPersonal.vue";
import {
  prepararTrasladoPersonal,
  type SolicitudTrasladoPersonal,
} from "@/components/zafra/personal/movePersonal.helpers";
import {
  crearFiltrosInicialesDistribucion,
  crearMatrizDistribucion,
  crearOpcionesUbicacion,
  filtrosDistribucionIniciales,
  type DistribucionFiltros,
  type DistribucionOrganizacion,
} from "@/components/zafra/distribution/distribution.helpers";
import { useZafraStore } from "@/stores/dbequipos/zafra/zafra.store";
import type { ZafraFilaProyectada } from "@/stores/dbequipos/zafra/zafra.types";

const emit = defineEmits<{
  coverVacancy: [fila: ZafraFilaProyectada];
}>();

const props = defineProps<{
  destino: { filaId: string | null; ubicacionId: string | null } | null;
}>();

const zafraStore = useZafraStore();

const filtros = ref<DistribucionFiltros>({ ...filtrosDistribucionIniciales });
const multiUbicacion = ref(false);
const organizacion = ref<DistribucionOrganizacion>("clasica");
const temporadaInicializada = ref<string | null>(null);
const filaArrastradaId = ref<string | null>(null);
const filaOrigenTrasladoId = ref<string | null>(null);
const destinoIntercambioId = ref<string | null>(null);
const avisoTraslado = ref<string | null>(null);

const ubicaciones = computed(() =>
  crearOpcionesUbicacion(zafraStore.ubicacionesActivas, zafraStore.filasMatriz),
);

const matriz = computed(() =>
  crearMatrizDistribucion(
    zafraStore.filasMatriz,
    ubicaciones.value,
    zafraStore.equiposIncorporadosSinPlaza,
    filtros.value,
    organizacion.value,
  ),
);

const puedeGestionarEquipo = computed(
  () => zafraStore.permisos.gestionar_equipo,
);
const puedeCubrir = computed(() => zafraStore.permisos.cubrir_vacante);
const puedeMover = computed(() => zafraStore.permisos.mover_personal);
const filaOrigenTraslado = computed(
  () =>
    zafraStore.filasMatriz.find(
      (fila) => fila.id === filaOrigenTrasladoId.value,
    ) ?? null,
);
const filaArrastrada = computed(
  () =>
    zafraStore.filasMatriz.find((fila) => fila.id === filaArrastradaId.value) ??
    null,
);
const destinoIntercambio = computed(
  () =>
    zafraStore.filasMatriz.find(
      (fila) => fila.id === destinoIntercambioId.value,
    ) ?? null,
);
const hayFiltrosRestrictivos = computed(
  () =>
    filtros.value.departamentos.length > 0 ||
    filtros.value.turnos.length > 0 ||
    filtros.value.mostrar !== "todos",
);

watch(
  () => zafraStore.temporada?.id ?? null,
  (temporadaId) => {
    if (!temporadaId || temporadaInicializada.value === temporadaId) {
      return;
    }

    filtros.value = crearFiltrosInicialesDistribucion(ubicaciones.value);
    multiUbicacion.value = false;
    temporadaInicializada.value = temporadaId;
  },
  { immediate: true },
);

watch(
  [
    filaOrigenTraslado,
    destinoIntercambio,
    () => zafraStore.requiereSincronizacion,
  ],
  ([origen, destino, requiereSincronizacion]) => {
    if (
      requiereSincronizacion ||
      (filaOrigenTrasladoId.value !== null && origen === null) ||
      (destinoIntercambioId.value !== null && destino === null)
    ) {
      limpiarTraslado();
    }
  },
);

watch(
  () => zafraStore.revision,
  (revision, revisionAnterior) => {
    if (
      revisionAnterior !== undefined &&
      revision !== revisionAnterior &&
      filaOrigenTrasladoId.value !== null
    ) {
      limpiarTraslado();
    }
  },
);

watch(
  () => zafraStore.errorOperacion,
  (errorOperacion) => {
    if (errorOperacion && destinoIntercambioId.value !== null) {
      destinoIntercambioId.value = null;
    }
  },
);

watch(
  () => props.destino,
  async (destino) => {
    if (!destino) return;

    filtros.value = {
      ...filtrosDistribucionIniciales,
      ubicacionIds: [destino.ubicacionId],
    };
    multiUbicacion.value = false;
    await nextTick();

    if (destino.filaId) {
      document
        .getElementById(`zafra-fila-${destino.filaId}`)
        ?.scrollIntoView?.({ behavior: "smooth", block: "center" });
    }
  },
  { deep: true, immediate: true },
);

function actualizarFiltros(cambios: Partial<DistribucionFiltros>): void {
  filtros.value = { ...filtros.value, ...cambios };
}

function alternarValor<T>(valores: readonly T[], valor: T): T[] {
  return valores.includes(valor)
    ? valores.filter((valorActual) => valorActual !== valor)
    : [...valores, valor];
}

function seleccionarUbicacion(ubicacionId: string | null): void {
  const ubicacionIds = multiUbicacion.value
    ? alternarValor(filtros.value.ubicacionIds, ubicacionId)
    : filtros.value.ubicacionIds.length === 1 &&
        filtros.value.ubicacionIds[0] === ubicacionId
      ? []
      : [ubicacionId];
  actualizarFiltros({ ubicacionIds });
}

function seleccionarDepartamento(departamento: string): void {
  actualizarFiltros({
    departamentos: alternarValor(filtros.value.departamentos, departamento),
  });
}

function seleccionarTurno(turno: 1 | 2 | 3 | null): void {
  actualizarFiltros({ turnos: alternarValor(filtros.value.turnos, turno) });
}

function limpiarFiltros(): void {
  filtros.value = { ...filtrosDistribucionIniciales };
  multiUbicacion.value = false;
}

function limpiarUbicaciones(): void {
  actualizarFiltros({ ubicacionIds: [] });
}

function limpiarDepartamentos(): void {
  actualizarFiltros({ departamentos: [] });
}

function limpiarTurnos(): void {
  actualizarFiltros({ turnos: [] });
}

function alternarUbicacionesMultiples(): void {
  multiUbicacion.value = !multiUbicacion.value;
  if (!multiUbicacion.value && filtros.value.ubicacionIds.length > 1) {
    actualizarFiltros({ ubicacionIds: filtros.value.ubicacionIds.slice(0, 1) });
  }
}

function reservarAgregarEquipo(_ubicacionId: string): void {
  // Punto de integración reservado para Z12; esta entrega no inicia operaciones.
}

function limpiarTraslado(): void {
  filaArrastradaId.value = null;
  filaOrigenTrasladoId.value = null;
  destinoIntercambioId.value = null;
  avisoTraslado.value = null;
}

function seleccionarOrigenTraslado(fila: ZafraFilaProyectada): void {
  if (!puedeMover.value || fila.esVacante || !fila.personaId) return;

  if (filaOrigenTrasladoId.value === fila.id) {
    limpiarTraslado();
    return;
  }

  filaOrigenTrasladoId.value = fila.id;
  filaArrastradaId.value = null;
  destinoIntercambioId.value = null;
  avisoTraslado.value = null;
}

async function ejecutarTraslado(
  solicitud: SolicitudTrasladoPersonal,
): Promise<void> {
  await zafraStore.ejecutarEscritura({
    tipo: "asignarPersonal",
    entrada: solicitud,
  });

  if (
    !zafraStore.errorOperacion &&
    !zafraStore.escribiendo &&
    !zafraStore.operacionPendiente
  ) {
    limpiarTraslado();
  }
}

function seleccionarDestinoTraslado(destino: ZafraFilaProyectada): void {
  const origen = filaOrigenTraslado.value;
  if (!origen || destino.id === origen.id) return;

  const resultado = prepararTrasladoPersonal(origen, destino);
  if (resultado.estado === "rechazado") {
    avisoTraslado.value = resultado.mensaje;
    return;
  }

  avisoTraslado.value = null;
  if (resultado.requiereConfirmacion) {
    destinoIntercambioId.value = destino.id;
    return;
  }

  void ejecutarTraslado(resultado.solicitud);
}

function confirmarIntercambio(): void {
  const origen = filaOrigenTraslado.value;
  const destino = destinoIntercambio.value;
  if (!origen || !destino) return;

  const resultado = prepararTrasladoPersonal(origen, destino);
  if (resultado.estado === "rechazado") {
    avisoTraslado.value = resultado.mensaje;
    destinoIntercambioId.value = null;
    return;
  }

  void ejecutarTraslado(resultado.solicitud);
}

function iniciarArrastreTraslado(fila: ZafraFilaProyectada): void {
  seleccionarOrigenTraslado(fila);
  filaArrastradaId.value = fila.id;
}

function revelarDestinos(): void {
  const origen = filaOrigenTraslado.value;
  filtros.value = {
    ...filtrosDistribucionIniciales,
    ubicacionIds: origen?.ubicacionId ? [origen.ubicacionId] : [],
  };
  multiUbicacion.value = false;
}

function irAOtroFrente(ubicacionId: string): void {
  filtros.value = {
    ...filtrosDistribucionIniciales,
    ubicacionIds: [ubicacionId],
  };
  multiUbicacion.value = false;
}
</script>

<template>
  <div class="w-full space-y-3">
    <DistribucionKpis :indicadores="zafraStore.indicadores" />
    <DistribucionFilters
      :filtros="filtros"
      :ubicaciones="ubicaciones"
      :departamentos="zafraStore.departamentos"
      :multi-ubicacion="multiUbicacion"
      :organizacion="organizacion"
      @clear="limpiarFiltros"
      @clear-locations="limpiarUbicaciones"
      @clear-departments="limpiarDepartamentos"
      @clear-shifts="limpiarTurnos"
      @select-location="seleccionarUbicacion"
      @select-department="seleccionarDepartamento"
      @select-shift="seleccionarTurno"
      @select-show="actualizarFiltros({ mostrar: $event })"
      @select-organization="organizacion = $event"
      @toggle-multiple-locations="alternarUbicacionesMultiples"
    />
    <DistribucionMatrix
      :matriz="matriz"
      :organizacion="organizacion"
      :puede-cubrir="puedeCubrir"
      :puede-gestionar-equipo="puedeGestionarEquipo"
      :puede-mover="puedeMover"
      :fila-arrastrada="filaArrastrada"
      :fila-destacada-id="destino?.filaId ?? null"
      :fila-origen-traslado="filaOrigenTraslado"
      @cover-vacancy="emit('coverVacancy', $event)"
      @drag-end-move="filaArrastradaId = null"
      @drag-start-move="iniciarArrastreTraslado"
      @move-source="seleccionarOrigenTraslado"
      @move-target="seleccionarDestinoTraslado"
      @reserve-add-equipment="reservarAgregarEquipo"
    />
    <TrasladoPersonal
      :destino-intercambio="destinoIntercambio"
      :escribiendo="zafraStore.escribiendo"
      :error="avisoTraslado ?? zafraStore.errorOperacion"
      :hay-filtros-restrictivos="hayFiltrosRestrictivos"
      :origen="filaOrigenTraslado"
      :ubicaciones="zafraStore.ubicacionesActivas"
      @cancel="limpiarTraslado"
      @cancel-swap="destinoIntercambioId = null"
      @confirm-swap="confirmarIntercambio"
      @reveal-destinations="revelarDestinos"
      @select-location="irAOtroFrente"
    />
  </div>
</template>
