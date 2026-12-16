import { mount } from "@vue/test-utils";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type {
  ZafraEquipoCatalogo,
  ZafraFilaProyectada,
  ZafraIndicadoresGlobales,
  ZafraPermisos,
  ZafraTemporada,
  ZafraUbicacion,
} from "@/stores/dbequipos/zafra/zafra.types";
import DistribucionView from "./DistribucionView.vue";

const temporada: ZafraTemporada = {
  id: "11111111-1111-4111-8111-111111111111",
  nombre: "Zafra 2027 — PRUEBA",
  fecha_inicio: null,
  fecha_fin: null,
  activo: true,
  revision: 1,
  created_at: "2026-12-15T00:00:00.000Z",
};

const ubicaciones: ZafraUbicacion[] = [
  {
    id: "22222222-2222-4222-8222-222222222222",
    zafra_id: temporada.id,
    nombre: "Frente 1",
    orden: 1,
    activo: true,
  },
  {
    id: "33333333-3333-4333-8333-333333333333",
    zafra_id: temporada.id,
    nombre: "Frente 2",
    orden: 2,
    activo: true,
  },
];

const indicadores: ZafraIndicadoresGlobales = {
  personalRegistrado: 2,
  plazasActivas: 3,
  ocupadas: 2,
  vacantes: 1,
  personalSinPlaza: 0,
  sinFrente: 0,
  sinTurno: 0,
};

const permisos: ZafraPermisos = {
  ver: true,
  editar_personal: false,
  cubrir_vacante: false,
  registrar_personal: false,
  mover_personal: false,
  mover_equipo: false,
  gestionar_equipo: true,
  gestionar_plaza: false,
  gestionar_incidencia: false,
  revertir: false,
};

function crearFila(
  id: string,
  cambios: Partial<ZafraFilaProyectada> = {},
): ZafraFilaProyectada {
  return {
    id,
    plazaId: id,
    personalId: `${id}-personal`,
    personaId: `${id}-persona`,
    ubicacionId: ubicaciones[0].id,
    equipoId: "44444444-4444-4444-8444-444444444444",
    nombre: "Ana Ficticia",
    numeroEmpleado: null,
    cedula: null,
    telefonos: ["60000001"],
    cargoActual: "Operador",
    departamentoActual: "Operaciones",
    equipoOPuesto: "EQ-01",
    turno: 1,
    supervisor: null,
    contrato: "Permanente",
    cargoOriginal: "Operador",
    departamentoOriginal: "Operaciones",
    esVacante: false,
    sinPlaza: false,
    ...cambios,
  };
}

const equiposIncorporadosSinPlaza: ZafraEquipoCatalogo[] = [
  {
    id: "55555555-5555-4555-8555-555555555555",
    codigo: "EQ-02",
    descripcion: null,
    ubicacionId: ubicaciones[0].id,
    activo: true,
  },
];

const state = vi.hoisted(() => ({
  filasMatriz: [] as ZafraFilaProyectada[],
}));

vi.mock("@/stores/dbequipos/zafra/zafra.store", () => ({
  useZafraStore: () => ({
    temporada,
    indicadores,
    ubicacionesActivas: ubicaciones,
    departamentos: ["Operaciones", "Taller"],
    equiposIncorporadosSinPlaza,
    permisos,
    get filasMatriz() {
      return state.filasMatriz;
    },
  }),
}));

function clickByText(wrapper: ReturnType<typeof mount>, text: string): void {
  const button = wrapper
    .findAll("button")
    .find((candidate) => candidate.text().trim() === text);
  if (!button) {
    throw new Error(`No se encontró el botón ${text}.`);
  }
  void button.trigger("click");
}

describe("DistribucionView", () => {
  beforeEach(() => {
    state.filasMatriz = [
      crearFila("ana", { nombre: "Ana Ficticia" }),
      crearFila("beto", {
        nombre: "Beto Ficticio",
        ubicacionId: ubicaciones[1].id,
        departamentoActual: "Taller",
      }),
      crearFila("vacante", {
        nombre: "Vacante",
        esVacante: true,
        personalId: null,
        personaId: null,
      }),
    ];
  });

  it("muestra Frente 1 por defecto y permite combinar ubicaciones sin consultar datos", async () => {
    const wrapper = mount(DistribucionView, { props: { destino: null } });

    expect(wrapper.text()).toContain("Ana Ficticia");
    expect(wrapper.text()).not.toContain("Beto Ficticio");
    expect(wrapper.text()).toContain("EQ-02");

    clickByText(wrapper, "Varias ubicaciones");
    clickByText(wrapper, "Frente 2");
    await wrapper.vm.$nextTick();

    expect(wrapper.text()).toContain("Ana Ficticia");
    expect(wrapper.text()).toContain("Beto Ficticio");

    clickByText(wrapper, "Consolidada");
    await wrapper.vm.$nextTick();

    expect(wrapper.text()).toContain("Distribución general");
    expect(wrapper.findAll("table")).toHaveLength(1);
  });

  it("oculta equipos sin plazas con filtros restrictivos y cambia el agrupamiento", async () => {
    const wrapper = mount(DistribucionView, { props: { destino: null } });

    clickByText(wrapper, "Personal");
    await wrapper.vm.$nextTick();
    expect(wrapper.text()).not.toContain("EQ-02");

    clickByText(wrapper, "Por departamento");
    await wrapper.vm.$nextTick();
    expect(wrapper.text()).toContain("Operaciones");
  });

  it("aplica una ubicación compatible y destaca la fila al llegar desde la ficha", async () => {
    const wrapper = mount(DistribucionView, {
      props: {
        destino: { filaId: "ana", ubicacionId: ubicaciones[0].id },
      },
    });
    await wrapper.vm.$nextTick();

    expect(wrapper.find("#zafra-fila-ana").classes()).toContain("bg-main/10");
    expect(wrapper.text()).toContain("Ana Ficticia");
  });
});
