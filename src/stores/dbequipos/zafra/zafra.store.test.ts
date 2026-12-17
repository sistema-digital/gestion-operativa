import { createPinia, setActivePinia } from "pinia";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type {
  ZafraAsignarPersonalEntrada,
  ZafraActualizarPersonalEntrada,
  ZafraContextoCompleto,
  ZafraIncidencia,
  ZafraRespuestaEscritura,
  ZafraRevertirMovimientoEntrada,
} from "./zafra.types";

const obtenerContextoMock = vi.hoisted(() => vi.fn());
const asignarPersonalMock = vi.hoisted(() => vi.fn());
const actualizarPersonalMock = vi.hoisted(() => vi.fn());
const revertirMovimientoMock = vi.hoisted(() => vi.fn());
const ZafraServiceErrorMock = vi.hoisted(
  () =>
    class ZafraServiceError extends Error {
      constructor(
        message: string,
        readonly code: string | null,
        readonly details: string | null,
      ) {
        super(message);
      }
    },
);
const ZafraResponseValidationErrorMock = vi.hoisted(
  () =>
    class ZafraResponseValidationError extends Error {
      constructor() {
        super("Respuesta inválida");
      }
    },
);

vi.mock("./zafra.service", () => ({
  ZafraServiceError: ZafraServiceErrorMock,
  ZafraResponseValidationError: ZafraResponseValidationErrorMock,
  zafraService: {
    obtenerContexto: obtenerContextoMock,
    asignarPersonal: asignarPersonalMock,
    actualizarPersonal: actualizarPersonalMock,
    revertirMovimiento: revertirMovimientoMock,
  },
}));

import { useZafraStore } from "./zafra.store";
import { ZafraServiceError } from "./zafra.service";

const ids = {
  cargo: "11111111-1111-4111-8111-111111111111",
  equipoActivo: "22222222-2222-4222-8222-222222222222",
  equipoSinPlazas: "33333333-3333-4333-8333-333333333333",
  equipoRetirado: "44444444-4444-4444-8444-444444444444",
  movimiento: "56565656-5656-4565-8565-565656565656",
  reversion: "57575757-5757-4575-8575-575757575757",
  personaDirectorio: "55555555-5555-4555-8555-555555555555",
  personaNueva: "58585858-5858-4585-8585-585858585858",
  personaOcupada: "66666666-6666-4666-8666-666666666666",
  personaSinPlaza: "77777777-7777-4777-8777-777777777777",
  personalInvalido: "88888888-8888-4888-8888-888888888888",
  personalOcupado: "99999999-9999-4999-8999-999999999999",
  personalSinPlaza: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
  personalNuevo: "abababab-abab-4bab-8bab-abababababab",
  incidencia: "acacacac-acac-4cac-8cac-acacacacacac",
  plazaInactiva: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
  plazaInvalida: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
  plazaOcupada: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
  plazaVacante: "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee",
  temporada: "ffffffff-ffff-4fff-8fff-ffffffffffff",
  temporadaAlterna: "12121212-1212-4121-8121-121212121212",
  ubicacion: "13131313-1313-4131-8131-131313131313",
};

const marcaTiempo = "2026-12-15T00:00:00.000Z";

function crearPromesaPendiente<T>(): {
  promise: Promise<T>;
  resolve: (value: T) => void;
} {
  let resolver: (value: T | PromiseLike<T>) => void = () => undefined;
  const promise = new Promise<T>((resolve) => {
    resolver = resolve;
  });

  return {
    promise,
    resolve(value: T): void {
      resolver(value);
    },
  };
}

