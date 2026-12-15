import { supabaseEquipos } from "@/lib/supabase";
import { z } from "zod";

import {
  zafraActualizarPersonalEntradaSchema,
  zafraAsignarPersonalEntradaSchema,
  zafraContextoRespuestaSchema,
  zafraGuardarEquipoPlazasEntradaSchema,
  zafraHistorialRespuestaSchema,
  zafraMoverEquipoEntradaSchema,
  zafraObtenerContextoEntradaSchema,
  zafraObtenerMovimientosEntradaSchema,
  zafraRespuestaEscrituraSchema,
  zafraRevertirMovimientoEntradaSchema,
} from "./zafra.schemas";
import type {
  ZafraActualizarPersonalEntrada,
  ZafraAsignarPersonalEntrada,
  ZafraContextoRespuesta,
  ZafraGuardarEquipoPlazasEntrada,
  ZafraHistorialRespuesta,
  ZafraMoverEquipoEntrada,
  ZafraObtenerContextoEntrada,
  ZafraObtenerMovimientosEntrada,
  ZafraRespuestaEscritura,
  ZafraRevertirMovimientoEntrada,
} from "./zafra.types";

export const ZAFRA_RPC = {
  obtenerContexto: "rpc_obtener_contexto",
  asignarPersonal: "rpc_asignar_personal",
  actualizarPersonal: "rpc_actualizar_personal",
  guardarEquipoPlazas: "rpc_guardar_equipo_plazas",
  moverEquipo: "rpc_mover_equipo",
  revertirMovimiento: "rpc_revertir_movimiento",
  obtenerMovimientos: "rpc_obtener_movimientos",
} as const;

export class ZafraServiceError extends Error {
  constructor(
    message: string,
    readonly code: string | null,
    readonly details: string | null,
  ) {
    super(message);
    this.name = "ZafraServiceError";
  }
}

export class ZafraResponseValidationError extends Error {
  constructor(rpcName: string) {
    super(`La respuesta de ${rpcName} no cumple el contrato de Zafra.`);
    this.name = "ZafraResponseValidationError";
  }
}

const zafraSchema = () => supabaseEquipos.schema("zafra");

function throwRpcError(
  error: {
    message: string;
    code: string;
    details: string;
  } | null,
  fallback: string,
): void {
  if (!error) {
    return;
  }

  throw new ZafraServiceError(
    error.message || fallback,
    error.code || null,
    error.details || null,
  );
}

function validateResponse<TSchema extends z.ZodType>(
  rpcName: string,
  schema: TSchema,
  data: z.output<TSchema> | null,
): z.output<TSchema> {
  if (data === null) {
    throw new ZafraResponseValidationError(rpcName);
  }

  const result = schema.safeParse(data);
  if (!result.success) {
    throw new ZafraResponseValidationError(rpcName);
  }

  return result.data;
}

