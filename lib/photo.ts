export async function compressImage(file: File, maxDimension = 720, quality = 0.78): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error("File harus berupa gambar.");
  if (file.size > 8 * 1024 * 1024) throw new Error("Ukuran foto maksimal 8 MB.");
  const bitmap = await createImageBitmap(file);
  const cropSize = Math.min(bitmap.width, bitmap.height);
  const sourceX = (bitmap.width - cropSize) / 2;
  const sourceY = (bitmap.height - cropSize) / 2;
  const scale = Math.min(1, maxDimension / cropSize);
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(cropSize * scale)); canvas.height = Math.max(1, Math.round(cropSize * scale));
  const context = canvas.getContext("2d"); if (!context) throw new Error("Browser tidak mendukung pemrosesan foto.");
  context.drawImage(bitmap, sourceX, sourceY, cropSize, cropSize, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", quality);
}

export async function compressImageFile(file: File, maxDimension = 720, quality = 0.78): Promise<File> {
  const dataUrl = await compressImage(file, maxDimension, quality);
  const response = await fetch(dataUrl);
  const blob = await response.blob();
  const baseName = file.name.replace(/\.[^/.]+$/, "") || "foto-keluarga";
  return new File([blob], `${baseName}.jpg`, { type: "image/jpeg", lastModified: Date.now() });
}

