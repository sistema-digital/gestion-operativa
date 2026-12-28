<script setup lang="ts">
import { computed, shallowRef } from "vue";
import { ArrowRight, ChevronDown, MapPin, Move, X } from "lucide-vue-next";

import { etiquetaTurno, nombreUbicacion } from "./personal.helpers";
import type { ZafraFilaProyectada } from "@/stores/dbequipos/zafra/zafra.types";

const props = defineProps<{
  destinoIntercambio: ZafraFilaProyectada | null;
  escribiendo: boolean;
  error: string | null;
  hayFiltrosRestrictivos: boolean;
  origen: ZafraFilaProyectada | null;
  ubicaciones: readonly { id: string; nombre: string }[];
}>();

const emit = defineEmits<{
  cancel: [];
  cancelSwap: [];
  confirmSwap: [];
  revealDestinations: [];
  selectLocation: [ubicacionId: string];
}>();

const menuUbicacionesAbierto = shallowRef(false);

const ubicacionesDestino = computed(() =>
  props.ubicaciones.filter(
    (ubicacion) => ubicacion.id !== props.origen?.ubicacionId,
  ),
);
const origenUbicacion = computed(() =>
  props.origen
    ? nombreUbicacion(props.origen.ubicacionId, props.ubicaciones)
    : "Sin frente",
);
const rutaOrigen = computed(() => {
  if (!props.origen) return "";

  return [
    origenUbicacion.value,
    props.origen.equipoOPuesto || "Sin equipo",
    etiquetaTurno(props.origen.turno),
  ].join(" · ");
});
const puedeConfirmar = computed(
  () =>
    props.destinoIntercambio !== null &&
    props.origen !== null &&
    !props.escribiendo,
);

function alternarMenuUbicaciones(): void {
  menuUbicacionesAbierto.value = !menuUbicacionesAbierto.value;
}

function seleccionarUbicacion(ubicacionId: string): void {
  menuUbicacionesAbierto.value = false;
  emit("selectLocation", ubicacionId);
}

function cancelar(): void {
  menuUbicacionesAbierto.value = false;
  emit("cancel");
}
</script>

