import { z } from "zod";

export const zafraUuidSchema = z.uuid();
export const zafraRevisionSchema = z
  .number()
  .int()
  .min(0)
  .max(Number.MAX_SAFE_INTEGER);
export const zafraTurnoSchema = z.union([
  z.literal(1),
  z.literal(2),
  z.literal(3),
]);
export const zafraTurnoNullableSchema = zafraTurnoSchema.nullable();
export const zafraContratoSchema = z
  .enum(["Eventual", "Permanente"])
  .nullable();

const zafraFechaSchema = z.iso.date();
const zafraMarcaTiempoSchema = z.iso.datetime({ offset: true });
const zafraTelefonoSchema = z.string().regex(/^\d{7,8}$/);
const zafraTelefonosSchema = z
  .array(zafraTelefonoSchema)
  .superRefine((telefonos, contexto) => {
    if (new Set(telefonos).size === telefonos.length) {
      return;
    }

    contexto.addIssue({
      code: "custom",
      message: "Los teléfonos no pueden repetirse.",
    });
  });

export const zafraTemporadaSchema = z
  .object({
    id: zafraUuidSchema,
    nombre: z.string(),
    fecha_inicio: zafraFechaSchema.nullable(),
    fecha_fin: zafraFechaSchema.nullable(),
    activo: z.boolean(),
    revision: zafraRevisionSchema,
    created_at: zafraMarcaTiempoSchema,
  })
  .strict();

export const zafraPersonaSchema = z
  .object({
    id: zafraUuidSchema,
    nombre: z.string(),
    numero_empleado: z.string().nullable(),
    cedula: z.string().nullable(),
    telefonos: zafraTelefonosSchema,
    activo: z.boolean(),
    created_at: zafraMarcaTiempoSchema,
    updated_at: zafraMarcaTiempoSchema,
  })
  .strict();

export const zafraPersonalSchema = z
  .object({
    id: zafraUuidSchema,
    zafra_id: zafraUuidSchema,
    persona_id: zafraUuidSchema,
    tipo_contrato: zafraContratoSchema,
    cargo_original_id: zafraUuidSchema.nullable(),
    departamento_original: z.string().nullable(),
    ubicacion_sin_plaza_id: zafraUuidSchema.nullable(),
    turno_sin_plaza: zafraTurnoNullableSchema,
    cargo_sin_plaza_id: zafraUuidSchema.nullable(),
    departamento_sin_plaza: z.string().nullable(),
    supervisor_sin_plaza: z.string().nullable(),
    activo: z.boolean(),
    created_at: zafraMarcaTiempoSchema,
  })
  .strict();

export const zafraCargoSchema = z
  .object({
    id: zafraUuidSchema,
    nombre: z.string(),
    nombre_normalizado: z.string(),
    activo: z.boolean(),
    created_at: zafraMarcaTiempoSchema,
  })
  .strict();

export const zafraUbicacionSchema = z
  .object({
    id: zafraUuidSchema,
    zafra_id: zafraUuidSchema,
    nombre: z.string(),
    orden: z.number().int().min(-32768).max(32767),
    activo: z.boolean(),
  })
  .strict();

export const zafraEquipoSchema = z
  .object({
    id: zafraUuidSchema,
    zafra_id: zafraUuidSchema,
    ubicacion_id: zafraUuidSchema.nullable(),
    codigo: z.string(),
    codigo_normalizado: z.string(),
    descripcion: z.string().nullable(),
    activo: z.boolean(),
    created_at: zafraMarcaTiempoSchema,
    updated_at: zafraMarcaTiempoSchema,
  })
  .strict();

export const zafraPlazaSchema = z
  .object({
    id: zafraUuidSchema,
    zafra_id: zafraUuidSchema,
    ubicacion_id: zafraUuidSchema.nullable(),
    equipo_id: zafraUuidSchema.nullable(),
    personal_id: zafraUuidSchema.nullable(),
    cargo_id: zafraUuidSchema,
    departamento: z.string().nullable(),
    turno: zafraTurnoNullableSchema,
    puesto: z.string().nullable(),
    supervisor: z.string().nullable(),
    contrato_previsto: zafraContratoSchema,
    activo: z.boolean(),
    created_at: zafraMarcaTiempoSchema,
    updated_at: zafraMarcaTiempoSchema,
  })
  .strict();

const zafraDetalleAuditoriaSchema = z.record(z.string(), z.json());

