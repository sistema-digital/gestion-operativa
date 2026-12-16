import type {
  ZafraEquipoCatalogo,
  ZafraFilaProyectada,
  ZafraUbicacion,
} from "@/stores/dbequipos/zafra/zafra.types";

export type DistribucionMostrar = "todos" | "personal" | "vacantes";
export type DistribucionOrganizacion =
  "clasica" | "departamento" | "consolidada";

export interface DistribucionFiltros {
  ubicacionIds: Array<string | null>;
  departamentos: string[];
  turnos: Array<1 | 2 | 3 | null>;
  mostrar: DistribucionMostrar;
}

export interface DistribucionUbicacionOpcion {
  id: string | null;
  nombre: string;
}

export interface DistribucionEquipoMatriz {
  clave: string;
  nombre: string;
  filasPorCargo: DistribucionCargoMatriz[];
  sinPlazas: boolean;
}

export interface DistribucionCargoMatriz {
  clave: string;
  nombre: string;
  filasPorTurno: Record<string, ZafraFilaProyectada[]>;
}

export interface DistribucionGrupoMatriz {
  clave: string;
  nombre: string | null;
  equipos: DistribucionEquipoMatriz[];
}

export interface DistribucionBloqueMatriz {
  ubicacionId: string | null;
  ubicacionNombre: string;
  grupos: DistribucionGrupoMatriz[];
}

export interface DistribucionMatriz {
  bloques: DistribucionBloqueMatriz[];
  turnos: Array<1 | 2 | 3 | null>;
}

export const filtrosDistribucionIniciales: DistribucionFiltros = {
  ubicacionIds: [],
  departamentos: [],
  turnos: [],
  mostrar: "todos",
};

function normalizarTexto(valor: string): string {
  return valor.trim().toLocaleUpperCase();
}

function compararTexto(primero: string, segundo: string): number {
  return primero.localeCompare(segundo, "es", { sensitivity: "base" });
}

function claveTurno(turno: 1 | 2 | 3 | null): string {
  return turno === null ? "sin-turno" : `turno-${turno}`;
}

function obtenerNombreUbicacion(
  ubicacionId: string | null,
  ubicaciones: readonly DistribucionUbicacionOpcion[],
): string {
  return (
    ubicaciones.find((ubicacion) => ubicacion.id === ubicacionId)?.nombre ??
    "Sin frente"
  );
}

function esFilaVisible(
  fila: ZafraFilaProyectada,
  filtros: DistribucionFiltros,
): boolean {
  if (
    filtros.ubicacionIds.length > 0 &&
    !filtros.ubicacionIds.includes(fila.ubicacionId)
  ) {
    return false;
  }
  if (
    filtros.departamentos.length > 0 &&
    !filtros.departamentos.includes(fila.departamentoActual)
  ) {
    return false;
  }
  if (filtros.turnos.length > 0 && !filtros.turnos.includes(fila.turno)) {
    return false;
  }
  if (filtros.mostrar === "personal" && fila.esVacante) {
    return false;
  }
  if (filtros.mostrar === "vacantes" && !fila.esVacante) {
    return false;
  }

  return true;
}

function claveEquipo(fila: ZafraFilaProyectada): string {
  if (fila.equipoId) {
    return `equipo:${fila.equipoId}`;
  }
  if (fila.equipoOPuesto) {
    return `puesto:${normalizarTexto(fila.equipoOPuesto)}`;
  }

  return "sin-equipo";
}

function nombreEquipo(fila: ZafraFilaProyectada): string {
  return fila.equipoOPuesto || "Sin equipo";
}

function ordenarFilas(filas: ZafraFilaProyectada[]): ZafraFilaProyectada[] {
  return [...filas].sort(
    (primero, segundo) =>
      Number(primero.esVacante) - Number(segundo.esVacante) ||
      compararTexto(primero.nombre, segundo.nombre) ||
      primero.id.localeCompare(segundo.id),
  );
}

function crearCargos(filas: ZafraFilaProyectada[]): DistribucionCargoMatriz[] {
  const filasPorCargo = new Map<string, ZafraFilaProyectada[]>();

  for (const fila of filas) {
    const clave = normalizarTexto(fila.cargoActual) || "SIN CARGO";
    const existentes = filasPorCargo.get(clave) ?? [];
    existentes.push(fila);
    filasPorCargo.set(clave, existentes);
  }

  return [...filasPorCargo.entries()]
    .sort(([primerNombre], [segundoNombre]) =>
      compararTexto(primerNombre, segundoNombre),
    )
    .map(([clave, filasCargo]) => {
      const filasPorTurno: Record<string, ZafraFilaProyectada[]> = {};
      for (const fila of filasCargo) {
        const turno = claveTurno(fila.turno);
        filasPorTurno[turno] = ordenarFilas([
          ...(filasPorTurno[turno] ?? []),
          fila,
        ]);
      }

      return {
        clave,
        nombre: filasCargo[0]?.cargoActual || "Sin cargo",
        filasPorTurno,
      };
    });
}

