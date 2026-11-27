/** Parses #RGB, #RRGGBB or #AARRGGBB (the backend sends the alpha first). Null when not a hex colour. */
function parseHex(raw: string): [number, number, number] | null {
  const h = raw.trim().replace(/^#/, '');
  if (!/^([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(h)) return null;
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h.slice(-6);
  return [parseInt(full.slice(0, 2), 16), parseInt(full.slice(2, 4), 16), parseInt(full.slice(4, 6), 16)];
}

/** Like Flutter's Color.lerp(base, toward, t), returned as #RRGGBB. Falls back to `base` for non-hex input. */
export function mixColor(base: string, toward: string, t: number): string {
  const a = parseHex(base);
  const b = parseHex(toward);
  if (!a || !b) return base;
  const ch = (i: number) => Math.round(a[i] + (b[i] - a[i]) * t).toString(16).padStart(2, '0');
  return `#${ch(0)}${ch(1)}${ch(2)}`;
}
