export const defaultProfilePicture = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' fill='%232c3040'/%3E%3Ccircle cx='50' cy='36' r='17' fill='%23b8bfd2'/%3E%3Cpath d='M18 92v-9a32 32 0 0164 0v9' fill='%23b8bfd2'/%3E%3C/svg%3E";

export function pictureFileError(file) {
  if (!file) return 'Choose an image first.';
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) return 'Choose a JPEG, PNG, or WebP image.';
  if (!file.size || file.size > 2 * 1024 * 1024) return 'Choose an image no larger than 2 MB.';
  return null;
}

export async function prepareProfilePicture(file) {
  const error = pictureFileError(file);
  if (error) throw new Error(error);
  let image;
  try {
    image = await createImageBitmap(file);
    if (image.width > 12000 || image.height > 12000 || image.width * image.height > 40000000) throw new Error('Image dimensions are too large. Choose a smaller image.');
    const scale = Math.min(1, 512 / Math.max(image.width, image.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    const context = canvas.getContext('2d');
    context.fillStyle = '#232632';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.85);
  } catch (error) {
    throw new Error(error.message.includes('dimensions') ? error.message : 'This image could not be read. Choose a valid JPEG, PNG, or WebP image.');
  } finally { image?.close(); }
}
