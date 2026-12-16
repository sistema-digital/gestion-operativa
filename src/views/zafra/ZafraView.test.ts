import { mount } from "@vue/test-utils";
import { createPinia, setActivePinia } from "pinia";
import { defineComponent, nextTick } from "vue";
import { createMemoryHistory, createRouter } from "vue-router";
import VueMultiselect from "vue-multiselect";
import { beforeEach, describe, expect, it, vi } from "vitest";
import ZafraModuleShell from "@/components/zafra/ZafraModuleShell.vue";
import { useFeatureAccessStore } from "@/stores/db_mantenimiento/app_feature_access/featureAccess.store";
import type { ZafraTemporada } from "@/stores/dbequipos/zafra/zafra.types";
import ZafraView from "./ZafraView.vue";

const season = vi.hoisted<ZafraTemporada>(() => ({
  id: "9e9d9348-b96d-40a6-b4ed-aafcd8ae4f94",
  nombre: "Zafra 2027 — PRUEBA",
  fecha_inicio: null,
  fecha_fin: null,
  activo: true,
  revision: 12,
  created_at: "2026-12-15T12:00:00.000Z",
}));

const mocks = vi.hoisted(() => ({
  cargarContextoInicial: vi.fn(),
  limpiarContexto: vi.fn(),
  reintentarEscritura: vi.fn(),
}));

vi.mock("@/stores/dbequipos/zafra/zafra.store", () => ({
  useZafraStore: () => ({
    temporada: season,
    temporadas: [season],
    revision: 12,
    loading: false,
    error: null,
    escribiendo: false,
    requiereSincronizacion: false,
    errorOperacion: null,
    operacionPendiente: null,
    indicadores: null,
    ubicacionesActivas: [],
    departamentos: [],
    directorioExterno: [],
    equiposIncorporadosSinPlaza: [],
    filasMatriz: [],
    permisos: { gestionar_equipo: false },
    cargarContextoInicial: mocks.cargarContextoInicial,
    limpiarContexto: mocks.limpiarContexto,
    reintentarEscritura: mocks.reintentarEscritura,
  }),
}));

function createTestRouter() {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      {
        path: "/zafra/distribucion",
        name: "ZafraDistribucion",
        component: defineComponent({ template: "<div />" }),
      },
      {
        path: "/zafra/personal",
        name: "ZafraPersonal",
        component: defineComponent({ template: "<div />" }),
      },
      {
        path: "/zafra/vacantes",
        name: "ZafraVacantes",
        component: defineComponent({ template: "<div />" }),
      },
      {
        path: "/zafra/movimientos",
        name: "ZafraMovimientos",
        component: defineComponent({ template: "<div />" }),
      },
    ],
  });
}

function grantAccess(): void {
  const featureAccessStore = useFeatureAccessStore();
  featureAccessStore.$patch({
    funcionalidadesPermitidas: ["zafra.acceder"],
    isLoaded: true,
  });
}

describe("ZafraView", () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    vi.clearAllMocks();
  });

  it("no carga datos ni muestra el shell sin zafra.acceder", async () => {
    const router = createTestRouter();
    await router.push({ name: "ZafraDistribucion" });
    await router.isReady();

    const wrapper = mount(ZafraView, { global: { plugins: [router] } });
    await nextTick();

    expect(wrapper.text()).toContain("Sin autorización");
    expect(wrapper.findComponent(ZafraModuleShell).exists()).toBe(false);
    expect(mocks.cargarContextoInicial).not.toHaveBeenCalled();
  });

  it("carga una vez al entrar y conserva el contexto al cambiar de pestaña", async () => {
    grantAccess();
    const router = createTestRouter();
    await router.push({ name: "ZafraDistribucion" });
    await router.isReady();

    const wrapper = mount(ZafraView, { global: { plugins: [router] } });
    await nextTick();
    expect(mocks.cargarContextoInicial).toHaveBeenCalledOnce();
    expect(wrapper.text()).toContain("Distribución");

    await router.push({ name: "ZafraPersonal" });
    await nextTick();

    expect(wrapper.text()).toContain("Personal");
    expect(mocks.cargarContextoInicial).toHaveBeenCalledOnce();
  });

  it("cambia la temporada usando su UUID", async () => {
    grantAccess();
    const router = createTestRouter();
    await router.push({ name: "ZafraDistribucion" });
    await router.isReady();

    const wrapper = mount(ZafraView, { global: { plugins: [router] } });
    await nextTick();
    const shell = wrapper.findComponent(ZafraModuleShell);

    shell.vm.$emit("selectSeason", "82ff37a2-45fe-4154-97d7-e73ef680c8fe");
    await nextTick();

    expect(mocks.cargarContextoInicial).toHaveBeenLastCalledWith(
      "82ff37a2-45fe-4154-97d7-e73ef680c8fe",
    );
  });

  it("bloquea el selector de temporada mientras hay una operación pendiente", () => {
    const wrapper = mount(ZafraModuleShell, {
      props: {
        activeSection: "distribucion",
        cargando: false,
        escribiendo: false,
        error: null,
        errorOperacion: null,
        operacionPendiente: {
          operacionId: "a4db5a53-ba5e-485e-9bfe-321c2fa20cf3",
          tipo: "actualizarPersonal",
        },
        requiereSincronizacion: false,
        temporada: season,
        temporadas: [season],
        revision: season.revision,
      },
    });

    expect(wrapper.findComponent(VueMultiselect).props("disabled")).toBe(true);
    expect(wrapper.text()).toContain("Operación pendiente de confirmar");
  });
});
