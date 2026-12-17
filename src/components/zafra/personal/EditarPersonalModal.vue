<script setup lang="ts">
import {
  computed,
  nextTick,
  onMounted,
  ref,
  shallowRef,
  useTemplateRef,
} from "vue";
import { Pencil, Plus, Save, Trash2, X } from "lucide-vue-next";
import VueMultiselect from "vue-multiselect";

import type { ZafraFilaProyectada } from "@/stores/dbequipos/zafra/zafra.types";
import {
  crearCambiosDatosPersonales,
  datosEdicionPersonalSchema,
  hayCambiosDatosPersonales,
  type CambiosDatosPersonales,
} from "./editPersonal.helpers";

type Contrato = "Eventual" | "Permanente";

interface OpcionContrato {
  etiqueta: string;
  valor: Contrato | null;
}

const props = defineProps<{
  fila: ZafraFilaProyectada;
  escribiendo: boolean;
  error: string | null;
}>();

const emit = defineEmits<{
  close: [];
  submit: [cambios: CambiosDatosPersonales];
}>();

const opcionesContrato: OpcionContrato[] = [
  { etiqueta: "Sin definir", valor: null },
  { etiqueta: "Eventual", valor: "Eventual" },
  { etiqueta: "Permanente", valor: "Permanente" },
];

const nombre = shallowRef(props.fila.nombre);
const numeroEmpleado = shallowRef(props.fila.numeroEmpleado ?? "");
const cedula = shallowRef(props.fila.cedula ?? "");
const telefonos = ref<string[]>(
  props.fila.telefonos.length > 0 ? [...props.fila.telefonos] : [""],
);
const contrato = shallowRef<Contrato | null>(props.fila.contrato);
const errorValidacion = shallowRef<string | null>(null);
const intentoGuardar = shallowRef(false);
const nombreInput = useTemplateRef<HTMLInputElement>("nombreInput");

const contratoSeleccionado = computed<OpcionContrato | null>({
  get: () =>
    opcionesContrato.find((opcion) => opcion.valor === contrato.value) ?? null,
  set: (opcion) => {
    contrato.value = opcion?.valor ?? null;
    errorValidacion.value = null;
  },
});
const errorVisible = computed(
  () => errorValidacion.value ?? (intentoGuardar.value ? props.error : null),
);

onMounted(() => {
  void nextTick(() => nombreInput.value?.focus());
});

function actualizarCampo(): void {
  errorValidacion.value = null;
}

function agregarTelefono(): void {
  telefonos.value = [...telefonos.value, ""];
}

function quitarTelefono(indice: number): void {
  telefonos.value = telefonos.value.filter(
    (_, posicion) => posicion !== indice,
  );
  actualizarCampo();
}

function cerrar(): void {
  if (!props.escribiendo) emit("close");
}

function guardar(): void {
  const resultado = datosEdicionPersonalSchema.safeParse({
    nombre: nombre.value,
    numeroEmpleado: numeroEmpleado.value,
    cedula: cedula.value,
    telefonos: telefonos.value,
    tipoContrato: contrato.value,
  });
  if (!resultado.success) {
    errorValidacion.value =
      resultado.error.issues[0]?.message ?? "Verifica los datos personales.";
    return;
  }

  const cambios = crearCambiosDatosPersonales(
    {
      nombre: props.fila.nombre,
      numeroEmpleado: props.fila.numeroEmpleado,
      cedula: props.fila.cedula,
      telefonos: props.fila.telefonos,
      tipoContrato: props.fila.contrato,
    },
    resultado.data,
  );
  if (!hayCambiosDatosPersonales(cambios)) {
    errorValidacion.value = "No hay cambios para guardar.";
    return;
  }

  errorValidacion.value = null;
  intentoGuardar.value = true;
  emit("submit", cambios);
}
</script>

<template>
  <div
    class="fixed inset-0 z-[60] flex items-end bg-main/30 p-0 sm:items-center sm:justify-center sm:p-4"
    @click.self="cerrar"
  >
    <section
      class="coverdialog max-h-[90vh] w-full overflow-y-auto rounded-t-xl border border-gray-200 bg-white shadow-2xl sm:max-w-[530px] sm:rounded-xl"
      aria-labelledby="editar-personal-title"
      aria-modal="true"
      role="dialog"
    >
      <header
        class="flex items-center gap-2 border-b border-gray-100 px-4 py-3 sm:px-5"
      >
        <Pencil class="h-4 w-4 text-main" aria-hidden="true" />
        <h2
          id="editar-personal-title"
          class="flex-1 text-sm font-bold text-main"
        >
          Editar datos personales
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

      <form
        class="coverform grid gap-3 px-4 py-3.5 sm:px-5 sm:pb-5"
        @submit.prevent="guardar"
      >
        <div class="grid gap-1">
          <label
            for="editar-nombre"
            class="text-[11px] font-semibold text-gray-600"
          >
            Nombre completo <span class="text-danger">*</span>
          </label>
          <input
            id="editar-nombre"
            ref="nombreInput"
            v-model="nombre"
            type="text"
            autocomplete="off"
            class="h-9 w-full rounded-md border border-[#d3d0c7] px-2.5 text-xs text-gray-800 outline-none focus:border-main focus:ring-2 focus:ring-main/10"
            @input="actualizarCampo"
          />
        </div>

        <div class="coverfields grid gap-2 sm:grid-cols-2">
          <div class="grid gap-1">
            <label
              for="editar-numero"
              class="text-[11px] font-semibold text-gray-600"
            >
              N.º de empleado
            </label>
            <input
              id="editar-numero"
              v-model="numeroEmpleado"
              type="text"
              autocomplete="off"
              class="h-9 w-full rounded-md border border-[#d3d0c7] px-2.5 text-xs text-gray-800 outline-none focus:border-main focus:ring-2 focus:ring-main/10"
              @input="actualizarCampo"
            />
          </div>
          <div class="grid gap-1">
            <label
              for="editar-cedula"
              class="text-[11px] font-semibold text-gray-600"
            >
              Cédula
            </label>
            <input
              id="editar-cedula"
              v-model="cedula"
              type="text"
              autocomplete="off"
              class="h-9 w-full rounded-md border border-[#d3d0c7] px-2.5 text-xs text-gray-800 outline-none focus:border-main focus:ring-2 focus:ring-main/10"
              @input="actualizarCampo"
            />
          </div>
        </div>

        <div class="grid gap-1">
          <p class="text-[11px] font-semibold text-gray-600">Contrato</p>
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
            aria-label="Contrato"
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

        <p
          v-if="errorVisible"
          class="covererror rounded-md bg-danger/10 px-2.5 py-2 text-xs text-danger"
          role="alert"
        >
          {{ errorVisible }}
        </p>

        <footer
          class="coveractions flex flex-col-reverse gap-2 border-t border-gray-100 pt-3 sm:flex-row sm:justify-end"
        >
          <button
            type="button"
            class="inline-flex cursor-pointer items-center justify-center rounded-md border border-gray-300 px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed"
            :disabled="escribiendo"
            @click="cerrar"
          >
            Cancelar
          </button>
          <button
            type="submit"
            class="inline-flex cursor-pointer items-center justify-center gap-1 rounded-md bg-main px-3 py-2 text-xs font-bold text-white hover:bg-main/90 disabled:cursor-not-allowed disabled:opacity-60"
            :disabled="escribiendo"
          >
            <Save class="h-3.5 w-3.5" aria-hidden="true" />
            {{ escribiendo ? "Guardando…" : "Guardar cambios" }}
          </button>
        </footer>
      </form>
    </section>
  </div>
</template>
