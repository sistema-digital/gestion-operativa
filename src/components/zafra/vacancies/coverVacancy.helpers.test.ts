import { describe, expect, it } from "vitest";

import type {
  ZafraDirectorioExternoItem,
  ZafraFilaProyectada,
  ZafraUbicacion,
} from "@/stores/dbequipos/zafra/zafra.types";
import {
  agruparCandidatosPorPrioridad,
  buscarCandidatosCobertura,
  crearCandidatosCobertura,
} from "./coverVacancy.helpers";

const ubicacion: ZafraUbicacion = {
  id: "ubicacion-1",
  zafra_id: "zafra-1",
  nombre: "Frente 1",
  orden: 1,
  activo: true,
};

function crearFila(
  id: string,
  cambios: Partial<ZafraFilaProyectada> = {},
): ZafraFilaProyectada {
  return {
    id,
    plazaId: `${id}-plaza`,
    personalId: `${id}-personal`,
    personaId: `${id}-persona`,
    ubicacionId: ubicacion.id,
    equipoId: `${id}-equipo`,
    nombre: id,
    numeroEmpleado: null,
    cedula: null,
    telefonos: [],
    cargoActual: "Ayudante",
    departamentoActual: "Taller",
    equipoOPuesto: "EQ-01",
    turno: 1,
    supervisor: null,
    contrato: "Permanente",
    cargoOriginal: "Ayudante",
    departamentoOriginal: "Taller",
    esVacante: false,
    sinPlaza: false,
    ...cambios,
  };
}

function crearDirectorio(
  id: string,
  cambios: Partial<ZafraDirectorioExternoItem> = {},
): ZafraDirectorioExternoItem {
  return {
    ...crearFila(id, {
      plazaId: null,
      personalId: null,
      personaId: `${id}-persona`,
      ubicacionId: null,
      equipoId: null,
      equipoOPuesto: "",
      sinPlaza: true,
    }),
    esDirectorioExterno: true,
    ...cambios,
  };
}

describe("candidatos de cobertura Z07", () => {
  it("prioriza grupos disjuntos, alfabéticos y sin tratar sin equipo como disponibilidad", () => {
    const vacante = crearFila("vacante", {
      esVacante: true,
      personaId: null,
      personalId: null,
      cargoActual: "Operador",
      departamentoActual: "Operaciones",
    });
    const candidatos = crearCandidatosCobertura(
      [
        crearFila("Zoe sin frente", { ubicacionId: null, equipoOPuesto: "" }),
        crearFila("Ana sin frente", { ubicacionId: null }),
        crearFila("Beto sin equipo", { equipoId: null, equipoOPuesto: "" }),
        crearFila("Cora cargo", {
          cargoActual: "Operador",
          departamentoActual: "Otro",
        }),
        crearFila("Diana departamento", { departamentoActual: "Operaciones" }),
        crearFila("Ernesto ocupado", { nombre: "Ernesto ocupado" }),
      ],
      [crearDirectorio("Fabián externo", { nombre: "Fabián externo" })],
    );

    const grupos = agruparCandidatosPorPrioridad(candidatos, vacante);

    expect(grupos.map((grupo) => grupo.etiqueta)).toEqual([
      "Sin frente",
      "Sin equipo",
      "Mismo cargo",
      "Mismo departamento",
    ]);
    expect(grupos[0]?.candidatos.map((candidato) => candidato.nombre)).toEqual([
      "Ana sin frente",
      "Fabián externo",
      "Zoe sin frente",
    ]);
    expect(
      grupos
        .flatMap((grupo) => grupo.candidatos)
        .map((candidato) => candidato.id),
    ).toEqual([
      "Ana sin frente",
      "Fabián externo",
      "Zoe sin frente",
      "Beto sin equipo",
      "Cora cargo",
      "Diana departamento",
    ]);
    expect(grupos.flatMap((grupo) => grupo.candidatos)).not.toContainEqual(
      expect.objectContaining({ nombre: "Ernesto ocupado" }),
    );
  });

  it("busca personal y directorio localmente y limita solo las coincidencias a 30", () => {
    const candidatos = Array.from({ length: 31 }, (_, indice) =>
      crearFila(`Persona ${String(indice + 1).padStart(2, "0")}`, {
        nombre: `Persona ${String(indice + 1).padStart(2, "0")}`,
        cedula: `ID-${indice + 1}`,
      }),
    );
    candidatos.push(
      crearDirectorio("Externa", {
        nombre: "Cora Directoria",
        cedula: "EXT-1",
      }),
    );

    expect(
      buscarCandidatosCobertura(candidatos, [ubicacion], "directoria"),
    ).toMatchObject({ total: 1, candidatos: [{ nombre: "Cora Directoria" }] });
    const busquedaLimitada = buscarCandidatosCobertura(
      candidatos,
      [ubicacion],
      "persona",
    );
    expect(busquedaLimitada.total).toBe(31);
    expect(busquedaLimitada.candidatos).toHaveLength(30);
  });
});
