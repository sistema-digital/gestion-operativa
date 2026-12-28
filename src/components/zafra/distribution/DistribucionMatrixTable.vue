<script setup lang="ts">
import { ArrowRight, CirclePlus, Move, Phone } from "lucide-vue-next";

import type { ZafraFilaProyectada } from "@/stores/dbequipos/zafra/zafra.types";
import type {
  DistribucionBloqueMatriz,
  DistribucionMatriz,
} from "./distribution.helpers";

const props = defineProps<{
  bloques: readonly DistribucionBloqueMatriz[];
  filaArrastrada: ZafraFilaProyectada | null;
  mostrarUbicaciones: boolean;
  puedeCubrir: boolean;
  puedeGestionarEquipo: boolean;
  puedeMover: boolean;
  turnos: DistribucionMatriz["turnos"];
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

function claveTurno(turno: 1 | 2 | 3 | null): string {
  return turno === null ? "sin-turno" : `turno-${turno}`;
}

function filasDelTurno(
  filasPorTurno: Record<string, ZafraFilaProyectada[]>,
  turno: 1 | 2 | 3 | null,
): ZafraFilaProyectada[] {
  return filasPorTurno[claveTurno(turno)] ?? [];
}

function hayContenido(bloque: DistribucionBloqueMatriz): boolean {
  return bloque.grupos.some((grupo) => grupo.equipos.length > 0);
}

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

function reservarAgregarEquipo(ubicacionId: string | null): void {
  if (ubicacionId !== null) {
    emit("reserveAddEquipment", ubicacionId);
  }
}

function esOrigenTraslado(fila: ZafraFilaProyectada): boolean {
  return fila.id === props.filaOrigenTraslado?.id;
}

function esDestinoTraslado(fila: ZafraFilaProyectada): boolean {
  return Boolean(
    props.filaOrigenTraslado &&
    !esOrigenTraslado(fila) &&
    (!fila.sinPlaza || props.filaOrigenTraslado.plazaId),
  );
}

function puedeRecibirArrastre(fila: ZafraFilaProyectada): boolean {
  const origen = props.filaArrastrada;
  return Boolean(
    origen && origen.id !== fila.id && origen.ubicacionId === fila.ubicacionId,
  );
}

function iniciarArrastre(evento: DragEvent, fila: ZafraFilaProyectada): void {
  if (!props.puedeMover || fila.esVacante) {
    evento.preventDefault();
    return;
  }

  evento.dataTransfer?.setData("text/plain", fila.id);
  if (evento.dataTransfer) evento.dataTransfer.effectAllowed = "move";
  emit("dragStartMove", fila);
}

function permitirArrastre(evento: DragEvent, fila: ZafraFilaProyectada): void {
  if (puedeRecibirArrastre(fila)) {
    evento.preventDefault();
    if (evento.dataTransfer) evento.dataTransfer.dropEffect = "move";
  }
}

function soltarArrastre(evento: DragEvent, fila: ZafraFilaProyectada): void {
  if (puedeRecibirArrastre(fila)) {
    evento.preventDefault();
    emit("moveTarget", fila);
  }
  emit("dragEndMove");
}

function seleccionarDestino(fila: ZafraFilaProyectada): void {
  if (props.filaOrigenTraslado && !esOrigenTraslado(fila)) {
    emit("moveTarget", fila);
  }
}

function clasesFila(fila: ZafraFilaProyectada): string[] {
  const estado = esOrigenTraslado(fila)
    ? "chosen cursor-pointer border-main bg-main/10 text-main ring-2 ring-main/20"
    : esDestinoTraslado(fila)
      ? "target cursor-pointer border-main/30 bg-main/[0.035] text-gray-800 hover:bg-main/10"
      : fila.id === props.filaDestacadaId
        ? "border-main bg-main/10 text-main ring-2 ring-main/20"
        : fila.esVacante
          ? "border-amber-200 bg-amber-50 text-amber-900"
          : "border-gray-100 bg-white text-gray-800";
  const arrastreBloqueado = Boolean(
    props.filaArrastrada &&
    props.filaArrastrada.id !== fila.id &&
    !puedeRecibirArrastre(fila),
  );

  return [
    estado,
    ...(arrastreBloqueado ? ["dragblocked opacity-60"] : []),
    ...(props.filaArrastrada && puedeRecibirArrastre(fila)
      ? ["dragtarget"]
      : []),
  ];
}
</script>

<template>
  <div class="overflow-x-auto">
    <table class="min-w-[680px] w-full border-collapse text-left text-xs">
      <thead class="bg-[#F7F7F3] text-[11px] font-semibold text-gray-600">
        <tr>
          <th class="min-w-40 border-b border-gray-200 px-2.5 py-2">
            Equipo / puesto
          </th>
          <th class="min-w-36 border-b border-gray-200 px-2.5 py-2">Cargo</th>
          <th
            v-for="turno in turnos"
            :key="turno ?? 'sin-turno'"
            class="min-w-40 border-b border-gray-200 px-2.5 py-2"
          >
            {{ turno === null ? "Sin turno" : `Turno ${turno}` }}
          </th>
        </tr>
      </thead>
      <tbody>
        <template
          v-for="bloque in bloques"
          :key="bloque.ubicacionId ?? 'sin-frente'"
        >
          <tr v-if="mostrarUbicaciones" class="bg-main/[0.055]">
            <td
              :colspan="turnos.length + 2"
              class="border-y border-gray-200 px-2.5 py-1.5 text-[11px] font-bold text-main"
            >
              <span class="flex items-center justify-between gap-2">
                <span>
                  {{ bloque.ubicacionNombre }} ·
                  {{ filasCantidad(bloque).personas }} personas ·
                  {{ filasCantidad(bloque).vacantes }} vacantes
                </span>
                <button
                  v-if="puedeGestionarEquipo && bloque.ubicacionId !== null"
                  type="button"
                  class="inline-flex cursor-pointer items-center gap-1 rounded-md border border-main/20 bg-white/70 px-2 py-1 text-[11px] font-semibold text-main hover:bg-white"
                  @click="reservarAgregarEquipo(bloque.ubicacionId)"
                >
                  <CirclePlus class="h-3.5 w-3.5" aria-hidden="true" />
                  Agregar equipo
                </button>
              </span>
            </td>
          </tr>
          <tr v-if="!hayContenido(bloque)">
            <td
              :colspan="turnos.length + 2"
              class="px-3 py-7 text-center text-xs text-gray-500"
            >
              No hay registros para los filtros seleccionados.
            </td>
          </tr>
          <template v-for="grupo in bloque.grupos" :key="grupo.clave">
            <tr v-if="grupo.nombre" class="bg-main/[0.035]">
              <td
                :colspan="turnos.length + 2"
                class="border-y border-gray-200 px-2.5 py-1.5 text-[11px] font-bold text-main"
              >
                {{ grupo.nombre }}
              </td>
            </tr>
            <template v-for="equipo in grupo.equipos" :key="equipo.clave">
              <tr v-if="equipo.sinPlazas" class="border-b border-gray-100">
                <td
                  class="border-r border-gray-100 px-2.5 py-2 align-top font-semibold text-gray-800"
                >
                  {{ equipo.nombre }}
                </td>
                <td class="border-r border-gray-100 px-2.5 py-2 text-gray-500">
                  Sin plazas
                </td>
                <td
                  v-for="turno in turnos"
                  :key="turno ?? 'sin-turno'"
                  class="px-2.5 py-2 text-center text-gray-400"
                >
                  —
                </td>
              </tr>
              <tr
                v-for="(cargo, cargoIndex) in equipo.filasPorCargo"
                :key="cargo.clave"
                class="border-b border-gray-100 align-top"
              >
                <td
                  v-if="cargoIndex === 0"
                  :rowspan="equipo.filasPorCargo.length"
                  class="border-r border-gray-100 px-2.5 py-2 font-semibold text-gray-800"
                >
                  {{ equipo.nombre }}
                </td>
                <td class="border-r border-gray-100 px-2.5 py-2 text-gray-700">
                  {{ cargo.nombre }}
                </td>
                <td
                  v-for="turno in turnos"
                  :key="turno ?? 'sin-turno'"
                  class="border-r border-gray-100 px-2.5 py-1.5 last:border-r-0"
                >
                  <div
                    v-if="filasDelTurno(cargo.filasPorTurno, turno).length > 0"
                    class="space-y-1"
                  >
                    <div
                      v-for="fila in filasDelTurno(cargo.filasPorTurno, turno)"
                      :key="fila.id"
                      :id="`zafra-fila-${fila.id}`"
                      class="mwrap flex min-w-32 items-start gap-1.5 rounded border px-1.5 py-1"
                      :class="clasesFila(fila)"
                      :draggable="puedeMover && !fila.esVacante"
                      :aria-label="
                        fila.esVacante
                          ? 'Vacante de destino'
                          : `Seleccionar ${fila.nombre} como destino de traslado`
                      "
                      :role="filaOrigenTraslado ? 'button' : undefined"
                      :tabindex="filaOrigenTraslado ? 0 : undefined"
                      @click="seleccionarDestino(fila)"
                      @dragend="emit('dragEndMove')"
                      @dragover="permitirArrastre($event, fila)"
                      @dragstart="iniciarArrastre($event, fila)"
                      @drop="soltarArrastre($event, fila)"
                      @keydown.enter.prevent="seleccionarDestino(fila)"
                      @keydown.space.prevent="seleccionarDestino(fila)"
                    >
                      <span
                        v-if="fila.esVacante"
                        class="mt-0.5 h-2 w-2 shrink-0 rounded-full bg-amber-500"
                        aria-hidden="true"
                      />
                      <div class="min-w-0">
                        <p class="truncate text-[11px] font-semibold">
                          {{ fila.esVacante ? "Vacante" : fila.nombre }}
                        </p>
                        <p
                          v-if="fila.sinPlaza"
                          class="text-[10px] text-gray-500"
                        >
                          Sin plaza
                        </p>
                        <p
                          v-if="!fila.esVacante && fila.telefonos.length > 0"
                          class="mt-0.5 flex flex-wrap items-center gap-x-1 text-[10px] text-gray-500"
                          :aria-label="`Teléfonos: ${fila.telefonos.join(', ')}`"
                        >
                          <Phone class="h-3 w-3 shrink-0" aria-hidden="true" />
                          <span
                            v-for="telefono in fila.telefonos"
                            :key="telefono"
                          >
                            {{ telefono }}
                          </span>
                        </p>
                      </div>
                      <button
                        v-if="fila.esVacante && puedeCubrir"
                        type="button"
                        class="ml-auto inline-flex cursor-pointer rounded p-1 text-amber-800 hover:bg-amber-100"
                        title="Cubrir vacante"
                        @click="emit('coverVacancy', fila)"
                      >
                        <ArrowRight class="h-3.5 w-3.5" aria-hidden="true" />
                        <span class="sr-only">Cubrir vacante</span>
                      </button>
                      <button
                        v-if="!fila.esVacante && puedeMover"
                        type="button"
                        class="mact ml-auto inline-flex cursor-pointer rounded p-1 text-main hover:bg-main/10"
                        :aria-label="`Trasladar a ${fila.nombre}`"
                        :aria-pressed="esOrigenTraslado(fila)"
                        title="Trasladar personal"
                        @click.stop="emit('moveSource', fila)"
                      >
                        <Move class="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                  <span
                    v-else
                    class="block py-1 text-center text-gray-400"
                    title="Sin plaza visible"
                    >—</span
                  >
                </td>
              </tr>
            </template>
          </template>
        </template>
      </tbody>
    </table>
  </div>
</template>
