<script setup lang="ts">
import { computed, onMounted, useTemplateRef } from "vue";
import { ArrowRight, Pencil, Phone, X } from "lucide-vue-next";

import type { ZafraFilaProyectada } from "@/stores/dbequipos/zafra/zafra.types";
import { etiquetaTurno, nombreUbicacion } from "./personal.helpers";

const props = defineProps<{
  fila: ZafraFilaProyectada;
  puedeEditar: boolean;
  ubicaciones: readonly { id: string; nombre: string }[];
}>();

const emit = defineEmits<{
  close: [];
  reserveEdit: [fila: ZafraFilaProyectada];
  viewDistribution: [fila: ZafraFilaProyectada];
}>();

const closeButton = useTemplateRef<HTMLButtonElement>("closeButton");

const iniciales = computed(() =>
  props.fila.nombre
    .split(/\s+/)
    .slice(0, 2)
    .map((fragmento) => fragmento[0] ?? "")
    .join("")
    .toLocaleUpperCase(),
);

const detalles = computed(() => [
  ["Número de empleado", props.fila.numeroEmpleado ?? "Sin definir"],
  ["Cédula", props.fila.cedula ?? "Sin definir"],
  ["Cargo original", props.fila.cargoOriginal || "Sin definir"],
  ["Departamento", props.fila.departamentoActual || "Sin definir"],
  ["Ubicación", nombreUbicacion(props.fila.ubicacionId, props.ubicaciones)],
  ["Equipo / puesto", props.fila.equipoOPuesto || "Sin equipo"],
  ["Turno", etiquetaTurno(props.fila.turno)],
  ["Supervisor", props.fila.supervisor ?? "Sin definir"],
  ["Tipo de contrato", props.fila.contrato ?? "Sin definir"],
]);

onMounted(() => {
  closeButton.value?.focus();
});
</script>

<template>
  <div
    class="drawerback fixed inset-0 z-50 bg-main/25 p-0 sm:p-4"
    @click.self="emit('close')"
  >
    <aside
      class="drawer ml-auto flex h-full w-full max-w-md flex-col overflow-y-auto bg-white p-4 shadow-2xl sm:rounded-xl"
      aria-label="Ficha del trabajador"
      role="dialog"
      aria-modal="true"
    >
      <header class="flex items-start justify-between gap-3">
        <p
          class="text-[10px] font-bold uppercase tracking-[0.12em] text-gray-500"
        >
          Ficha del trabajador
        </p>
        <button
          ref="closeButton"
          type="button"
          class="inline-flex cursor-pointer rounded-md p-1 text-gray-500 hover:bg-gray-100 hover:text-main"
          aria-label="Cerrar ficha"
          @click="emit('close')"
        >
          <X class="h-5 w-5" aria-hidden="true" />
        </button>
      </header>

      <div class="mt-5 flex items-center gap-3">
        <span
          class="inline-flex h-12 w-12 items-center justify-center rounded-full bg-main text-sm font-bold text-white"
        >
          {{ iniciales }}
        </span>
        <div class="min-w-0">
          <h2 class="truncate text-base font-bold text-main">
            {{ fila.nombre }}
          </h2>
          <p class="mt-0.5 text-xs text-gray-500">
            {{ fila.cargoActual || "Sin cargo" }}
          </p>
        </div>
      </div>

      <span
        class="mt-4 w-fit rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-bold text-emerald-700"
      >
        Planificado
      </span>

      <section
        v-if="fila.telefonos.length > 0"
        class="mt-5 border-y border-gray-100 py-3"
      >
        <p class="text-[10px] font-bold uppercase tracking-wide text-gray-500">
          Teléfonos
        </p>
        <p
          class="personphones mt-1.5 flex flex-wrap items-center gap-x-1 text-xs font-semibold text-gray-700"
        >
          <Phone class="h-3.5 w-3.5 text-main" aria-hidden="true" />
          <span v-for="telefono in fila.telefonos" :key="telefono">{{
            telefono
          }}</span>
        </p>
      </section>

      <dl class="mt-5 grid grid-cols-1 gap-x-4 gap-y-3 text-xs sm:grid-cols-2">
        <div v-for="[etiqueta, valor] in detalles" :key="etiqueta">
          <dt class="text-[10px] text-gray-500">{{ etiqueta }}</dt>
          <dd class="mt-0.5 font-semibold text-gray-800">{{ valor }}</dd>
        </div>
      </dl>

      <div class="mt-auto space-y-2 pt-7">
        <button
          v-if="puedeEditar"
          type="button"
          disabled
          title="La edición de datos personales se habilita en Z09."
          class="inline-flex w-full cursor-not-allowed items-center justify-center gap-1.5 rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-xs font-semibold text-gray-400"
          @click="emit('reserveEdit', fila)"
        >
          <Pencil class="h-3.5 w-3.5" aria-hidden="true" />
          Editar datos personales
        </button>
        <button
          type="button"
          class="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-md bg-main px-3 py-2 text-xs font-bold text-white hover:bg-main/90"
          @click="emit('viewDistribution', fila)"
        >
          Ver en distribución
          <ArrowRight class="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </aside>
  </div>
</template>
