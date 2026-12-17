import { faceFamily } from './brand/fonts.ts';
import type { DraftBrandProfile } from './brand/profile.ts';

export const side = 1080;
const margin = 84;
const width = side - 2 * margin;

function fit(
  ctx: CanvasRenderingContext2D,
  text: string,
  font: DraftBrandProfile['typography']['heading'],
  max: number,
  min: number,
  height: number,
) {
  const words = text.trim().split(/\s+/);
  for (let size = max; size >= min; size -= 2) {
    ctx.font = `${font.weight} ${size}px "${faceFamily(font)}"`;
    const lines: string[] = [];
    let line = '';
    for (const word of words) {
      const next = line ? line + ' ' + word : word;
      if (ctx.measureText(next).width <= width) line = next;
      else {
        lines.push(line);
        line = word;
      }
    }
    lines.push(line);
    const step = Math.ceil(size * 1.2);
    if (lines.length * step <= height && lines.every((l) => ctx.measureText(l).width <= width)) {
      return { lines, step, font: ctx.font, height: lines.length * step };
    }
  }
}

export function render(
  canvas: HTMLCanvasElement,
  profile: DraftBrandProfile,
  title: string,
  caption: string,
) {
  const ctx = canvas.getContext('2d')!;
  const { primary, secondary } = profile.colors;
  ctx.fillStyle = primary.background;
  ctx.fillRect(0, 0, side, side);
  if (!title.trim()) return 'Vul een titel in.';
  const body = caption.trim() ? fit(ctx, caption, profile.typography.body, 48, 40, 150) : null;
  if (body === undefined) return 'Kort de bijtekst in of gebruik kortere woorden.';
  const block = body ? body.height + 40 : 0;
  const heading = fit(ctx, title, profile.typography.heading, 134, 64, 720 - block);
  if (!heading) return 'Kort de titel in of gebruik kortere woorden.';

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
