// WCAG 2 contrast between two sRGB colours, as `#rrggbb`. Item 18 uses it too.

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((start) => {
    const channel = parseInt(hex.slice(start, start + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}

export const minimumContrast = 4.5;

export function contrast(a: string, b: string) {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light! + 0.05) / (dark! + 0.05);
}

/** Rounded down, so a pair that fails never reads as 4,5:1. */
export function formatRatio(ratio: number) {
  return (Math.floor(ratio * 10) / 10).toFixed(1).replace('.', ',') + ':1';
}
