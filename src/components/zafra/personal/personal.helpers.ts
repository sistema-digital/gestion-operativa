import type {
  ZafraEquipoCatalogo,
  ZafraFilaProyectada,
  ZafraUbicacion,
} from "@/stores/dbequipos/zafra/zafra.types";

export type ConsultaContrato =
  "todos" | "Permanente" | "Eventual" | "Sin definir";

export interface ConsultaFiltros {
  ubicacionId: string | null | "todos";
  departamento: string | "todos";
  turno: 1 | 2 | 3 | null | "todos";
  contrato: ConsultaContrato;
}

export interface ConsultaFiltroOpcion<T> {
  etiqueta: string;
  valor: T;
}

export interface ConsultaUbicacion {
  id: string;
  nombre: string;
}

export interface ResultadoBusquedaFila {
  tipo: "fila";
  fila: ZafraFilaProyectada;
}

export interface ResultadoBusquedaEquipo {
  tipo: "equipo";
  equipo: ZafraEquipoCatalogo;
}

export type ResultadoBusquedaGlobal =
  ResultadoBusquedaFila | ResultadoBusquedaEquipo;

export const filtrosConsultaIniciales: ConsultaFiltros = {
  ubicacionId: "todos",
  departamento: "todos",
  turno: "todos",
  contrato: "todos",
};

export function normalizarBusqueda(valor: string): string {
  return valor
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase()
    .trim();
}

export function crearOpcionesUbicacion(
  ubicaciones: readonly ZafraUbicacion[],
  filas: readonly ZafraFilaProyectada[],
): ConsultaFiltroOpcion<string | null | "todos">[] {
  const opciones: ConsultaFiltroOpcion<string | null | "todos">[] =
    ubicaciones.map((ubicacion) => ({
      etiqueta: ubicacion.nombre,
      valor: ubicacion.id,
    }));

  if (filas.some((fila) => fila.ubicacionId === null)) {
    opciones.push({ etiqueta: "Sin frente", valor: null });
  }

  return [{ etiqueta: "Todas las ubicaciones", valor: "todos" }, ...opciones];
}

export function crearOpcionesDepartamento(
  departamentos: readonly string[],
): ConsultaFiltroOpcion<string>[] {
  return [
    { etiqueta: "Todos los departamentos", valor: "todos" },
    ...departamentos.map((departamento) => ({
      etiqueta: departamento,
      valor: departamento,
    })),
  ];
}

export const opcionesTurno: ConsultaFiltroOpcion<1 | 2 | 3 | null | "todos">[] =
  [
    { etiqueta: "Todos los turnos", valor: "todos" },
    { etiqueta: "Turno 1", valor: 1 },
    { etiqueta: "Turno 2", valor: 2 },
    { etiqueta: "Turno 3", valor: 3 },
    { etiqueta: "Sin turno", valor: null },
  ];

export const opcionesContrato: ConsultaFiltroOpcion<ConsultaContrato>[] = [
  { etiqueta: "Todos los contratos", valor: "todos" },
  { etiqueta: "Permanente", valor: "Permanente" },
  { etiqueta: "Eventual", valor: "Eventual" },
  { etiqueta: "Sin definir", valor: "Sin definir" },
];

function coincideFiltros(
  fila: ZafraFilaProyectada,
  filtros: ConsultaFiltros,
): boolean {
  const contrato = fila.contrato ?? "Sin definir";

  return (
    (filtros.ubicacionId === "todos" ||
      fila.ubicacionId === filtros.ubicacionId) &&
    (filtros.departamento === "todos" ||
      fila.departamentoActual === filtros.departamento) &&
    (filtros.turno === "todos" || fila.turno === filtros.turno) &&
    (filtros.contrato === "todos" || contrato === filtros.contrato)
  );
}

function ordenarFilas(
  primera: ZafraFilaProyectada,
  segunda: ZafraFilaProyectada,
): number {
  return (
    primera.nombre.localeCompare(segunda.nombre, "es", {
      sensitivity: "base",
    }) || primera.id.localeCompare(segunda.id)
  );
}

