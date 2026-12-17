import { mount } from "@vue/test-utils";
import { describe, expect, it, vi } from "vitest";

import type {
  ZafraFilaProyectada,
  ZafraPermisos,
  ZafraUbicacion,
} from "@/stores/dbequipos/zafra/zafra.types";
import PersonalView from "./PersonalView.vue";

const ejecutarEscrituraMock = vi.hoisted(() => vi.fn());

const ubicacion: ZafraUbicacion = {
  id: "ubicacion-1",
  zafra_id: "zafra-1",
  nombre: "Frente 1",
  orden: 1,
  activo: true,
};

const fila: ZafraFilaProyectada = {
  id: "persona-1",
  plazaId: "plaza-1",
  personalId: "personal-1",
  personaId: "persona-1",
  ubicacionId: ubicacion.id,
  equipoId: "equipo-1",
  nombre: "Ana Ficticia",
  numeroEmpleado: "001",
  cedula: "8-000-000",
  telefonos: ["60000001"],
  cargoActual: "Operadora",
  departamentoActual: "Operaciones",
  equipoOPuesto: "EQ-01",
  turno: 1,
  supervisor: "Jefa Ficticia",
  contrato: "Permanente",
  cargoOriginal: "Operadora",
  departamentoOriginal: "Operaciones",
  esVacante: false,
  sinPlaza: false,
};

const permisos: ZafraPermisos = {
  ver: true,
  editar_personal: true,
  cubrir_vacante: false,
  registrar_personal: false,
  mover_personal: false,
  mover_equipo: false,
  gestionar_equipo: false,
  gestionar_plaza: false,
  gestionar_incidencia: false,
  revertir: false,
};

vi.mock("@/stores/dbequipos/zafra/zafra.store", () => ({
  useZafraStore: () => ({
    departamentos: ["Operaciones"],
    filasMatriz: [fila],
    permisos,
    personalPorId: {
      "personal-1": { activo: true, zafra_id: "zafra-1" },
    },
    temporada: { id: "zafra-1" },
    ubicacionesActivas: [ubicacion],
    escribiendo: false,
    errorOperacion: null,
    operacionPendiente: null,
    ejecutarEscritura: ejecutarEscrituraMock,
  }),
}));

describe("PersonalView", () => {
  it("abre la ficha y emite el salto a distribución sin operaciones", async () => {
    const wrapper = mount(PersonalView, {
      props: { selectedPersonId: null },
    });

    await wrapper.get("button.group").trigger("click");
    expect(wrapper.text()).toContain("Ficha del trabajador");
    expect(wrapper.text()).toContain("60000001");

    const distributionButton = wrapper
      .findAll("button")
      .find((button) => button.text().includes("Ver en distribución"));
    if (!distributionButton)
      throw new Error("No se encontró el salto a distribución.");

    await distributionButton.trigger("click");
    expect(wrapper.emitted("viewDistribution")).toEqual([
      [{ filaId: "persona-1", ubicacionId: "ubicacion-1" }],
    ]);
  });

  it("envía el ID global de persona una sola vez al guardar una edición", async () => {
    ejecutarEscrituraMock.mockResolvedValue(undefined);
    const wrapper = mount(PersonalView, {
      props: { selectedPersonId: null },
    });

    await wrapper.get("button.group").trigger("click");
    const editar = wrapper
      .findAll("button")
      .find((button) => button.text().includes("Editar datos personales"));
    if (!editar) throw new Error("No se encontró la acción de edición.");
    await editar.trigger("click");
    await wrapper
      .get('input[aria-label="Número de teléfono"]')
      .setValue("60000001");
    const agregarTelefono = wrapper
      .findAll("button")
      .find((button) => button.text().includes("Agregar teléfono"));
    if (!agregarTelefono)
      throw new Error("No se encontró la acción para agregar teléfono.");
    await agregarTelefono.trigger("click");
    await wrapper
      .findAll('input[aria-label="Número de teléfono"]')[1]
      ?.setValue("60000002");
    await wrapper.get("form.coverform").trigger("submit");

    expect(ejecutarEscrituraMock).toHaveBeenCalledTimes(1);
    expect(ejecutarEscrituraMock).toHaveBeenCalledWith({
      tipo: "actualizarPersonal",
      entrada: {
        p_persona_id: "persona-1",
        p_datos: { telefonos: ["60000001", "60000002"] },
      },
    });
  });
});
