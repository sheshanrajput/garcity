/**
 * Client-side auto-compression utilities for Property Images, Floor Plans, Documents & Videos
 */

export function formatBytes(bytes) {
  if (!bytes || bytes <= 0) return "0 KB";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/**
 * Compresses an image file using HTML5 Canvas (resizing to maxWidth & encoding as WebP/JPEG).
 * Returns { name, mimeType, originalSize, compressedSize, savingsPct, dataUrl }
 */
export function compressImageFile(file, { maxWidth = 1600, quality = 0.78 } = {}) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Failed to read image file"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Invalid image file"));
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const targetW = Math.round(img.width * scale);
        const targetH = Math.round(img.height * scale);

        const canvas = document.createElement("canvas");
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, targetW, targetH);

        // Prefer WebP for best compression, fallback to JPEG
        let dataUrl = canvas.toDataURL("image/webp", quality);
        let mimeType = "image/webp";
        if (!dataUrl.startsWith("data:image/webp")) {
          dataUrl = canvas.toDataURL("image/jpeg", quality);
          mimeType = "image/jpeg";
        }

        // Approximate binary size of base64 payload
        const base64Length = dataUrl.split(",")[1]?.length || 0;
        const compressedSize = Math.round((base64Length * 3) / 4);
        const originalSize = file.size || compressedSize;

        // If canvas output somehow exceeded original small file, keep original
        if (compressedSize >= originalSize && typeof reader.result === "string") {
          resolve({
            name: file.name,
            mimeType: file.type,
            originalSize,
            compressedSize: originalSize,
            savingsPct: 0,
            dataUrl: reader.result,
          });
          return;
        }

        const savingsPct = Math.max(
          0,
          Math.round(((originalSize - compressedSize) / originalSize) * 100)
        );

        resolve({
          name: file.name,
          mimeType,
          originalSize,
          compressedSize,
          savingsPct,
          dataUrl,
        });
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Handles PDF or Image document upload with automatic image compression when applicable.
 */
export async function processUploadedAsset(file) {
  if (file.type.startsWith("image/")) {
    return compressImageFile(file, { maxWidth: 1600, quality: 0.76 });
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.onload = () => {
      resolve({
        name: file.name,
        mimeType: file.type || "application/octet-stream",
        originalSize: file.size,
        compressedSize: file.size,
        savingsPct: 0,
        dataUrl: typeof reader.result === "string" ? reader.result : "",
        objectUrl: URL.createObjectURL(file),
      });
    };
    reader.readAsDataURL(file);
  });
}
