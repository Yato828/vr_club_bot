import { adminRequest, AdminError } from './api';

export async function uploadSquareCover(file: File) {
  if (file.size > 16_000_000) throw new AdminError(413, 'Выберите изображение до 16 МБ.');
  const bitmap = await createImageBitmap(file);
  let body: Blob | null;
  try {
    const size = Math.min(bitmap.width, bitmap.height);
    const canvas = document.createElement('canvas');
    canvas.width = 480;
    canvas.height = 480;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Canvas unavailable');
    context.drawImage(bitmap, (bitmap.width - size) / 2, (bitmap.height - size) / 2, size, size, 0, 0, canvas.width, canvas.height);
    body = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/webp', 0.82));
  } finally {
    bitmap.close();
  }
  if (body?.type !== 'image/webp') throw new AdminError(415, 'Не получилось подготовить WebP. Попробуйте другой браузер.');
  const { cover } = await adminRequest<{ cover: string }>('covers', { method: 'POST', headers: { 'Content-Type': 'image/webp' }, body });
  return cover;
}
