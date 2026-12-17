<script setup lang="ts">
import {
  computed,
  nextTick,
  onMounted,
  ref,
  shallowRef,
  useTemplateRef,
  watch,
} from "vue";
import { ArrowLeft, Plus, Trash2, UserRoundPlus } from "lucide-vue-next";
import VueMultiselect from "vue-multiselect";

import {
  datosNuevoTrabajadorSchema,
  tieneHomonimo,
  type SolicitudRegistroNuevoTrabajador,
} from "./registerWorker.helpers";

type Contrato = "Eventual" | "Permanente";

interface OpcionContrato {
  etiqueta: string;
  valor: Contrato | null;
}

const props = defineProps<{
  consultaInicial: string;
  contratoInicial: Contrato | null;
  escribiendo: boolean;
  error: string | null;
  nombresRegistrados: readonly string[];
  requiereConfirmacionServidor: boolean;
}>();

const emit = defineEmits<{
  back: [];
  submit: [solicitud: SolicitudRegistroNuevoTrabajador];
  resetServerConfirmation: [];
}>();

const opcionesContrato: readonly OpcionContrato[] = [
  { etiqueta: "Sin definir", valor: null },
  { etiqueta: "Eventual", valor: "Eventual" },
  { etiqueta: "Permanente", valor: "Permanente" },
];

const nombreInicial = /^\d+$/.test(props.consultaInicial.trim())
  ? ""
  : props.consultaInicial.trim();
const nombre = shallowRef(nombreInicial);
const numeroEmpleado = shallowRef("");
const cedula = shallowRef("");
const telefonos = ref<string[]>([""]);
const contrato = shallowRef<Contrato | null>(props.contratoInicial);
const errorValidacion = shallowRef<string | null>(null);
const solicitudPendiente = shallowRef<SolicitudRegistroNuevoTrabajador | null>(
  null,
);
const nombreInput = useTemplateRef<HTMLInputElement>("nombreInput");

const contratoSeleccionado = computed<OpcionContrato | null>({
  get: () =>
    opcionesContrato.find((opcion) => opcion.valor === contrato.value) ?? null,
  set: (opcion) => {
    contrato.value = opcion?.valor ?? null;
    emit("resetServerConfirmation");
  },
});
const estaConfirmandoHomonimo = computed(
  () => solicitudPendiente.value !== null,
);

onMounted(() => {
  void nextTick(() => nombreInput.value?.focus());
});

watch(
  () => props.requiereConfirmacionServidor,
  (requiereConfirmacion) => {
    if (!requiereConfirmacion || solicitudPendiente.value) return;

    const resultado = validarFormulario();
    if (!resultado.success) return;

    solicitudPendiente.value = {
      datos: resultado.data,
      confirmarHomonimo: true,
    };
  },
);

function validarFormulario() {
  const resultado = datosNuevoTrabajadorSchema.safeParse({
    nombre: nombre.value,
    numeroEmpleado: numeroEmpleado.value,
    cedula: cedula.value,
    telefonos: telefonos.value,
    tipoContrato: contrato.value,
  });

  errorValidacion.value = resultado.success
    ? null
    : (resultado.error.issues[0]?.message ??
      "Verifica los datos del trabajador.");

  return resultado;
}

function registrar(): void {
  const resultado = validarFormulario();
  if (!resultado.success) return;

  const confirmarHomonimo = tieneHomonimo(
    resultado.data.nombre,
    props.nombresRegistrados,
  );
  if (confirmarHomonimo || props.requiereConfirmacionServidor) {
    solicitudPendiente.value = {
      datos: resultado.data,
      confirmarHomonimo: true,
    };
    return;
  }

  emit("submit", { datos: resultado.data, confirmarHomonimo: false });
}

function confirmarRegistro(): void {
  if (solicitudPendiente.value) {
    emit("submit", solicitudPendiente.value);
    solicitudPendiente.value = null;
  }
}

function cancelarConfirmacion(): void {
  solicitudPendiente.value = null;
}

function agregarTelefono(): void {
  telefonos.value = [...telefonos.value, ""];
}

function quitarTelefono(indice: number): void {
  telefonos.value = telefonos.value.filter(
    (_, posicion) => posicion !== indice,
  );
}

function actualizarCampo(): void {
  errorValidacion.value = null;
  emit("resetServerConfirmation");
}
</script>

