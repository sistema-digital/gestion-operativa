import { IMAGEN_EQUIPO_MAX_BYTES } from "./equipoEngraseImagen.types";
import type { ImagenEquipoPreparada } from "./equipoEngraseImagen.types";

export async function prepararImagenEquipoWebp(
  archivo: File,
): Promise<ImagenEquipoPreparada> {
  if (archivo.type !== "image/webp")
    throw new Error("No se pudo preparar la imagen en formato WebP.");
  if (archivo.size > IMAGEN_EQUIPO_MAX_BYTES)
    throw new Error("La imagen no puede superar 5 MB.");
  return { file: archivo, previewUrl: URL.createObjectURL(archivo) };
}
