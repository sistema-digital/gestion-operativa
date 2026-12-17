import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";

import type { ZafraFilaProyectada } from "@/stores/dbequipos/zafra/zafra.types";
import EditarPersonalModal from "./EditarPersonalModal.vue";

const fila: ZafraFilaProyectada = {
  id: "personal-ana",
  plazaId: "plaza-ana",
  personalId: "personal-ana",
  personaId: "persona-ana",
  ubicacionId: "ubicacion-ana",
  equipoId: "equipo-ana",
  nombre: "Ana Ficticia",
  numeroEmpleado: "0012",
  cedula: "8-000-000",
  telefonos: ["06000123"],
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

function montarModal() {
  return mount(EditarPersonalModal, {
    props: { fila, escribiendo: false, error: null },
  });
}

describe("EditarPersonalModal", () => {
  it("emite sólo teléfonos y contrato modificados", async () => {
    const wrapper = montarModal();

    const camposTelefono = wrapper.findAll(
      'input[aria-label="Número de teléfono"]',
    );
    await camposTelefono[0]?.setValue("06000123");
    const agregarTelefono = wrapper
      .findAll("button")
      .find((boton) => boton.text().includes("Agregar teléfono"));
    if (!agregarTelefono)
      throw new Error("No se encontró la acción para agregar teléfono.");
    await agregarTelefono.trigger("click");
    await wrapper
      .findAll('input[aria-label="Número de teléfono"]')[1]
      ?.setValue("60000002");
    const contrato = wrapper.findComponent({ name: "VueMultiselect" });
    await contrato.vm.$emit("update:modelValue", {
      etiqueta: "Eventual",
      valor: "Eventual",
    });
    await wrapper.get("form").trigger("submit");

    expect(wrapper.emitted("submit")).toEqual([
      [{ telefonos: ["06000123", "60000002"], tipo_contrato: "Eventual" }],
    ]);
  });

  it("limpia valores opcionales y bloquea nombre vacío o un envío sin cambios", async () => {
    const wrapper = montarModal();

    await wrapper.get("form").trigger("submit");
    expect(wrapper.text()).toContain("No hay cambios para guardar.");
    expect(wrapper.emitted("submit")).toBeUndefined();

    await wrapper.get("#editar-nombre").setValue(" ");
    await wrapper.get("form").trigger("submit");
    expect(wrapper.text()).toContain("Ingresa el nombre completo.");
    expect(wrapper.emitted("submit")).toBeUndefined();

    await wrapper.get("#editar-nombre").setValue("Ana Ficticia");
    await wrapper.get("#editar-numero").setValue("");
    await wrapper.get("#editar-cedula").setValue("");
    const quitarTelefono = wrapper
      .findAll("button")
      .find((boton) => boton.attributes("aria-label") === "Quitar teléfono");
    if (!quitarTelefono)
      throw new Error("No se encontró la acción para quitar teléfono.");
    await quitarTelefono.trigger("click");
    await wrapper.get("form").trigger("submit");

    expect(wrapper.emitted("submit")?.[0]).toEqual([
      { numero_empleado: null, cedula: null, telefonos: [] },
    ]);
  });
});
