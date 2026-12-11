import type { CSSProperties } from 'react';

const INK = '#21191D';

/**
 * The tilted "No filters. Just truth." sticker, with its thicker lower edge.
 * Everything is in `em`, so `size` (the text size in px) scales the whole sticker.
 */
export function TruthSticker({ size = 18, color = '#D02E62', style }: { size?: number; color?: string; style?: CSSProperties }) {
  return (
    <span
      aria-hidden="true"
      style={{
        display: 'inline-block',
        flexShrink: 0,
        transform: 'rotate(5deg)',
        background: '#fff',
        border: `max(1.5px, 0.07em) solid ${INK}`,
        borderRadius: '0.55em',
        boxShadow: `-0.04em 0.16em 0 ${INK}`,
        padding: '0.25em 0.6em 0.3em',
        fontFamily: "'Caveat', cursive",
        fontSize: size,
        fontWeight: 700,
        lineHeight: 1.05,
        textAlign: 'center',
        whiteSpace: 'nowrap',
        color,
        ...style,
      }}
    >
      No filters.
      <br />
      Just truth.
    </span>
  );
}
