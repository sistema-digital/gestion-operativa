<script setup lang="ts">
import { computed, nextTick, onMounted, shallowRef, useTemplateRef } from "vue";
import {
  ArrowLeft,
  ArrowRight,
  MapPin,
  Search,
  UserRoundPlus,
  X,
} from "lucide-vue-next";

import {
  etiquetaTurno,
  nombreUbicacion,
} from "@/components/zafra/personal/personal.helpers";
import type {
  ZafraFilaProyectada,
  ZafraUbicacion,
} from "@/stores/dbequipos/zafra/zafra.types";
import {
  agruparCandidatosPorPrioridad,
  buscarCandidatosCobertura,
  esDirectorioExterno,
  type CandidatoCobertura,
} from "./coverVacancy.helpers";
import RegistrarTrabajadorForm from "./RegistrarTrabajadorForm.vue";
import type { SolicitudRegistroNuevoTrabajador } from "./registerWorker.helpers";

const props = defineProps<{
  candidatos: readonly CandidatoCobertura[];
  escribiendo: boolean;
  error: string | null;
  puedeRegistrarPersonal: boolean;
  requiereConfirmacionServidor: boolean;
  ubicaciones: readonly ZafraUbicacion[];
  vacante: ZafraFilaProyectada;
}>();

const emit = defineEmits<{
  close: [];
  confirm: [candidato: CandidatoCobertura];
  register: [solicitud: SolicitudRegistroNuevoTrabajador];
  resetServerConfirmation: [];
}>();

const consulta = shallowRef("");
const candidatoSeleccionado = shallowRef<CandidatoCobertura | null>(null);
const etapa = shallowRef<"busqueda" | "existente" | "nuevo">("busqueda");
const buscador = useTemplateRef<HTMLInputElement>("buscador");

const gruposPrioridad = computed(() =>
  agruparCandidatosPorPrioridad(props.candidatos, props.vacante),
);
const resultadoBusqueda = computed(() =>
  buscarCandidatosCobertura(
    props.candidatos,
    props.ubicaciones,
    consulta.value,
  ),
);
const estaConfirmando = computed(() => etapa.value === "existente");
const tituloModal = computed(() => {
  if (etapa.value === "nuevo") return "Nuevo trabajador";
  if (estaConfirmando.value) return "Asignar trabajador";

  return "Cubrir vacante";
});
const nombresRegistrados = computed(() =>
  props.candidatos.map((candidato) => candidato.nombre),
);

const contextoVacante = computed(
  () =>
    `${props.vacante.equipoOPuesto || "Sin equipo"} · ${props.vacante.cargoActual || "Sin cargo"}`,
);

onMounted(() => {
  void nextTick(() => buscador.value?.focus());
});

function seleccionarCandidato(candidato: CandidatoCobertura): void {
  candidatoSeleccionado.value = candidato;
  etapa.value = "existente";
}

function volverABuscar(): void {
  candidatoSeleccionado.value = null;
  etapa.value = "busqueda";
  void nextTick(() => buscador.value?.focus());
}

function abrirRegistro(): void {
  if (props.puedeRegistrarPersonal) {
    etapa.value = "nuevo";
  }
}

function cerrar(): void {
  if (!props.escribiendo) {
    emit("close");
  }
}

function confirmar(): void {
  if (candidatoSeleccionado.value) {
    emit("confirm", candidatoSeleccionado.value);
  }
}

function describirOrigen(candidato: CandidatoCobertura): string {
  if (esDirectorioExterno(candidato)) return "Directorio externo";
  if (candidato.sinPlaza) return "Sin plaza asignada";

  return `${nombreUbicacion(candidato.ubicacionId, props.ubicaciones)} · ${candidato.equipoOPuesto || "Sin equipo"}`;
}
</script>

