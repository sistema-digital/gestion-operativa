<script setup lang="ts">
import { computed } from "vue";
import { ArrowRight, CirclePlus, MapPin } from "lucide-vue-next";

import type { ZafraFilaProyectada } from "@/stores/dbequipos/zafra/zafra.types";
import {
  etiquetaTurno,
  nombreUbicacion,
} from "@/components/zafra/personal/personal.helpers";

export type VacantesAgrupacion = "ubicacion" | "departamento";

const props = defineProps<{
  agrupacion: VacantesAgrupacion;
  filas: readonly ZafraFilaProyectada[];
  puedeCubrir: boolean;
  ubicaciones: readonly { id: string; nombre: string }[];
}>();

const emit = defineEmits<{
  reserveCover: [fila: ZafraFilaProyectada];
}>();

function nombreGrupo(fila: ZafraFilaProyectada): string {
  return props.agrupacion === "ubicacion"
    ? nombreUbicacion(fila.ubicacionId, props.ubicaciones)
    : fila.departamentoActual || "Sin departamento";
}

const grupos = computed(() => {
  const filasPorGrupo = new Map<string, ZafraFilaProyectada[]>();
  for (const fila of props.filas) {
    const grupo = nombreGrupo(fila);
    filasPorGrupo.set(grupo, [...(filasPorGrupo.get(grupo) ?? []), fila]);
  }

  return [...filasPorGrupo.entries()]
    .sort(([primero], [segundo]) => primero.localeCompare(segundo, "es"))
    .map(([nombre, filas]) => ({ nombre, filas }));
});
</script>

<template>
  <div v-if="grupos.length > 0" class="grid gap-3 lg:grid-cols-2">
    <article
      v-for="grupo in grupos"
      :key="grupo.nombre"
      class="overflow-hidden rounded-lg border border-gray-200 bg-white"
    >
      <header
        class="flex items-center justify-between gap-2 border-b border-gray-100 px-3 py-2.5"
      >
        <h3 class="text-xs font-bold text-main">{{ grupo.nombre }}</h3>
        <span
          class="rounded-full bg-amber-50 px-2 py-1 text-[10px] font-bold text-amber-800"
        >
          {{ grupo.filas.length }} vacantes
        </span>
      </header>
      <div class="divide-y divide-gray-100">
        <div
          v-for="fila in grupo.filas"
          :key="fila.id"
          class="flex gap-2 px-3 py-2.5"
        >
          <CirclePlus
            class="mt-0.5 h-4 w-4 shrink-0 text-amber-500"
            aria-hidden="true"
          />
          <div class="min-w-0 flex-1">
            <p class="text-xs font-semibold text-gray-900">
              {{ fila.cargoActual || "Sin cargo" }}
            </p>
            <p class="mt-0.5 text-[11px] text-gray-500">
              {{
                agrupacion === "ubicacion"
                  ? fila.departamentoActual || "Sin departamento"
                  : nombreUbicacion(fila.ubicacionId, ubicaciones)
              }}
              · {{ fila.equipoOPuesto || "Sin equipo" }} ·
              {{ etiquetaTurno(fila.turno) }}
            </p>
            <p class="mt-0.5 text-[10px] text-gray-500">
              Contrato previsto: {{ fila.contrato ?? "Sin definir" }}
            </p>
          </div>
          <button
            v-if="puedeCubrir"
            type="button"
            disabled
            title="Cubrir vacantes se habilita en Z07."
            class="inline-flex cursor-not-allowed self-center rounded-md border border-gray-200 bg-gray-50 p-1.5 text-gray-400"
            @click="emit('reserveCover', fila)"
          >
            <ArrowRight class="h-3.5 w-3.5" aria-hidden="true" />
            <span class="sr-only">Cubrir vacante</span>
          </button>
        </div>
      </div>
    </article>
  </div>
  <div
    v-else
    class="rounded-lg border border-dashed border-gray-300 bg-white px-3 py-10 text-center text-xs text-gray-500"
  >
    <MapPin class="mx-auto mb-2 h-5 w-5 text-gray-400" aria-hidden="true" />
    No hay vacantes para estos filtros.
  </div>
</template>
