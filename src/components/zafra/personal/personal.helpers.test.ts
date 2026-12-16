import { describe, expect, it } from "vitest";

import type {
  ZafraEquipoCatalogo,
  ZafraFilaProyectada,
  ZafraUbicacion,
} from "@/stores/dbequipos/zafra/zafra.types";
import {
  buscarGlobalmente,
  filtrarPersonal,
  filtrarVacantes,
  type ConsultaFiltros,
} from "./personal.helpers";

const filtros: ConsultaFiltros = {
  ubicacionId: "todos",
  departamento: "todos",
  turno: "todos",
  contrato: "todos",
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
    ubicacionId: "ubicacion-1",
    equipoId: "equipo-1",
    nombre: "Ana Ficticia",
    numeroEmpleado: "001",
    cedula: null,
    telefonos: ["60000001"],
    cargoActual: "Operadora",
    departamentoActual: "Operaciones",
    equipoOPuesto: "EQ-01",
    turno: 1,
    supervisor: "Jefe Ficticio",
    contrato: "Permanente",
    cargoOriginal: "Operadora",
    departamentoOriginal: "Operaciones",
    esVacante: false,
    sinPlaza: false,
    ...cambios,
  };
}

const equipoSinPlaza: ZafraEquipoCatalogo = {
  id: "equipo-sin-plaza",
  codigo: "TRACTOR-09",
  descripcion: "Equipo sin plazas",
  ubicacionId: "ubicacion-1",
  activo: true,
};

const ubicacion: ZafraUbicacion = {
  id: "ubicacion-1",
  zafra_id: "zafra-1",
  nombre: "Frente Ácido",
  orden: 1,
  activo: true,
};

describe("selectores de consultas Z06", () => {
  it("normaliza acentos, encuentra teléfonos y conserva equipos sin plazas en la búsqueda global", () => {
    const filas = [
      crearFila("munoz", {
        nombre: "Múñoz Ficticia",
        telefonos: ["60001234"],
      }),
    ];

    expect(buscarGlobalmente(filas, [], [ubicacion], "munoz")).toMatchObject([
      { tipo: "fila", fila: { id: "munoz" } },
    ]);
    expect(buscarGlobalmente(filas, [], [ubicacion], "60001234")).toMatchObject(
      [{ tipo: "fila", fila: { id: "munoz" } }],
    );
    expect(
      buscarGlobalmente([], [equipoSinPlaza], [ubicacion], "tractor"),
    ).toMatchObject([{ tipo: "equipo", equipo: { id: "equipo-sin-plaza" } }]);
    expect(buscarGlobalmente(filas, [], [ubicacion], "acido")).toMatchObject([
      { tipo: "fila", fila: { id: "munoz" } },
    ]);
    expect(buscarGlobalmente(filas, [], [ubicacion], "inexistente")).toEqual(
      [],
    );
  });

  it("separa vacantes activas de personal y aplica filtros locales", () => {
    const filas = [
      crearFila("ana"),
      crearFila("vacante", {
        nombre: "Vacante",
        personalId: null,
        personaId: null,
        esVacante: true,
        contrato: "Eventual",
        turno: null,
      }),
    ];

    expect(filtrarPersonal(filas, filtros).map((fila) => fila.id)).toEqual([
      "ana",
    ]);
    expect(
      filtrarVacantes(filas, { ...filtros, contrato: "Eventual" }).map(
        (fila) => fila.id,
      ),
    ).toEqual(["vacante"]);
    expect(
      filtrarVacantes(filas, { ...filtros, departamento: "Inexistente" }),
    ).toEqual([]);
  });
});
