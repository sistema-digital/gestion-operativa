import { describe, expect, it } from "vitest";

import type { ZafraFilaProyectada } from "@/stores/dbequipos/zafra/zafra.types";
import {
  puedeArrastrarEntreUbicaciones,
  prepararTrasladoPersonal,
} from "./movePersonal.helpers";

function crearFila(
  id: string,
  cambios: Partial<ZafraFilaProyectada> = {},
): ZafraFilaProyectada {
  return {
    id,
    plazaId: `plaza-${id}`,
    personalId: `personal-${id}`,
    personaId: `11111111-1111-4111-8111-${id.padStart(12, "0")}`,
    ubicacionId: "ubicacion-1",
    equipoId: "equipo-1",
    nombre: `Persona ${id}`,
    numeroEmpleado: null,
    cedula: null,
    telefonos: [],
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

describe("prepararTrasladoPersonal", () => {
  it("crea un traslado directo hacia una vacante con el ID global de persona", () => {
    const resultado = prepararTrasladoPersonal(
      crearFila("1"),
      crearFila("2", {
        esVacante: true,
        personalId: null,
        personaId: null,
      }),
    );

    expect(resultado).toEqual({
      estado: "listo",
      requiereConfirmacion: false,
      solicitud: {
        p_modo: "TRASLADAR",
        p_persona_id: "11111111-1111-4111-8111-000000000001",
        p_plaza_origen_id: "plaza-1",
        p_plaza_id: "plaza-2",
      },
    });
  });

  it("prepara un intercambio entre plazas ocupadas", () => {
    const resultado = prepararTrasladoPersonal(crearFila("1"), crearFila("2"));

    expect(resultado).toEqual({
      estado: "listo",
      requiereConfirmacion: true,
      solicitud: {
        p_modo: "INTERCAMBIAR",
        p_persona_id: "11111111-1111-4111-8111-000000000001",
        p_plaza_origen_id: "plaza-1",
        p_plaza_id: "plaza-2",
        p_persona_destino_id: "11111111-1111-4111-8111-000000000002",
      },
    });
  });

  it("invierte el payload si el destino no tiene plaza", () => {
    const resultado = prepararTrasladoPersonal(
      crearFila("1"),
      crearFila("2", { plazaId: null, sinPlaza: true }),
    );

    expect(resultado).toEqual({
      estado: "listo",
      requiereConfirmacion: true,
      solicitud: {
        p_modo: "INTERCAMBIAR",
        p_persona_id: "11111111-1111-4111-8111-000000000002",
        p_plaza_origen_id: null,
        p_plaza_id: "plaza-1",
        p_persona_destino_id: "11111111-1111-4111-8111-000000000001",
      },
    });
  });

  it("mantiene origen nulo si el origen no tiene plaza", () => {
    const resultado = prepararTrasladoPersonal(
      crearFila("1", { plazaId: null, sinPlaza: true }),
      crearFila("2"),
    );

    expect(resultado).toEqual({
      estado: "listo",
      requiereConfirmacion: true,
      solicitud: {
        p_modo: "INTERCAMBIAR",
        p_persona_id: "11111111-1111-4111-8111-000000000001",
        p_plaza_origen_id: null,
        p_plaza_id: "plaza-2",
        p_persona_destino_id: "11111111-1111-4111-8111-000000000002",
      },
    });
  });

  it("rechaza el mismo destino y dos personas sin plaza", () => {
    const origen = crearFila("1", { plazaId: null, sinPlaza: true });

    expect(prepararTrasladoPersonal(origen, origen)).toMatchObject({
      estado: "rechazado",
    });
    expect(
      prepararTrasladoPersonal(
        origen,
        crearFila("2", { plazaId: null, sinPlaza: true }),
      ),
    ).toMatchObject({ estado: "rechazado" });
  });

  it("solo permite arrastrar dentro de la misma ubicación", () => {
    const origen = crearFila("1");
    expect(puedeArrastrarEntreUbicaciones(origen, crearFila("2"))).toBe(true);
    expect(
      puedeArrastrarEntreUbicaciones(
        origen,
        crearFila("2", { ubicacionId: "ubicacion-2" }),
      ),
    ).toBe(false);
  });
});
