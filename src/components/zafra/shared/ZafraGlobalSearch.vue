<script setup lang="ts">
import { computed, shallowRef, watch } from "vue";
import { ArrowRight, Search, Truck, UserRoundPlus } from "lucide-vue-next";

import {
  buscarGlobalmente,
  etiquetaTurno,
  nombreUbicacion,
  type ResultadoBusquedaGlobal,
} from "@/components/zafra/personal/personal.helpers";
import type {
  ZafraEquipoCatalogo,
  ZafraFilaProyectada,
  ZafraUbicacion,
} from "@/stores/dbequipos/zafra/zafra.types";

const props = defineProps<{
  equiposSinPlaza: readonly ZafraEquipoCatalogo[];
  filas: readonly ZafraFilaProyectada[];
  ubicaciones: readonly ZafraUbicacion[];
}>();

const emit = defineEmits<{
  select: [resultado: ResultadoBusquedaGlobal];
}>();

const consulta = shallowRef("");
const indiceActivo = shallowRef(-1);
const resultados = computed(() =>
  buscarGlobalmente(
    props.filas,
    props.equiposSinPlaza,
    props.ubicaciones,
    consulta.value,
  ),
);
const resultadosVisibles = computed(() => resultados.value.slice(0, 30));
const estaAbierto = computed(() => consulta.value.trim().length > 0);

watch(consulta, () => {
  indiceActivo.value = -1;
});

function iniciales(nombre: string): string {
  return nombre
    .split(/\s+/)
    .slice(0, 2)
    .map((fragmento) => fragmento[0] ?? "")
    .join("")
    .toLocaleUpperCase();
}

function seleccionar(resultado: ResultadoBusquedaGlobal): void {
  emit("select", resultado);
  consulta.value = "";
}

function manejarTeclado(evento: KeyboardEvent): void {
  if (evento.key === "Escape") {
    consulta.value = "";
    return;
  }

  if (resultadosVisibles.value.length === 0) return;
  if (evento.key === "ArrowDown" || evento.key === "ArrowUp") {
    evento.preventDefault();
    const direccion = evento.key === "ArrowDown" ? 1 : -1;
    indiceActivo.value = Math.max(
      0,
      Math.min(
        resultadosVisibles.value.length - 1,
        indiceActivo.value + direccion,
      ),
    );
    return;
  }

  if (evento.key === "Enter") {
    evento.preventDefault();
    seleccionar(resultadosVisibles.value[Math.max(0, indiceActivo.value)]!);
  }
}
</script>

<template>
  <div
    class="searchwrap relative w-full min-[951px]:w-[42%] min-[951px]:max-w-[440px]"
  >
    <div
      class="flex h-[35px] items-center gap-2 rounded-[10px] border border-gray-300 bg-white px-2.5 text-xs text-gray-500 focus-within:border-main focus-within:ring-2 focus-within:ring-main/10"
    >
      <Search class="h-4 w-4 shrink-0 text-gray-400" aria-hidden="true" />
      <input
        v-model="consulta"
        type="search"
        placeholder="Buscar nombre, equipo, cargo o empleado…"
        aria-label="Búsqueda global"
        :aria-expanded="estaAbierto"
        aria-controls="zafra-search-results"
        class="min-w-0 flex-1 bg-transparent text-xs text-gray-700 outline-none placeholder:text-gray-400"
        @keydown="manejarTeclado"
      />
      <span
        class="rounded border border-gray-200 px-1.5 py-0.5 text-[10px] text-gray-400"
        >/</span
      >
    </div>

    <div
      v-if="estaAbierto"
      id="zafra-search-results"
      class="searchresults absolute right-0 z-40 mt-1 max-h-[min(65vh,460px)] w-full overflow-y-auto rounded-lg border border-gray-200 bg-white py-1 shadow-xl"
      role="listbox"
    >
      <p
        class="border-b border-gray-100 px-3 py-2 text-[10px] font-semibold text-gray-500"
      >
        {{ resultados.length }} coincidencias de personal y plazas
        <template v-if="resultados.length > 30"> · primeras 30</template>
      </p>
      <button
        v-for="(resultado, indice) in resultadosVisibles"
        :key="
          resultado.tipo === 'fila' ? resultado.fila.id : resultado.equipo.id
        "
        type="button"
        role="option"
        :aria-selected="indiceActivo === indice"
        class="result flex w-full cursor-pointer items-center gap-2 px-3 py-2 text-left hover:bg-main/5 focus:bg-main/5 focus:outline-none"
        :class="indiceActivo === indice ? 'bg-main/5' : ''"
        @mouseenter="indiceActivo = indice"
        @click="seleccionar(resultado)"
      >
        <span
          v-if="resultado.tipo === 'fila'"
          class="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-main/10 text-[10px] font-bold text-main"
        >
          <UserRoundPlus
            v-if="resultado.fila.esVacante"
            class="h-3.5 w-3.5 text-amber-600"
            aria-hidden="true"
          />
          <span v-else>{{ iniciales(resultado.fila.nombre) }}</span>
        </span>
        <span
          v-else
          class="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-main/10 text-main"
        >
          <Truck class="h-3.5 w-3.5" aria-hidden="true" />
        </span>
        <span class="min-w-0 flex-1">
          <template v-if="resultado.tipo === 'fila'">
            <span class="block truncate text-xs font-semibold text-gray-900">
              {{
                resultado.fila.esVacante
                  ? `Vacante · ${resultado.fila.cargoActual || "Sin cargo"}`
                  : resultado.fila.nombre
              }}
            </span>
            <span class="block truncate text-[10px] text-gray-500">
              {{ nombreUbicacion(resultado.fila.ubicacionId, ubicaciones) }} ·
              {{ resultado.fila.equipoOPuesto || "Sin equipo" }} ·
              {{ etiquetaTurno(resultado.fila.turno) }}
            </span>
            <span class="block truncate text-[10px] text-gray-500">
              {{
                resultado.fila.numeroEmpleado
                  ? `N.º ${resultado.fila.numeroEmpleado} · `
                  : ""
              }}{{
                resultado.fila.cargoActual || resultado.fila.departamentoActual
              }}
            </span>
          </template>
          <template v-else>
            <span class="block truncate text-xs font-semibold text-gray-900">{{
              resultado.equipo.codigo
            }}</span>
            <span class="block truncate text-[10px] text-gray-500">
              {{ resultado.equipo.descripcion || "Equipo sin plazas" }} ·
              {{ nombreUbicacion(resultado.equipo.ubicacionId, ubicaciones) }}
            </span>
          </template>
        </span>
        <ArrowRight
          class="h-3.5 w-3.5 shrink-0 text-gray-400"
          aria-hidden="true"
        />
      </button>
      <p
        v-if="resultados.length === 0"
        class="px-3 py-5 text-center text-xs text-gray-500"
      >
        No se encontraron coincidencias.
      </p>
    </div>
  </div>
</template>
