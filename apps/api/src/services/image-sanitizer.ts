import sharp from 'sharp';
import { MAX_IMAGE_BYTES, type AllowedImageMime } from '@scam-shield/shared';
import { AppError } from '../middleware/validate.js';

function matchesMagicBytes(buf: Buffer, mimeType: AllowedImageMime): boolean {
  if (buf.length < 12) return false;
  if (mimeType === 'image/png') {
    return (
      buf[0] === 0x89 &&
      buf[1] === 0x50 &&
      buf[2] === 0x4e &&
      buf[3] === 0x47 &&
      buf[4] === 0x0d &&
      buf[5] === 0x0a &&
      buf[6] === 0x1a &&
      buf[7] === 0x0a
    );
  }
  if (mimeType === 'image/jpeg') {
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  if (mimeType === 'image/webp') {
    return (
      buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buf.subarray(8, 12).toString('ascii') === 'WEBP'
    );
  }
  return false;
}

/**
 * Validates base64 image magic bytes & size, then re-encodes to a stripped PNG
 * in memory (removes EXIF metadata and neutralizes polyglot payloads).
 */
export async function sanitizeImageBase64(
  rawBase64: string,
  mimeType: AllowedImageMime,
): Promise<{ pngBase64: string; mimeType: 'image/png' }> {
  const cleanBase64 = rawBase64.replace(/^data:image\/[a-zA-Z+]+;base64,/, '').trim();
  const buffer = Buffer.from(cleanBase64, 'base64');

  if (buffer.length === 0 || buffer.length > MAX_IMAGE_BYTES) {
    throw new AppError(400, 'INVALID_IMAGE', 'Image is empty or exceeds the 5 MB limit.');
  }

  if (!matchesMagicBytes(buffer, mimeType)) {
    throw new AppError(400, 'INVALID_IMAGE_MAGIC', 'Image content does not match declared type.');
  }

  try {
    const reencoded = await sharp(buffer)
      .resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true })
      .png({ compressionLevel: 9 })
      .toBuffer();

    return {
      pngBase64: reencoded.toString('base64'),
      mimeType: 'image/png',
    };
  } catch {
    throw new AppError(400, 'IMAGE_DECODE_FAILED', 'Unable to process uploaded image.');
  }
}
