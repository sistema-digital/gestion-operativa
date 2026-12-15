import type {
  ZafraCargo,
  ZafraContextoCompleto,
  ZafraDirectorioExternoItem,
  ZafraEquipo,
  ZafraEquipoCatalogo,
  ZafraFilaProyectada,
  ZafraIndicadoresGlobales,
  ZafraMovimientoHistorial,
  ZafraPersona,
  ZafraPersonal,
  ZafraPlaza,
  ZafraReferenciaInvalida,
  ZafraUbicacion,
} from "./zafra.types";

export const ZAFRA_UBICACION_VIRTUAL_NOMBRE = "Sin frente";

export interface ZafraRegistrosPorId {
  cargos: Record<string, ZafraCargo>;
  equipos: Record<string, ZafraEquipo>;
  movimientos: Record<string, ZafraMovimientoHistorial>;
  personas: Record<string, ZafraPersona>;
  personal: Record<string, ZafraPersonal>;
  plazas: Record<string, ZafraPlaza>;
  ubicaciones: Record<string, ZafraUbicacion>;
}

export interface ZafraContextoProyectado {
  cargosActivos: ZafraCargo[];
  departamentos: string[];
  directorioExterno: ZafraDirectorioExternoItem[];
  equiposDisponiblesORetirados: ZafraEquipoCatalogo[];
  equiposIncorporadosSinPlaza: ZafraEquipoCatalogo[];
  filasMatriz: ZafraFilaProyectada[];
  historial: ZafraMovimientoHistorial[];
  indicadores: ZafraIndicadoresGlobales;
  personalSinPlaza: ZafraFilaProyectada[];
  referenciasInvalidas: ZafraReferenciaInvalida[];
  ubicacionesActivas: ZafraUbicacion[];
  vacantes: ZafraFilaProyectada[];
}

export function indexarZafraPorId<T extends { id: string }>(
  filas: T[],
): Record<string, T> {
  return filas.reduce<Record<string, T>>((indice, fila) => {
    indice[fila.id] = fila;
    return indice;
  }, {});
}

function ordenarPorNombre<T extends { id: string; nombre: string }>(
  filas: T[],
): T[] {
  return [...filas].sort(
    (primero, segundo) =>
      primero.nombre.localeCompare(segundo.nombre) ||
      primero.id.localeCompare(segundo.id),
  );
}

function ordenarEquipos(filas: ZafraEquipoCatalogo[]): ZafraEquipoCatalogo[] {
  return [...filas].sort(
    (primero, segundo) =>
      primero.codigo.localeCompare(segundo.codigo) ||
      primero.id.localeCompare(segundo.id),
  );
}

function crearRegistroReferenciasInvalidas(): {
  agregar: (referencia: ZafraReferenciaInvalida) => void;
  referencias: ZafraReferenciaInvalida[];
} {
  const claves = new Set<string>();
  const referencias: ZafraReferenciaInvalida[] = [];

  return {
    agregar(referencia): void {
      const clave = `${referencia.origen}:${referencia.origenId}:${referencia.campo}:${referencia.referenciaId}`;
      if (claves.has(clave)) {
        return;
      }

      claves.add(clave);
      referencias.push(referencia);
    },
    referencias,
  };
}