export const zafraService = {
  async obtenerContexto(
    input: ZafraObtenerContextoEntrada = {},
  ): Promise<ZafraContextoRespuesta> {
    const parsed = zafraObtenerContextoEntradaSchema.parse(input);
    const payload: {
      p_zafra_id?: string | null;
      p_desde_revision?: number | null;
    } = {};

    if (parsed.p_zafra_id !== undefined) {
      payload.p_zafra_id = parsed.p_zafra_id;
    }
    if (parsed.p_desde_revision !== undefined) {
      payload.p_desde_revision = parsed.p_desde_revision;
    }

    const { data: rpcData, error } = await zafraSchema().rpc(
      ZAFRA_RPC.obtenerContexto,
      payload,
    );
    if (error) {
      throwRpcError(error, "No se pudo obtener el contexto de Zafra.");
    }
    const data: ZafraContextoRespuesta | null = rpcData;
    return validateResponse(
      ZAFRA_RPC.obtenerContexto,
      zafraContextoRespuestaSchema,
      data,
    );
  },

  async asignarPersonal(
    input: ZafraAsignarPersonalEntrada,
  ): Promise<ZafraRespuestaEscritura> {
    const payload = zafraAsignarPersonalEntradaSchema.parse(input);
    const { data: rpcData, error } = await zafraSchema().rpc(
      ZAFRA_RPC.asignarPersonal,
      payload,
    );
    if (error) {
      throwRpcError(error, "No se pudo asignar el personal.");
    }
    const data: ZafraRespuestaEscritura | null = rpcData;
    return validateResponse(
      ZAFRA_RPC.asignarPersonal,
      zafraRespuestaEscrituraSchema,
      data,
    );
  },

  async actualizarPersonal(
    input: ZafraActualizarPersonalEntrada,
  ): Promise<ZafraRespuestaEscritura> {
    const payload = zafraActualizarPersonalEntradaSchema.parse(input);
    const { data: rpcData, error } = await zafraSchema().rpc(
      ZAFRA_RPC.actualizarPersonal,
      payload,
    );
    if (error) {
      throwRpcError(error, "No se pudo actualizar el personal.");
    }
    const data: ZafraRespuestaEscritura | null = rpcData;
    return validateResponse(
      ZAFRA_RPC.actualizarPersonal,
      zafraRespuestaEscrituraSchema,
      data,
    );
  },

  async guardarEquipoPlazas(
    input: ZafraGuardarEquipoPlazasEntrada,
  ): Promise<ZafraRespuestaEscritura> {
    const payload = zafraGuardarEquipoPlazasEntradaSchema.parse(input);
    const { data: rpcData, error } = await zafraSchema().rpc(
      ZAFRA_RPC.guardarEquipoPlazas,
      payload,
    );
    if (error) {
      throwRpcError(error, "No se pudieron guardar el equipo y las plazas.");
    }
    const data: ZafraRespuestaEscritura | null = rpcData;
    return validateResponse(
      ZAFRA_RPC.guardarEquipoPlazas,
      zafraRespuestaEscrituraSchema,
      data,
    );
  },

  async moverEquipo(
    input: ZafraMoverEquipoEntrada,
  ): Promise<ZafraRespuestaEscritura> {
    const payload = zafraMoverEquipoEntradaSchema.parse(input);
    const { data: rpcData, error } = await zafraSchema().rpc(
      ZAFRA_RPC.moverEquipo,
      payload,
    );
    if (error) {
      throwRpcError(error, "No se pudo mover el equipo.");
    }
    const data: ZafraRespuestaEscritura | null = rpcData;
    return validateResponse(
      ZAFRA_RPC.moverEquipo,
      zafraRespuestaEscrituraSchema,
      data,
    );
  },

  async revertirMovimiento(
    input: ZafraRevertirMovimientoEntrada,
  ): Promise<ZafraRespuestaEscritura> {
    const payload = zafraRevertirMovimientoEntradaSchema.parse(input);
    const { data: rpcData, error } = await zafraSchema().rpc(
      ZAFRA_RPC.revertirMovimiento,
      payload,
    );
    if (error) {
      throwRpcError(error, "No se pudo revertir el movimiento.");
    }
    const data: ZafraRespuestaEscritura | null = rpcData;
    return validateResponse(
      ZAFRA_RPC.revertirMovimiento,
      zafraRespuestaEscrituraSchema,
      data,
    );
  },

  async obtenerMovimientos(
    input: ZafraObtenerMovimientosEntrada,
  ): Promise<ZafraHistorialRespuesta> {
    const parsed = zafraObtenerMovimientosEntradaSchema.parse(input);
    const payload: {
      p_zafra_id: string;
      p_antes_revision?: number | null;
      p_limite?: number;
    } = { p_zafra_id: parsed.p_zafra_id };

    if (parsed.p_antes_revision !== undefined) {
      payload.p_antes_revision = parsed.p_antes_revision;
    }
    if (parsed.p_limite !== undefined) {
      payload.p_limite = parsed.p_limite;
    }

    const { data: rpcData, error } = await zafraSchema().rpc(
      ZAFRA_RPC.obtenerMovimientos,
      payload,
    );
    if (error) {
      throwRpcError(error, "No se pudo obtener el historial de movimientos.");
    }
    const data: ZafraHistorialRespuesta | null = rpcData;
    return validateResponse(
      ZAFRA_RPC.obtenerMovimientos,
      zafraHistorialRespuestaSchema,
      data,
    );
  },
};