function crearContextoCompleto(): ZafraContextoCompleto {
  const temporada = {
    id: ids.temporada,
    nombre: "Zafra 2027 — PRUEBA",
    fecha_inicio: null,
    fecha_fin: null,
    activo: true,
    revision: 8,
    created_at: marcaTiempo,
  };

  return {
    ok: true,
    modo: "completo",
    zafra: temporada,
    temporadas: [temporada],
    departamentos: ["Operaciones"],
    permisos: {
      ver: true,
      editar_personal: false,
      cubrir_vacante: false,
      registrar_personal: false,
      mover_personal: false,
      mover_equipo: false,
      gestionar_equipo: false,
      gestionar_plaza: false,
      gestionar_incidencia: false,
      revertir: false,
    },
    revision: 8,
    ubicaciones: [
      {
        id: ids.ubicacion,
        zafra_id: ids.temporada,
        nombre: "Frente 1",
        orden: 1,
        activo: true,
      },
    ],
    cargos: [
      {
        id: ids.cargo,
        nombre: "Operador",
        nombre_normalizado: "OPERADOR",
        activo: true,
        created_at: marcaTiempo,
      },
    ],
    personas: [
      {
        id: ids.personaOcupada,
        nombre: "Ana Ficticia",
        numero_empleado: "1001",
        cedula: null,
        telefonos: ["60000001"],
        activo: true,
        created_at: marcaTiempo,
        updated_at: marcaTiempo,
      },
      {
        id: ids.personaSinPlaza,
        nombre: "Beto Ficticio",
        numero_empleado: "1002",
        cedula: null,
        telefonos: [],
        activo: true,
        created_at: marcaTiempo,
        updated_at: marcaTiempo,
      },
      {
        id: ids.personaDirectorio,
        nombre: "Cora Externa",
        numero_empleado: "1003",
        cedula: null,
        telefonos: [],
        activo: true,
        created_at: marcaTiempo,
        updated_at: marcaTiempo,
      },
    ],
    personal: [
      {
        id: ids.personalOcupado,
        zafra_id: ids.temporada,
        persona_id: ids.personaOcupada,
        tipo_contrato: "Permanente",
        cargo_original_id: ids.cargo,
        departamento_original: "Operaciones",
        ubicacion_sin_plaza_id: null,
        turno_sin_plaza: null,
        cargo_sin_plaza_id: null,
        departamento_sin_plaza: null,
        supervisor_sin_plaza: null,
        activo: true,
        created_at: marcaTiempo,
      },
      {
        id: ids.personalSinPlaza,
        zafra_id: ids.temporada,
        persona_id: ids.personaSinPlaza,
        tipo_contrato: "Eventual",
        cargo_original_id: ids.cargo,
        departamento_original: "Operaciones",
        ubicacion_sin_plaza_id: null,
        turno_sin_plaza: null,
        cargo_sin_plaza_id: null,
        departamento_sin_plaza: null,
        supervisor_sin_plaza: null,
        activo: true,
        created_at: marcaTiempo,
      },
    ],
    equipos: [
      {
        id: ids.equipoActivo,
        zafra_id: ids.temporada,
        ubicacion_id: ids.ubicacion,
        codigo: "EQ-01",
        codigo_normalizado: "EQ-01",
        descripcion: "Equipo con plaza",
        activo: true,
        created_at: marcaTiempo,
        updated_at: marcaTiempo,
      },
      {
        id: ids.equipoSinPlazas,
        zafra_id: ids.temporada,
        ubicacion_id: ids.ubicacion,
        codigo: "EQ-02",
        codigo_normalizado: "EQ-02",
        descripcion: null,
        activo: true,
        created_at: marcaTiempo,
        updated_at: marcaTiempo,
      },
      {
        id: ids.equipoRetirado,
        zafra_id: ids.temporada,
        ubicacion_id: null,
        codigo: "EQ-03",
        codigo_normalizado: "EQ-03",
        descripcion: null,
        activo: false,
        created_at: marcaTiempo,
        updated_at: marcaTiempo,
      },
    ],
    plazas: [
      {
        id: ids.plazaOcupada,
        zafra_id: ids.temporada,
        ubicacion_id: ids.ubicacion,
        equipo_id: ids.equipoActivo,
        personal_id: ids.personalOcupado,
        cargo_id: ids.cargo,
        departamento: "Operaciones",
        turno: 1,
        puesto: null,
        supervisor: "Supervisión ficticia",
        contrato_previsto: null,
        activo: true,
        created_at: marcaTiempo,
        updated_at: marcaTiempo,
      },
      {
        id: ids.plazaVacante,
        zafra_id: ids.temporada,
        ubicacion_id: ids.ubicacion,
        equipo_id: ids.equipoActivo,
        personal_id: null,
        cargo_id: ids.cargo,
        departamento: "Operaciones",
        turno: 2,
        puesto: null,
        supervisor: null,
        contrato_previsto: "Eventual",
        activo: true,
        created_at: marcaTiempo,
        updated_at: marcaTiempo,
      },
      {
        id: ids.plazaInactiva,
        zafra_id: ids.temporada,
        ubicacion_id: ids.ubicacion,
        equipo_id: ids.equipoActivo,
        personal_id: null,
        cargo_id: ids.cargo,
        departamento: "Operaciones",
        turno: 3,
        puesto: null,
        supervisor: null,
        contrato_previsto: null,
        activo: false,
        created_at: marcaTiempo,
        updated_at: marcaTiempo,
      },
      {
        id: ids.plazaInvalida,
        zafra_id: ids.temporada,
        ubicacion_id: ids.ubicacion,
        equipo_id: null,
        personal_id: ids.personalInvalido,
        cargo_id: ids.cargo,
        departamento: "Operaciones",
        turno: 3,
        puesto: "Puesto ficticio",
        supervisor: null,
        contrato_previsto: null,
        activo: true,
        created_at: marcaTiempo,
        updated_at: marcaTiempo,
      },
    ],
    incidencias: [],
    turnos: [
      { id: 1, nombre: "Turno 1" },
      { id: 2, nombre: "Turno 2" },
      { id: 3, nombre: "Turno 3" },
      { id: null, nombre: "Sin turno" },
    ],
    movimientos: [],
    resumen: {
      personal: 2,
      plazas: 3,
      ocupadas: 1,
      vacantes: 1,
      sin_plaza: 1,
      equipos: 3,
      equipos_sin_ubicacion: 1,
    },
  };
}

