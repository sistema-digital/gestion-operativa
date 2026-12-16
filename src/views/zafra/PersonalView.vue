<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { Clock3, UsersRound } from "lucide-vue-next";

import ConsultaFilters from "@/components/zafra/personal/ConsultaFilters.vue";
import PersonDrawer from "@/components/zafra/personal/PersonDrawer.vue";
import PersonalTable from "@/components/zafra/personal/PersonalTable.vue";
import {
  crearOpcionesDepartamento,
  crearOpcionesUbicacion,
  filtrarPersonal,
  filtrosConsultaIniciales,
  type ConsultaFiltros,
} from "@/components/zafra/personal/personal.helpers";
import { useZafraStore } from "@/stores/dbequipos/zafra/zafra.store";
import type { ZafraFilaProyectada } from "@/stores/dbequipos/zafra/zafra.types";

const props = defineProps<{
  selectedPersonId: string | null;
}>();

const emit = defineEmits<{
  clearSelectedPerson: [];
  viewDistribution: [destino: { filaId: string; ubicacionId: string | null }];
}>();

const zafraStore = useZafraStore();
const filtros = ref<ConsultaFiltros>({ ...filtrosConsultaIniciales });
const personaSeleccionada = ref<ZafraFilaProyectada | null>(null);

const ubicaciones = computed(() =>
  crearOpcionesUbicacion(zafraStore.ubicacionesActivas, zafraStore.filasMatriz),
);
const departamentos = computed(() =>
  crearOpcionesDepartamento(zafraStore.departamentos),
);
const filas = computed(() =>
  filtrarPersonal(zafraStore.filasMatriz, filtros.value),
);
const totalPersonal = computed(
  () => zafraStore.filasMatriz.filter((fila) => !fila.esVacante).length,
);
const permanentes = computed(
  () =>
    zafraStore.filasMatriz.filter(
      (fila) => !fila.esVacante && fila.contrato === "Permanente",
    ).length,
);
const eventuales = computed(
  () =>
    zafraStore.filasMatriz.filter(
      (fila) => !fila.esVacante && fila.contrato === "Eventual",
    ).length,
);
const sinTurno = computed(
  () =>
    zafraStore.filasMatriz.filter(
      (fila) => !fila.esVacante && fila.turno === null,
    ).length,
);

watch(
  () => props.selectedPersonId,
  (personaId) => {
    if (!personaId) return;
    const fila = zafraStore.filasMatriz.find(
      (candidata) => candidata.id === personaId && !candidata.esVacante,
    );
    if (fila) {
      personaSeleccionada.value = fila;
    }
    emit("clearSelectedPerson");
  },
  { immediate: true },
);

function actualizarFiltros(cambios: Partial<ConsultaFiltros>): void {
  filtros.value = { ...filtros.value, ...cambios };
}

function seleccionarPersona(fila: ZafraFilaProyectada): void {
  personaSeleccionada.value = fila;
}

function cerrarFicha(): void {
  personaSeleccionada.value = null;
}

function verEnDistribucion(fila: ZafraFilaProyectada): void {
  emit("viewDistribution", { filaId: fila.id, ubicacionId: fila.ubicacionId });
  cerrarFicha();
}
</script>

<template>
  <div class="w-full space-y-3">
    <header>
      <h2 class="text-sm font-bold text-main sm:text-base">Personal</h2>
      <p class="mt-0.5 text-xs text-gray-500">
        Directorio de trabajadores registrados en la planificación de zafra.
      </p>
    </header>

    <section class="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
      <article class="rounded-lg border border-gray-200 bg-white px-3 py-2.5">
        <p class="text-[10px] font-bold uppercase tracking-wide text-gray-500">
          Personas
        </p>
        <p class="mt-1 text-lg font-bold text-main">{{ totalPersonal }}</p>
      </article>
      <article class="rounded-lg border border-gray-200 bg-white px-3 py-2.5">
        <p class="text-[10px] font-bold uppercase tracking-wide text-gray-500">
          Permanentes
        </p>
        <p class="mt-1 text-lg font-bold text-main">{{ permanentes }}</p>
      </article>
      <article class="rounded-lg border border-gray-200 bg-white px-3 py-2.5">
        <p class="text-[10px] font-bold uppercase tracking-wide text-gray-500">
          Eventuales
        </p>
        <p class="mt-1 text-lg font-bold text-main">{{ eventuales }}</p>
      </article>
      <article
        class="flex items-center justify-between rounded-lg border border-gray-200 bg-white px-3 py-2.5"
      >
        <div>
          <p
            class="text-[10px] font-bold uppercase tracking-wide text-gray-500"
          >
            Sin turno
          </p>
          <p class="mt-1 text-lg font-bold text-main">{{ sinTurno }}</p>
        </div>
        <Clock3 class="h-5 w-5 text-gray-400" aria-hidden="true" />
      </article>
    </section>

    <section
      class="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm"
    >
      <header
        class="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 px-3 py-2.5"
      >
        <div>
          <h3 class="text-xs font-bold text-gray-900 sm:text-sm">
            Listado general
          </h3>
          <p class="mt-0.5 text-[11px] text-gray-500">
            {{ filas.length }} de {{ totalPersonal }} trabajadores
          </p>
        </div>
        <UsersRound class="h-4 w-4 text-main" aria-hidden="true" />
      </header>
      <div class="border-b border-gray-100 px-3 py-2.5">
        <ConsultaFilters
          :departamentos="departamentos"
          :filtros="filtros"
          :ubicaciones="ubicaciones"
          @clear="filtros = { ...filtrosConsultaIniciales }"
          @update="actualizarFiltros"
        />
      </div>
      <PersonalTable
        :filas="filas"
        :ubicaciones="zafraStore.ubicacionesActivas"
        @select="seleccionarPersona"
      />
      <footer
        class="flex flex-wrap justify-between gap-2 border-t border-gray-100 px-3 py-2 text-[10px] text-gray-500"
      >
        <span>Selecciona un nombre para ver su ficha.</span>
        <span>El directorio externo se consulta al cubrir vacantes.</span>
      </footer>
    </section>

    <PersonDrawer
      v-if="personaSeleccionada"
      :fila="personaSeleccionada"
      :puede-editar="zafraStore.permisos.editar_personal"
      :ubicaciones="zafraStore.ubicacionesActivas"
      @close="cerrarFicha"
      @view-distribution="verEnDistribucion"
    />
  </div>
</template>
