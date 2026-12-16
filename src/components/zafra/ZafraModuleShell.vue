<script setup lang="ts">
import { computed } from "vue";
import { CalendarDays, RotateCw, Search } from "lucide-vue-next";
import VueMultiselect from "vue-multiselect";
import ZafraNavigation, { type ZafraSection } from "./ZafraNavigation.vue";
import type { ZafraTemporada } from "@/stores/dbequipos/zafra/zafra.types";

const props = defineProps<{
  activeSection: ZafraSection;
  cargando: boolean;
  escribiendo: boolean;
  error: string | null;
  errorOperacion: string | null;
  operacionPendiente: { operacionId: string; tipo: string } | null;
  requiereSincronizacion: boolean;
  temporada: ZafraTemporada | null;
  temporadas: readonly ZafraTemporada[];
  revision: number | null;
}>();

const emit = defineEmits<{
  retryContext: [];
  retryWrite: [];
  selectSection: [section: ZafraSection];
  selectSeason: [seasonId: string];
}>();

const selectedSeason = computed<ZafraTemporada | null>({
  get: () => props.temporada,
  set: (season) => {
    if (season && season.id !== props.temporada?.id) {
      emit("selectSeason", season.id);
    }
  },
});

const seasonOptions = computed<ZafraTemporada[]>(() => [...props.temporadas]);

const seasonSelectionDisabled = computed(
  () =>
    props.cargando || props.escribiendo || props.operacionPendiente !== null,
);

const connectionLabel = computed(() => {
  if (props.error) return props.error;
  if (props.errorOperacion) return props.errorOperacion;
  if (props.cargando) return "Cargando contexto de Zafra…";
  if (props.escribiendo) return "Guardando operación…";
  if (!props.temporada) return "Sin conexión a una temporada de Zafra.";

  return `Conectado a Zafra · Rev. ${props.revision ?? props.temporada.revision}`;
});

const hasError = computed(
  () => props.error !== null || props.errorOperacion !== null,
);
</script>

<template>
  <main
    class="mx-auto flex min-h-full w-[94%] min-w-0 max-w-[1540px] flex-col py-4 pb-8 text-gray-700 max-[580px]:mx-2.5 max-[580px]:w-auto max-[580px]:pt-3"
  >
    <header class="mb-3 flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1
          class="text-[23px] font-bold tracking-tight text-main [font-stretch:condensed] min-[581px]:text-[28px]"
        >
          Personal de zafra
        </h1>
      </div>
      <div
        class="inline-flex items-center gap-2 rounded-lg border border-[#c9c4b9] bg-white px-3 py-2 text-xs font-semibold text-main"
      >
        <CalendarDays class="h-4 w-4" aria-hidden="true" />
        <span>{{ temporada?.nombre ?? "Sin conexión" }}</span>
      </div>
    </header>

    <section
      class="mb-2.5 flex flex-wrap items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs shadow-sm"
      aria-live="polite"
    >
      <div class="min-w-0 flex-1">
        <p
          :class="hasError ? 'text-danger' : 'text-main'"
          class="font-semibold"
        >
          {{ connectionLabel }}
        </p>
        <p
          v-if="
            temporada &&
            !temporada.nombre.toLocaleUpperCase().includes('PRUEBA')
          "
          class="mt-0.5 text-amber-700"
        >
          Solo lectura fuera de una temporada PRUEBA.
        </p>
        <p v-if="operacionPendiente" class="mt-0.5 text-amber-700">
          Operación pendiente de confirmar.
        </p>
        <p v-if="requiereSincronizacion" class="mt-0.5 text-amber-700">
          Se requiere sincronizar el contexto antes de continuar.
        </p>
      </div>
      <VueMultiselect
        v-if="temporadas.length > 0"
        v-model="selectedSeason"
        class="w-full sm:w-60"
        :options="seasonOptions"
        track-by="id"
        label="nombre"
        :allow-empty="false"
        :disabled="seasonSelectionDisabled"
        :searchable="false"
        :show-labels="false"
        placeholder="Seleccionar temporada"
        aria-label="Temporada"
      />
      <button
        v-if="operacionPendiente"
        type="button"
        class="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-amber-300 bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-60"
        :disabled="escribiendo"
        @click="emit('retryWrite')"
      >
        <RotateCw class="h-3.5 w-3.5" aria-hidden="true" />
        Reintentar operación
      </button>
      <button
        v-else-if="error"
        type="button"
        class="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-gray-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-main hover:bg-main/5 disabled:cursor-not-allowed disabled:opacity-60"
        :disabled="cargando"
        @click="emit('retryContext')"
      >
        <RotateCw class="h-3.5 w-3.5" aria-hidden="true" />
        Reintentar carga
      </button>
    </section>

    <section
      class="mb-3 flex flex-col gap-2 rounded-[18px] border border-gray-200 bg-white p-2.5 shadow-sm min-[951px]:flex-row min-[951px]:items-center min-[951px]:justify-between min-[951px]:gap-4 max-[580px]:rounded-[13px] max-[580px]:p-[7px]"
      aria-label="Navegación y búsqueda del módulo"
    >
      <ZafraNavigation
        :active-section="activeSection"
        @select-section="emit('selectSection', $event)"
      />
      <div
        class="flex h-[35px] w-full items-center gap-2 rounded-[10px] border border-gray-300 bg-white px-2.5 text-xs text-gray-400 min-[951px]:w-[42%] min-[951px]:max-w-[440px]"
      >
        <Search class="h-4 w-4 shrink-0" aria-hidden="true" />
        <input
          type="search"
          disabled
          placeholder="Buscar nombre, equipo, cargo o empleado…"
          aria-label="Búsqueda global reservada"
          class="min-w-0 flex-1 bg-transparent outline-none disabled:cursor-not-allowed"
        />
        <span class="rounded border border-gray-200 px-1.5 py-0.5 text-[10px]"
          >/</span
        >
      </div>
    </section>

    <section
      class="flex min-h-64 flex-1 items-center justify-center rounded-lg border border-gray-200 bg-[#FAF9F5] p-5 shadow-sm sm:min-h-80"
      :aria-busy="cargando ? 'true' : undefined"
    >
      <slot />
    </section>
  </main>
</template>