function crearRespuestaEscritura(
  operacionId: string,
  revision: number,
): ZafraRespuestaEscritura {
  return {
    ok: true,
    operacion_id: operacionId,
    revision,
    cambios: {
      personas: [],
      personal: [],
      cargos: [],
      equipos: [],
      plazas: [],
      ubicaciones: [],
      incidencias: [],
    },
    eliminados: {
      personas: [],
      personal: [],
      cargos: [],
      equipos: [],
      plazas: [],
      ubicaciones: [],
      incidencias: [],
    },
    movimiento: {
      id: ids.movimiento,
      zafra_id: ids.temporada,
      operacion_id: operacionId,
      tipo: "PRUEBA",
      revision,
      realizado_por: ids.personaOcupada,
      realizado_por_nombre: "Usuario de prueba",
      realizado_at: marcaTiempo,
      motivo: null,
      reversion_de_id: null,
      detalle: {},
    },
  };
}

function crearIncidenciaPrueba(): ZafraIncidencia {
  return {
    id: ids.incidencia,
    zafra_id: ids.temporada,
    plaza_id: ids.plazaVacante,
    personal_titular_id: null,
    personal_cobertura_id: ids.personalSinPlaza,
    tipo: "COBERTURA",
    fecha: "2026-12-17",
    inicio: null,
    fin: null,
    observacion: null,
    destino: {
      plaza_id: ids.plazaVacante,
      ubicacion_id: ids.ubicacion,
      ubicacion: "Frente 1",
      equipo_id: ids.equipoActivo,
      equipo: "EQ-01",
      cargo: "Operador",
      departamento: "Operaciones",
      turno: 2,
    },
    origen: null,
    titular_nombre: null,
    cobertura_nombre: "Beto Ficticio",
    registrado_por: ids.personaOcupada,
    created_at: marcaTiempo,
    updated_at: marcaTiempo,
    anulado_at: null,
    anulado_por: null,
    motivo_anulacion: null,
  };
}

function habilitarPermisos(
  contexto: ZafraContextoCompleto,
): ZafraContextoCompleto {
  return {
    ...contexto,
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
  };
}