export function filtrarPersonal(
  filas: readonly ZafraFilaProyectada[],
  filtros: ConsultaFiltros,
): ZafraFilaProyectada[] {
  return filas
    .filter((fila) => !fila.esVacante && coincideFiltros(fila, filtros))
    .sort(ordenarFilas);
}

export function filtrarVacantes(
  filas: readonly ZafraFilaProyectada[],
  filtros: ConsultaFiltros,
): ZafraFilaProyectada[] {
  return filas
    .filter((fila) => fila.esVacante && coincideFiltros(fila, filtros))
    .sort((primera, segunda) =>
      primera.cargoActual.localeCompare(segunda.cargoActual, "es", {
        sensitivity: "base",
      }),
    );
}

function textoBusquedaFila(
  fila: ZafraFilaProyectada,
  ubicaciones: readonly ConsultaUbicacion[],
): string {
  return normalizarBusqueda(
    [
      fila.nombre,
      fila.numeroEmpleado ?? "",
      fila.cedula ?? "",
      ...fila.telefonos,
      fila.equipoOPuesto,
      fila.cargoActual,
      fila.departamentoActual,
      nombreUbicacion(fila.ubicacionId, ubicaciones),
      fila.supervisor ?? "",
      fila.turno === null ? "Sin turno" : `Turno ${fila.turno}`,
    ].join(" "),
  );
}

function puntajeBusqueda(fila: ZafraFilaProyectada, consulta: string): number {
  const nombre = normalizarBusqueda(fila.nombre);
  const empleado = normalizarBusqueda(fila.numeroEmpleado ?? "");
  const equipo = normalizarBusqueda(fila.equipoOPuesto);

  if (nombre === consulta || empleado === consulta || equipo === consulta) {
    return 0;
  }

  return nombre.startsWith(consulta) ? 1 : 2;
}

export function buscarGlobalmente(
  filas: readonly ZafraFilaProyectada[],
  equiposSinPlaza: readonly ZafraEquipoCatalogo[],
  ubicaciones: readonly ConsultaUbicacion[],
  consulta: string,
): ResultadoBusquedaGlobal[] {
  const consultaNormalizada = normalizarBusqueda(consulta);
  if (!consultaNormalizada) {
    return [];
  }

  const terminos = consultaNormalizada.split(/\s+/);
  const filasCoincidentes = filas
    .filter((fila) => {
      const texto = textoBusquedaFila(fila, ubicaciones);
      return terminos.every((termino) => texto.includes(termino));
    })
    .sort(
      (primera, segunda) =>
        puntajeBusqueda(primera, consultaNormalizada) -
          puntajeBusqueda(segunda, consultaNormalizada) ||
        Number(primera.esVacante) - Number(segunda.esVacante) ||
        ordenarFilas(primera, segunda),
    )
    .map((fila): ResultadoBusquedaFila => ({ tipo: "fila", fila }));
  const equiposCoincidentes = equiposSinPlaza
    .filter((equipo) =>
      terminos.every((termino) =>
        normalizarBusqueda(
          [
            equipo.codigo,
            equipo.descripcion ?? "",
            nombreUbicacion(equipo.ubicacionId, ubicaciones),
          ].join(" "),
        ).includes(termino),
      ),
    )
    .sort((primero, segundo) => primero.codigo.localeCompare(segundo.codigo))
    .map((equipo): ResultadoBusquedaEquipo => ({ tipo: "equipo", equipo }));

  return [...filasCoincidentes, ...equiposCoincidentes];
}

export function nombreUbicacion(
  ubicacionId: string | null,
  ubicaciones: readonly ConsultaUbicacion[],
): string {
  return (
    ubicaciones.find((ubicacion) => ubicacion.id === ubicacionId)?.nombre ??
    "Sin frente"
  );
}

export function etiquetaTurno(turno: 1 | 2 | 3 | null): string {
  return turno === null ? "Sin turno" : `Turno ${turno}`;
}
