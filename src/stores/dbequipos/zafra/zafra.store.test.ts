import { createPinia, setActivePinia } from "pinia";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { ZafraContextoCompleto } from "./zafra.types";

const obtenerContextoMock = vi.hoisted(() => vi.fn());

vi.mock("./zafra.service", () => ({
  zafraService: { obtenerContexto: obtenerContextoMock },
}));

import { useZafraStore } from "./zafra.store";

const ids = {
  cargo: "11111111-1111-4111-8111-111111111111",
  equipoActivo: "22222222-2222-4222-8222-222222222222",
  equipoSinPlazas: "33333333-3333-4333-8333-333333333333",
  equipoRetirado: "44444444-4444-4444-8444-444444444444",
  personaDirectorio: "55555555-5555-4555-8555-555555555555",
  personaOcupada: "66666666-6666-4666-8666-666666666666",
  personaSinPlaza: "77777777-7777-4777-8777-777777777777",
  personalInvalido: "88888888-8888-4888-8888-888888888888",
  personalOcupado: "99999999-9999-4999-8999-999999999999",
  personalSinPlaza: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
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
    nombre: "Zafra ficticia",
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
});
