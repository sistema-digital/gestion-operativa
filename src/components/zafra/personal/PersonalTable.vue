<script setup lang="ts">
import { Phone, UserRound } from "lucide-vue-next";

import type { ZafraFilaProyectada } from "@/stores/dbequipos/zafra/zafra.types";
import { etiquetaTurno, nombreUbicacion } from "./personal.helpers";

const props = defineProps<{
  filas: readonly ZafraFilaProyectada[];
  ubicaciones: readonly { id: string; nombre: string }[];
}>();

const emit = defineEmits<{
  select: [fila: ZafraFilaProyectada];
}>();
</script>

<template>
  <div class="overflow-x-auto">
    <table class="min-w-[760px] w-full border-collapse text-left text-xs">
      <thead class="bg-[#F7F7F3] text-[11px] font-semibold text-gray-600">
        <tr>
          <th class="border-b border-gray-200 px-3 py-2">Trabajador</th>
          <th class="border-b border-gray-200 px-3 py-2">Cargo</th>
          <th class="border-b border-gray-200 px-3 py-2">Ubicación</th>
          <th class="border-b border-gray-200 px-3 py-2">Equipo / puesto</th>
          <th class="border-b border-gray-200 px-3 py-2">Turno</th>
          <th class="border-b border-gray-200 px-3 py-2">Contrato</th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="fila in filas"
          :key="fila.id"
          class="border-b border-gray-100 last:border-b-0"
        >
          <td class="px-3 py-2 align-top">
            <button
              type="button"
              class="group inline-flex cursor-pointer items-start gap-2 text-left"
              @click="emit('select', fila)"
            >
              <span
                class="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-main/10 text-main"
              >
                <UserRound class="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <span class="min-w-0">
                <span
                  class="block font-semibold text-gray-900 group-hover:text-main"
                >
                  {{ fila.nombre }}
                </span>
                <span
                  v-if="fila.numeroEmpleado || fila.cedula"
                  class="mt-0.5 block text-[10px] text-gray-500"
                >
                  {{
                    fila.numeroEmpleado
                      ? `N.º ${fila.numeroEmpleado}`
                      : fila.cedula
                  }}
                </span>
                <span
                  v-if="fila.telefonos.length > 0"
                  class="personphones mt-1 flex flex-wrap items-center gap-x-1 text-[10px] text-gray-500"
                  :aria-label="`Teléfonos: ${fila.telefonos.join(', ')}`"
                >
                  <Phone class="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span v-for="telefono in fila.telefonos" :key="telefono">
                    {{ telefono }}
                  </span>
                </span>
              </span>
            </button>
          </td>
          <td class="px-3 py-2 align-top text-gray-700">
            <p class="font-medium">{{ fila.cargoActual || "Sin cargo" }}</p>
            <p class="mt-0.5 text-[10px] text-gray-500">
              {{ fila.departamentoActual || "Sin departamento" }}
            </p>
          </td>
          <td class="px-3 py-2 align-top text-gray-600">
            {{ nombreUbicacion(fila.ubicacionId, props.ubicaciones) }}
          </td>
          <td class="px-3 py-2 align-top text-gray-600">
            {{ fila.equipoOPuesto || "Sin equipo" }}
          </td>
          <td class="px-3 py-2 align-top text-gray-600">
            {{ etiquetaTurno(fila.turno) }}
          </td>
          <td class="px-3 py-2 align-top text-gray-600">
            {{ fila.contrato ?? "Sin definir" }}
          </td>
        </tr>
        <tr v-if="filas.length === 0">
          <td colspan="6" class="px-3 py-10 text-center text-xs text-gray-500">
            No hay personal para estos filtros.
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
