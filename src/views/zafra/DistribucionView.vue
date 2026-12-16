<script setup lang="ts">
import { computed, nextTick, ref, watch } from "vue";

import DistribucionFilters from "@/components/zafra/distribution/DistribucionFilters.vue";
import DistribucionKpis from "@/components/zafra/distribution/DistribucionKpis.vue";
import DistribucionMatrix from "@/components/zafra/distribution/DistribucionMatrix.vue";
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
      :fila-destacada-id="destino?.filaId ?? null"
      @cover-vacancy="emit('coverVacancy', $event)"
      @reserve-add-equipment="reservarAgregarEquipo"
    />
  </div>
</template>
