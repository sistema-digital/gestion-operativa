import {
  zafraActualizarPersonalEntradaSchema,
  zafraAsignarPersonalEntradaSchema,
  zafraGuardarEquipoPlazasEntradaSchema,
  zafraMoverEquipoEntradaSchema,
  zafraRespuestaEscrituraSchema,
  zafraRevertirMovimientoEntradaSchema,
} from "./zafra.schemas";
import { zafraService } from "./zafra.service";
import type {
  ZafraActualizarPersonalEntrada,
  ZafraAsignarPersonalEntrada,
  ZafraCargo,
  ZafraEquipo,
  ZafraIncidencia,
  ZafraGuardarEquipoPlazasEntrada,
  ZafraMovimientoHistorial,
  ZafraMoverEquipoEntrada,
  ZafraPersona,
  ZafraPersonal,
  ZafraPermisos,
  ZafraPlaza,
  ZafraRespuestaEscritura,
  ZafraRevertirMovimientoEntrada,
  ZafraUbicacion,
} from "./zafra.types";

type ZafraParametrosEscritura =
  "p_zafra_id" | "p_operacion_id" | "p_revision_esperada";

type OmitirParametrosEscritura<T> = T extends T
  ? Omit<T, ZafraParametrosEscritura>
  : never;

export type ZafraSolicitudEscritura =
  | {
      tipo: "asignarPersonal";
      entrada: OmitirParametrosEscritura<ZafraAsignarPersonalEntrada>;
    }
  | {
      tipo: "actualizarPersonal";
      entrada: OmitirParametrosEscritura<ZafraActualizarPersonalEntrada>;
    }
  | {
      tipo: "guardarEquipoPlazas";
      entrada: OmitirParametrosEscritura<ZafraGuardarEquipoPlazasEntrada>;
    }
  | {
      tipo: "moverEquipo";
      entrada: OmitirParametrosEscritura<ZafraMoverEquipoEntrada>;
    }
  | {
      tipo: "revertirMovimiento";
      entrada: OmitirParametrosEscritura<ZafraRevertirMovimientoEntrada>;
    };

export type ZafraOperacionEscrituraPendiente =
  | {
      tipo: "asignarPersonal";
      payload: ZafraAsignarPersonalEntrada;
    }
  | {
      tipo: "actualizarPersonal";
      payload: ZafraActualizarPersonalEntrada;
    }
  | {
      tipo: "guardarEquipoPlazas";
      payload: ZafraGuardarEquipoPlazasEntrada;
    }
  | {
      tipo: "moverEquipo";
      payload: ZafraMoverEquipoEntrada;
    }
  | {
      tipo: "revertirMovimiento";
      payload: ZafraRevertirMovimientoEntrada;
    };

export interface ZafraOperacionPendienteVisible {
  operacionId: string;
  tipo: ZafraSolicitudEscritura["tipo"];
}

export interface ZafraRegistrosEscritura {
  cargos: Record<string, ZafraCargo>;
  equipos: Record<string, ZafraEquipo>;
  incidencias: Record<string, ZafraIncidencia>;
  personas: Record<string, ZafraPersona>;
  personal: Record<string, ZafraPersonal>;
  plazas: Record<string, ZafraPlaza>;
  ubicaciones: Record<string, ZafraUbicacion>;
}

export type ZafraResultadoDelta =
  | { estado: "ignorado" }
  | { estado: "requiere_sincronizacion"; mensaje: string }
  | {
      estado: "aplicado";
      historialPorId: Record<string, ZafraMovimientoHistorial>;
      registros: ZafraRegistrosEscritura;
      revision: number;
    };

function crearEntradaComun(
  zafraId: string,
  operacionId: string,
  revisionEsperada: number,
) {
  return {
    p_zafra_id: zafraId,
    p_operacion_id: operacionId,
    p_revision_esperada: revisionEsperada,
  };
}

export function crearOperacionEscrituraPendiente(
  solicitud: ZafraSolicitudEscritura,
  zafraId: string,
  revisionEsperada: number,
): ZafraOperacionEscrituraPendiente {
  const parametros = crearEntradaComun(
    zafraId,
    crypto.randomUUID(),
    revisionEsperada,
  );

  switch (solicitud.tipo) {
    case "asignarPersonal":
      return {
        tipo: solicitud.tipo,
        payload: zafraAsignarPersonalEntradaSchema.parse({
          ...solicitud.entrada,
          ...parametros,
        }),
      };
    case "actualizarPersonal":
      return {
        tipo: solicitud.tipo,
        payload: zafraActualizarPersonalEntradaSchema.parse({
          ...solicitud.entrada,
          ...parametros,
        }),
      };
    case "guardarEquipoPlazas":
      return {
        tipo: solicitud.tipo,
        payload: zafraGuardarEquipoPlazasEntradaSchema.parse({
          ...solicitud.entrada,
          ...parametros,
        }),
      };
    case "moverEquipo":
      return {
        tipo: solicitud.tipo,
        payload: zafraMoverEquipoEntradaSchema.parse({
          ...solicitud.entrada,
          ...parametros,
        }),
      };
    case "revertirMovimiento":
      return {
        tipo: solicitud.tipo,
        payload: zafraRevertirMovimientoEntradaSchema.parse({
          ...solicitud.entrada,
          ...parametros,
        }),
      };
  }
}

