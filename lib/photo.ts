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

export type SquareCrop = {
  viewportSize: number;
  offsetX: number;
  offsetY: number;
  zoom: number;
};

export async function cropAndCompressImageFile(file: File, crop: SquareCrop, maxDimension = 720, quality = 0.78): Promise<File> {
  if (!file.type.startsWith("image/")) throw new Error("File harus berupa gambar.");
  if (file.size > 8 * 1024 * 1024) throw new Error("Ukuran foto maksimal 8 MB.");
  if (crop.viewportSize <= 0 || crop.zoom <= 0) throw new Error("Area crop foto tidak valid.");

  const bitmap = await createImageBitmap(file);
  const baseScale = Math.max(crop.viewportSize / bitmap.width, crop.viewportSize / bitmap.height);
  const displayScale = baseScale * crop.zoom;
  const displayWidth = bitmap.width * displayScale;
  const displayHeight = bitmap.height * displayScale;
  const imageLeft = (crop.viewportSize - displayWidth) / 2 + crop.offsetX;
  const imageTop = (crop.viewportSize - displayHeight) / 2 + crop.offsetY;
  const sourceSize = crop.viewportSize / displayScale;
  const sourceX = Math.max(0, Math.min(bitmap.width - sourceSize, -imageLeft / displayScale));
  const sourceY = Math.max(0, Math.min(bitmap.height - sourceSize, -imageTop / displayScale));
  const outputSize = Math.max(1, Math.min(maxDimension, Math.round(sourceSize)));
  const canvas = document.createElement("canvas");
  canvas.width = outputSize;
  canvas.height = outputSize;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Browser tidak mendukung pemrosesan foto.");
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";
  context.drawImage(bitmap, sourceX, sourceY, sourceSize, sourceSize, 0, 0, outputSize, outputSize);
  bitmap.close();

  const dataUrl = canvas.toDataURL("image/jpeg", quality);
  const response = await fetch(dataUrl);
  const blob = await response.blob();
  const baseName = file.name.replace(/\.[^/.]+$/, "") || "foto-keluarga";
  return new File([blob], `${baseName}-crop.jpg`, { type: "image/jpeg", lastModified: Date.now() });
}

export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => typeof reader.result === "string" ? resolve(reader.result) : reject(new Error("Foto tidak dapat dibaca."));
    reader.onerror = () => reject(new Error("Foto tidak dapat dibaca."));
    reader.readAsDataURL(file);
  });
}
