import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";

import type {
  ZafraFilaProyectada,
  ZafraUbicacion,
} from "@/stores/dbequipos/zafra/zafra.types";
import CubrirVacanteModal from "./CubrirVacanteModal.vue";

const ubicacion: ZafraUbicacion = {
  id: "ubicacion-1",
  zafra_id: "zafra-1",
  nombre: "Frente 1",
  orden: 1,
  activo: true,
};

const vacante: ZafraFilaProyectada = {
  id: "vacante",
  plazaId: "plaza-vacante",
  personalId: null,
  personaId: null,
  ubicacionId: ubicacion.id,
  equipoId: "equipo-1",
  nombre: "Vacante",
  numeroEmpleado: null,
  cedula: null,
  telefonos: [],
  cargoActual: "Operadora",
  departamentoActual: "Operaciones",
  equipoOPuesto: "EQ-01",
  turno: 1,
  supervisor: null,
  contrato: "Eventual",
  cargoOriginal: "",
  departamentoOriginal: null,
  esVacante: true,
  sinPlaza: false,
};

const candidata: ZafraFilaProyectada = {
  ...vacante,
  id: "ana",
  plazaId: "plaza-ana",
  personalId: "personal-ana",
  personaId: "persona-ana",
  nombre: "Ana Ficticia",
  numeroEmpleado: "1001",
  esVacante: false,
};

describe("CubrirVacanteModal", () => {
  it("no escribe al seleccionar o cancelar y confirma solo después de la confirmación explícita", async () => {
    const wrapper = mount(CubrirVacanteModal, {
      props: {
        candidatos: [candidata],
        escribiendo: false,
        error: null,
        puedeRegistrarPersonal: true,
        requiereConfirmacionServidor: false,
        ubicaciones: [ubicacion],
        vacante,
      },
    });

    await wrapper.get("button.coverresult").trigger("click");
    expect(wrapper.text()).toContain("su plaza anterior quedará vacante");
    expect(wrapper.emitted("confirm")).toBeUndefined();

    const volver = wrapper
      .findAll("button")
      .find((boton) => boton.text().includes("Volver"));
    if (!volver) throw new Error("No se encontró el botón Volver.");
    await volver.trigger("click");
    expect(wrapper.emitted("confirm")).toBeUndefined();

    await wrapper.get("button.coverresult").trigger("click");
    const confirmar = wrapper
      .findAll("button")
      .find((boton) => boton.text().includes("Confirmar traslado"));
    if (!confirmar) throw new Error("No se encontró el botón de confirmación.");
    await confirmar.trigger("click");

    expect(wrapper.emitted("confirm")).toEqual([[candidata]]);
  });

  it("abre el registro nuevo y conserva una búsqueda de nombre como precarga", async () => {
    const wrapper = mount(CubrirVacanteModal, {
      props: {
        candidatos: [candidata],
        escribiendo: false,
        error: null,
        puedeRegistrarPersonal: true,
        requiereConfirmacionServidor: false,
        ubicaciones: [ubicacion],
        vacante,
      },
    });

    await wrapper.get('input[type="search"]').setValue("Nueva Ficticia");
    const registrar = wrapper
      .findAll("button")
      .find((boton) => boton.text().includes("Registrar nuevo trabajador"));
    if (!registrar) throw new Error("No se encontró el acceso de registro.");
    await registrar.trigger("click");

    expect(wrapper.text()).toContain("Nuevo trabajador");
    expect(
      wrapper.get<HTMLInputElement>("#registro-nombre").element.value,
    ).toBe("Nueva Ficticia");
  });
});
