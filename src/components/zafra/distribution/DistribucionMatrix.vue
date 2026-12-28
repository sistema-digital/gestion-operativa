<script setup lang="ts">
import { CirclePlus } from "lucide-vue-next";

import type { ZafraFilaProyectada } from "@/stores/dbequipos/zafra/zafra.types";
import DistribucionMatrixTable from "./DistribucionMatrixTable.vue";
import type {
  DistribucionBloqueMatriz,
  DistribucionMatriz,
  DistribucionOrganizacion,
} from "./distribution.helpers";

const props = defineProps<{
  matriz: DistribucionMatriz;
  organizacion: DistribucionOrganizacion;
  puedeCubrir: boolean;
  puedeGestionarEquipo: boolean;
  puedeMover: boolean;
  filaArrastrada: ZafraFilaProyectada | null;
  filaDestacadaId: string | null;
  filaOrigenTraslado: ZafraFilaProyectada | null;
}>();

const emit = defineEmits<{
  coverVacancy: [fila: ZafraFilaProyectada];
  dragEndMove: [];
  dragStartMove: [fila: ZafraFilaProyectada];
  moveSource: [fila: ZafraFilaProyectada];
  moveTarget: [fila: ZafraFilaProyectada];
  reserveAddEquipment: [ubicacionId: string];
}>();

function filasCantidad(bloque: DistribucionBloqueMatriz): {
  personas: number;
  vacantes: number;
} {
  const filas = bloque.grupos.flatMap((grupo) =>
    grupo.equipos.flatMap((equipo) =>
      equipo.filasPorCargo.flatMap((cargo) =>
        Object.values(cargo.filasPorTurno).flat(),
      ),
    ),
  );

  return {
    personas: filas.filter((fila) => !fila.esVacante).length,
    vacantes: filas.filter((fila) => fila.esVacante).length,
  };
}

function puedeReservarEquipo(bloque: DistribucionBloqueMatriz): boolean {
  return props.puedeGestionarEquipo && bloque.ubicacionId !== null;
}

function reservarAgregarEquipo(ubicacionId: string | null): void {
  if (ubicacionId !== null) {
    emit("reserveAddEquipment", ubicacionId);
  }
}
</script>

<template>
  <div class="space-y-3">
    <section
      v-if="organizacion === 'consolidada'"
      class="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm"
    >
      <header class="border-b border-gray-100 px-3 py-2.5">
        <h2 class="text-xs font-bold text-gray-900 sm:text-sm">
          Distribución general
        </h2>
        <p class="mt-0.5 text-[11px] text-gray-500">
          Bloques por ubicación y encabezados de turno fijos al desplazar.
        </p>
      </header>
      <DistribucionMatrixTable
        :bloques="matriz.bloques"
        :fila-arrastrada="filaArrastrada"
        :mostrar-ubicaciones="true"
        :puede-cubrir="puedeCubrir"
        :puede-gestionar-equipo="puedeGestionarEquipo"
        :puede-mover="puedeMover"
        :fila-destacada-id="filaDestacadaId"
        :fila-origen-traslado="filaOrigenTraslado"
        :turnos="matriz.turnos"
        @cover-vacancy="emit('coverVacancy', $event)"
        @drag-end-move="emit('dragEndMove')"
        @drag-start-move="emit('dragStartMove', $event)"
        @move-source="emit('moveSource', $event)"
        @move-target="emit('moveTarget', $event)"
        @reserve-add-equipment="reservarAgregarEquipo"
      />
    </section>

    <section
      v-for="bloque in organizacion === 'consolidada' ? [] : matriz.bloques"
      :key="bloque.ubicacionId ?? 'sin-frente'"
      class="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm"
    >
      <header
        class="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 px-3 py-2.5"
      >
        <div>
          <h2 class="text-xs font-bold text-gray-900 sm:text-sm">
            {{ bloque.ubicacionNombre }}
          </h2>
          <p class="mt-0.5 text-[11px] text-gray-500">
            {{ filasCantidad(bloque).personas }} personas ·
            {{ filasCantidad(bloque).vacantes }} vacantes
          </p>
        </div>
        <button
          v-if="puedeReservarEquipo(bloque)"
          type="button"
          class="inline-flex cursor-pointer items-center gap-1 rounded-md border border-main/20 bg-main/5 px-2 py-1 text-[11px] font-semibold text-main hover:bg-main/10"
          @click="reservarAgregarEquipo(bloque.ubicacionId)"
        >
          <CirclePlus class="h-3.5 w-3.5" aria-hidden="true" />
          Agregar equipo
        </button>
      </header>
      <DistribucionMatrixTable
        :bloques="[bloque]"
        :fila-arrastrada="filaArrastrada"
        :mostrar-ubicaciones="false"
        :puede-cubrir="puedeCubrir"
        :puede-gestionar-equipo="puedeGestionarEquipo"
        :puede-mover="puedeMover"
        :fila-destacada-id="filaDestacadaId"
        :fila-origen-traslado="filaOrigenTraslado"
        :turnos="matriz.turnos"
        @cover-vacancy="emit('coverVacancy', $event)"
        @drag-end-move="emit('dragEndMove')"
        @drag-start-move="emit('dragStartMove', $event)"
        @move-source="emit('moveSource', $event)"
        @move-target="emit('moveTarget', $event)"
      />
    </section>

    <p
      v-if="matriz.bloques.length === 0"
      class="rounded-lg border border-dashed border-gray-300 bg-white px-3 py-8 text-center text-xs text-gray-500"
    >
      No hay ubicaciones disponibles para los filtros seleccionados.
    </p>
  </div>
</template>
