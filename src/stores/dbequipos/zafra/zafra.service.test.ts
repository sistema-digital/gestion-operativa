import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  zafraAsignarPersonalEntradaSchema,
  zafraContextoRespuestaSchema,
  zafraMoverEquipoEntradaSchema,
  zafraRevisionSchema,
  zafraTurnoSchema,
} from "./zafra.schemas";

const rpcMock = vi.hoisted(() => vi.fn());
const fromMock = vi.hoisted(() => vi.fn());
const schemaMock = vi.hoisted(() =>
  vi.fn(() => ({ rpc: rpcMock, from: fromMock })),
);

vi.mock("@/lib/supabase", () => ({
  supabaseEquipos: { schema: schemaMock },
}));

import {
  ZAFRA_RPC,
  ZafraResponseValidationError,
  ZafraServiceError,
  zafraService,
} from "./zafra.service";

const ids = {
  zafra: "11111111-1111-4111-8111-111111111111",
  operacion: "22222222-2222-4222-8222-222222222222",
  plaza: "33333333-3333-4333-8333-333333333333",
  persona: "44444444-4444-4444-8444-444444444444",
  personal: "66666666-6666-4666-8666-666666666666",
  equipo: "77777777-7777-4777-8777-777777777777",
  ubicacionOrigen: "88888888-8888-4888-8888-888888888888",
  ubicacionDestino: "99999999-9999-4999-8999-999999999999",
  movimiento: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
  actor: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
  incidencia: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
};

const marcaTiempo = "2026-12-15T00:00:00.000Z";

const respuestaEscritura = {
  ok: true,
  operacion_id: ids.operacion,
  revision: 1,
  cambios: {
    personas: [],
    personal: [],
    cargos: [],
    equipos: [],
    plazas: [],
    ubicaciones: [],
  },
  eliminados: {
    personas: [],
    personal: [],
    cargos: [],
    equipos: [],
    plazas: [],
    ubicaciones: [],
  },
  movimiento: {
    id: ids.movimiento,
    zafra_id: ids.zafra,
    operacion_id: ids.operacion,
    tipo: "PRUEBA",
    revision: 1,
    realizado_por: ids.actor,
    realizado_por_nombre: "Usuario de prueba",
    realizado_at: "2026-12-15T00:00:00.000Z",
    motivo: null,
    reversion_de_id: null,
    detalle: {},
  },
};

const respuestaContextoSinCambios = {
  ok: true,
  modo: "sin_cambios",
  zafra: {
    id: ids.zafra,
    nombre: "Zafra de prueba",
    fecha_inicio: null,
    fecha_fin: null,
    activo: true,
    revision: 1,
    created_at: "2026-12-15T00:00:00.000Z",
  },
  temporadas: [],
  departamentos: [],
  permisos: {
    ver: true,
    editar_personal: true,
    cubrir_vacante: true,
    registrar_personal: true,
    mover_personal: true,
    mover_equipo: true,
    gestionar_equipo: true,
    gestionar_plaza: true,
    gestionar_incidencia: true,
    revertir: true,
  },
  desde_revision: 1,
  revision: 1,
  operaciones: [],
};

const respuestaHistorial = {
  ok: true,
  zafra_id: ids.zafra,
  movimientos: [],
  hay_mas: false,
  siguiente_cursor: null,
};

