import {
  normalizarBusqueda,
  nombreUbicacion,
} from "@/components/zafra/personal/personal.helpers";
import type {
  ZafraDirectorioExternoItem,
  ZafraFilaProyectada,
  ZafraUbicacion,
} from "@/stores/dbequipos/zafra/zafra.types";

export type CandidatoCobertura =
  ZafraDirectorioExternoItem | ZafraFilaProyectada;

export interface GrupoPrioridadCobertura {
  etiqueta: string;
  candidatos: CandidatoCobertura[];
}

export interface ResultadoBusquedaCobertura {
  candidatos: CandidatoCobertura[];
  total: number;
}

const etiquetasPrioridad = [
  "Sin frente",
  "Sin equipo",
  "Mismo cargo",
  "Mismo departamento",
] as const;

function compararCandidatos(
  primero: CandidatoCobertura,
  segundo: CandidatoCobertura,
): number {
  return (
    primero.nombre.localeCompare(segundo.nombre, "es", {
      sensitivity: "base",
    }) || primero.id.localeCompare(segundo.id)
  );
}

function prioridadDeCandidato(
  candidato: CandidatoCobertura,
  vacante: ZafraFilaProyectada,
): number {
  if (candidato.ubicacionId === null) return 0;
  if (!candidato.equipoOPuesto.trim()) return 1;
  if (
    vacante.cargoActual &&
    normalizarBusqueda(candidato.cargoActual) ===
      normalizarBusqueda(vacante.cargoActual)
  ) {
    return 2;
  }
  if (
    vacante.departamentoActual &&
    normalizarBusqueda(candidato.departamentoActual) ===
      normalizarBusqueda(vacante.departamentoActual)
  ) {
    return 3;
  }

  return 4;
}

export function esDirectorioExterno(
  candidato: CandidatoCobertura,
): candidato is ZafraDirectorioExternoItem {
  return "esDirectorioExterno" in candidato;
}

export function crearCandidatosCobertura(
  filas: readonly ZafraFilaProyectada[],
  directorioExterno: readonly ZafraDirectorioExternoItem[],
): CandidatoCobertura[] {
  return [
    ...filas.filter((fila) => !fila.esVacante && fila.personaId !== null),
    ...directorioExterno,
  ].sort(compararCandidatos);
}

export function agruparCandidatosPorPrioridad(
  candidatos: readonly CandidatoCobertura[],
  vacante: ZafraFilaProyectada,
): GrupoPrioridadCobertura[] {
  return etiquetasPrioridad
    .map((etiqueta, prioridad) => ({
      etiqueta,
      candidatos: candidatos
        .filter(
          (candidato) => prioridadDeCandidato(candidato, vacante) === prioridad,
        )
        .sort(compararCandidatos),
    }))
    .filter((grupo) => grupo.candidatos.length > 0);
}

export function buscarCandidatosCobertura(
  candidatos: readonly CandidatoCobertura[],
  ubicaciones: readonly ZafraUbicacion[],
  consulta: string,
): ResultadoBusquedaCobertura {
  const terminos = normalizarBusqueda(consulta).split(/\s+/).filter(Boolean);
  if (terminos.length === 0) {
    return { candidatos: [], total: 0 };
  }

  const coincidencias = candidatos
    .filter((candidato) => {
      const texto = normalizarBusqueda(
        [
          candidato.nombre,
          candidato.numeroEmpleado ?? "",
          candidato.cedula ?? "",
          ...candidato.telefonos,
          nombreUbicacion(candidato.ubicacionId, ubicaciones),
          candidato.cargoActual,
          candidato.departamentoActual,
        ].join(" "),
      );

      return terminos.every((termino) => texto.includes(termino));
    })
    .sort(compararCandidatos);

  return {
    candidatos: coincidencias.slice(0, 30),
    total: coincidencias.length,
  };
}
