import type { ZafraFilaProyectada } from "@/stores/dbequipos/zafra/zafra.types";

export type SolicitudTrasladoPersonal =
  | {
      p_modo: "TRASLADAR";
      p_persona_id: string;
      p_plaza_origen_id: string | null;
      p_plaza_id: string;
    }
  | {
      p_modo: "INTERCAMBIAR";
      p_persona_id: string;
      p_plaza_origen_id: string | null;
      p_plaza_id: string;
      p_persona_destino_id: string;
    };

export type ResultadoPreparacionTraslado =
  | { estado: "rechazado"; mensaje: string }
  | {
      estado: "listo";
      requiereConfirmacion: boolean;
      solicitud: SolicitudTrasladoPersonal;
    };

function tienePersona(
  fila: ZafraFilaProyectada,
): fila is ZafraFilaProyectada & {
  personaId: string;
} {
  return !fila.esVacante && fila.personaId !== null;
}

export function prepararTrasladoPersonal(
  origen: ZafraFilaProyectada,
  destino: ZafraFilaProyectada,
): ResultadoPreparacionTraslado {
  if (!tienePersona(origen)) {
    return {
      estado: "rechazado",
      mensaje: "Selecciona un trabajador para iniciar el traslado.",
    };
  }
  if (origen.id === destino.id) {
    return {
      estado: "rechazado",
      mensaje: "El origen y el destino deben ser diferentes.",
    };
  }
  if (origen.sinPlaza && destino.sinPlaza) {
    return {
      estado: "rechazado",
      mensaje:
        "No se pueden intercambiar dos personas sin plaza mediante la RPC actual.",
    };
  }
  if (destino.esVacante) {
    if (!destino.plazaId) {
      return {
        estado: "rechazado",
        mensaje: "La vacante de destino no tiene una plaza válida.",
      };
    }

    return {
      estado: "listo",
      requiereConfirmacion: false,
      solicitud: {
        p_modo: "TRASLADAR",
        p_persona_id: origen.personaId,
        p_plaza_origen_id: origen.plazaId,
        p_plaza_id: destino.plazaId,
      },
    };
  }
  if (!tienePersona(destino)) {
    return {
      estado: "rechazado",
      mensaje: "El destino seleccionado no tiene una asignación válida.",
    };
  }

  if (destino.sinPlaza && origen.plazaId) {
    return {
      estado: "listo",
      requiereConfirmacion: true,
      solicitud: {
        p_modo: "INTERCAMBIAR",
        p_persona_id: destino.personaId,
        p_plaza_origen_id: null,
        p_plaza_id: origen.plazaId,
        p_persona_destino_id: origen.personaId,
      },
    };
  }

  if (!destino.plazaId) {
    return {
      estado: "rechazado",
      mensaje: "El destino seleccionado no tiene una asignación válida.",
    };
  }

  return {
    estado: "listo",
    requiereConfirmacion: true,
    solicitud: {
      p_modo: "INTERCAMBIAR",
      p_persona_id: origen.personaId,
      p_plaza_origen_id: origen.plazaId,
      p_plaza_id: destino.plazaId,
      p_persona_destino_id: destino.personaId,
    },
  };
}

export function puedeArrastrarEntreUbicaciones(
  origen: ZafraFilaProyectada,
  destino: ZafraFilaProyectada,
): boolean {
  return origen.ubicacionId === destino.ubicacionId && origen.id !== destino.id;
}
