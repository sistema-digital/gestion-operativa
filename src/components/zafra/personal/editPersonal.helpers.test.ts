import { describe, expect, it } from "vitest";

import {
  crearCambiosDatosPersonales,
  datosEdicionPersonalSchema,
  hayCambiosDatosPersonales,
} from "./editPersonal.helpers";

const datosIniciales = {
  nombre: "Ana Ficticia",
  numeroEmpleado: "0012",
  cedula: "8-000-000",
  telefonos: ["06000123"],
  tipoContrato: "Permanente" as const,
};

describe("edición de datos personales", () => {
  it("normaliza limpiezas y conserva ceros de teléfonos", () => {
    const resultado = datosEdicionPersonalSchema.parse({
      nombre: " Ana Ficticia ",
      numeroEmpleado: "",
      cedula: "  ",
      telefonos: ["06000123", "60000002"],
      tipoContrato: null,
    });

    expect(resultado).toEqual({
      nombre: "Ana Ficticia",
      numeroEmpleado: null,
      cedula: null,
      telefonos: ["06000123", "60000002"],
      tipoContrato: null,
    });
  });

  it("incluye solamente los campos modificados", () => {
    const datos = datosEdicionPersonalSchema.parse({
      nombre: "Ana Ficticia",
      numeroEmpleado: "0012",
      cedula: "8-000-000",
      telefonos: ["06000123", "60000002"],
      tipoContrato: "Eventual",
    });

    expect(crearCambiosDatosPersonales(datosIniciales, datos)).toEqual({
      telefonos: ["06000123", "60000002"],
      tipo_contrato: "Eventual",
    });
  });

  it("detecta que no hay cambios y rechaza nombre o teléfonos inválidos", () => {
    const sinCambios = datosEdicionPersonalSchema.parse({
      nombre: "Ana Ficticia",
      numeroEmpleado: "0012",
      cedula: "8-000-000",
      telefonos: ["06000123"],
      tipoContrato: "Permanente",
    });

    expect(
      hayCambiosDatosPersonales(
        crearCambiosDatosPersonales(datosIniciales, sinCambios),
      ),
    ).toBe(false);
    expect(
      datosEdicionPersonalSchema.safeParse({
        ...sinCambios,
        nombre: " ",
        telefonos: ["6000123", "6000123"],
      }).success,
    ).toBe(false);
  });
});