const zafraMovimientoBaseSchema = z
  .object({
    id: zafraUuidSchema,
    zafra_id: zafraUuidSchema,
    operacion_id: zafraUuidSchema,
    tipo: z.string(),
    revision: zafraRevisionSchema,
    realizado_por: zafraUuidSchema,
    realizado_por_nombre: z.string(),
    realizado_at: zafraMarcaTiempoSchema,
    motivo: z.string().nullable(),
    reversion_de_id: zafraUuidSchema.nullable(),
    detalle: zafraDetalleAuditoriaSchema,
  })
  .strict();

export const zafraMovimientoSchema = z
  .object({
    id: zafraUuidSchema,
    zafra_id: zafraUuidSchema,
    operacion_id: zafraUuidSchema,
    tipo: z.string(),
    revision: zafraRevisionSchema,
    datos_anteriores: z.json(),
    datos_nuevos: z.json(),
    huella_operacion: z.string(),
    realizado_por: zafraUuidSchema,
    realizado_por_nombre: z.string(),
    realizado_at: zafraMarcaTiempoSchema,
    motivo: z.string().nullable(),
    reversion_de_id: zafraUuidSchema.nullable(),
  })
  .strict();

export const zafraMovimientoAuditoriaSchema = zafraMovimientoBaseSchema;

export const zafraMovimientoHistorialSchema = zafraMovimientoBaseSchema.extend({
  revertido: z.boolean(),
});

export const zafraPermisosSchema = z
  .object({
    ver: z.boolean(),
    editar_personal: z.boolean(),
    cubrir_vacante: z.boolean(),
    registrar_personal: z.boolean(),
    mover_personal: z.boolean(),
    mover_equipo: z.boolean(),
    gestionar_equipo: z.boolean(),
    gestionar_plaza: z.boolean(),
    gestionar_incidencia: z.boolean(),
    revertir: z.boolean(),
  })
  .strict();

const zafraResumenSchema = z
  .object({
    personal: z.number().int().min(0),
    plazas: z.number().int().min(0),
    ocupadas: z.number().int().min(0),
    vacantes: z.number().int().min(0),
    sin_plaza: z.number().int().min(0),
    equipos: z.number().int().min(0),
    equipos_sin_ubicacion: z.number().int().min(0),
  })
  .strict();

const zafraRutaIncidenciaSchema = z
  .object({
    plaza_id: zafraUuidSchema,
    ubicacion_id: zafraUuidSchema.nullable(),
    ubicacion: z.string().nullable(),
    equipo_id: zafraUuidSchema.nullable(),
    equipo: z.string().nullable(),
    cargo: z.string().nullable(),
    departamento: z.string().nullable(),
    turno: zafraTurnoNullableSchema,
  })
  .strict();

export const zafraIncidenciaSchema = z
  .object({
    id: zafraUuidSchema,
    zafra_id: zafraUuidSchema,
    plaza_id: zafraUuidSchema,
    personal_titular_id: zafraUuidSchema.nullable(),
    personal_cobertura_id: zafraUuidSchema.nullable(),
    tipo: z.enum(["COBERTURA", "AUSENCIA"]),
    fecha: zafraFechaSchema,
    inicio: zafraMarcaTiempoSchema.nullable(),
    fin: zafraMarcaTiempoSchema.nullable(),
    observacion: z.string().nullable(),
    destino: zafraRutaIncidenciaSchema,
    origen: zafraRutaIncidenciaSchema.nullable(),
    titular_nombre: z.string().nullable(),
    cobertura_nombre: z.string().nullable(),
    registrado_por: zafraUuidSchema,
    created_at: zafraMarcaTiempoSchema,
    updated_at: zafraMarcaTiempoSchema,
    anulado_at: zafraMarcaTiempoSchema.nullable(),
    anulado_por: zafraUuidSchema.nullable(),
    motivo_anulacion: z.string().nullable(),
  })
  .strict();

const zafraCambiosSchema = z
  .object({
    personas: z.array(zafraPersonaSchema),
    personal: z.array(zafraPersonalSchema),
    cargos: z.array(zafraCargoSchema),
    equipos: z.array(zafraEquipoSchema),
    plazas: z.array(zafraPlazaSchema),
    ubicaciones: z.array(zafraUbicacionSchema),
    incidencias: z.array(zafraIncidenciaSchema).default([]),
  })
  .strict();

