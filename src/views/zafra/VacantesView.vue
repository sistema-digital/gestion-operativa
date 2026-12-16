<script setup lang="ts">
import { computed, ref } from "vue";
import { Clock3, MapPin, UserRoundPlus } from "lucide-vue-next";

import ConsultaFilters from "@/components/zafra/personal/ConsultaFilters.vue";
import {
  crearOpcionesDepartamento,
  crearOpcionesUbicacion,
  filtrarVacantes,
  filtrosConsultaIniciales,
  type ConsultaFiltros,
} from "@/components/zafra/personal/personal.helpers";
import VacancyCards, {
  type VacantesAgrupacion,
} from "@/components/zafra/vacancies/VacancyCards.vue";
import { useZafraStore } from "@/stores/dbequipos/zafra/zafra.store";
import type { ZafraFilaProyectada } from "@/stores/dbequipos/zafra/zafra.types";

const emit = defineEmits<{
  coverVacancy: [fila: ZafraFilaProyectada];
}>();

const zafraStore = useZafraStore();
const filtros = ref<ConsultaFiltros>({ ...filtrosConsultaIniciales });
const agrupacion = ref<VacantesAgrupacion>("ubicacion");

const ubicaciones = computed(() =>
  crearOpcionesUbicacion(zafraStore.ubicacionesActivas, zafraStore.vacantes),
);
const departamentos = computed(() =>
  crearOpcionesDepartamento(zafraStore.departamentos),
);
const filas = computed(() =>
  filtrarVacantes(zafraStore.vacantes, filtros.value),
);
const ubicacionesConVacantes = computed(
  () => new Set(zafraStore.vacantes.map((fila) => fila.ubicacionId)).size,
);
const sinTurno = computed(
  () => zafraStore.vacantes.filter((fila) => fila.turno === null).length,
);

function actualizarFiltros(cambios: Partial<ConsultaFiltros>): void {
  filtros.value = { ...filtros.value, ...cambios };
}
</script>

<template>
  <div class="w-full space-y-3">
    <header>
      <h2 class="text-sm font-bold text-main sm:text-base">Vacantes</h2>
      <p class="mt-0.5 text-xs text-gray-500">
        Plazas activas pendientes de cubrir en esta temporada.
      </p>
    </header>

    <section class="grid gap-2 sm:grid-cols-3">
      <article
        class="flex items-center justify-between rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5"
      >
        <div>
          <p
            class="text-[10px] font-bold uppercase tracking-wide text-amber-800"
          >
            Vacantes registradas
          </p>
          <p class="mt-1 text-lg font-bold text-amber-900">
            {{ zafraStore.vacantes.length }}
          </p>
        </div>
        <UserRoundPlus class="h-5 w-5 text-amber-600" aria-hidden="true" />
      </article>
      <article
        class="flex items-center justify-between rounded-lg border border-gray-200 bg-white px-3 py-2.5"
      >
        <div>
          <p
            class="text-[10px] font-bold uppercase tracking-wide text-gray-500"
          >
            Ubicaciones
          </p>
          <p class="mt-1 text-lg font-bold text-main">
            {{ ubicacionesConVacantes }}
          </p>
        </div>
        <MapPin class="h-5 w-5 text-gray-400" aria-hidden="true" />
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

    <section class="rounded-lg border border-gray-200 bg-white p-3 shadow-sm">
      <header class="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 class="text-xs font-bold text-gray-900 sm:text-sm">
            Plazas por cubrir
          </h3>
          <p class="mt-0.5 text-[11px] text-gray-500">
            {{ filas.length }} de {{ zafraStore.vacantes.length }} vacantes
          </p>
        </div>
        <div
          class="inline-flex rounded-md border border-gray-200 p-0.5 text-[11px] font-semibold"
        >
          <button
            type="button"
            class="cursor-pointer rounded px-2 py-1"
            :class="
              agrupacion === 'ubicacion'
                ? 'bg-main text-white'
                : 'text-gray-600 hover:bg-gray-50'
            "
            :aria-pressed="agrupacion === 'ubicacion'"
            @click="agrupacion = 'ubicacion'"
          >
            Por ubicación
          </button>
          <button
            type="button"
            class="cursor-pointer rounded px-2 py-1"
            :class="
              agrupacion === 'departamento'
                ? 'bg-main text-white'
                : 'text-gray-600 hover:bg-gray-50'
            "
            :aria-pressed="agrupacion === 'departamento'"
            @click="agrupacion = 'departamento'"
          >
            Por departamento
          </button>
        </div>
      </header>
      <div class="my-3 border-y border-gray-100 py-2.5">
        <ConsultaFilters
          :departamentos="departamentos"
          :filtros="filtros"
          :ubicaciones="ubicaciones"
          @clear="filtros = { ...filtrosConsultaIniciales }"
          @update="actualizarFiltros"
        />
      </div>
      <VacancyCards
        :agrupacion="agrupacion"
        :filas="filas"
        :puede-cubrir="zafraStore.permisos.cubrir_vacante"
        :ubicaciones="zafraStore.ubicacionesActivas"
        @cover-vacancy="emit('coverVacancy', $event)"
      />
    </section>
  </div>
</template>
