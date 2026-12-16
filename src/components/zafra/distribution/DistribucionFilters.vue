<script setup lang="ts">
import { Check, RotateCcw } from "lucide-vue-next";

import type {
  DistribucionFiltros,
  DistribucionMostrar,
  DistribucionOrganizacion,
  DistribucionUbicacionOpcion,
} from "./distribution.helpers";

const props = defineProps<{
  filtros: DistribucionFiltros;
  departamentos: readonly string[];
  multiUbicacion: boolean;
  organizacion: DistribucionOrganizacion;
  ubicaciones: readonly DistribucionUbicacionOpcion[];
}>();

const emit = defineEmits<{
  clear: [];
  clearDepartments: [];
  clearLocations: [];
  clearShifts: [];
  selectDepartment: [departamento: string];
  selectLocation: [ubicacionId: string | null];
  selectShow: [mostrar: DistribucionMostrar];
  selectShift: [turno: 1 | 2 | 3 | null];
  selectOrganization: [organizacion: DistribucionOrganizacion];
  toggleMultipleLocations: [];
}>();

function ubicacionSeleccionada(ubicacionId: string | null): boolean {
  return props.filtros.ubicacionIds.includes(ubicacionId);
}
</script>

<template>
  <section class="rounded-lg border border-gray-200 bg-white p-2.5 shadow-sm">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <strong class="text-xs text-gray-800">Filtros</strong>
      <div class="flex items-center gap-1.5">
        <button
          type="button"
          class="inline-flex cursor-pointer items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-semibold transition-colors"
          :class="
            multiUbicacion
              ? 'border-main/20 bg-main/10 text-main'
              : 'border-gray-200 text-gray-600 hover:bg-gray-50'
          "
          :aria-pressed="multiUbicacion"
          @click="emit('toggleMultipleLocations')"
        >
          <Check v-if="multiUbicacion" class="h-3 w-3" aria-hidden="true" />
          Varias ubicaciones
        </button>
        <button
          type="button"
          class="inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold text-gray-600 hover:bg-gray-100"
          @click="emit('clear')"
        >
          <RotateCcw class="h-3 w-3" aria-hidden="true" />
          Limpiar
        </button>
      </div>
    </div>

    <div class="mt-2.5 space-y-2">
      <div class="flex flex-wrap items-start gap-1.5 sm:flex-nowrap">
        <span
          class="w-full pt-1 text-[11px] font-semibold text-gray-500 sm:w-20"
        >
          Ubicación
        </span>
        <div
          class="flex flex-1 flex-wrap gap-1"
          role="group"
          aria-label="Ubicación"
        >
          <button
            type="button"
            class="cursor-pointer rounded-md border px-2 py-1 text-[11px] font-semibold transition-colors"
            :class="
              filtros.ubicacionIds.length === 0
                ? 'border-main/20 bg-main/10 text-main'
                : 'border-gray-200 text-gray-600 hover:bg-gray-50'
            "
            :aria-pressed="filtros.ubicacionIds.length === 0"
            @click="emit('clearLocations')"
          >
            Todas
          </button>
          <button
            v-for="ubicacion in ubicaciones"
            :key="ubicacion.id ?? 'sin-frente'"
            type="button"
            class="cursor-pointer rounded-md border px-2 py-1 text-[11px] font-semibold transition-colors"
            :class="
              ubicacionSeleccionada(ubicacion.id)
                ? 'border-main/20 bg-main/10 text-main'
                : 'border-gray-200 text-gray-600 hover:bg-gray-50'
            "
            :aria-pressed="ubicacionSeleccionada(ubicacion.id)"
            @click="emit('selectLocation', ubicacion.id)"
          >
            {{ ubicacion.nombre }}
          </button>
        </div>
      </div>

      <div class="grid gap-2 lg:grid-cols-3">
        <div class="flex flex-wrap items-start gap-1.5">
          <span
            class="w-full pt-1 text-[11px] font-semibold text-gray-500 sm:w-20 lg:w-full"
          >
            Departamento
          </span>
          <div
            class="flex flex-1 flex-wrap gap-1"
            role="group"
            aria-label="Departamento"
          >
            <button
              type="button"
              class="cursor-pointer rounded-md border px-2 py-1 text-[11px] font-semibold transition-colors"
              :class="
                filtros.departamentos.length === 0
                  ? 'border-main/20 bg-main/10 text-main'
                  : 'border-gray-200 text-gray-600 hover:bg-gray-50'
              "
              :aria-pressed="filtros.departamentos.length === 0"
              @click="emit('clearDepartments')"
            >
              Todos
            </button>
            <button
              v-for="departamento in departamentos"
              :key="departamento"
              type="button"
              class="cursor-pointer rounded-md border px-2 py-1 text-[11px] font-semibold transition-colors"
              :class="
                filtros.departamentos.includes(departamento)
                  ? 'border-main/20 bg-main/10 text-main'
                  : 'border-gray-200 text-gray-600 hover:bg-gray-50'
              "
              :aria-pressed="filtros.departamentos.includes(departamento)"
              @click="emit('selectDepartment', departamento)"
            >
              {{ departamento }}
            </button>
          </div>
        </div>

        <div class="flex flex-wrap items-start gap-1.5">
          <span
            class="w-full pt-1 text-[11px] font-semibold text-gray-500 sm:w-20 lg:w-full"
          >
            Turno
          </span>
          <div
            class="flex flex-1 flex-wrap gap-1"
            role="group"
            aria-label="Turno"
          >
            <button
              type="button"
              class="cursor-pointer rounded-md border px-2 py-1 text-[11px] font-semibold transition-colors"
              :class="
                filtros.turnos.length === 0
                  ? 'border-main/20 bg-main/10 text-main'
                  : 'border-gray-200 text-gray-600 hover:bg-gray-50'
              "
              :aria-pressed="filtros.turnos.length === 0"
              @click="emit('clearShifts')"
            >
              Todos
            </button>
            <button
              v-for="turno in [1, 2, 3, null] as Array<1 | 2 | 3 | null>"
              :key="turno ?? 'sin-turno'"
              type="button"
              class="cursor-pointer rounded-md border px-2 py-1 text-[11px] font-semibold transition-colors"
              :class="
                filtros.turnos.includes(turno)
                  ? 'border-main/20 bg-main/10 text-main'
                  : 'border-gray-200 text-gray-600 hover:bg-gray-50'
              "
              :aria-pressed="filtros.turnos.includes(turno)"
              @click="emit('selectShift', turno)"
            >
              {{ turno === null ? "Sin turno" : `T${turno}` }}
            </button>
          </div>
        </div>

        <div class="flex flex-wrap items-start gap-1.5">
          <span
            class="w-full pt-1 text-[11px] font-semibold text-gray-500 sm:w-20 lg:w-full"
          >
            Mostrar
          </span>
          <div
            class="flex flex-1 flex-wrap gap-1"
            role="group"
            aria-label="Mostrar"
          >
            <button
              v-for="opcion in [
                ['todos', 'Todos'],
                ['personal', 'Personal'],
                ['vacantes', 'Vacantes'],
              ] as Array<[DistribucionMostrar, string]>"
              :key="opcion[0]"
              type="button"
              class="cursor-pointer rounded-md border px-2 py-1 text-[11px] font-semibold transition-colors"
              :class="
                filtros.mostrar === opcion[0]
                  ? 'border-main/20 bg-main/10 text-main'
                  : 'border-gray-200 text-gray-600 hover:bg-gray-50'
              "
              :aria-pressed="filtros.mostrar === opcion[0]"
              @click="emit('selectShow', opcion[0])"
            >
              {{ opcion[1] }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </section>

  <section class="flex flex-wrap items-center justify-between gap-2 px-0.5">
    <span class="text-[11px] font-semibold text-gray-500">Organización</span>
    <div
      class="inline-flex rounded-md border border-gray-200 bg-white p-0.5 shadow-sm"
      role="group"
      aria-label="Organización de matriz"
    >
      <button
        v-for="opcion in [
          ['clasica', 'Clásica'],
          ['departamento', 'Por departamento'],
          ['consolidada', 'Consolidada'],
        ] as Array<[DistribucionOrganizacion, string]>"
        :key="opcion[0]"
        type="button"
        class="cursor-pointer rounded px-2 py-1 text-[11px] font-semibold transition-colors sm:px-2.5"
        :class="
          organizacion === opcion[0]
            ? 'bg-main text-white'
            : 'text-gray-600 hover:bg-main/5 hover:text-main'
        "
        :aria-pressed="organizacion === opcion[0]"
        @click="emit('selectOrganization', opcion[0])"
      >
        {{ opcion[1] }}
      </button>
    </div>
  </section>
</template>
