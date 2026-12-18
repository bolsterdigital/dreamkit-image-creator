import { contrast, minimumContrast } from './brand/contrast.ts';
import { dimensions, geometry, type Crop, type Format } from './photo.ts';
import { nl, type EditorMessages } from './messages.ts';
import type { FontFamilies } from './brand/load-fonts.ts';
import type { DraftBrandProfile } from './brand/profile.ts';

export const side = 1080;
const margin = 84;
const width = side - 2 * margin;

function fit(
  ctx: CanvasRenderingContext2D,
  text: string,
  font: DraftBrandProfile['typography']['heading'],
  family: string,
  max: number,
  min: number,
  height: number,
  availableWidth = width,
) {
  const words = text.trim().split(/\s+/);
  for (let size = max; size >= min; size -= 2) {
    ctx.font = `${font.weight} ${size}px "${family}"`;
    const lines: string[] = [];
    let line = '';
    for (const word of words) {
      const next = line ? line + ' ' + word : word;
      if (ctx.measureText(next).width <= availableWidth) line = next;
      else {
        lines.push(line);
        line = word;
      }
    }
    lines.push(line);
    const step = Math.ceil(size * 1.2);
    if (
      lines.length * step <= height &&
      lines.every((l) => ctx.measureText(l).width <= availableWidth)
    ) {
      return { lines, step, font: ctx.font, height: lines.length * step };
    }
  }
}

export function render(
  canvas: HTMLCanvasElement,
  profile: DraftBrandProfile,
  title: string,
  caption: string,
  photo: { format: Format; image: ImageBitmap; crop: Crop; logo?: ImageBitmap } | undefined,
  families: FontFamilies,
  messages: EditorMessages = nl,
) {
  const size = dimensions(photo?.format ?? 'vierkant');
  if (canvas.width !== size.width) canvas.width = size.width;
  if (canvas.height !== size.height) canvas.height = size.height;
  const ctx = canvas.getContext('2d')!;
  if (photo) return renderPhoto(ctx, profile, title, caption, photo, families, messages);
  const { primary, secondary } = profile.colors;
  ctx.fillStyle = primary.background;
  ctx.fillRect(0, 0, side, side);
  if (!title.trim()) return messages.titleMissing;
  const body = caption.trim()
    ? fit(ctx, caption, profile.typography.body, families.body, 48, 40, 150)
    : null;
  if (body === undefined) return messages.captionLong;
  const block = body ? body.height + 40 : 0;
  const heading = fit(
    ctx,
    title,
    profile.typography.heading,
    families.heading,
    134,
    64,
    720 - block,
  );
  if (!heading) return messages.titleLong;

  const top = side - margin - block - heading.height;
  ctx.strokeStyle = secondary?.background ?? primary.foreground;
  ctx.lineWidth = 34;
  for (let radius = 72; radius < top - 48; radius += 64) {
    ctx.beginPath();
    ctx.arc(side, 0, radius, Math.PI / 2, Math.PI);
    ctx.stroke();
  }
  ctx.fillStyle = primary.foreground;
  ctx.textBaseline = 'middle';
  function draw(layout: NonNullable<ReturnType<typeof fit>>, y: number) {
    ctx.font = layout.font;
    layout.lines.forEach((line, i) => ctx.fillText(line, margin, y + (i + 0.5) * layout.step));
  }
  draw(heading, top);
  if (body) draw(body, side - margin - body.height);
  return '';
}

function renderPhoto(
  ctx: CanvasRenderingContext2D,
  profile: DraftBrandProfile,
  title: string,
  caption: string,
  photo: { format: Format; image: ImageBitmap; crop: Crop; logo?: ImageBitmap },
  families: FontFamilies,
  messages: EditorMessages,
) {
  const { width, height } = dimensions(photo.format);
  const { primary } = profile.colors;
  const { sx, sy, sw, sh } = geometry(
    photo.image.width,
    photo.image.height,
    photo.format,
    photo.crop,
  );
  ctx.clearRect(0, 0, width, height);
  ctx.drawImage(photo.image, sx, sy, sw, sh, 0, 0, width, height);
  const top = Math.floor(height * 0.58);
  const padding = 56;
  ctx.fillStyle = primary.background;
  ctx.fillRect(0, top, width, height - top);
  if (contrast(primary.background, primary.foreground) < minimumContrast)
    return messages.contrastLow;
  if (!title.trim()) return messages.titleMissing;
  const availableWidth = width - padding * 2 - (photo.logo ? 240 : 0);
  const availableHeight = height - top - padding * 2;
  const body = caption.trim()
    ? fit(ctx, caption, profile.typography.body, families.body, 48, 40, 150, availableWidth)
    : null;
  if (body === undefined) return messages.captionLong;
  const block = body ? body.height + 24 : 0;
  const heading = fit(
    ctx,
    title,
    profile.typography.heading,
    families.heading,
    96,
    56,
    availableHeight - block,
    availableWidth,
  );
  if (!heading) return messages.titleLong;
  ctx.fillStyle = primary.foreground;
  ctx.textBaseline = 'middle';
  const y = top + padding;
  ctx.font = heading.font;
  heading.lines.forEach((line, i) => ctx.fillText(line, padding, y + (i + 0.5) * heading.step));
  if (body) {
    ctx.font = body.font;
    body.lines.forEach((line, i) =>
      ctx.fillText(line, padding, y + heading.height + 24 + (i + 0.5) * body.step),
    );
  }
  if (photo.logo) {
    const scale = Math.min(200 / photo.logo.width, 100 / photo.logo.height);
    const w = photo.logo.width * scale;
    const h = photo.logo.height * scale;
    ctx.drawImage(photo.logo, width - padding - w, height - padding - h, w, h);
  }
  return '';
}
