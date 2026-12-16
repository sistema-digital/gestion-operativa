<script setup lang="ts">
import { computed, watch } from "vue";
import { AlertCircle, Construction, LayoutGrid } from "lucide-vue-next";
import { useRoute, useRouter } from "vue-router";
import ZafraModuleShell from "@/components/zafra/ZafraModuleShell.vue";
import type { ZafraSection } from "@/components/zafra/ZafraNavigation.vue";
import { useFeatureAccessStore } from "@/stores/db_mantenimiento/app_feature_access/featureAccess.store";
import { useZafraStore } from "@/stores/dbequipos/zafra/zafra.store";

type ZafraRouteName =
  "ZafraDistribucion" | "ZafraPersonal" | "ZafraVacantes" | "ZafraMovimientos";

const ZAFRA_ACCESS_FEATURE = "zafra.acceder";

const sectionRoutes: Record<ZafraSection, ZafraRouteName> = {
  distribucion: "ZafraDistribucion",
  personal: "ZafraPersonal",
  vacantes: "ZafraVacantes",
  movimientos: "ZafraMovimientos",
};

const sectionContent: Record<
  ZafraSection,
  { title: string; description: string }
> = {
  distribucion: {
    title: "Distribución",
    description:
      "La matriz de distribución se habilitará en la siguiente entrega.",
  },
  personal: {
    title: "Personal",
    description:
      "La consulta de personal se habilitará en una entrega posterior.",
  },
  vacantes: {
    title: "Vacantes",
    description:
      "La consulta de vacantes se habilitará en una entrega posterior.",
  },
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

const activeContent = computed(() => sectionContent[activeSection.value]);

function loadInitialContext(seasonId?: string): void {
  void zafraStore.cargarContextoInicial(seasonId);
}

function selectSection(section: ZafraSection): void {
  void router.push({ name: sectionRoutes[section] });
}

function selectSeason(seasonId: string): void {
  loadInitialContext(seasonId);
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
    @retry-context="loadInitialContext()"
    @retry-write="zafraStore.reintentarEscritura()"
    @select-season="selectSeason"
    @select-section="selectSection"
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
    <div v-else class="max-w-md text-center">
      <span
        class="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-lg border border-main/10 bg-main/5 text-main"
      >
        <LayoutGrid
          v-if="activeSection === 'distribucion'"
          class="h-6 w-6"
          aria-hidden="true"
        />
        <Construction v-else class="h-6 w-6" aria-hidden="true" />
      </span>
      <h2 class="mt-3 text-base font-bold text-main">
        {{ activeContent.title }}
      </h2>
      <p class="mt-1.5 text-sm leading-5 text-gray-500">
        {{ activeContent.description }}
      </p>
    </div>
  </ZafraModuleShell>
</template>
