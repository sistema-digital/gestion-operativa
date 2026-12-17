<script setup lang="ts">
import { computed, shallowRef, watch } from "vue";
import { AlertCircle, Construction } from "lucide-vue-next";
import { useRoute, useRouter } from "vue-router";
import ZafraModuleShell from "@/components/zafra/ZafraModuleShell.vue";
import type { ZafraSection } from "@/components/zafra/ZafraNavigation.vue";
import type { ResultadoBusquedaGlobal } from "@/components/zafra/personal/personal.helpers";
import CubrirVacanteModal from "@/components/zafra/vacancies/CubrirVacanteModal.vue";
import {
  crearCandidatosCobertura,
  type CandidatoCobertura,
} from "@/components/zafra/vacancies/coverVacancy.helpers";
import {
  esConfirmacionHomonimoRequerida,
  type SolicitudRegistroNuevoTrabajador,
} from "@/components/zafra/vacancies/registerWorker.helpers";
import { useFeatureAccessStore } from "@/stores/db_mantenimiento/app_feature_access/featureAccess.store";
import { useZafraStore } from "@/stores/dbequipos/zafra/zafra.store";
import type { ZafraFilaProyectada } from "@/stores/dbequipos/zafra/zafra.types";
import DistribucionView from "./DistribucionView.vue";
import PersonalView from "./PersonalView.vue";
import VacantesView from "./VacantesView.vue";

type ZafraRouteName =
  "ZafraDistribucion" | "ZafraPersonal" | "ZafraVacantes" | "ZafraMovimientos";

const ZAFRA_ACCESS_FEATURE = "zafra.acceder";

const sectionRoutes: Record<ZafraSection, ZafraRouteName> = {
  distribucion: "ZafraDistribucion",
  personal: "ZafraPersonal",
  vacantes: "ZafraVacantes",
  movimientos: "ZafraMovimientos",
};

const sectionContent: Partial<
  Record<ZafraSection, { title: string; description: string }>
> = {
  movimientos: {
    title: "Movimientos",
    description:
      "El historial de movimientos se habilitará en una entrega posterior.",
  },
};

const route = useRoute();
const router = useRouter();
const featureAccessStore = useFeatureAccessStore();
const zafraStore = useZafraStore();
const personaSeleccionadaId = shallowRef<string | null>(null);
const destinoDistribucion = shallowRef<{
  filaId: string | null;
  ubicacionId: string | null;
} | null>(null);
const vacantePorCubrir = shallowRef<ZafraFilaProyectada | null>(null);
const requiereConfirmacionHomonimoServidor = shallowRef(false);

const hasAccess = computed(
  () =>
    featureAccessStore.isLoaded &&
    featureAccessStore.tieneFuncionalidad(ZAFRA_ACCESS_FEATURE),
);

const activeSection = computed<ZafraSection>(() => {
  const section = Object.entries(sectionRoutes).find(
    ([, routeName]) => route.name === routeName,
  )?.[0];

  return (section as ZafraSection | undefined) ?? "distribucion";
});

const activeContent = computed(
  () => sectionContent[activeSection.value] ?? null,
);
const candidatosCobertura = computed(() =>
  crearCandidatosCobertura(
    zafraStore.filasMatriz,
    zafraStore.directorioExterno,
  ),
);

function loadInitialContext(seasonId?: string): void {
  void zafraStore.cargarContextoInicial(seasonId);
}

function selectSection(section: ZafraSection): void {
  void router.push({ name: sectionRoutes[section] });
}

function selectSeason(seasonId: string): void {
  loadInitialContext(seasonId);
}

function verEnDistribucion(destino: {
  filaId: string;
  ubicacionId: string | null;
}): void {
  destinoDistribucion.value = destino;
  void router.push({ name: "ZafraDistribucion" });
}

function manejarResultadoBusqueda(resultado: ResultadoBusquedaGlobal): void {
  if (resultado.tipo === "equipo") {
    destinoDistribucion.value = {
      filaId: null,
      ubicacionId: resultado.equipo.ubicacionId,
    };
    void router.push({ name: "ZafraDistribucion" });
    return;
  }

  if (resultado.fila.esVacante) {
    void router.push({ name: "ZafraVacantes" });
    return;
  }

  personaSeleccionadaId.value = resultado.fila.id;
  void router.push({ name: "ZafraPersonal" });
}

function abrirCobertura(vacante: ZafraFilaProyectada): void {
  if (
    !vacante.esVacante ||
    !vacante.plazaId ||
    !zafraStore.permisos.cubrir_vacante
  ) {
    return;
  }

  vacantePorCubrir.value = vacante;
  requiereConfirmacionHomonimoServidor.value = false;
}

async function confirmarCobertura(
  candidato: CandidatoCobertura,
): Promise<void> {
  const vacante = vacantePorCubrir.value;
  if (!vacante?.plazaId || !candidato.personaId) return;

  await zafraStore.ejecutarEscritura({
    tipo: "asignarPersonal",
    entrada: {
      p_modo: "CUBRIR_VACANTE",
      p_persona_id: candidato.personaId,
      p_plaza_id: vacante.plazaId,
      p_plaza_origen_id: candidato.plazaId,
    },
  });

  if (
    !zafraStore.errorOperacion &&
    !zafraStore.escribiendo &&
    !zafraStore.operacionPendiente
  ) {
    vacantePorCubrir.value = null;
  }
}

