import { describe, expect, it } from "vitest";

import {
  esConfirmacionHomonimoRequerida,
  tieneHomonimo,
} from "./registerWorker.helpers";

describe("registro de trabajador nuevo", () => {
  it("detecta homónimos con normalización de acentos y espacios", () => {
    expect(tieneHomonimo("  ana ficticia ", ["Ána   Ficticia"])).toBe(true);
    expect(tieneHomonimo("Beto Ficticio", ["Ána Ficticia"])).toBe(false);
  });

  it("solo habilita un nuevo intento cuando el rechazo identifica un homónimo", () => {
    expect(
      esConfirmacionHomonimoRequerida(
        "Debes confirmar el homónimo antes de registrar.",
      ),
    ).toBe(true);
    expect(
      esConfirmacionHomonimoRequerida("El número de empleado ya existe."),
    ).toBe(false);
  });
});
