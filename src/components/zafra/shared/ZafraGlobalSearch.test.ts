import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";

import type {
  ZafraEquipoCatalogo,
  ZafraFilaProyectada,
  ZafraUbicacion,
} from "@/stores/dbequipos/zafra/zafra.types";
import ZafraGlobalSearch from "./ZafraGlobalSearch.vue";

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
  equipoId: null,
  nombre: "Ána Ficticia",
  numeroEmpleado: "001",
  cedula: null,
  telefonos: ["60000001"],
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

const equipo: ZafraEquipoCatalogo = {
  id: "equipo-1",
  codigo: "TRACTOR-01",
  descripcion: "Sin plazas",
  ubicacionId: ubicacion.id,
  activo: true,
};

describe("ZafraGlobalSearch", () => {
  it("busca localmente y permite seleccionar un resultado con teclado", async () => {
    const wrapper = mount(ZafraGlobalSearch, {
      props: {
        equiposSinPlaza: [equipo],
        filas: [fila],
        ubicaciones: [ubicacion],
      },
    });

    await wrapper.find("input").setValue("ana");
    expect(wrapper.text()).toContain("Ána Ficticia");

    await wrapper.find("input").trigger("keydown", { key: "Enter" });
    expect(wrapper.emitted("select")).toMatchObject([
      [{ tipo: "fila", fila: { id: "persona-1" } }],
    ]);
  });
});
