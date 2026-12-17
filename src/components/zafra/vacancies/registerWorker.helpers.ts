import { z } from "zod";

import { normalizarBusqueda } from "@/components/zafra/personal/personal.helpers";

const textoOpcionalSchema = z
  .string()
  .trim()
  .transform((valor) => valor || null);

const telefonoSchema = z
  .string()
  .trim()
  .regex(/^\d{7,8}$/, "Cada teléfono debe tener 7 u 8 dígitos.");

export const datosNuevoTrabajadorSchema = z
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

export type DatosNuevoTrabajador = z.output<typeof datosNuevoTrabajadorSchema>;

export interface SolicitudRegistroNuevoTrabajador {
  datos: DatosNuevoTrabajador;
  confirmarHomonimo: boolean;
}

export function tieneHomonimo(
  nombre: string,
  nombresRegistrados: readonly string[],
): boolean {
  const nombreNormalizado = normalizarBusqueda(nombre).replace(/\s+/g, " ");

  return (
    nombreNormalizado.length > 0 &&
    nombresRegistrados.some(
      (nombreRegistrado) =>
        normalizarBusqueda(nombreRegistrado).replace(/\s+/g, " ") ===
        nombreNormalizado,
    )
  );
}

export function esConfirmacionHomonimoRequerida(
  mensaje: string | null,
): boolean {
  return mensaje !== null && /hom[oó]nimo|confirmar_homonimo/i.test(mensaje);
}