async function registrarTrabajador(
  solicitud: SolicitudRegistroNuevoTrabajador,
): Promise<void> {
  const vacante = vacantePorCubrir.value;
  if (!vacante?.plazaId) return;

  await zafraStore.ejecutarEscritura({
    tipo: "asignarPersonal",
    entrada: {
      p_modo: "CUBRIR_VACANTE",
      p_plaza_id: vacante.plazaId,
      p_datos_persona: {
        nombre: solicitud.datos.nombre,
        numero_empleado: solicitud.datos.numeroEmpleado,
        cedula: solicitud.datos.cedula,
        telefonos: solicitud.datos.telefonos,
        tipo_contrato: solicitud.datos.tipoContrato,
      },
      p_confirmar_homonimo: solicitud.confirmarHomonimo,
    },
  });

  if (
    !zafraStore.errorOperacion &&
    !zafraStore.escribiendo &&
    !zafraStore.operacionPendiente
  ) {
    vacantePorCubrir.value = null;
    requiereConfirmacionHomonimoServidor.value = false;
    return;
  }

  requiereConfirmacionHomonimoServidor.value = esConfirmacionHomonimoRequerida(
    zafraStore.errorOperacion,
  );
}

watch(
  hasAccess,
  (canAccess) => {
    if (canAccess) {
      loadInitialContext();
    }
  },
  { immediate: true },
);

watch(
  () => zafraStore.temporada?.id ?? null,
  (temporadaId, temporadaAnterior) => {
    if (temporadaAnterior && temporadaAnterior !== temporadaId) {
      personaSeleccionadaId.value = null;
      destinoDistribucion.value = null;
      vacantePorCubrir.value = null;
      requiereConfirmacionHomonimoServidor.value = false;
    }
  },
);
</script>

<template>
  <section
    v-if="!hasAccess"
    class="mx-auto flex min-h-full w-[94%] max-w-[1540px] items-center justify-center py-8 pb-20 lg:pb-8"
  >
    <div
      class="max-w-md rounded-lg border border-gray-200 bg-white px-6 py-10 text-center shadow-sm"
    >
      <AlertCircle class="mx-auto h-8 w-8 text-danger" aria-hidden="true" />
      <h1 class="mt-3 text-sm font-bold text-gray-900">Sin autorización</h1>
      <p class="mt-1 text-xs leading-5 text-gray-500">
        No tienes acceso al módulo Personal de zafra.
      </p>
    </div>
  </section>

  <ZafraModuleShell
    v-else
    :active-section="activeSection"
    :cargando="zafraStore.loading"
    :escribiendo="zafraStore.escribiendo"
    :error="zafraStore.error"
    :error-operacion="zafraStore.errorOperacion"
    :operacion-pendiente="zafraStore.operacionPendiente"
    :requiere-sincronizacion="zafraStore.requiereSincronizacion"
    :temporada="zafraStore.temporada"
    :temporadas="zafraStore.temporadas"
    :revision="zafraStore.revision"
    :filas="zafraStore.filasMatriz"
    :ubicaciones="zafraStore.ubicacionesActivas"
    :equipos-sin-plaza="zafraStore.equiposIncorporadosSinPlaza"
    @retry-context="loadInitialContext()"
    @retry-write="zafraStore.reintentarEscritura()"
    @select-season="selectSeason"
    @select-section="selectSection"
    @select-search-result="manejarResultadoBusqueda"
  >
    <div
      v-if="zafraStore.loading"
      class="flex flex-col items-center gap-3 text-center"
    >
      <div
        class="h-8 w-36 animate-pulse rounded bg-gray-200 motion-reduce:animate-none"
      />
      <p class="text-xs text-gray-500">Cargando el contexto de la temporada…</p>
    </div>
    <div v-else-if="zafraStore.error" class="max-w-md text-center">
      <AlertCircle class="mx-auto h-8 w-8 text-danger" aria-hidden="true" />
      <h2 class="mt-3 text-sm font-bold text-gray-900">
        No se pudo cargar Zafra
      </h2>
      <p class="mt-1 text-xs leading-5 text-gray-500">{{ zafraStore.error }}</p>
    </div>
    <DistribucionView
      v-else-if="activeSection === 'distribucion'"
      :destino="destinoDistribucion"
      @cover-vacancy="abrirCobertura"
    />
    <PersonalView
      v-else-if="activeSection === 'personal'"
      :selected-person-id="personaSeleccionadaId"
      @clear-selected-person="personaSeleccionadaId = null"
      @view-distribution="verEnDistribucion"
    />
    <VacantesView
      v-else-if="activeSection === 'vacantes'"
      @cover-vacancy="abrirCobertura"
    />
    <div v-else-if="activeContent" class="max-w-md text-center">
      <span
        class="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-lg border border-main/10 bg-main/5 text-main"
      >
        <Construction class="h-6 w-6" aria-hidden="true" />
      </span>
      <h2 class="mt-3 text-base font-bold text-main">
        {{ activeContent.title }}
      </h2>
      <p class="mt-1.5 text-sm leading-5 text-gray-500">
        {{ activeContent.description }}
      </p>
    </div>
    <CubrirVacanteModal
      v-if="vacantePorCubrir"
      :candidatos="candidatosCobertura"
      :error="zafraStore.errorOperacion"
      :escribiendo="zafraStore.escribiendo"
      :puede-registrar-personal="zafraStore.permisos.registrar_personal"
      :requiere-confirmacion-servidor="requiereConfirmacionHomonimoServidor"
      :ubicaciones="zafraStore.ubicacionesActivas"
      :vacante="vacantePorCubrir"
      @close="
        vacantePorCubrir = null;
        requiereConfirmacionHomonimoServidor = false;
      "
      @confirm="confirmarCobertura"
      @register="registrarTrabajador"
      @reset-server-confirmation="requiereConfirmacionHomonimoServidor = false"
    />
  </ZafraModuleShell>
</template>
