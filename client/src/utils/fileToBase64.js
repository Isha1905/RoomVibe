/**
 * Converts a File (from an <input type="file">) into a base64 data URL.
 * Used for snap uploads — we store the image directly in MongoDB as a
 * data URL rather than requiring a separate file storage service (S3,
 * Cloudinary, etc.), which keeps the project deployable without extra
 * accounts. Trade-off: not ideal for large photo libraries at scale, but
 * fine for a room's 24h-expiring snaps.
 */
export function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error("No file provided"));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
}

/**
 * Resizes/compresses an image file before converting to base64, so a
 * 12MB phone photo doesn't bloat the database or hit our server-side
 * size guard. Caps the longest edge at maxDimension and re-encodes as
 * JPEG at the given quality.
 */
export function compressImage(file, maxDimension = 1080, quality = 0.8) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);

      let { width, height } = img;
      if (width > height && width > maxDimension) {
        height = Math.round((height * maxDimension) / width);
        width = maxDimension;
      } else if (height > maxDimension) {
        width = Math.round((width * maxDimension) / height);
        height = maxDimension;
      }

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, width, height);

      resolve(canvas.toDataURL("image/jpeg", quality));
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Failed to load image for compression"));
    };

    img.src = objectUrl;
  });
}
