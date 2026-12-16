import { describe, expect, it } from "vitest";

import type {
  ZafraEquipoCatalogo,
  ZafraFilaProyectada,
} from "@/stores/dbequipos/zafra/zafra.types";
import {
  crearFiltrosInicialesDistribucion,
  crearMatrizDistribucion,
  filtrarFilasDistribucion,
  type DistribucionFiltros,
  type DistribucionUbicacionOpcion,
} from "./distribution.helpers";

const ubicaciones: DistribucionUbicacionOpcion[] = [
  { id: "ubicacion-1", nombre: "Frente 1" },
  { id: "ubicacion-2", nombre: "Frente 2" },
];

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
    numeroEmpleado: null,
    cedula: null,
    telefonos: [],
    cargoActual: "Operador",
    departamentoActual: "Operaciones",
    equipoOPuesto: "EQ-01",
    turno: 1,
    supervisor: null,
    contrato: null,
    cargoOriginal: "Operador",
    departamentoOriginal: "Operaciones",
    esVacante: false,
    sinPlaza: false,
    ...cambios,
  };
}

const equipoSinPlazas: ZafraEquipoCatalogo = {
  id: "equipo-sin-plazas",
  codigo: "EQ-02",
  descripcion: null,
  ubicacionId: "ubicacion-1",
  activo: true,
};

describe("selectores de distribución Z05", () => {
  it("selecciona Frente 1 por defecto cuando está disponible", () => {
    expect(crearFiltrosInicialesDistribucion(ubicaciones)).toMatchObject({
      ubicacionIds: ["ubicacion-1"],
      departamentos: [],
      turnos: [],
      mostrar: "todos",
    });
  });

  it("aplica OR dentro de cada filtro y AND entre filtros", () => {
    const filas = [
      crearFila("ana", { nombre: "Ana Ficticia", turno: 1 }),
      crearFila("beto", {
        nombre: "Beto Ficticio",
        ubicacionId: "ubicacion-2",
        turno: 2,
      }),
      crearFila("cora", {
        nombre: "Cora Ficticia",
        departamentoActual: "Mantenimiento",
        esVacante: true,
        personalId: null,
        personaId: null,
      }),
    ];
    const filtros: DistribucionFiltros = {
      ubicacionIds: ["ubicacion-1", "ubicacion-2"],
      departamentos: ["Operaciones"],
      turnos: [1, 2],
      mostrar: "todos",
    };

    expect(
      filtrarFilasDistribucion(filas, filtros).map((fila) => fila.id),
    ).toEqual(["ana", "beto"]);
    expect(
      filtrarFilasDistribucion(filas, { ...filtros, mostrar: "vacantes" }),
    ).toEqual([]);
  });

  it("ordena personal antes de vacantes y conserva equipos sin plazas solo sin filtros restrictivos", () => {
    const filas = [
      crearFila("vacante", {
        nombre: "Vacante",
        esVacante: true,
        personalId: null,
        personaId: null,
      }),
      crearFila("beto", { nombre: "Beto Ficticio" }),
      crearFila("ana", { nombre: "Ana Ficticia" }),
    ];
    const filtros: DistribucionFiltros = {
      ubicacionIds: ["ubicacion-1"],
      departamentos: [],
      turnos: [],
      mostrar: "todos",
    };

    const matriz = crearMatrizDistribucion(
      filas,
      ubicaciones,
      [equipoSinPlazas],
      filtros,
      "clasica",
    );
    const equipo = matriz.bloques[0]?.grupos[0]?.equipos[0];
    const nombres = equipo?.filasPorCargo[0]?.filasPorTurno["turno-1"].map(
      (fila) => fila.nombre,
    );

    expect(nombres).toEqual(["Ana Ficticia", "Beto Ficticio", "Vacante"]);
    const equipos = matriz.bloques[0]?.grupos[0]?.equipos ?? [];
    expect(equipos[equipos.length - 1]?.nombre).toBe("EQ-02");
    expect(
      crearMatrizDistribucion(
        filas,
        ubicaciones,
        [equipoSinPlazas],
        { ...filtros, mostrar: "personal" },
        "clasica",
      ).bloques[0]?.grupos[0]?.equipos.map((item) => item.nombre),
    ).not.toContain("EQ-02");
  });

  it("agrupa por departamento y conserva el turno sin turno cuando una fila lo requiere", () => {
    const matriz = crearMatrizDistribucion(
      [
        crearFila("ana", { departamentoActual: "Operaciones", turno: 1 }),
        crearFila("beto", { departamentoActual: "Taller", turno: null }),
      ],
      ubicaciones,
      [],
      {
        ubicacionIds: ["ubicacion-1"],
        departamentos: [],
        turnos: [],
        mostrar: "todos",
      },
      "departamento",
    );

    expect(matriz.turnos).toEqual([1, 2, 3, null]);
    expect(matriz.bloques[0]?.grupos.map((grupo) => grupo.nombre)).toEqual([
      "Operaciones",
      "Taller",
    ]);
  });
});
