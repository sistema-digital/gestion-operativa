import type { z } from "zod";

import type {
  zafraActualizarPersonalEntradaSchema,
  zafraAsignarPersonalEntradaSchema,
  zafraCargoSchema,
  zafraContextoRespuestaSchema,
  zafraEquipoSchema,
  zafraGuardarEquipoPlazasEntradaSchema,
  zafraHistorialRespuestaSchema,
  zafraIncidenciaSchema,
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
export type ZafraIncidencia = z.infer<typeof zafraIncidenciaSchema>;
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

export type ZafraContextoCompleto = Extract<
  ZafraContextoRespuesta,
  { modo: "completo" }
>;
export type ZafraPermisos = ZafraContextoRespuesta["permisos"];
export type ZafraTurnoContexto = ZafraContextoCompleto["turnos"][number];

export interface ZafraFilaProyectada {
  id: string;
  plazaId: string | null;
  personalId: string | null;
  personaId: string | null;
  ubicacionId: string | null;
  equipoId: string | null;
  nombre: string;
  numeroEmpleado: string | null;
  cedula: string | null;
  telefonos: string[];
  cargoActual: string;
  departamentoActual: string;
  equipoOPuesto: string;
  turno: 1 | 2 | 3 | null;
  supervisor: string | null;
  contrato: "Eventual" | "Permanente" | null;
  cargoOriginal: string;
  departamentoOriginal: string | null;
  esVacante: boolean;
  sinPlaza: boolean;
}

export interface ZafraDirectorioExternoItem extends Omit<
  ZafraFilaProyectada,
  "plazaId" | "personalId"
> {
  plazaId: null;
  personalId: null;
  esDirectorioExterno: true;
}

export interface ZafraReferenciaInvalida {
  origen: "plaza" | "personal";
  origenId: string;
  campo:
    "cargo_id" | "equipo_id" | "persona_id" | "personal_id" | "ubicacion_id";
  referenciaId: string;
}

export interface ZafraEquipoCatalogo {
  id: string;
  codigo: string;
  descripcion: string | null;
  ubicacionId: string | null;
  activo: boolean;
}

export interface ZafraIndicadoresGlobales {
  personalRegistrado: number;
  plazasActivas: number;
  ocupadas: number;
  vacantes: number;
  personalSinPlaza: number;
  sinFrente: number;
  sinTurno: number;
}

export interface ZafraFiltroFilas {
  ubicacionId?: string | null;
  departamento?: string;
  turno?: 1 | 2 | 3 | null;
  incluirVacantes?: boolean;
  busqueda?: string;
}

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