<template>
  <div
    class="fixed inset-0 z-50 flex items-end bg-main/30 p-0 sm:items-center sm:justify-center sm:p-4"
    @click.self="cerrar"
  >
    <section
      class="coverdialog max-h-[90vh] w-full overflow-y-auto rounded-t-xl border border-gray-200 bg-white shadow-2xl sm:w-full sm:max-w-[530px] sm:rounded-xl"
      aria-labelledby="cubrir-vacante-title"
      aria-modal="true"
      role="dialog"
    >
      <header
        class="flex items-center gap-2 border-b border-gray-100 px-4 py-3 sm:px-5"
      >
        <MapPin class="h-5 w-5 text-main" aria-hidden="true" />
        <h2
          id="cubrir-vacante-title"
          class="flex-1 text-sm font-bold text-main"
        >
          {{ tituloModal }}
        </h2>
        <button
          type="button"
          class="inline-flex cursor-pointer rounded-md p-1 text-gray-500 hover:bg-gray-100 hover:text-main disabled:cursor-not-allowed"
          :disabled="escribiendo"
          aria-label="Cerrar"
          @click="cerrar"
        >
          <X class="h-4 w-4" aria-hidden="true" />
        </button>
      </header>

      <div class="space-y-3 px-4 py-3.5 sm:px-5 sm:pb-5">
        <section
          class="covercontext rounded-lg border border-[#ebe8df] bg-[#f6f5f1] px-3 py-2.5"
        >
          <div
            class="flex items-center justify-between gap-2 text-xs font-semibold text-main"
          >
            <span>{{ nombreUbicacion(vacante.ubicacionId, ubicaciones) }}</span>
            <span>{{ etiquetaTurno(vacante.turno) }}</span>
          </div>
          <p class="mt-1 text-xs text-gray-700">{{ contextoVacante }}</p>
          <p class="mt-1 text-[11px] text-gray-500">
            {{ vacante.departamentoActual || "Sin departamento" }}
            <template v-if="vacante.supervisor">
              · {{ vacante.supervisor }}</template
            >
          </p>
        </section>

        <template v-if="etapa === 'busqueda'">
          <div
            class="coversearch flex items-center gap-2 rounded-lg border border-gray-300 px-2.5 text-gray-500 focus-within:border-main focus-within:ring-2 focus-within:ring-main/10"
          >
            <Search class="h-4 w-4 shrink-0" aria-hidden="true" />
            <input
              ref="buscador"
              v-model="consulta"
              type="search"
              autocomplete="off"
              placeholder="Buscar por nombre o N.º de empleado…"
              aria-label="Buscar trabajador existente"
              class="h-9 min-w-0 flex-1 bg-transparent text-xs text-gray-800 outline-none placeholder:text-gray-400"
            />
          </div>
          <p class="coversearchhint px-0.5 text-[11px] text-gray-500">
            Sugerencias según la plaza. Busca por nombre o identificación para
            consultar a todo el personal.
          </p>

          <button
            v-if="puedeRegistrarPersonal"
            type="button"
            class="covernew flex w-full cursor-pointer items-center gap-2 rounded-lg border border-[#c0d4c8] bg-[#eef4ef] px-3 py-2.5 text-left text-main hover:bg-[#e2eee5]"
            :disabled="escribiendo"
            @click="abrirRegistro"
          >
            <UserRoundPlus class="h-4 w-4 shrink-0" aria-hidden="true" />
            <span class="min-w-0 flex-1">
              <span class="block text-xs font-bold"
                >Registrar nuevo trabajador</span
              >
              <span class="block text-[11px] text-gray-500"
                >Asignarlo directamente a esta vacante.</span
              >
            </span>
            <ArrowRight class="h-4 w-4 shrink-0" aria-hidden="true" />
          </button>

          <div
            class="coverresults max-h-[300px] overflow-y-auto"
            aria-live="polite"
          >
            <template v-if="consulta.trim()">
              <p
                class="border-b border-gray-100 px-2 py-2 text-[10px] font-semibold text-gray-500"
              >
                {{ resultadoBusqueda.total }} coincidencias
                <template v-if="resultadoBusqueda.total > 30">
                  · primeras 30</template
                >
              </p>
              <button
                v-for="candidato in resultadoBusqueda.candidatos"
                :key="candidato.id"
                type="button"
                class="coverresult flex w-full cursor-pointer items-center gap-2 border-b border-gray-100 px-2 py-2.5 text-left hover:bg-main/5"
                @click="seleccionarCandidato(candidato)"
              >
                <span class="min-w-0 flex-1">
                  <span
                    class="block truncate text-xs font-semibold text-gray-900"
                    >{{ candidato.nombre }}</span
                  >
                  <span class="block truncate text-[11px] text-gray-500">
                    {{
                      candidato.numeroEmpleado
                        ? `N.º ${candidato.numeroEmpleado} · `
                        : ""
                    }}{{ describirOrigen(candidato) }} ·
                    {{ etiquetaTurno(candidato.turno) }}
                  </span>
                  <span class="block truncate text-[11px] text-gray-500">{{
                    candidato.cargoActual || "Sin cargo"
                  }}</span>
                </span>
                <ArrowRight
                  class="h-4 w-4 shrink-0 text-gray-400"
                  aria-hidden="true"
                />
              </button>
              <p
                v-if="resultadoBusqueda.total === 0"
                class="px-3 py-6 text-center text-xs text-gray-500"
              >
                No se encontraron trabajadores.
              </p>
            </template>
            <template v-else>
              <section
                v-for="grupo in gruposPrioridad"
                :key="grupo.etiqueta"
                class="coverpriority mt-1 first:mt-0"
              >
                <h3
                  class="coverpriorityhead sticky top-0 border-b border-[#e9e5dc] bg-[#f6f5f1] px-2 py-1.5 text-[11px] font-bold text-main"
                >
                  {{ grupo.etiqueta }}
                </h3>
                <button
                  v-for="candidato in grupo.candidatos"
                  :key="candidato.id"
                  type="button"
                  class="coverresult flex w-full cursor-pointer items-center gap-2 border-b border-gray-100 px-2 py-2.5 text-left hover:bg-main/5"
                  @click="seleccionarCandidato(candidato)"
                >
                  <span class="min-w-0 flex-1">
                    <span
                      class="block truncate text-xs font-semibold text-gray-900"
                      >{{ candidato.nombre }}</span
                    >
                    <span class="block truncate text-[11px] text-gray-500">
                      {{
                        candidato.numeroEmpleado
                          ? `N.º ${candidato.numeroEmpleado} · `
                          : ""
                      }}{{ describirOrigen(candidato) }} ·
                      {{ etiquetaTurno(candidato.turno) }}
                    </span>
                    <span class="block truncate text-[11px] text-gray-500">{{
                      candidato.cargoActual || "Sin cargo"
                    }}</span>
                  </span>
                  <ArrowRight
                    class="h-4 w-4 shrink-0 text-gray-400"
                    aria-hidden="true"
                  />
                </button>
              </section>
              <p
                v-if="gruposPrioridad.length === 0"
                class="px-3 py-6 text-center text-xs text-gray-500"
              >
                No hay sugerencias para esta plaza. Puedes buscar cualquier
                trabajador.
              </p>
            </template>
          </div>
        </template>

        <template v-else-if="etapa === 'existente' && candidatoSeleccionado">
          <section
            class="rounded-lg border border-gray-200 bg-white px-3 py-2.5"
          >
            <p class="text-xs font-bold text-gray-900">
              {{ candidatoSeleccionado.nombre }}
            </p>
            <p class="mt-1 text-[11px] text-gray-500">
              {{ describirOrigen(candidatoSeleccionado) }}
            </p>
          </section>
          <p
            class="coverwarning rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs leading-5 text-amber-900"
          >
            {{
              candidatoSeleccionado.plazaId
                ? "Se trasladará al nuevo destino y su plaza anterior quedará vacante."
                : "Se asignará al nuevo destino sin generar una vacante de origen."
            }}
          </p>
          <p
            v-if="error"
            class="rounded-lg bg-danger/10 px-3 py-2 text-xs text-danger"
          >
            {{ error }}
          </p>
          <footer
            class="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end"
          >
            <button
              type="button"
              class="inline-flex cursor-pointer items-center justify-center gap-1 rounded-md border border-gray-300 px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed"
              :disabled="escribiendo"
              @click="volverABuscar"
            >
              <ArrowLeft class="h-3.5 w-3.5" aria-hidden="true" />
              Volver
            </button>
            <button
              type="button"
              class="inline-flex cursor-pointer items-center justify-center gap-1 rounded-md bg-main px-3 py-2 text-xs font-bold text-white hover:bg-main/90 disabled:cursor-not-allowed disabled:opacity-60"
              :disabled="escribiendo"
              @click="confirmar"
            >
              {{ escribiendo ? "Asignando…" : "Confirmar traslado" }}
              <ArrowRight class="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </footer>
        </template>
        <RegistrarTrabajadorForm
          v-else-if="etapa === 'nuevo'"
          :consulta-inicial="consulta"
          :contrato-inicial="vacante.contrato"
          :error="error"
          :escribiendo="escribiendo"
          :nombres-registrados="nombresRegistrados"
          :requiere-confirmacion-servidor="requiereConfirmacionServidor"
          @back="volverABuscar"
          @reset-server-confirmation="emit('resetServerConfirmation')"
          @submit="emit('register', $event)"
        />
      </div>
    </section>
  </div>
</template>