describe("zafraService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    rpcMock.mockImplementation(async (rpcName: string) => {
      if (rpcName === ZAFRA_RPC.obtenerContexto) {
        return { data: respuestaContextoSinCambios, error: null };
      }
      if (rpcName === ZAFRA_RPC.obtenerMovimientos) {
        return { data: respuestaHistorial, error: null };
      }
      return { data: respuestaEscritura, error: null };
    });
  });

  it("llama las siete RPC exactas mediante el esquema zafra", async () => {
    await zafraService.obtenerContexto();
    await zafraService.asignarPersonal({
      p_zafra_id: ids.zafra,
      p_operacion_id: ids.operacion,
      p_revision_esperada: 1,
      p_modo: "CUBRIR_VACANTE",
      p_plaza_id: ids.plaza,
      p_persona_id: ids.persona,
    });
    await zafraService.actualizarPersonal({
      p_zafra_id: ids.zafra,
      p_operacion_id: ids.operacion,
      p_revision_esperada: 1,
      p_persona_id: ids.persona,
      p_datos: { telefonos: [] },
    });
    await zafraService.guardarEquipoPlazas({
      p_zafra_id: ids.zafra,
      p_operacion_id: ids.operacion,
      p_revision_esperada: 1,
      p_modo: "REGISTRAR_EQUIPO",
      p_ubicacion_id: ids.ubicacionDestino,
      p_codigo: "EQ-01",
    });
    await zafraService.moverEquipo({
      p_zafra_id: ids.zafra,
      p_operacion_id: ids.operacion,
      p_revision_esperada: 1,
      p_modo: "SELECCION",
      p_equipo_id: ids.equipo,
      p_ubicacion_origen_id: ids.ubicacionOrigen,
      p_ubicacion_destino_id: ids.ubicacionDestino,
      p_personal_ids: [ids.personal],
    });
    await zafraService.revertirMovimiento({
      p_zafra_id: ids.zafra,
      p_operacion_id: ids.operacion,
      p_revision_esperada: 1,
      p_movimiento_id: ids.movimiento,
      p_motivo: null,
    });
    await zafraService.obtenerMovimientos({ p_zafra_id: ids.zafra });

    expect(schemaMock).toHaveBeenCalledTimes(7);
    expect(schemaMock).toHaveBeenCalledWith("zafra");
    expect(rpcMock.mock.calls.map(([rpcName]) => rpcName)).toEqual([
      "rpc_obtener_contexto",
      "rpc_asignar_personal",
      "rpc_actualizar_personal",
      "rpc_guardar_equipo_plazas",
      "rpc_mover_equipo",
      "rpc_revertir_movimiento",
      "rpc_obtener_movimientos",
    ]);
    expect(fromMock).not.toHaveBeenCalled();
  });

  it("omite defaults y conserva null cuando el contrato lo requiere", async () => {
    await zafraService.obtenerContexto();
    await zafraService.asignarPersonal({
      p_zafra_id: ids.zafra,
      p_operacion_id: ids.operacion,
      p_revision_esperada: 1,
      p_modo: "TRASLADAR",
      p_plaza_id: ids.plaza,
      p_persona_id: ids.persona,
      p_plaza_origen_id: null,
    });
    await zafraService.obtenerMovimientos({ p_zafra_id: ids.zafra });

    expect(rpcMock).toHaveBeenNthCalledWith(1, "rpc_obtener_contexto", {});
    expect(rpcMock).toHaveBeenNthCalledWith(2, "rpc_asignar_personal", {
      p_zafra_id: ids.zafra,
      p_operacion_id: ids.operacion,
      p_revision_esperada: 1,
      p_modo: "TRASLADAR",
      p_plaza_id: ids.plaza,
      p_persona_id: ids.persona,
      p_plaza_origen_id: null,
    });
    expect(rpcMock).toHaveBeenNthCalledWith(3, "rpc_obtener_movimientos", {
      p_zafra_id: ids.zafra,
    });
  });

  it("usa IDs de personal, no IDs de persona, para mover una selección", async () => {
    await zafraService.moverEquipo({
      p_zafra_id: ids.zafra,
      p_operacion_id: ids.operacion,
      p_revision_esperada: 1,
      p_modo: "SELECCION",
      p_equipo_id: ids.equipo,
      p_ubicacion_origen_id: ids.ubicacionOrigen,
      p_ubicacion_destino_id: ids.ubicacionDestino,
      p_personal_ids: [ids.personal],
    });

    expect(rpcMock).toHaveBeenCalledWith("rpc_mover_equipo", {
      p_zafra_id: ids.zafra,
      p_operacion_id: ids.operacion,
      p_revision_esperada: 1,
      p_modo: "SELECCION",
      p_equipo_id: ids.equipo,
      p_ubicacion_origen_id: ids.ubicacionOrigen,
      p_ubicacion_destino_id: ids.ubicacionDestino,
      p_personal_ids: [ids.personal],
    });
    expect(rpcMock).not.toHaveBeenCalledWith(
      "rpc_mover_equipo",
      expect.objectContaining({ p_persona_ids: [ids.persona] }),
    );
  });

  it("rechaza entradas inválidas y acepta contexto incremental sin arrays completos", () => {
    expect(() =>
      zafraRevisionSchema.parse(Number.MAX_SAFE_INTEGER + 1),
    ).toThrow();
    expect(() => zafraTurnoSchema.parse(4)).toThrow();
    expect(() =>
      zafraAsignarPersonalEntradaSchema.parse({
        p_zafra_id: "no-es-uuid",
        p_operacion_id: ids.operacion,
        p_revision_esperada: 1.5,
        p_modo: "TRASLADAR",
        p_plaza_id: ids.plaza,
        p_persona_id: ids.persona,
        p_plaza_origen_id: null,
      }),
    ).toThrow();
    expect(() =>
      zafraMoverEquipoEntradaSchema.parse({
        p_zafra_id: ids.zafra,
        p_operacion_id: ids.operacion,
        p_revision_esperada: 1,
        p_modo: "RETIRAR",
        p_equipo_id: ids.equipo,
        p_ubicacion_origen_id: ids.ubicacionOrigen,
        p_ubicacion_destino_id: ids.ubicacionDestino,
      }),
    ).toThrow();

    const incremental = zafraContextoRespuestaSchema.parse({
      ok: true,
      modo: "incremental",
      zafra: respuestaContextoSinCambios.zafra,
      temporadas: [],
      departamentos: [],
      permisos: respuestaContextoSinCambios.permisos,
      desde_revision: 0,
      revision: 1,
      operaciones: [respuestaEscritura],
    });

    expect(incremental.modo).toBe("incremental");
    expect("plazas" in incremental).toBe(false);

    const completo = zafraContextoRespuestaSchema.parse({
      ok: true,
      modo: "completo",
      zafra: respuestaContextoSinCambios.zafra,
      temporadas: [],
      departamentos: [],
      permisos: respuestaContextoSinCambios.permisos,
      revision: 1,
      ubicaciones: [],
      cargos: [],
      personas: [],
      personal: [],
      equipos: [],
      plazas: [],
      turnos: [],
      movimientos: [],
      incidencias: [
        {
          id: ids.incidencia,
          zafra_id: ids.zafra,
          plaza_id: ids.plaza,
          personal_titular_id: null,
          personal_cobertura_id: ids.personal,
          tipo: "COBERTURA",
          fecha: "2026-12-17",
          inicio: null,
          fin: null,
          observacion: null,
          destino: {
            plaza_id: ids.plaza,
            ubicacion_id: ids.ubicacionDestino,
            ubicacion: "Frente ficticio",
            equipo_id: ids.equipo,
            equipo: "EQ-01",
            cargo: "Operador",
            departamento: "Operaciones",
            turno: 1,
          },
          origen: null,
          titular_nombre: null,
          cobertura_nombre: "Personal ficticio",
          registrado_por: ids.actor,
          created_at: marcaTiempo,
          updated_at: marcaTiempo,
          anulado_at: null,
          anulado_por: null,
          motivo_anulacion: null,
        },
      ],
      resumen: {
        personal: 0,
        plazas: 0,
        ocupadas: 0,
        vacantes: 0,
        sin_plaza: 0,
        equipos: 0,
        equipos_sin_ubicacion: 0,
      },
    });

    expect(completo.modo).toBe("completo");
    if (completo.modo !== "completo") {
      throw new Error("Se esperaba un contexto completo de Zafra.");
    }
    expect(completo.incidencias).toHaveLength(1);
  });

  it("propaga una respuesta inválida como error tipado", async () => {
    rpcMock.mockResolvedValue({ data: { ok: true }, error: null });

    await expect(zafraService.obtenerContexto()).rejects.toBeInstanceOf(
      ZafraResponseValidationError,
    );
  });

  it("propaga el error de la RPC como error tipado", async () => {
    rpcMock.mockResolvedValue({
      data: null,
      error: {
        message: "Permiso insuficiente",
        code: "42501",
        details: "Sin permiso para acceder a Zafra",
      },
    });

    await expect(zafraService.obtenerContexto()).rejects.toMatchObject({
      name: ZafraServiceError.name,
      code: "42501",
    });
  });
});