<template>
  <form class="coverform grid gap-3" @submit.prevent="registrar">
    <template v-if="!estaConfirmandoHomonimo">
      <div class="grid gap-1">
        <label
          for="registro-nombre"
          class="text-[11px] font-semibold text-gray-600"
        >
          Nombre completo <span class="text-danger">*</span>
        </label>
        <input
          id="registro-nombre"
          ref="nombreInput"
          v-model="nombre"
          type="text"
          autocomplete="off"
          placeholder="Nombre y apellidos"
          class="h-9 w-full rounded-md border border-[#d3d0c7] px-2.5 text-xs text-gray-800 outline-none focus:border-main focus:ring-2 focus:ring-main/10"
          @input="actualizarCampo"
        />
      </div>

      <div class="coverfields grid gap-2 sm:grid-cols-2">
        <div class="grid gap-1">
          <label
            for="registro-numero"
            class="text-[11px] font-semibold text-gray-600"
          >
            N.º de empleado
            <span class="font-normal text-gray-400">Opcional</span>
          </label>
          <input
            id="registro-numero"
            v-model="numeroEmpleado"
            type="text"
            autocomplete="off"
            placeholder="Número de empleado"
            class="h-9 w-full rounded-md border border-[#d3d0c7] px-2.5 text-xs text-gray-800 outline-none focus:border-main focus:ring-2 focus:ring-main/10"
            @input="actualizarCampo"
          />
        </div>
        <div class="grid gap-1">
          <label
            for="registro-cedula"
            class="text-[11px] font-semibold text-gray-600"
          >
            Cédula <span class="font-normal text-gray-400">Opcional</span>
          </label>
          <input
            id="registro-cedula"
            v-model="cedula"
            type="text"
            autocomplete="off"
            placeholder="Número de cédula"
            class="h-9 w-full rounded-md border border-[#d3d0c7] px-2.5 text-xs text-gray-800 outline-none focus:border-main focus:ring-2 focus:ring-main/10"
            @input="actualizarCampo"
          />
        </div>
      </div>

      <div class="grid gap-1">
        <p class="text-[11px] font-semibold text-gray-600">
          Tipo de contrato
          <span class="font-normal text-gray-400">Opcional</span>
        </p>
        <VueMultiselect
          v-model="contratoSeleccionado"
          class="cursor-pointer text-xs"
          :allow-empty="false"
          :options="opcionesContrato"
          :searchable="false"
          :show-labels="false"
          label="etiqueta"
          track-by="etiqueta"
          placeholder="Sin definir"
          aria-label="Tipo de contrato"
        />
      </div>

      <div class="grid gap-1.5">
        <div class="phonehead flex items-center justify-between gap-2">
          <p class="text-[11px] font-semibold text-gray-600">
            Teléfonos
            <span class="font-normal text-gray-400"
              >Opcional · 7 u 8 dígitos</span
            >
          </p>
          <button
            type="button"
            class="inline-flex cursor-pointer items-center gap-1 px-0.5 py-1 text-xs font-semibold text-main hover:text-main/75"
            @click="agregarTelefono"
          >
            <Plus class="h-3.5 w-3.5" aria-hidden="true" />
            Agregar teléfono
          </button>
        </div>
        <div class="phonefields grid gap-1.5">
          <div
            v-for="(_, indice) in telefonos"
            :key="indice"
            class="flex items-center gap-2"
          >
            <input
              v-model="telefonos[indice]"
              type="tel"
              inputmode="numeric"
              autocomplete="off"
              placeholder="Ej. 60001234"
              class="h-9 min-w-0 flex-1 rounded-md border border-[#d3d0c7] px-2.5 text-xs text-gray-800 outline-none focus:border-main focus:ring-2 focus:ring-main/10"
              aria-label="Número de teléfono"
              @input="actualizarCampo"
            />
            <button
              type="button"
              class="inline-flex cursor-pointer rounded-md border border-gray-200 p-2 text-gray-500 hover:bg-gray-50 hover:text-danger"
              aria-label="Quitar teléfono"
              @click="quitarTelefono(indice)"
            >
              <Trash2 class="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      <p class="text-[11px] leading-4 text-gray-500">
        La ubicación, el cargo, el equipo, el turno y el supervisor se toman de
        la vacante.
      </p>
      <p
        v-if="errorValidacion || error"
        class="covererror rounded-md bg-danger/10 px-2.5 py-2 text-xs text-danger"
        role="alert"
      >
        {{ errorValidacion ?? error }}
      </p>

      <footer
        class="coveractions flex flex-col-reverse gap-2 border-t border-gray-100 pt-3 sm:flex-row sm:justify-end"
      >
        <button
          type="button"
          class="inline-flex cursor-pointer items-center justify-center gap-1 rounded-md border border-gray-300 px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed"
          :disabled="escribiendo"
          @click="emit('back')"
        >
          <ArrowLeft class="h-3.5 w-3.5" aria-hidden="true" />
          Volver
        </button>
        <button
          type="submit"
          class="inline-flex cursor-pointer items-center justify-center gap-1 rounded-md bg-main px-3 py-2 text-xs font-bold text-white hover:bg-main/90 disabled:cursor-not-allowed disabled:opacity-60"
          :disabled="escribiendo"
        >
          <UserRoundPlus class="h-3.5 w-3.5" aria-hidden="true" />
          {{ escribiendo ? "Registrando…" : "Registrar y asignar" }}
        </button>
      </footer>
    </template>

    <template v-else>
      <section
        class="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5"
      >
        <p class="text-xs font-bold text-amber-900">Posible homónimo</p>
        <p class="mt-1 text-xs leading-5 text-amber-900">
          Ya existe un trabajador con este nombre. ¿Deseas registrar otra
          persona?
        </p>
      </section>
      <footer
        class="coveractions flex flex-col-reverse gap-2 border-t border-gray-100 pt-3 sm:flex-row sm:justify-end"
      >
        <button
          type="button"
          class="inline-flex cursor-pointer items-center justify-center rounded-md border border-gray-300 px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed"
          :disabled="escribiendo"
          @click="cancelarConfirmacion"
        >
          Cancelar
        </button>
        <button
          type="button"
          class="inline-flex cursor-pointer items-center justify-center gap-1 rounded-md bg-main px-3 py-2 text-xs font-bold text-white hover:bg-main/90 disabled:cursor-not-allowed disabled:opacity-60"
          :disabled="escribiendo"
          @click="confirmarRegistro"
        >
          <UserRoundPlus class="h-3.5 w-3.5" aria-hidden="true" />
          Confirmar registro
        </button>
      </footer>
    </template>
  </form>
</template>
