import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";

import RegistrarTrabajadorForm from "./RegistrarTrabajadorForm.vue";

function montarFormulario(
  cambios: Partial<InstanceType<typeof RegistrarTrabajadorForm>["$props"]> = {},
) {
  return mount(RegistrarTrabajadorForm, {
    props: {
      consultaInicial: "",
      contratoInicial: "Eventual",
      escribiendo: false,
      error: null,
      nombresRegistrados: [],
      requiereConfirmacionServidor: false,
      ...cambios,
    },
  });
}

describe("RegistrarTrabajadorForm", () => {
  it("no usa una búsqueda numérica como nombre inicial", () => {
    const wrapper = montarFormulario({ consultaInicial: "0012" });

    expect(
      wrapper.get<HTMLInputElement>("#registro-nombre").element.value,
    ).toBe("");
  });

  it("normaliza vacíos, conserva ceros de teléfonos y emite una sola intención válida", async () => {
    const wrapper = montarFormulario();

    await wrapper.get("#registro-nombre").setValue("  Nueva Ficticia  ");
    await wrapper.get("#registro-numero").setValue("0012");
    await wrapper
      .get('input[aria-label="Número de teléfono"]')
      .setValue("06000123");
    await wrapper.get("form").trigger("submit");

    expect(wrapper.emitted("submit")).toEqual([
      [
        {
          datos: {
            nombre: "Nueva Ficticia",
            numeroEmpleado: "0012",
            cedula: null,
            telefonos: ["06000123"],
            tipoContrato: "Eventual",
          },
          confirmarHomonimo: false,
        },
      ],
    ]);
  });

  it("rechaza teléfonos inválidos o duplicados antes de emitir", async () => {
    const wrapper = montarFormulario();

    await wrapper.get("#registro-nombre").setValue("Nueva Ficticia");
    await wrapper
      .get('input[aria-label="Número de teléfono"]')
      .setValue("6000123");
    const agregarTelefono = wrapper
      .findAll("button")
      .find((boton) => boton.text().includes("Agregar teléfono"));
    if (!agregarTelefono)
      throw new Error("No se encontró el botón de teléfono.");
    await agregarTelefono.trigger("click");
    const camposTelefono = wrapper.findAll(
      'input[aria-label="Número de teléfono"]',
    );
    await camposTelefono[1]?.setValue("6000123");
    await wrapper.get("form").trigger("submit");

    expect(wrapper.text()).toContain("7 u 8 dígitos");
    expect(wrapper.emitted("submit")).toBeUndefined();

    await camposTelefono[0]?.setValue("60001234");
    await camposTelefono[1]?.setValue("60001234");
    await wrapper.get("form").trigger("submit");

    expect(wrapper.text()).toContain("no pueden repetirse");
    expect(wrapper.emitted("submit")).toBeUndefined();
  });

  it("requiere confirmación explícita para homónimos y no emite al cancelar", async () => {
    const wrapper = montarFormulario({
      consultaInicial: "ana ficticia",
      nombresRegistrados: ["Ána   Ficticia"],
    });

    await wrapper.get("form").trigger("submit");
    expect(wrapper.text()).toContain("Posible homónimo");
    expect(wrapper.emitted("submit")).toBeUndefined();

    const cancelar = wrapper
      .findAll("button")
      .find((boton) => boton.text().includes("Cancelar"));
    if (!cancelar) throw new Error("No se encontró el botón Cancelar.");
    await cancelar.trigger("click");
    expect(wrapper.emitted("submit")).toBeUndefined();

    await wrapper.get("form").trigger("submit");
    const confirmar = wrapper
      .findAll("button")
      .find((boton) => boton.text().includes("Confirmar registro"));
    if (!confirmar)
      throw new Error("No se encontró el botón Confirmar registro.");
    await confirmar.trigger("click");

    expect(wrapper.emitted("submit")?.[0]?.[0]).toMatchObject({
      confirmarHomonimo: true,
    });
  });

  it("pide una nueva confirmación si el servidor rechaza por homónimo", async () => {
    const wrapper = montarFormulario({ consultaInicial: "Nueva Ficticia" });

    await wrapper.setProps({ requiereConfirmacionServidor: true });

    expect(wrapper.text()).toContain("Posible homónimo");
    const confirmar = wrapper
      .findAll("button")
      .find((boton) => boton.text().includes("Confirmar registro"));
    if (!confirmar)
      throw new Error("No se encontró el botón Confirmar registro.");
    await confirmar.trigger("click");

    expect(wrapper.emitted("submit")?.[0]?.[0]).toMatchObject({
      confirmarHomonimo: true,
    });
  });

  it("muestra el rechazo del servidor para identificadores duplicados", () => {
    const wrapper = montarFormulario({
      error: "El número de empleado ya existe.",
    });

    expect(wrapper.get('[role="alert"]').text()).toBe(
      "El número de empleado ya existe.",
    );
  });
});