export function tienePermisoParaEscritura(
  solicitud: ZafraSolicitudEscritura,
  permisos: ZafraPermisos,
): boolean {
  switch (solicitud.tipo) {
    case "asignarPersonal":
      if (solicitud.entrada.p_modo !== "CUBRIR_VACANTE") {
        return permisos.mover_personal;
      }

      const requiereRegistro =
        "p_datos_persona" in solicitud.entrada &&
        solicitud.entrada.p_datos_persona !== undefined;
      const tieneOrigen =
        "p_plaza_origen_id" in solicitud.entrada &&
        solicitud.entrada.p_plaza_origen_id !== undefined &&
        solicitud.entrada.p_plaza_origen_id !== null;

      return (
        permisos.cubrir_vacante &&
        (!requiereRegistro || permisos.registrar_personal) &&
        (!tieneOrigen || permisos.mover_personal)
      );
    case "actualizarPersonal":
      return permisos.editar_personal;
    case "guardarEquipoPlazas": {
      const cantidades = solicitud.entrada.p_cantidades;
      const agregaPlazas =
        (cantidades?.t1 ?? 0) +
          (cantidades?.t2 ?? 0) +
          (cantidades?.t3 ?? 0) +
          (cantidades?.sin_turno ?? 0) >
        0;
      const puedeGestionarEquipo =
        solicitud.entrada.p_modo === "AGREGAR_PLAZAS"
          ? true
          : permisos.gestionar_equipo;

      return (
        puedeGestionarEquipo &&
        (solicitud.entrada.p_modo !== "AGREGAR_PLAZAS" ||
          permisos.gestionar_plaza) &&
        (!agregaPlazas || permisos.gestionar_plaza)
      );
    }
    case "moverEquipo":
      return permisos.mover_equipo;
    case "revertirMovimiento":
      return permisos.revertir;
  }
}

export async function ejecutarOperacionEscritura(
  operacion: ZafraOperacionEscrituraPendiente,
): Promise<ZafraRespuestaEscritura> {
  switch (operacion.tipo) {
    case "asignarPersonal":
      return zafraService.asignarPersonal(operacion.payload);
    case "actualizarPersonal":
      return zafraService.actualizarPersonal(operacion.payload);
    case "guardarEquipoPlazas":
      return zafraService.guardarEquipoPlazas(operacion.payload);
    case "moverEquipo":
      return zafraService.moverEquipo(operacion.payload);
    case "revertirMovimiento":
      return zafraService.revertirMovimiento(operacion.payload);
  }
}

function aplicarFilas<T extends { id: string }>(
  actuales: Record<string, T>,
  cambios: T[],
  eliminados: string[],
): Record<string, T> {
  const siguiente = { ...actuales };
  for (const fila of cambios) {
    siguiente[fila.id] = fila;
  }
  for (const id of eliminados) {
    delete siguiente[id];
  }

  return siguiente;
}

function combinarMovimiento(
  movimientos: Record<string, ZafraMovimientoHistorial>,
  respuesta: ZafraRespuestaEscritura,
): Record<string, ZafraMovimientoHistorial> {
  const siguiente = { ...movimientos };
  const previo = siguiente[respuesta.movimiento.id];
  siguiente[respuesta.movimiento.id] = {
    ...previo,
    ...respuesta.movimiento,
    revertido: previo?.revertido ?? false,
  };

  if (respuesta.movimiento.reversion_de_id) {
    const original = siguiente[respuesta.movimiento.reversion_de_id];
    if (original) {
      siguiente[original.id] = { ...original, revertido: true };
    }
  }

  for (const movimiento of Object.values(siguiente)) {
    if (movimiento.reversion_de_id && siguiente[movimiento.reversion_de_id]) {
      const original = siguiente[movimiento.reversion_de_id];
      siguiente[original.id] = { ...original, revertido: true };
    }
  }

  return siguiente;
}

export function aplicarDeltaZafra(
  respuesta: ZafraRespuestaEscritura,
  revisionActual: number,
  registros: ZafraRegistrosEscritura,
  historialPorId: Record<string, ZafraMovimientoHistorial>,
): ZafraResultadoDelta {
  const validacion = zafraRespuestaEscrituraSchema.safeParse(respuesta);
  if (!validacion.success) {
    return {
      estado: "requiere_sincronizacion",
      mensaje: "La respuesta de escritura no cumple el contrato de Zafra.",
    };
  }

  const delta = validacion.data;
  if (delta.revision <= revisionActual) {
    return { estado: "ignorado" };
  }
  if (delta.revision !== revisionActual + 1) {
    return {
      estado: "requiere_sincronizacion",
      mensaje:
        "La revisión recibida no es consecutiva; sincroniza el contexto.",
    };
  }

  return {
    estado: "aplicado",
    revision: delta.revision,
    registros: {
      personas: aplicarFilas(
        registros.personas,
        delta.cambios.personas,
        delta.eliminados.personas,
      ),
      personal: aplicarFilas(
        registros.personal,
        delta.cambios.personal,
        delta.eliminados.personal,
      ),
      cargos: aplicarFilas(
        registros.cargos,
        delta.cambios.cargos,
        delta.eliminados.cargos,
      ),
      equipos: aplicarFilas(
        registros.equipos,
        delta.cambios.equipos,
        delta.eliminados.equipos,
      ),
      incidencias: aplicarFilas(
        registros.incidencias,
        delta.cambios.incidencias,
        delta.eliminados.incidencias,
      ),
      plazas: aplicarFilas(
        registros.plazas,
        delta.cambios.plazas,
        delta.eliminados.plazas,
      ),
      ubicaciones: aplicarFilas(
        registros.ubicaciones,
        delta.cambios.ubicaciones,
        delta.eliminados.ubicaciones,
      ),
    },
    historialPorId: combinarMovimiento(historialPorId, delta),
  };
}