const zafraEliminadosSchema = z
  .object({
    personas: z.array(zafraUuidSchema),
    personal: z.array(zafraUuidSchema),
    cargos: z.array(zafraUuidSchema),
    equipos: z.array(zafraUuidSchema),
    plazas: z.array(zafraUuidSchema),
    ubicaciones: z.array(zafraUuidSchema),
    incidencias: z.array(zafraUuidSchema).default([]),
  })
  .strict();

export const zafraRespuestaEscrituraSchema = z
  .object({
    ok: z.literal(true),
    operacion_id: zafraUuidSchema,
    revision: zafraRevisionSchema,
    cambios: zafraCambiosSchema,
    eliminados: zafraEliminadosSchema,
    movimiento: zafraMovimientoAuditoriaSchema,
  })
  .strict();

const zafraMetadatosContextoSchema = z
  .object({
    zafra: zafraTemporadaSchema,
    temporadas: z.array(zafraTemporadaSchema),
    departamentos: z.array(z.string()),
    permisos: zafraPermisosSchema,
    revision: zafraRevisionSchema,
  })
  .strict();

const zafraContextoCompletoSchema = zafraMetadatosContextoSchema
  .extend({
    ok: z.literal(true),
    modo: z.literal("completo"),
    ubicaciones: z.array(zafraUbicacionSchema),
    cargos: z.array(zafraCargoSchema),
    personas: z.array(zafraPersonaSchema),
    personal: z.array(zafraPersonalSchema),
    equipos: z.array(zafraEquipoSchema),
    plazas: z.array(zafraPlazaSchema),
    turnos: z.array(
      z
        .object({
          id: zafraTurnoNullableSchema,
          nombre: z.string(),
        })
        .strict(),
    ),
    movimientos: z.array(zafraMovimientoHistorialSchema),
    incidencias: z.array(zafraIncidenciaSchema),
    resumen: zafraResumenSchema,
  })
  .strict();

const zafraContextoIncrementalSchema = zafraMetadatosContextoSchema
  .extend({
    ok: z.literal(true),
    modo: z.literal("incremental"),
    desde_revision: zafraRevisionSchema,
    operaciones: z.array(zafraRespuestaEscrituraSchema).min(1).max(100),
  })
  .strict();

const zafraContextoSinCambiosSchema = zafraMetadatosContextoSchema
  .extend({
    ok: z.literal(true),
    modo: z.literal("sin_cambios"),
    desde_revision: zafraRevisionSchema,
    operaciones: z.array(zafraRespuestaEscrituraSchema).length(0),
  })
  .strict();

export const zafraContextoRespuestaSchema = z.discriminatedUnion("modo", [
  zafraContextoCompletoSchema,
  zafraContextoIncrementalSchema,
  zafraContextoSinCambiosSchema,
]);

export const zafraHistorialRespuestaSchema = z
  .object({
    ok: z.literal(true),
    zafra_id: zafraUuidSchema,
    movimientos: z.array(zafraMovimientoHistorialSchema),
    hay_mas: z.boolean(),
    siguiente_cursor: zafraRevisionSchema.nullable(),
  })
  .strict();

const zafraEscrituraComunEntradaSchema = z
  .object({
    p_zafra_id: zafraUuidSchema,
    p_operacion_id: zafraUuidSchema,
    p_revision_esperada: zafraRevisionSchema,
  })
  .strict();

const zafraDatosPersonaNuevaSchema = z
  .object({
    nombre: z.string().trim().min(1),
    numero_empleado: z.string().nullable().optional(),
    cedula: z.string().nullable().optional(),
    telefonos: zafraTelefonosSchema.optional(),
    tipo_contrato: zafraContratoSchema.nullable().optional(),
  })
  .strict();

const zafraDestinoNuevaPlazaSchema = z
  .object({
    ubicacion_id: zafraUuidSchema,
    equipo_id: zafraUuidSchema.optional(),
    puesto: z.string().min(1).optional(),
    turno: zafraTurnoNullableSchema,
  })
  .strict()
  .superRefine((destino, contexto) => {
    if (destino.equipo_id && destino.puesto) {
      contexto.addIssue({
        code: "custom",
        path: ["puesto"],
        message: "Equipo y puesto no pueden enviarse juntos.",
      });
    }
  });

const zafraAsignarBaseSchema = zafraEscrituraComunEntradaSchema.extend({
  p_plaza_id: zafraUuidSchema,
});

const zafraCubrirVacanteExistenteSchema = zafraAsignarBaseSchema.extend({
  p_modo: z.literal("CUBRIR_VACANTE"),
  p_persona_id: zafraUuidSchema,
  p_plaza_origen_id: zafraUuidSchema.nullable().optional(),
  p_confirmar_homonimo: z.boolean().optional(),
});

