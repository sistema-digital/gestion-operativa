import type { z } from "zod";

import type {
  zafraActualizarPersonalEntradaSchema,
  zafraAsignarPersonalEntradaSchema,
  zafraCargoSchema,
  zafraContextoRespuestaSchema,
  zafraEquipoSchema,
  zafraGuardarEquipoPlazasEntradaSchema,
  zafraHistorialRespuestaSchema,
  zafraMovimientoAuditoriaSchema,
  zafraMovimientoHistorialSchema,
  zafraMovimientoSchema,
  zafraMoverEquipoEntradaSchema,
  zafraObtenerContextoEntradaSchema,
  zafraObtenerMovimientosEntradaSchema,
  zafraPersonaSchema,
  zafraPersonalSchema,
  zafraPlazaSchema,
  zafraRevertirMovimientoEntradaSchema,
  zafraRespuestaEscrituraSchema,
  zafraTemporadaSchema,
  zafraUbicacionSchema,
} from "./zafra.schemas";

export type ZafraTemporada = z.infer<typeof zafraTemporadaSchema>;
export type ZafraPersona = z.infer<typeof zafraPersonaSchema>;
export type ZafraPersonal = z.infer<typeof zafraPersonalSchema>;
export type ZafraCargo = z.infer<typeof zafraCargoSchema>;
export type ZafraUbicacion = z.infer<typeof zafraUbicacionSchema>;
export type ZafraEquipo = z.infer<typeof zafraEquipoSchema>;
export type ZafraPlaza = z.infer<typeof zafraPlazaSchema>;
export type ZafraMovimiento = z.infer<typeof zafraMovimientoSchema>;
export type ZafraMovimientoAuditoria = z.infer<
  typeof zafraMovimientoAuditoriaSchema
>;
export type ZafraMovimientoHistorial = z.infer<
  typeof zafraMovimientoHistorialSchema
>;

export type ZafraContextoRespuesta = z.infer<
  typeof zafraContextoRespuestaSchema
>;
export type ZafraRespuestaEscritura = z.infer<
  typeof zafraRespuestaEscrituraSchema
>;
export type ZafraHistorialRespuesta = z.infer<
  typeof zafraHistorialRespuestaSchema
>;

export type ZafraObtenerContextoEntrada = z.input<
  typeof zafraObtenerContextoEntradaSchema
>;
export type ZafraAsignarPersonalEntrada = z.input<
  typeof zafraAsignarPersonalEntradaSchema
>;
export type ZafraActualizarPersonalEntrada = z.input<
  typeof zafraActualizarPersonalEntradaSchema
>;
export type ZafraGuardarEquipoPlazasEntrada = z.input<
  typeof zafraGuardarEquipoPlazasEntradaSchema
>;
export type ZafraMoverEquipoEntrada = z.input<
  typeof zafraMoverEquipoEntradaSchema
>;
export type ZafraRevertirMovimientoEntrada = z.input<
  typeof zafraRevertirMovimientoEntradaSchema
>;
export type ZafraObtenerMovimientosEntrada = z.input<
  typeof zafraObtenerMovimientosEntradaSchema
>;
