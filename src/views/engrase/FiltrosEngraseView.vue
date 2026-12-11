<script setup lang="ts">
import { computed, onMounted, shallowRef } from "vue";
import { useRouter } from "vue-router";
import FiltrosEngraseToolbar from "@/components/engrase/filtros/FiltrosEngraseToolbar.vue";
import EquiposEngrasePanel from "@/components/engrase/filtros/EquiposEngrasePanel.vue";
import FiltrosEquipoPanel from "@/components/engrase/filtros/FiltrosEquipoPanel.vue";
import FiltroDetallePanel from "@/components/engrase/filtros/FiltroDetallePanel.vue";
import { useFiltrosEngrase } from "@/composables/engrase/useFiltrosEngrase";
import type {
  FiltrosEngrasePestanaEquipo,
  FiltrosEngraseQuery,
} from "@/stores/dbequipos/engrase/filtrosEngrase.types";
const f = useFiltrosEngrase(),
  mobileStage = shallowRef<"equipos" | "filtros">("equipos"),
  resetSignal = shallowRef(0);
const router = useRouter();
const equivalenciasSeleccionadas = computed(() =>
  f.filtroSeleccionado.value
    ? (f.equivalenciasPorFiltroId.value[f.filtroSeleccionado.value.filtro_id] ??
      [])
    : [],
);
const detalleFiltroAbierto = computed(() =>
  Boolean(f.filtroSeleccionado.value),
);
onMounted(() => {
  if (f.equipos.value.length === 0) void f.inicializar();
});
function selectEquipo(id: number): void {
  f.seleccionarEquipo(id);
  mobileStage.value = "filtros";
}
async function update(filters: Partial<FiltrosEngraseQuery>) {
  await f.actualizarFiltros(filters);
}
function editarEquipo(codigo: string) {
  router.push({ name: "EquipoEngraseEditar", params: { codigo } });
}
function crearEquipo(): void {
  void router.push({ name: "EquipoEngraseCrear" });
}
function cargarImagenVisible(equipoId: number): void {
  void f.cargarImagenEquipo(equipoId);
}
async function cargarPestanaEquipo(
  pestana: FiltrosEngrasePestanaEquipo,
  force = false,
): Promise<void> {
  const equipo = f.equipoSeleccionado.value;
  if (!equipo) return;

  if (pestana === "general") {
    await f.cargarDatosGeneralesEquipo(equipo.id, equipo.codigo, force);
    return;
  }
  if (pestana === "filtros") {
    await f.cargarFiltrosEquipo(equipo.id, force);
    return;
  }
  await f.cargarAceitesEquipo(equipo.id, force);
}
async function cambiarEstadoEquipo(
  codigo: string,
  estado: "activo" | "descartado",
) {
  await f.cambiarEstadoEquipo(codigo, estado);
}
async function clearAllFilters() {
  await f.limpiarFiltros();
  resetSignal.value += 1;
}
</script>
<template>
  <main
    class="flex h-full min-h-0 flex-col overflow-hidden bg-second p-3 text-gray-700 md:p-4"
  >
    <div
      v-if="f.errorInicial.value"
      class="rounded-lg border border-danger/30 bg-danger-bg p-4 text-sm text-danger"
    >
      <p>{{ f.errorInicial.value }}</p>
      <button class="cursor-pointer" @click="f.reintentar">Reintentar</button>
    </div>
    <template v-else>
      <FiltrosEngraseToolbar
        class="shrink-0"
        :filters="f.filtrosAplicados.value"
        :etapas="f.etapas.value"
        :sugerencias-codigo="f.sugerenciasCodigo.value"
        :loading="f.loadingInicial.value"
        :loading-sugerencias="f.loadingSugerencias.value"
        :reset-signal="resetSignal"
        @update-filters="update"
        @search-code-suggestions="f.buscarCodigo"
        @select-code-suggestion="f.seleccionarCodigo"
        @clear-code="f.limpiarCodigo"
        @clear-all="clearAllFilters"
        @close-detail="f.seleccionarFiltro(null)"
      />
      <div
        class="mt-3 grid min-h-0 flex-1 gap-3"
        :class="
          detalleFiltroAbierto
            ? 'md:grid-cols-[minmax(220px,.85fr)_minmax(360px,1.8fr)_minmax(210px,.75fr)]'
            : 'md:grid-cols-[minmax(220px,.85fr)_minmax(360px,2.55fr)]'
        "
      >
        <div
          class="min-h-0 min-w-0"
          :class="{ 'max-md:hidden': mobileStage === 'filtros' }"
        >
          <EquiposEngrasePanel
            class="h-full"
            :equipos="f.equiposVisibles.value"
            :selected-equipo-id="f.equipoSeleccionadoId.value"
            :filters="f.filtrosAplicados.value"
            :search="f.busquedaEquipos.value"
            :counts-by-tipo="f.conteoPorTipoEquipo.value"
            :loading="f.loadingEquipos.value"
            :error="f.errorEquipos.value"
            :reset-signal="resetSignal"
            @select-equipo="selectEquipo"
            @image-visible="cargarImagenVisible"
            @retry="f.reintentar"
            @filter-tipo="update({ tipoEquipoId: $event, modelo: '' })"
            @filter-modelo="update({ modelo: $event })"
            @update-search="f.actualizarBusquedaEquipos"
            @clear-tipo-modelo="update({ tipoEquipoId: null, modelo: '' })"
            @crear-equipo="crearEquipo"
          />
        </div>
        <div
          class="min-h-0 min-w-0"
          :class="{ 'max-md:hidden': mobileStage === 'equipos' }"
        >
          <FiltrosEquipoPanel
            class="h-full"
            :equipo="f.equipoSeleccionado.value"
            :filtros="f.filtrosEquipo.value"
            :aceites="f.aceitesEquipo.value"
            :datos-generales="f.datosGeneralesEquipo.value"
            :equivalencias="f.equivalenciasPorFiltroId.value"
            :codigo-buscado="f.filtrosAplicados.value.codigoExactoSeleccionado"
            :selected-filtro-id="f.filtroSeleccionadoId.value"
            :loading="f.loadingDetalleEquipo.value"
            :loading-aceites="f.loadingAceitesEquipo.value"
            :loading-datos-generales="f.loadingDatosGeneralesEquipo.value"
            :error="f.errorDetalle.value"
            :error-aceites="f.errorAceitesEquipo.value"
            :error-datos-generales="f.errorDatosGeneralesEquipo.value"
            :loading-cambio-estado="f.loadingCambioEstado.value"
            :error-cambio-estado="f.errorCambioEstado.value"
            @select-filtro="f.seleccionarFiltro"
            @tab-visible="cargarPestanaEquipo"
            @back-to-equipos="mobileStage = 'equipos'"
            @editar-equipo="editarEquipo"
            @cambiar-estado="cambiarEstadoEquipo"
          />
        </div>
        <FiltroDetallePanel
          v-if="detalleFiltroAbierto"
          class="h-full"
          :open="detalleFiltroAbierto"
          :equipo="f.equipoSeleccionado.value"
          :filtro="f.filtroSeleccionado.value"
          :equivalencias="equivalenciasSeleccionadas"
          :loading-equivalencias="false"
          :error-equivalencias="null"
          @close="f.seleccionarFiltro(null)"
          @retry-equivalencias="cargarPestanaEquipo('filtros', true)"
        />
      </div>
    </template>
  </main>
</template>