describe("useZafraStore", () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    vi.clearAllMocks();
  });

  it("carga una sola vez y proyecta la matriz, directorio y catálogos", async () => {
    obtenerContextoMock.mockResolvedValue(crearContextoCompleto());
    const store = useZafraStore();

    await Promise.all([
      store.cargarContextoInicial(),
      store.cargarContextoInicial(),
    ]);

    expect(obtenerContextoMock).toHaveBeenCalledTimes(1);
    expect(obtenerContextoMock).toHaveBeenCalledWith({});
    expect(store.filasMatriz.map((fila) => fila.id)).toEqual([
      ids.plazaOcupada,
      ids.plazaVacante,
      ids.personalSinPlaza,
    ]);
    expect(store.vacantes.map((fila) => fila.id)).toEqual([ids.plazaVacante]);
    expect(store.personalSinPlaza.map((fila) => fila.id)).toEqual([
      ids.personalSinPlaza,
    ]);
    expect(store.directorioExterno.map((fila) => fila.personaId)).toEqual([
      ids.personaDirectorio,
    ]);
    expect(store.indicadores).toMatchObject({
      personalRegistrado: 2,
      plazasActivas: 3,
      ocupadas: 1,
      vacantes: 1,
      personalSinPlaza: 1,
      sinFrente: 1,
      sinTurno: 1,
    });
    expect(store.referenciasInvalidas).toContainEqual({
      origen: "plaza",
      origenId: ids.plazaInvalida,
      campo: "personal_id",
      referenciaId: ids.personalInvalido,
    });
    expect(
      store.equiposIncorporadosSinPlaza.map((equipo) => equipo.id),
    ).toEqual([ids.equipoSinPlazas]);
    expect(
      store.equiposDisponiblesORetirados.map((equipo) => equipo.id),
    ).toEqual([ids.equipoRetirado]);
    expect(store.buscarFilas("ana ficticia").map((fila) => fila.id)).toEqual([
      ids.plazaOcupada,
    ]);
  });

  it("reemplaza el contexto al cambiar temporada y conserva el anterior ante error", async () => {
    const contextoInicial = crearContextoCompleto();
    const temporadaAlterna = {
      ...contextoInicial.zafra,
      id: ids.temporadaAlterna,
      nombre: "Otra zafra ficticia",
    };
    const contextoAlterno: ZafraContextoCompleto = {
      ...contextoInicial,
      zafra: temporadaAlterna,
      temporadas: [temporadaAlterna],
      personas: [],
      personal: [],
      equipos: [],
      plazas: [],
    };
    obtenerContextoMock
      .mockResolvedValueOnce(contextoInicial)
      .mockResolvedValueOnce(contextoAlterno)
      .mockRejectedValueOnce(new Error("Sin conexión"));
    const store = useZafraStore();

    await store.cargarContextoInicial();
    await store.cargarContextoInicial(ids.temporadaAlterna);

    expect(store.temporada?.id).toBe(ids.temporadaAlterna);
    expect(store.filasMatriz).toEqual([]);

    await store.cargarContextoInicial(ids.temporada);

    expect(store.temporada?.id).toBe(ids.temporadaAlterna);
    expect(store.error).toBe("Sin conexión");
    expect(store.contextoCargado).toBe(true);
  });

  it("limpia el contexto y descarta la respuesta que llega después del cierre de sesión", async () => {
    const pendiente = crearPromesaPendiente<ZafraContextoCompleto>();
    obtenerContextoMock.mockImplementation(() => pendiente.promise);
    const store = useZafraStore();
    const carga = store.cargarContextoInicial();

    store.limpiarContexto();
    pendiente.resolve(crearContextoCompleto());
    await carga;

    expect(store.temporada).toBeNull();
    expect(store.filasMatriz).toEqual([]);
    expect(store.directorioExterno).toEqual([]);
    expect(store.loading).toBe(false);
  });

  it("escribe una vez, aplica el delta consecutivo y actualiza las proyecciones sin recargar", async () => {
    const contexto = habilitarPermisos(crearContextoCompleto());
    const persona = contexto.personas.find(
      (fila) => fila.id === ids.personaSinPlaza,
    );
    if (!persona) {
      throw new Error("La persona ficticia requerida no existe.");
    }

    obtenerContextoMock.mockResolvedValue(contexto);
    actualizarPersonalMock.mockImplementation(
      async (entrada: ZafraActualizarPersonalEntrada) => ({
        ...crearRespuestaEscritura(entrada.p_operacion_id, 9),
        cambios: {
          personas: [{ ...persona, nombre: "Beto actualizado" }],
          personal: [],
          cargos: [],
          equipos: [],
          plazas: [],
          ubicaciones: [],
        },
      }),
    );
    const store = useZafraStore();

    await store.cargarContextoInicial();
    await store.ejecutarEscritura({
      tipo: "actualizarPersonal",
      entrada: {
        p_persona_id: ids.personaSinPlaza,
        p_datos: { nombre: "Beto actualizado" },
      },
    });

    expect(actualizarPersonalMock).toHaveBeenCalledTimes(1);
    expect(obtenerContextoMock).toHaveBeenCalledTimes(1);
    expect(store.revision).toBe(9);
    expect(
      store.buscarFilas("beto actualizado").map((fila) => fila.id),
    ).toEqual([ids.personalSinPlaza]);
    expect(store.operacionPendiente).toBeNull();
  });

  it("acepta incidencias en el delta y conserva la colección normalizada", async () => {
    const contexto = habilitarPermisos(crearContextoCompleto());
    const incidencia = crearIncidenciaPrueba();
    contexto.incidencias = [incidencia];
    obtenerContextoMock.mockResolvedValue(contexto);
    actualizarPersonalMock
      .mockImplementationOnce(
        async (entrada: ZafraActualizarPersonalEntrada) => ({
          ...crearRespuestaEscritura(entrada.p_operacion_id, 9),
          cambios: {
            personas: [],
            personal: [],
            cargos: [],
            equipos: [],
            plazas: [],
            ubicaciones: [],
            incidencias: [
              { ...incidencia, observacion: "Cobertura confirmada" },
            ],
          },
        }),
      )
      .mockImplementationOnce(async (entrada: ZafraActualizarPersonalEntrada) =>
        crearRespuestaEscritura(entrada.p_operacion_id, 10),
      );
    const store = useZafraStore();

    await store.cargarContextoInicial();
    await store.ejecutarEscritura({
      tipo: "actualizarPersonal",
      entrada: {
        p_persona_id: ids.personaSinPlaza,
        p_datos: { nombre: "Beto Ficticio" },
      },
    });

    expect(store.requiereSincronizacion).toBe(false);
    expect(store.incidenciasPorId[ids.incidencia]?.observacion).toBe(
      "Cobertura confirmada",
    );
    expect(store.incidencias).toHaveLength(1);
    expect(store.revision).toBe(9);

    await store.ejecutarEscritura({
      tipo: "actualizarPersonal",
      entrada: {
        p_persona_id: ids.personaSinPlaza,
        p_datos: { nombre: "Beto Ficticio" },
      },
    });

    expect(store.incidencias).toHaveLength(1);
    expect(store.revision).toBe(10);
  });

  it("retiene el UUID y el payload tras un timeout, y bloquea el doble envío", async () => {
    const contexto = habilitarPermisos(crearContextoCompleto());
    const respuestaPendiente = crearPromesaPendiente<ZafraRespuestaEscritura>();
    const entradaReintentada =
      crearPromesaPendiente<ZafraActualizarPersonalEntrada>();
    const telefonos = ["60000009"];

    obtenerContextoMock.mockResolvedValue(contexto);
    actualizarPersonalMock
      .mockRejectedValueOnce(new Error("Tiempo de espera agotado"))
      .mockImplementationOnce((entrada: ZafraActualizarPersonalEntrada) => {
        entradaReintentada.resolve(entrada);
        return respuestaPendiente.promise;
      });
    const store = useZafraStore();

    await store.cargarContextoInicial();
    await store.ejecutarEscritura({
      tipo: "actualizarPersonal",
      entrada: { p_persona_id: ids.personaOcupada, p_datos: { telefonos } },
    });
    telefonos.push("60000010");
    await store.cargarContextoInicial(ids.temporadaAlterna);

    expect(obtenerContextoMock).toHaveBeenCalledTimes(1);
    expect(store.temporada?.id).toBe(ids.temporada);

    const reintento = store.reintentarEscritura();
    const primeraEntrada = await entradaReintentada.promise;
    await store.ejecutarEscritura({
      tipo: "actualizarPersonal",
      entrada: { p_persona_id: ids.personaOcupada, p_datos: { telefonos } },
    });

    expect(actualizarPersonalMock).toHaveBeenCalledTimes(2);
    expect(store.escribiendo).toBe(true);
    expect(store.operacionPendiente?.operacionId).toBe(
      primeraEntrada.p_operacion_id,
    );
    expect(primeraEntrada.p_datos.telefonos).toEqual(["60000009"]);

    respuestaPendiente.resolve(
      crearRespuestaEscritura(primeraEntrada.p_operacion_id, 9),
    );
    await reintento;

    expect(actualizarPersonalMock).toHaveBeenCalledTimes(2);
    expect(actualizarPersonalMock.mock.calls[0]?.[0]).toMatchObject({
      p_operacion_id: primeraEntrada.p_operacion_id,
      p_revision_esperada: 8,
      p_datos: { telefonos: ["60000009"] },
    });
    expect(actualizarPersonalMock.mock.calls[1]?.[0]).toEqual(
      actualizarPersonalMock.mock.calls[0]?.[0],
    );
  });

  it("marca sincronización ante conflicto 40001 sin mutar la caché", async () => {
    const contexto = habilitarPermisos(crearContextoCompleto());
    obtenerContextoMock.mockResolvedValue(contexto);
    actualizarPersonalMock.mockRejectedValue(
      new ZafraServiceError("Revisión obsoleta", "40001", null),
    );
    const store = useZafraStore();

    await store.cargarContextoInicial();
    const plazaAntes = store.plazasPorId[ids.plazaVacante];
    await store.ejecutarEscritura({
      tipo: "actualizarPersonal",
      entrada: { p_persona_id: ids.personaOcupada, p_datos: { nombre: "Ana" } },
    });

    expect(store.errorOperacion).toBe(
      "Revisión obsoleta Sincroniza el contexto antes de continuar.",
    );
    expect(store.requiereSincronizacion).toBe(true);
    expect(store.plazasPorId[ids.plazaVacante]).toEqual(plazaAntes);
    expect(store.revision).toBe(8);
    expect(store.operacionPendiente).toBeNull();
  });

  it("ignora un delta viejo y no aplica un salto de revisión", async () => {
    const contexto = habilitarPermisos(crearContextoCompleto());
    obtenerContextoMock.mockResolvedValue(contexto);
    actualizarPersonalMock
      .mockImplementationOnce(async (entrada: ZafraActualizarPersonalEntrada) =>
        crearRespuestaEscritura(entrada.p_operacion_id, 8),
      )
      .mockImplementationOnce(
        async (entrada: ZafraActualizarPersonalEntrada) => ({
          ...crearRespuestaEscritura(entrada.p_operacion_id, 10),
          eliminados: {
            personas: [],
            personal: [],
            cargos: [],
            equipos: [],
            plazas: [ids.plazaVacante],
            ubicaciones: [],
          },
        }),
      );
    const store = useZafraStore();

    await store.cargarContextoInicial();
    await store.ejecutarEscritura({
      tipo: "actualizarPersonal",
      entrada: { p_persona_id: ids.personaOcupada, p_datos: { nombre: "Ana" } },
    });
    expect(store.revision).toBe(8);
    expect(store.requiereSincronizacion).toBe(false);

    await store.ejecutarEscritura({
      tipo: "actualizarPersonal",
      entrada: { p_persona_id: ids.personaOcupada, p_datos: { nombre: "Ana" } },
    });
    expect(store.requiereSincronizacion).toBe(true);
    expect(store.plazasPorId[ids.plazaVacante]).toBeDefined();
    expect(store.revision).toBe(8);
  });

  it("aplica una reversión, elimina filas y marca el movimiento original", async () => {
    const contexto = habilitarPermisos(crearContextoCompleto());
    const original = crearRespuestaEscritura(ids.movimiento, 8).movimiento;
    contexto.movimientos = [{ ...original, revertido: false }];
    obtenerContextoMock.mockResolvedValue(contexto);
    revertirMovimientoMock.mockImplementation(
      async (entrada: ZafraRevertirMovimientoEntrada) => ({
        ...crearRespuestaEscritura(entrada.p_operacion_id, 9),
        eliminados: {
          personas: [],
          personal: [],
          cargos: [],
          equipos: [],
          plazas: [ids.plazaVacante],
          ubicaciones: [],
        },
        movimiento: {
          ...crearRespuestaEscritura(entrada.p_operacion_id, 9).movimiento,
          id: ids.reversion,
          reversion_de_id: ids.movimiento,
        },
      }),
    );
    const store = useZafraStore();

    await store.cargarContextoInicial();
    await store.ejecutarEscritura({
      tipo: "revertirMovimiento",
      entrada: { p_movimiento_id: ids.movimiento, p_motivo: null },
    });

    expect(store.plazasPorId[ids.plazaVacante]).toBeUndefined();
    expect(store.historialPorId[ids.movimiento]?.revertido).toBe(true);
    expect(store.historialPorId[ids.reversion]?.reversion_de_id).toBe(
      ids.movimiento,
    );
  });

  it("cubre una vacante con una sola RPC, conserva el origen y aplica su delta", async () => {
    const contexto = habilitarPermisos(crearContextoCompleto());
    const plazaOrigen = contexto.plazas.find(
      (plaza) => plaza.id === ids.plazaOcupada,
    );
    const plazaDestino = contexto.plazas.find(
      (plaza) => plaza.id === ids.plazaVacante,
    );
    if (!plazaOrigen || !plazaDestino) {
      throw new Error(
        "El contexto ficticio no contiene las plazas requeridas.",
      );
    }
    obtenerContextoMock.mockResolvedValue(contexto);
    asignarPersonalMock.mockImplementation(
      async (entrada: ZafraAsignarPersonalEntrada) => ({
        ...crearRespuestaEscritura(entrada.p_operacion_id, 9),
        cambios: {
          personas: [],
          personal: [],
          cargos: [],
          equipos: [],
          plazas: [
            { ...plazaOrigen, personal_id: null },
            { ...plazaDestino, personal_id: ids.personalOcupado },
          ],
          ubicaciones: [],
        },
      }),
    );
    const store = useZafraStore();

    await store.cargarContextoInicial();
    await store.ejecutarEscritura({
      tipo: "asignarPersonal",
      entrada: {
        p_modo: "CUBRIR_VACANTE",
        p_persona_id: ids.personaOcupada,
        p_plaza_id: ids.plazaVacante,
        p_plaza_origen_id: ids.plazaOcupada,
      },
    });

    expect(asignarPersonalMock).toHaveBeenCalledTimes(1);
    expect(asignarPersonalMock).toHaveBeenCalledWith(
      expect.objectContaining({
        p_modo: "CUBRIR_VACANTE",
        p_persona_id: ids.personaOcupada,
        p_plaza_id: ids.plazaVacante,
        p_plaza_origen_id: ids.plazaOcupada,
      }),
    );
    expect(store.plazasPorId[ids.plazaOcupada]?.personal_id).toBeNull();
    expect(store.plazasPorId[ids.plazaVacante]?.personal_id).toBe(
      ids.personalOcupado,
    );
    expect(store.vacantes.map((fila) => fila.plazaId)).toEqual([
      ids.plazaOcupada,
    ]);
    expect(store.revision).toBe(9);
  });

  it("rechaza una cobertura con origen sin mover_personal sin alterar el estado", async () => {
    const contexto = habilitarPermisos(crearContextoCompleto());
    contexto.permisos = { ...contexto.permisos, mover_personal: false };
    obtenerContextoMock.mockResolvedValue(contexto);
    const store = useZafraStore();

    await store.cargarContextoInicial();
    const destinoAntes = store.plazasPorId[ids.plazaVacante];
    await store.ejecutarEscritura({
      tipo: "asignarPersonal",
      entrada: {
        p_modo: "CUBRIR_VACANTE",
        p_persona_id: ids.personaOcupada,
        p_plaza_id: ids.plazaVacante,
        p_plaza_origen_id: ids.plazaOcupada,
      },
    });

    expect(asignarPersonalMock).not.toHaveBeenCalled();
    expect(store.plazasPorId[ids.plazaVacante]).toEqual(destinoAntes);
    expect(store.revision).toBe(8);
  });

  it("registra y asigna una persona nueva con un delta en una sola RPC", async () => {
    const contexto = habilitarPermisos(crearContextoCompleto());
    const plazaDestino = contexto.plazas.find(
      (plaza) => plaza.id === ids.plazaVacante,
    );
    if (!plazaDestino) {
      throw new Error("El contexto ficticio no contiene la plaza vacante.");
    }
    const personaNueva = {
      id: ids.personaNueva,
      nombre: "Nueva Ficticia",
      numero_empleado: "0012",
      cedula: null,
      telefonos: ["06000123"],
      activo: true,
      created_at: marcaTiempo,
      updated_at: marcaTiempo,
    };
    const personalNuevo = {
      id: ids.personalNuevo,
      zafra_id: ids.temporada,
      persona_id: ids.personaNueva,
      tipo_contrato: "Eventual" as const,
      cargo_original_id: ids.cargo,
      departamento_original: "Operaciones",
      ubicacion_sin_plaza_id: null,
      turno_sin_plaza: null,
      cargo_sin_plaza_id: null,
      departamento_sin_plaza: null,
      supervisor_sin_plaza: null,
      activo: true,
      created_at: marcaTiempo,
    };
    obtenerContextoMock.mockResolvedValue(contexto);
    asignarPersonalMock.mockImplementation(
      async (entrada: ZafraAsignarPersonalEntrada) => ({
        ...crearRespuestaEscritura(entrada.p_operacion_id, 9),
        cambios: {
          personas: [personaNueva],
          personal: [personalNuevo],
          cargos: [],
          equipos: [],
          plazas: [{ ...plazaDestino, personal_id: ids.personalNuevo }],
          ubicaciones: [],
        },
      }),
    );
    const store = useZafraStore();

    await store.cargarContextoInicial();
    await store.ejecutarEscritura({
      tipo: "asignarPersonal",
      entrada: {
        p_modo: "CUBRIR_VACANTE",
        p_plaza_id: ids.plazaVacante,
        p_datos_persona: {
          nombre: "Nueva Ficticia",
          numero_empleado: "0012",
          cedula: null,
          telefonos: ["06000123"],
          tipo_contrato: "Eventual",
        },
        p_confirmar_homonimo: true,
      },
    });

    expect(asignarPersonalMock).toHaveBeenCalledTimes(1);
    expect(asignarPersonalMock).toHaveBeenCalledWith(
      expect.objectContaining({
        p_modo: "CUBRIR_VACANTE",
        p_plaza_id: ids.plazaVacante,
        p_datos_persona: {
          nombre: "Nueva Ficticia",
          numero_empleado: "0012",
          cedula: null,
          telefonos: ["06000123"],
          tipo_contrato: "Eventual",
        },
        p_confirmar_homonimo: true,
      }),
    );
    const filaRegistrada = store.filasMatriz.find(
      (fila) => fila.plazaId === ids.plazaVacante,
    );
    expect(filaRegistrada).toMatchObject({
      nombre: "Nueva Ficticia",
      telefonos: ["06000123"],
      contrato: "Eventual",
    });
    expect(store.vacantes).toHaveLength(0);
    expect(store.revision).toBe(9);
  });

  it("no invoca la RPC sin permiso o fuera de temporada PRUEBA", async () => {
    const sinPermiso = crearContextoCompleto();
    obtenerContextoMock.mockResolvedValueOnce(sinPermiso);
    const storeSinPermiso = useZafraStore();

    await storeSinPermiso.cargarContextoInicial();
    await storeSinPermiso.ejecutarEscritura({
      tipo: "actualizarPersonal",
      entrada: { p_persona_id: ids.personaOcupada, p_datos: { nombre: "Ana" } },
    });

    const produccion = habilitarPermisos(crearContextoCompleto());
    produccion.zafra = { ...produccion.zafra, nombre: "Zafra 2027" };
    produccion.temporadas = [produccion.zafra];
    obtenerContextoMock.mockResolvedValueOnce(produccion);
    const storeProduccion = useZafraStore();

    await storeProduccion.cargarContextoInicial();
    await storeProduccion.ejecutarEscritura({
      tipo: "actualizarPersonal",
      entrada: { p_persona_id: ids.personaOcupada, p_datos: { nombre: "Ana" } },
    });

    expect(actualizarPersonalMock).not.toHaveBeenCalled();
  });
});
