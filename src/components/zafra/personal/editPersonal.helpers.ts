import { z } from "zod";

import type { ZafraActualizarPersonalEntrada } from "@/stores/dbequipos/zafra/zafra.types";

type Contrato = "Eventual" | "Permanente";

const textoOpcionalSchema = z
  .string()
  .trim()
  .transform((valor) => valor || null);

const telefonoSchema = z
  .string()
  .trim()
  .regex(/^[0-9]{7,8}$/, "Cada teléfono debe tener 7 u 8 dígitos.");

export const datosEdicionPersonalSchema = z
  .object({
    nombre: z.string().trim().min(1, "Ingresa el nombre completo."),
    numeroEmpleado: textoOpcionalSchema,
    cedula: textoOpcionalSchema,
    telefonos: z
      .array(z.string().trim())
      .transform((telefonos) => telefonos.filter(Boolean))
      .pipe(z.array(telefonoSchema))
      .superRefine((telefonos, contexto) => {
        if (new Set(telefonos).size !== telefonos.length) {
          contexto.addIssue({
            code: "custom",
            message: "Los teléfonos no pueden repetirse.",
          });
        }
      }),
    tipoContrato: z.enum(["Eventual", "Permanente"]).nullable(),
  })
  .strict();

export type DatosEdicionPersonal = z.output<typeof datosEdicionPersonalSchema>;

export interface DatosEdicionPersonalIniciales {
  nombre: string;
  numeroEmpleado: string | null;
  cedula: string | null;
  telefonos: readonly string[];
  tipoContrato: Contrato | null;
}

export type CambiosDatosPersonales = ZafraActualizarPersonalEntrada["p_datos"];

function sonIguales(
  primerValor: readonly string[],
  segundoValor: readonly string[],
): boolean {
  return (
    primerValor.length === segundoValor.length &&
    primerValor.every((valor, indice) => valor === segundoValor[indice])
  );
}

export function crearCambiosDatosPersonales(
  datosIniciales: DatosEdicionPersonalIniciales,
  datos: DatosEdicionPersonal,
): CambiosDatosPersonales {
  const cambios: CambiosDatosPersonales = {};

  if (datos.nombre !== datosIniciales.nombre) cambios.nombre = datos.nombre;
  if (datos.numeroEmpleado !== datosIniciales.numeroEmpleado) {
    cambios.numero_empleado = datos.numeroEmpleado;
  }
  if (datos.cedula !== datosIniciales.cedula) cambios.cedula = datos.cedula;
  if (!sonIguales(datos.telefonos, datosIniciales.telefonos)) {
    cambios.telefonos = datos.telefonos;
  }
  if (datos.tipoContrato !== datosIniciales.tipoContrato) {
    cambios.tipo_contrato = datos.tipoContrato;
  }

  return cambios;
}

export function hayCambiosDatosPersonales(
  cambios: CambiosDatosPersonales,
): boolean {
  return Object.keys(cambios).length > 0;
}
