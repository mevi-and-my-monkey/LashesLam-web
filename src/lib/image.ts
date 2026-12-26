/** Mismo límite que en las apps de Android y iOS. */
const MAX_SIDE = 1600;
const QUALITY = 0.82;

/** Reduce una foto antes de subirla. Si el navegador no puede leerla, se sube la original. */
export async function shrinkPhoto(file: File): Promise<Blob> {
  if (file.type === "image/gif") return file; // conservar la animación
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.fillStyle = "#fff"; // JPEG no tiene transparencia
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const small = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", QUALITY));
    return small && small.size < file.size ? small : file;
  } catch (e) {
    console.warn("No se pudo reducir la foto", e);
    return file;
  }
}