function crearEquipos(
  filas: ZafraFilaProyectada[],
  equiposSinPlazas: readonly ZafraEquipoCatalogo[],
): DistribucionEquipoMatriz[] {
  const filasPorEquipo = new Map<string, ZafraFilaProyectada[]>();
  for (const fila of filas) {
    const clave = claveEquipo(fila);
    const existentes = filasPorEquipo.get(clave) ?? [];
    existentes.push(fila);
    filasPorEquipo.set(clave, existentes);
  }

  const equipos = [...filasPorEquipo.entries()].map(([clave, filasEquipo]) => ({
    clave,
    nombre: nombreEquipo(filasEquipo[0]),
    filasPorCargo: crearCargos(filasEquipo),
    sinPlazas: false,
  }));

  for (const equipo of equiposSinPlazas) {
    equipos.push({
      clave: `equipo:${equipo.id}`,
      nombre: equipo.codigo,
      filasPorCargo: [],
      sinPlazas: true,
    });
  }

  return equipos.sort(
    (primero, segundo) =>
      (primero.nombre === "Sin equipo" ? 1 : 0) -
        (segundo.nombre === "Sin equipo" ? 1 : 0) ||
      compararTexto(primero.nombre, segundo.nombre),
  );
}

function equiposSinPlazaVisibles(
  equipos: readonly ZafraEquipoCatalogo[],
  ubicacionId: string | null,
  filtros: DistribucionFiltros,
): ZafraEquipoCatalogo[] {
  const hayFiltroRestrictivo =
    filtros.departamentos.length > 0 ||
    filtros.turnos.length > 0 ||
    filtros.mostrar !== "todos";
  if (hayFiltroRestrictivo) {
    return [];
  }

  return equipos.filter((equipo) => equipo.ubicacionId === ubicacionId);
}

function crearGrupos(
  filas: ZafraFilaProyectada[],
  equiposSinPlazas: readonly ZafraEquipoCatalogo[],
  organizacion: DistribucionOrganizacion,
): DistribucionGrupoMatriz[] {
  if (organizacion !== "departamento") {
    return [
      {
        clave: "matriz",
        nombre: null,
        equipos: crearEquipos(filas, equiposSinPlazas),
      },
    ];
  }

  const filasPorDepartamento = new Map<string, ZafraFilaProyectada[]>();
  for (const fila of filas) {
    const nombre = fila.departamentoActual || "Sin departamento";
    const existentes = filasPorDepartamento.get(nombre) ?? [];
    existentes.push(fila);
    filasPorDepartamento.set(nombre, existentes);
  }

  const grupos = [...filasPorDepartamento.entries()]
    .sort(([primerNombre], [segundoNombre]) =>
      compararTexto(primerNombre, segundoNombre),
    )
    .map(([nombre, filasDepartamento]) => ({
      clave: `departamento:${normalizarTexto(nombre)}`,
      nombre,
      equipos: crearEquipos(filasDepartamento, []),
    }));

  if (equiposSinPlazas.length > 0) {
    grupos.push({
      clave: "equipos-sin-plazas",
      nombre: "Equipos sin plazas",
      equipos: crearEquipos([], equiposSinPlazas),
    });
  }

  return grupos;
}

export function crearOpcionesUbicacion(
  ubicaciones: readonly ZafraUbicacion[],
  filas: readonly ZafraFilaProyectada[],
): DistribucionUbicacionOpcion[] {
  const opciones: DistribucionUbicacionOpcion[] = ubicaciones.map(
    (ubicacion) => ({ id: ubicacion.id, nombre: ubicacion.nombre }),
  );
  if (filas.some((fila) => fila.ubicacionId === null)) {
    opciones.push({ id: null, nombre: "Sin frente" });
  }

  return opciones;
}

export function crearFiltrosInicialesDistribucion(
  ubicaciones: readonly DistribucionUbicacionOpcion[],
): DistribucionFiltros {
  const frenteUno = ubicaciones.find(
    (ubicacion) => normalizarTexto(ubicacion.nombre) === "FRENTE 1",
  );

  return {
    ...filtrosDistribucionIniciales,
    ubicacionIds: frenteUno ? [frenteUno.id] : [],
  };
}

export function filtrarFilasDistribucion(
  filas: readonly ZafraFilaProyectada[],
  filtros: DistribucionFiltros,
): ZafraFilaProyectada[] {
  return filas.filter((fila) => esFilaVisible(fila, filtros));
}

export function crearMatrizDistribucion(
  filas: readonly ZafraFilaProyectada[],
  ubicaciones: readonly DistribucionUbicacionOpcion[],
  equiposIncorporadosSinPlaza: readonly ZafraEquipoCatalogo[],
  filtros: DistribucionFiltros,
  organizacion: DistribucionOrganizacion,
): DistribucionMatriz {
  const filasFiltradas = filtrarFilasDistribucion(filas, filtros);
  const ubicacionesVisibles =
    filtros.ubicacionIds.length > 0
      ? ubicaciones.filter((ubicacion) =>
          filtros.ubicacionIds.includes(ubicacion.id),
        )
      : ubicaciones;
  const turnos =
    filtros.turnos.length > 0
      ? [...filtros.turnos].sort((primero, segundo) => {
          if (primero === null) return 1;
          if (segundo === null) return -1;
          return primero - segundo;
        })
      : ([1, 2, 3, null] as Array<1 | 2 | 3 | null>).filter(
          (turno) =>
            turno !== null ||
            filasFiltradas.some((fila) => fila.turno === null),
        );

  return {
    turnos,
    bloques: ubicacionesVisibles.map((ubicacion) => {
      const filasUbicacion = filasFiltradas.filter(
        (fila) => fila.ubicacionId === ubicacion.id,
      );
      const sinPlazas = equiposSinPlazaVisibles(
        equiposIncorporadosSinPlaza,
        ubicacion.id,
        filtros,
      );

      return {
        ubicacionId: ubicacion.id,
        ubicacionNombre: obtenerNombreUbicacion(ubicacion.id, ubicaciones),
        grupos: crearGrupos(filasUbicacion, sinPlazas, organizacion),
      };
    }),
  };
}