function crearFilaPlaza(
  plaza: ZafraPlaza,
  registros: ZafraRegistrosPorId,
  agregarReferenciaInvalida: (referencia: ZafraReferenciaInvalida) => void,
): ZafraFilaProyectada | null {
  const cargo = registros.cargos[plaza.cargo_id];
  if (!cargo) {
    agregarReferenciaInvalida({
      origen: "plaza",
      origenId: plaza.id,
      campo: "cargo_id",
      referenciaId: plaza.cargo_id,
    });
  }

  const ubicacion = plaza.ubicacion_id
    ? registros.ubicaciones[plaza.ubicacion_id]
    : null;
  if (plaza.ubicacion_id && !ubicacion) {
    agregarReferenciaInvalida({
      origen: "plaza",
      origenId: plaza.id,
      campo: "ubicacion_id",
      referenciaId: plaza.ubicacion_id,
    });
  }

  const equipo = plaza.equipo_id ? registros.equipos[plaza.equipo_id] : null;
  if (plaza.equipo_id && !equipo) {
    agregarReferenciaInvalida({
      origen: "plaza",
      origenId: plaza.id,
      campo: "equipo_id",
      referenciaId: plaza.equipo_id,
    });
  }

  const ubicacionId = ubicacion ? ubicacion.id : null;
  const valoresBase = {
    plazaId: plaza.id,
    ubicacionId,
    equipoId: equipo ? equipo.id : null,
    cargoActual: cargo?.nombre ?? "",
    departamentoActual: plaza.departamento ?? "",
    equipoOPuesto: equipo?.codigo ?? plaza.puesto ?? "",
    turno: plaza.turno,
    supervisor: plaza.supervisor,
  };

  if (!plaza.personal_id) {
    return {
      id: plaza.id,
      ...valoresBase,
      personalId: null,
      personaId: null,
      nombre: "Vacante",
      numeroEmpleado: null,
      cedula: null,
      telefonos: [],
      contrato: plaza.contrato_previsto,
      cargoOriginal: "",
      departamentoOriginal: null,
      esVacante: true,
      sinPlaza: false,
    };
  }

  const personal = registros.personal[plaza.personal_id];
  if (!personal) {
    agregarReferenciaInvalida({
      origen: "plaza",
      origenId: plaza.id,
      campo: "personal_id",
      referenciaId: plaza.personal_id,
    });
    return null;
  }

  const persona = registros.personas[personal.persona_id];
  if (!persona) {
    agregarReferenciaInvalida({
      origen: "personal",
      origenId: personal.id,
      campo: "persona_id",
      referenciaId: personal.persona_id,
    });
    return null;
  }

  if (!personal.activo || !persona.activo) {
    return null;
  }

  const cargoOriginal = personal.cargo_original_id
    ? registros.cargos[personal.cargo_original_id]
    : null;
  if (personal.cargo_original_id && !cargoOriginal) {
    agregarReferenciaInvalida({
      origen: "personal",
      origenId: personal.id,
      campo: "cargo_id",
      referenciaId: personal.cargo_original_id,
    });
  }

  return {
    id: plaza.id,
    ...valoresBase,
    personalId: personal.id,
    personaId: persona.id,
    nombre: persona.nombre,
    numeroEmpleado: persona.numero_empleado,
    cedula: persona.cedula,
    telefonos: [...persona.telefonos],
    contrato: personal.tipo_contrato,
    cargoOriginal: cargoOriginal?.nombre ?? "",
    departamentoOriginal: personal.departamento_original,
    esVacante: false,
    sinPlaza: false,
  };
}

function crearFilaSinPlaza(
  personal: ZafraPersonal,
  persona: ZafraPersona,
  registros: ZafraRegistrosPorId,
  agregarReferenciaInvalida: (referencia: ZafraReferenciaInvalida) => void,
): ZafraFilaProyectada {
  const cargoId = personal.cargo_sin_plaza_id ?? personal.cargo_original_id;
  const cargo = cargoId ? registros.cargos[cargoId] : null;
  if (cargoId && !cargo) {
    agregarReferenciaInvalida({
      origen: "personal",
      origenId: personal.id,
      campo: "cargo_id",
      referenciaId: cargoId,
    });
  }

  const ubicacion = personal.ubicacion_sin_plaza_id
    ? registros.ubicaciones[personal.ubicacion_sin_plaza_id]
    : null;
  if (personal.ubicacion_sin_plaza_id && !ubicacion) {
    agregarReferenciaInvalida({
      origen: "personal",
      origenId: personal.id,
      campo: "ubicacion_id",
      referenciaId: personal.ubicacion_sin_plaza_id,
    });
  }

  const cargoOriginal = personal.cargo_original_id
    ? registros.cargos[personal.cargo_original_id]
    : null;

  return {
    id: personal.id,
    plazaId: null,
    personalId: personal.id,
    personaId: persona.id,
    ubicacionId: ubicacion?.id ?? null,
    equipoId: null,
    nombre: persona.nombre,
    numeroEmpleado: persona.numero_empleado,
    cedula: persona.cedula,
    telefonos: [...persona.telefonos],
    cargoActual: cargo?.nombre ?? "",
    departamentoActual:
      personal.departamento_sin_plaza ?? personal.departamento_original ?? "",
    equipoOPuesto: "",
    turno: personal.turno_sin_plaza,
    supervisor: personal.supervisor_sin_plaza,
    contrato: personal.tipo_contrato,
    cargoOriginal: cargoOriginal?.nombre ?? "",
    departamentoOriginal: personal.departamento_original,
    esVacante: false,
    sinPlaza: true,
  };
}

function crearDirectorioExterno(
  persona: ZafraPersona,
): ZafraDirectorioExternoItem {
  return {
    id: persona.id,
    plazaId: null,
    personalId: null,
    personaId: persona.id,
    ubicacionId: null,
    equipoId: null,
    nombre: persona.nombre,
    numeroEmpleado: persona.numero_empleado,
    cedula: persona.cedula,
    telefonos: [...persona.telefonos],
    cargoActual: "",
    departamentoActual: "",
    equipoOPuesto: "",
    turno: null,
    supervisor: null,
    contrato: null,
    cargoOriginal: "",
    departamentoOriginal: null,
    esVacante: false,
    sinPlaza: true,
    esDirectorioExterno: true,
  };
}

