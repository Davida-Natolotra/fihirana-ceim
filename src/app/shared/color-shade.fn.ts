export const DEFAULT_ELEMENT_COLOR = '#625593';

// Returns a light shade of a hex color by mixing it with white.
// amount: 0 = original color, 1 = white.
export function lightShade(hex: string | undefined, amount = 0.85): string {
  const match = /^#?([0-9a-f]{6})$/i.exec(hex ?? '');
  if (!match) return 'transparent';
  const value = parseInt(match[1], 16);
  const mix = (channel: number) => Math.round(channel + (255 - channel) * amount);
  const r = mix((value >> 16) & 0xff);
  const g = mix((value >> 8) & 0xff);
  const b = mix(value & 0xff);
  return `rgb(${r}, ${g}, ${b})`;
}