const zafraCubrirVacanteNuevaSchema = zafraAsignarBaseSchema.extend({
  p_modo: z.literal("CUBRIR_VACANTE"),
  p_datos_persona: zafraDatosPersonaNuevaSchema,
  p_confirmar_homonimo: z.boolean().optional(),
});

const zafraTrasladarPersonalSchema = zafraAsignarBaseSchema.extend({
  p_modo: z.literal("TRASLADAR"),
  p_persona_id: zafraUuidSchema,
  p_plaza_origen_id: zafraUuidSchema.nullable(),
});

const zafraIntercambiarPersonalSchema = zafraAsignarBaseSchema.extend({
  p_modo: z.literal("INTERCAMBIAR"),
  p_persona_id: zafraUuidSchema,
  p_plaza_origen_id: zafraUuidSchema.nullable(),
  p_persona_destino_id: zafraUuidSchema,
});

const zafraCrearPlazaSchema = zafraEscrituraComunEntradaSchema.extend({
  p_modo: z.literal("CREAR_PLAZA"),
  p_persona_id: zafraUuidSchema,
  p_plaza_origen_id: zafraUuidSchema.nullable(),
  p_destino: zafraDestinoNuevaPlazaSchema,
});

export const zafraAsignarPersonalEntradaSchema = z.union([
  zafraCubrirVacanteExistenteSchema,
  zafraCubrirVacanteNuevaSchema,
  zafraTrasladarPersonalSchema,
  zafraIntercambiarPersonalSchema,
  zafraCrearPlazaSchema,
]);

export const zafraActualizarPersonalEntradaSchema =
  zafraEscrituraComunEntradaSchema.extend({
    p_persona_id: zafraUuidSchema,
    p_datos: z
      .object({
        nombre: z.string().trim().min(1).optional(),
        numero_empleado: z.string().nullable().optional(),
        cedula: z.string().nullable().optional(),
        telefonos: zafraTelefonosSchema.optional(),
        tipo_contrato: zafraContratoSchema.optional(),
      })
      .strict(),
  });

const zafraCantidadPlazasSchema = z
  .object({
    t1: z.number().int().min(0).max(50).optional(),
    t2: z.number().int().min(0).max(50).optional(),
    t3: z.number().int().min(0).max(50).optional(),
    sin_turno: z.number().int().min(0).max(50).optional(),
  })
  .strict();

const zafraCodigoEquipoSchema = z
  .string()
  .min(1)
  .max(40)
  .regex(/^[A-Za-z0-9][A-Za-z0-9 ._/-]{0,39}$/);

const zafraGuardarEquipoBaseSchema = zafraEscrituraComunEntradaSchema.extend({
  p_ubicacion_id: zafraUuidSchema,
  p_cargo_id: zafraUuidSchema.optional(),
  p_cargo_nombre: z.string().min(1).optional(),
  p_departamento: z.string().min(1).optional(),
  p_cantidades: zafraCantidadPlazasSchema.optional(),
});

function validarConfiguracionPlazas(
  entrada: {
    p_cargo_id?: string;
    p_cargo_nombre?: string;
    p_departamento?: string;
    p_cantidades?: {
      t1?: number;
      t2?: number;
      t3?: number;
      sin_turno?: number;
    };
  },
  contexto: z.RefinementCtx,
  requiereTotal: boolean,
) {
  const cantidades = entrada.p_cantidades;
  const total =
    (cantidades?.t1 ?? 0) +
    (cantidades?.t2 ?? 0) +
    (cantidades?.t3 ?? 0) +
    (cantidades?.sin_turno ?? 0);

  if (requiereTotal && total === 0) {
    contexto.addIssue({
      code: "custom",
      path: ["p_cantidades"],
      message: "Debe agregar al menos una plaza.",
    });
  }

  if (total === 0) {
    return;
  }

  if (Boolean(entrada.p_cargo_id) === Boolean(entrada.p_cargo_nombre)) {
    contexto.addIssue({
      code: "custom",
      path: ["p_cargo_id"],
      message: "Debe enviar exactamente un cargo para las plazas nuevas.",
    });
  }

  if (!entrada.p_departamento) {
    contexto.addIssue({
      code: "custom",
      path: ["p_departamento"],
      message: "El departamento es obligatorio para las plazas nuevas.",
    });
  }
}

