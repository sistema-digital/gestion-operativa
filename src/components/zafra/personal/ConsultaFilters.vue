<script setup lang="ts">
import { computed } from "vue";
import { RotateCcw } from "lucide-vue-next";
import VueMultiselect from "vue-multiselect";

import {
  type ConsultaContrato,
  type ConsultaFiltroOpcion,
  type ConsultaFiltros,
  opcionesContrato,
  opcionesTurno,
} from "./personal.helpers";

type UbicacionValor = string | null | "todos";
type DepartamentoValor = string | "todos";
type TurnoValor = 1 | 2 | 3 | null | "todos";

const props = defineProps<{
  filtros: ConsultaFiltros;
  ubicaciones: readonly ConsultaFiltroOpcion<UbicacionValor>[];
  departamentos: readonly ConsultaFiltroOpcion<DepartamentoValor>[];
}>();

const emit = defineEmits<{
  clear: [];
  update: [cambios: Partial<ConsultaFiltros>];
}>();

const opcionesUbicacion = computed(() => [...props.ubicaciones]);
const opcionesDepartamento = computed(() => [...props.departamentos]);

function opcionSeleccionada<T>(
  opciones: readonly ConsultaFiltroOpcion<T>[],
  valor: T,
): ConsultaFiltroOpcion<T> {
  return opciones.find((opcion) => opcion.valor === valor) ?? opciones[0]!;
}

const ubicacionSeleccionada = computed({
  get: () => opcionSeleccionada(props.ubicaciones, props.filtros.ubicacionId),
  set: (opcion: ConsultaFiltroOpcion<UbicacionValor> | null) => {
    if (opcion) emit("update", { ubicacionId: opcion.valor });
  },
});

const departamentoSeleccionado = computed({
  get: () =>
    opcionSeleccionada(props.departamentos, props.filtros.departamento),
  set: (opcion: ConsultaFiltroOpcion<DepartamentoValor> | null) => {
    if (opcion) emit("update", { departamento: opcion.valor });
  },
});

const turnoSeleccionado = computed({
  get: () => opcionSeleccionada(opcionesTurno, props.filtros.turno),
  set: (opcion: ConsultaFiltroOpcion<TurnoValor> | null) => {
    if (opcion) emit("update", { turno: opcion.valor });
  },
});

const contratoSeleccionado = computed({
  get: () => opcionSeleccionada(opcionesContrato, props.filtros.contrato),
  set: (opcion: ConsultaFiltroOpcion<ConsultaContrato> | null) => {
    if (opcion) emit("update", { contrato: opcion.valor });
  },
});
</script>

<template>
  <div class="toolbar flex flex-wrap items-center gap-2">
    <VueMultiselect
      v-model="ubicacionSeleccionada"
      class="w-full text-xs sm:w-48"
      :allow-empty="false"
      :options="opcionesUbicacion"
      :searchable="true"
      :show-labels="false"
      label="etiqueta"
      track-by="etiqueta"
      placeholder="Ubicación"
      aria-label="Ubicación"
    />
    <VueMultiselect
      v-model="departamentoSeleccionado"
      class="w-full text-xs sm:w-52"
      :allow-empty="false"
      :options="opcionesDepartamento"
      :searchable="true"
      :show-labels="false"
      label="etiqueta"
      track-by="etiqueta"
      placeholder="Departamento"
      aria-label="Departamento"
    />
    <VueMultiselect
      v-model="turnoSeleccionado"
      class="w-full text-xs sm:w-40"
      :allow-empty="false"
      :options="opcionesTurno"
      :searchable="false"
      :show-labels="false"
      label="etiqueta"
      track-by="etiqueta"
      placeholder="Turno"
      aria-label="Turno"
    />
    <VueMultiselect
      v-model="contratoSeleccionado"
      class="w-full text-xs sm:w-44"
      :allow-empty="false"
      :options="opcionesContrato"
      :searchable="false"
      :show-labels="false"
      label="etiqueta"
      track-by="etiqueta"
      placeholder="Contrato"
      aria-label="Contrato"
    />
    <button
      type="button"
      class="inline-flex cursor-pointer items-center gap-1 rounded-md border border-gray-300 bg-white px-2.5 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-50"
      @click="emit('clear')"
    >
      <RotateCcw class="h-3.5 w-3.5" aria-hidden="true" />
      Limpiar
    </button>
  </div>
</template>