function mapearEquipo(equipo: ZafraEquipo): ZafraEquipoCatalogo {
  return {
    id: equipo.id,
    codigo: equipo.codigo,
    descripcion: equipo.descripcion,
    ubicacionId: equipo.ubicacion_id,
    activo: equipo.activo,
  };
}

export function proyectarContextoZafra(
  contexto: ZafraContextoCompleto,
  registros: ZafraRegistrosPorId,
): ZafraContextoProyectado {
  const referencias = crearRegistroReferenciasInvalidas();
  const personalTemporada = Object.values(registros.personal).filter(
    (personal) => personal.zafra_id === contexto.zafra.id,
  );
  const plazasActivas = Object.values(registros.plazas).filter(
    (plaza) => plaza.zafra_id === contexto.zafra.id && plaza.activo,
  );
  const filasMatriz = plazasActivas
    .map((plaza) => crearFilaPlaza(plaza, registros, referencias.agregar))
    .filter((fila): fila is ZafraFilaProyectada => fila !== null);
  const personalConPlaza = new Set(
    filasMatriz.flatMap((fila) => (fila.personalId ? [fila.personalId] : [])),
  );
  const personalSinPlaza = personalTemporada
    .filter(
      (personal) =>
        personal.activo &&
        !personalConPlaza.has(personal.id) &&
        Boolean(registros.personas[personal.persona_id]?.activo),
    )
    .map((personal) =>
      crearFilaSinPlaza(
        personal,
        registros.personas[personal.persona_id],
        registros,
        referencias.agregar,
      ),
    );
  const personaIdsDeTemporada = new Set(
    personalTemporada.map((personal) => personal.persona_id),
  );
  const directorioExterno = ordenarPorNombre(
    Object.values(registros.personas)
      .filter(
        (persona) => persona.activo && !personaIdsDeTemporada.has(persona.id),
      )
      .map(crearDirectorioExterno),
  );
  const filas = [...filasMatriz, ...personalSinPlaza];
  const equiposTemporada = Object.values(registros.equipos).filter(
    (equipo) => equipo.zafra_id === contexto.zafra.id,
  );
  const equiposConPlazaActiva = new Set(
    plazasActivas.flatMap((plaza) =>
      plaza.equipo_id ? [plaza.equipo_id] : [],
    ),
  );
  const equiposDisponiblesORetirados = ordenarEquipos(
    equiposTemporada
      .filter((equipo) => !equipo.activo || equipo.ubicacion_id === null)
      .map(mapearEquipo),
  );
  const equiposIncorporadosSinPlaza = ordenarEquipos(
    equiposTemporada
      .filter(
        (equipo) =>
          equipo.activo &&
          equipo.ubicacion_id !== null &&
          !equiposConPlazaActiva.has(equipo.id),
      )
      .map(mapearEquipo),
  );
  const departamentos = Array.from(
    new Set(
      [
        ...contexto.departamentos,
        ...filas.map((fila) => fila.departamentoActual),
      ].filter((departamento) => departamento.length > 0),
    ),
  ).sort((primero, segundo) => primero.localeCompare(segundo));
  const historial = Object.values(registros.movimientos).sort(
    (primero, segundo) => segundo.revision - primero.revision,
  );
  const personalRegistrado = personalTemporada.filter(
    (personal) =>
      personal.activo &&
      Boolean(registros.personas[personal.persona_id]?.activo),
  ).length;

  return {
    cargosActivos: ordenarPorNombre(
      Object.values(registros.cargos).filter((cargo) => cargo.activo),
    ),
    departamentos,
    directorioExterno,
    equiposDisponiblesORetirados,
    equiposIncorporadosSinPlaza,
    filasMatriz: filas,
    historial,
    indicadores: {
      personalRegistrado,
      plazasActivas: plazasActivas.length,
      ocupadas: filasMatriz.filter((fila) => !fila.esVacante).length,
      vacantes: filasMatriz.filter((fila) => fila.esVacante).length,
      personalSinPlaza: personalSinPlaza.length,
      sinFrente: filas.filter((fila) => fila.ubicacionId === null).length,
      sinTurno: filas.filter((fila) => fila.turno === null).length,
    },
    personalSinPlaza,
    referenciasInvalidas: referencias.referencias,
    ubicacionesActivas: Object.values(registros.ubicaciones)
      .filter(
        (ubicacion) =>
          ubicacion.zafra_id === contexto.zafra.id && ubicacion.activo,
      )
      .sort(
        (primero, segundo) =>
          primero.orden - segundo.orden ||
          primero.nombre.localeCompare(segundo.nombre),
      ),
    vacantes: filasMatriz.filter((fila) => fila.esVacante),
  };
}
