import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";

import type { ZafraFilaProyectada } from "@/stores/dbequipos/zafra/zafra.types";
import TrasladoPersonal from "./TrasladoPersonal.vue";

const origen: ZafraFilaProyectada = {
  id: "origen",
  plazaId: "plaza-origen",
  personalId: "personal-origen",
  personaId: "11111111-1111-4111-8111-111111111111",
  ubicacionId: "ubicacion-1",
  equipoId: "equipo-1",
  nombre: "Ana Ficticia",
  numeroEmpleado: null,
  cedula: null,
  telefonos: [],
  cargoActual: "Operadora",
  departamentoActual: "Operaciones",
  equipoOPuesto: "EQ-01",
  turno: 1,
  supervisor: null,
  contrato: "Permanente",
  cargoOriginal: "Operadora",
  departamentoOriginal: "Operaciones",
  esVacante: false,
  sinPlaza: false,
};

const destino: ZafraFilaProyectada = {
  ...origen,
  id: "destino",
  plazaId: "plaza-destino",
  personalId: "personal-destino",
  personaId: "22222222-2222-4222-8222-222222222222",
  ubicacionId: "ubicacion-2",
  nombre: "Beto Ficticio",
};

function montar(destinoIntercambio: ZafraFilaProyectada | null = null) {
  return mount(TrasladoPersonal, {
    props: {
      destinoIntercambio,
      escribiendo: false,
      error: null,
      hayFiltrosRestrictivos: true,
      origen,
      ubicaciones: [
        { id: "ubicacion-1", nombre: "Frente 1" },
        { id: "ubicacion-2", nombre: "Frente 2" },
        { id: "ubicacion-3", nombre: "Frente 3" },
      ],
    },
  });
}

describe("TrasladoPersonal", () => {
  it("mantiene el origen visible y permite limpiar restricciones o ir a otro frente", async () => {
    const wrapper = montar();

    expect(wrapper.text()).toContain("Ana Ficticia");
    expect(wrapper.text()).toContain("Frente 1 · EQ-01 · Turno 1");

    await wrapper.get("button.floatprimary").trigger("click");
    expect(wrapper.text()).toContain("Frente 2");
    expect(wrapper.text()).toContain("Frente 3");
    expect(wrapper.text()).not.toContain("Frente 1\n");

    const frenteDos = wrapper
      .findAll("button")
      .find((boton) => boton.text().trim() === "Frente 2");
    if (!frenteDos) throw new Error("No se encontró Frente 2.");
    await frenteDos.trigger("click");

    expect(wrapper.emitted("selectLocation")).toEqual([["ubicacion-2"]]);
    await wrapper.get("button.floatlink").trigger("click");
    expect(wrapper.emitted("revealDestinations")).toHaveLength(1);
  });

  it("confirma o cancela el intercambio explícitamente", async () => {
    const wrapper = montar(destino);

    expect(wrapper.text()).toContain("Intercambiar asignaciones");
    await wrapper
      .get("button[aria-label='Cerrar confirmación']")
      .trigger("click");
    expect(wrapper.emitted("cancelSwap")).toHaveLength(1);

    const confirmar = wrapper
      .findAll("button")
      .find((boton) => boton.text().trim() === "Confirmar intercambio");
    if (!confirmar) throw new Error("No se encontró la confirmación.");
    await confirmar.trigger("click");
    expect(wrapper.emitted("confirmSwap")).toHaveLength(1);
  });
});