const zafraRegistrarEquipoSchema = zafraGuardarEquipoBaseSchema
  .extend({
    p_modo: z.literal("REGISTRAR_EQUIPO"),
    p_codigo: zafraCodigoEquipoSchema,
    p_descripcion: z.string().max(100).optional(),
  })
  .superRefine((entrada, contexto) => {
    validarConfiguracionPlazas(entrada, contexto, false);
  });

const zafraIncorporarEquipoSchema = zafraGuardarEquipoBaseSchema
  .extend({
    p_modo: z.literal("INCORPORAR_EQUIPO"),
    p_equipo_id: zafraUuidSchema,
  })
  .superRefine((entrada, contexto) => {
    validarConfiguracionPlazas(entrada, contexto, false);
  });

const zafraAgregarPlazasSchema = zafraGuardarEquipoBaseSchema
  .extend({
    p_modo: z.literal("AGREGAR_PLAZAS"),
    p_equipo_id: zafraUuidSchema,
    p_cantidades: zafraCantidadPlazasSchema,
  })
  .superRefine((entrada, contexto) => {
    validarConfiguracionPlazas(entrada, contexto, true);
  });

export const zafraGuardarEquipoPlazasEntradaSchema = z.discriminatedUnion(
  "p_modo",
  [
    zafraRegistrarEquipoSchema,
    zafraIncorporarEquipoSchema,
    zafraAgregarPlazasSchema,
  ],
);

const zafraMoverEquipoBaseSchema = zafraEscrituraComunEntradaSchema.extend({
  p_equipo_id: zafraUuidSchema,
  p_ubicacion_origen_id: zafraUuidSchema,
  p_ubicacion_destino_id: zafraUuidSchema,
});

const zafraMoverTodosSchema = zafraMoverEquipoBaseSchema
  .extend({
    p_modo: z.literal("TODOS"),
  })
  .refine(
    (entrada) =>
      entrada.p_ubicacion_origen_id !== entrada.p_ubicacion_destino_id,
    {
      path: ["p_ubicacion_destino_id"],
      message: "El destino debe ser diferente del origen.",
    },
  );

const zafraMoverNingunoSchema = zafraMoverEquipoBaseSchema
  .extend({
    p_modo: z.literal("NINGUNO"),
  })
  .refine(
    (entrada) =>
      entrada.p_ubicacion_origen_id !== entrada.p_ubicacion_destino_id,
    {
      path: ["p_ubicacion_destino_id"],
      message: "El destino debe ser diferente del origen.",
    },
  );

const zafraMoverSeleccionSchema = zafraMoverEquipoBaseSchema
  .extend({
    p_modo: z.literal("SELECCION"),
    p_personal_ids: z.array(zafraUuidSchema).min(1),
  })
  .superRefine((entrada, contexto) => {
    if (entrada.p_ubicacion_origen_id === entrada.p_ubicacion_destino_id) {
      contexto.addIssue({
        code: "custom",
        path: ["p_ubicacion_destino_id"],
        message: "El destino debe ser diferente del origen.",
      });
    }

    if (
      new Set(entrada.p_personal_ids).size !== entrada.p_personal_ids.length
    ) {
      contexto.addIssue({
        code: "custom",
        path: ["p_personal_ids"],
        message: "La selección no puede repetir personal.",
      });
    }
  });

const zafraRetirarEquipoSchema = zafraEscrituraComunEntradaSchema.extend({
  p_modo: z.literal("RETIRAR"),
  p_equipo_id: zafraUuidSchema,
  p_ubicacion_origen_id: zafraUuidSchema,
});

export const zafraMoverEquipoEntradaSchema = z.discriminatedUnion("p_modo", [
  zafraMoverTodosSchema,
  zafraMoverNingunoSchema,
  zafraMoverSeleccionSchema,
  zafraRetirarEquipoSchema,
]);

export const zafraRevertirMovimientoEntradaSchema =
  zafraEscrituraComunEntradaSchema.extend({
    p_movimiento_id: zafraUuidSchema,
    p_motivo: z.string().max(500).nullable().optional(),
  });

export const zafraObtenerContextoEntradaSchema = z
  .object({
    p_zafra_id: zafraUuidSchema.nullable().optional(),
    p_desde_revision: zafraRevisionSchema.nullable().optional(),
  })
  .strict();

export const zafraObtenerMovimientosEntradaSchema = z
  .object({
    p_zafra_id: zafraUuidSchema,
    p_antes_revision: zafraRevisionSchema.nullable().optional(),
    p_limite: z.number().int().min(1).max(100).optional(),
  })
  .strict();