<template>
  <aside
    v-if="origen"
    class="floatingmove fixed inset-x-3 bottom-3 z-30 rounded-xl border border-main/15 bg-white shadow-xl sm:inset-x-auto sm:right-4 sm:w-[360px]"
    aria-label="Traslado en curso"
  >
    <header
      class="floathead flex items-start gap-2 border-b border-gray-100 px-3 py-2.5"
    >
      <span
        class="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-main/10 text-main"
      >
        <Move class="h-4 w-4" aria-hidden="true" />
      </span>
      <div class="min-w-0 flex-1">
        <strong class="block truncate text-xs text-gray-900">{{
          origen.nombre
        }}</strong>
        <small class="block truncate text-[10px] text-gray-500">{{
          rutaOrigen
        }}</small>
      </div>
      <button
        type="button"
        class="inline-flex cursor-pointer rounded p-1 text-gray-500 hover:bg-gray-100 hover:text-main"
        aria-label="Cancelar traslado"
        title="Cancelar traslado"
        :disabled="escribiendo"
        @click="cancelar"
      >
        <X class="h-4 w-4" aria-hidden="true" />
      </button>
    </header>

    <div class="floatbody space-y-2.5 px-3 py-3">
      <p class="text-xs text-gray-600">
        Selecciona una plaza o trabajador de destino.
      </p>
      <button
        type="button"
        class="floatprimary flex w-full cursor-pointer items-center justify-between gap-2 rounded-md bg-main px-2.5 py-2 text-left text-xs font-bold text-white hover:bg-main/90"
        :aria-expanded="menuUbicacionesAbierto"
        @click="alternarMenuUbicaciones"
      >
        <span class="inline-flex items-center gap-1.5">
          <MapPin class="h-3.5 w-3.5" aria-hidden="true" />
          Llevar a otro frente
        </span>
        <ChevronDown class="h-3.5 w-3.5" aria-hidden="true" />
      </button>
      <div
        v-if="menuUbicacionesAbierto"
        class="floatlocations overflow-hidden rounded-md border border-gray-200"
      >
        <button
          v-for="ubicacion in ubicacionesDestino"
          :key="ubicacion.id"
          type="button"
          class="flex w-full cursor-pointer items-center justify-between gap-2 border-b border-gray-100 px-2.5 py-2 text-left text-xs font-semibold text-gray-700 last:border-b-0 hover:bg-main/5 hover:text-main"
          @click="seleccionarUbicacion(ubicacion.id)"
        >
          {{ ubicacion.nombre }}
          <ArrowRight class="h-3.5 w-3.5" aria-hidden="true" />
        </button>
        <p
          v-if="ubicacionesDestino.length === 0"
          class="px-2.5 py-2 text-xs text-gray-500"
        >
          No hay otros frentes disponibles.
        </p>
      </div>
      <button
        v-if="hayFiltrosRestrictivos"
        type="button"
        class="floatlink cursor-pointer text-left text-[11px] font-semibold text-main underline-offset-2 hover:underline"
        @click="emit('revealDestinations')"
      >
        Mostrar todas las plazas de la ubicación
      </button>
      <p v-if="error" class="text-[11px] font-medium text-red-700">
        {{ error }}
      </p>
    </div>
  </aside>

  <div
    v-if="destinoIntercambio && origen"
    class="moveback fixed inset-0 z-40 flex items-end bg-main/30 p-0 sm:items-center sm:justify-center sm:p-4"
    @click.self="!escribiendo && emit('cancelSwap')"
  >
    <section
      class="movepanel w-full rounded-t-xl border border-gray-200 bg-white shadow-2xl sm:max-w-md sm:rounded-xl"
      aria-labelledby="intercambio-title"
      aria-modal="true"
      role="dialog"
    >
      <header
        class="flex items-center gap-2 border-b border-gray-100 px-4 py-3"
      >
        <Move class="h-4 w-4 text-main" aria-hidden="true" />
        <h2 id="intercambio-title" class="flex-1 text-sm font-bold text-main">
          Intercambiar asignaciones
        </h2>
        <button
          type="button"
          class="inline-flex cursor-pointer rounded p-1 text-gray-500 hover:bg-gray-100 hover:text-main disabled:cursor-not-allowed"
          :disabled="escribiendo"
          aria-label="Cerrar confirmación"
          @click="emit('cancelSwap')"
        >
          <X class="h-4 w-4" aria-hidden="true" />
        </button>
      </header>
      <div class="space-y-3 px-4 py-3.5">
        <div
          class="movesource rounded-lg border border-[#ebe8df] bg-[#f6f5f1] px-3 py-2"
        >
          <strong class="block text-xs text-gray-900">{{
            origen.nombre
          }}</strong>
          <small class="block text-[11px] text-gray-500">{{
            rutaOrigen
          }}</small>
        </div>
        <div
          class="movesource rounded-lg border border-[#ebe8df] bg-[#f6f5f1] px-3 py-2"
        >
          <strong class="block text-xs text-gray-900">{{
            destinoIntercambio.nombre
          }}</strong>
          <small class="block text-[11px] text-gray-500">
            {{
              `${nombreUbicacion(destinoIntercambio.ubicacionId, ubicaciones)} · ${destinoIntercambio.equipoOPuesto || "Sin equipo"} · ${etiquetaTurno(destinoIntercambio.turno)}`
            }}
          </small>
        </div>
        <p class="text-xs leading-5 text-gray-600">
          Ambos trabajadores intercambiarán sus asignaciones, incluidos cargo
          operativo y departamento. No se generarán vacantes.
        </p>
        <p v-if="error" class="text-[11px] font-medium text-red-700">
          {{ error }}
        </p>
      </div>
      <footer class="flex justify-end gap-2 border-t border-gray-100 px-4 py-3">
        <button
          type="button"
          class="cursor-pointer rounded-md border border-gray-200 px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed"
          :disabled="escribiendo"
          @click="emit('cancelSwap')"
        >
          Cancelar
        </button>
        <button
          type="button"
          class="cursor-pointer rounded-md bg-main px-3 py-1.5 text-xs font-bold text-white hover:bg-main/90 disabled:cursor-not-allowed disabled:opacity-60"
          :disabled="!puedeConfirmar"
          @click="emit('confirmSwap')"
        >
          Confirmar intercambio
        </button>
      </footer>
    </section>
  </div>
</template>
