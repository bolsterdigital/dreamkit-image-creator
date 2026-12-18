import { nl, type EditorMessages } from './messages.ts';

export type Format = 'vierkant' | 'staand';
export type Crop = { x: number; y: number; zoom: number };
export const centered = (): Crop => ({ x: 0.5, y: 0.5, zoom: 1 });
export const dimensions = (format: Format) => ({
  width: 1080,
  height: format === 'staand' ? 1350 : 1080,
});

export function geometry(sourceWidth: number, sourceHeight: number, format: Format, crop: Crop) {
  const { width, height } = dimensions(format);
  const scale = Math.max(width / sourceWidth, height / sourceHeight) * crop.zoom;
  const sw = width / scale;
  const sh = height / scale;
  return {
    scale,
    sw,
    sh,
    sx: Math.max(0, sourceWidth - sw) * crop.x,
    sy: Math.max(0, sourceHeight - sh) * crop.y,
  };
}

/** Read dimensions and reject animated or unsupported inputs before decoding pixels. */
export function rasterInfo(bytes: Uint8Array, messages: EditorMessages = nl) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const tag = (i: number, n: number) => String.fromCharCode(...bytes.subarray(i, i + n));
  const size = (width: number, height: number) => {
    if (!width || !height || width * height > 40_000_000) throw new Error(messages.photoPixels);
    return { width, height };
  };
  if (bytes.length >= 24 && tag(0, 8) === '\x89PNG\r\n\x1a\n') {
    for (let i = 8; i + 12 <= bytes.length;) {
      const length = view.getUint32(i);
      if (tag(i + 4, 4) === 'acTL') throw new Error(messages.photoAnimated);
      i += length + 12;
    }
    return size(view.getUint32(16), view.getUint32(20));
  }
  if (bytes.length >= 30 && tag(0, 4) === 'RIFF' && tag(8, 4) === 'WEBP') {
    const kind = tag(12, 4);
    if (kind === 'VP8X') {
      if (bytes[20]! & 2) throw new Error(messages.photoAnimated);
      return size(
        1 + bytes[24]! + 256 * bytes[25]! + 65536 * bytes[26]!,
        1 + bytes[27]! + 256 * bytes[28]! + 65536 * bytes[29]!,
      );
    }
    if (kind === 'VP8 ')
      return size(view.getUint16(26, true) & 0x3fff, view.getUint16(28, true) & 0x3fff);
    if (kind === 'VP8L') {
      const bits = view.getUint32(21, true);
      return size(1 + (bits & 0x3fff), 1 + ((bits >> 14) & 0x3fff));
    }
  }
  if (bytes[0] === 255 && bytes[1] === 216) {
    for (let i = 2; i + 9 < bytes.length;) {
      if (bytes[i++] !== 255) break;
      while (bytes[i] === 255) i++;
      const marker = bytes[i++]!;
      const length = view.getUint16(i);
      if (
        [0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf].includes(
          marker,
        )
      )
        return size(view.getUint16(i + 5), view.getUint16(i + 3));
      if (length < 2) break;
      i += length;
    }
  }
  throw new Error(messages.photoType);
}

export async function decodePhoto(file: File, messages: EditorMessages = nl) {
  if (file.size > 20 * 1024 * 1024) throw new Error(messages.photoBytes);
  rasterInfo(new Uint8Array(await file.arrayBuffer()), messages);
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  if (bitmap.width * bitmap.height > 40_000_000) {
    bitmap.close();
    throw new Error(messages.photoPixels);
  }
  return bitmap;
}
