import type { CSSProperties } from 'react';

/**
 * Landing page theme (`/` only).
 *
 * Kept separate from `design-tokens.js` so the rest of the site keeps its current
 * colors and fonts. Components read these values through `landingCssVars`, which
 * the landing root sets as CSS custom properties (`--landing-*`) used in `landing.css`.
 */
export const landingTheme = {
  colors: {
    bg: '#FFF8F3', // cream page background
    ink: '#231B1F', // near-black (buttons, CTA card, phone frames)
    white: '#FFFFFF',
    pink: '#D12D62', // hero background
    pinkSoft: '#F58FAE', // back cloud layer
    pinkLight: '#FFE0E8', // light pink surfaces inside the phones
    mint: '#D8F1E2', // Trust Check screen
    muted: '#6E5F66',
  },
  font: "'DM Sans', sans-serif",
  displayFont: "'Bricolage Grotesque', 'DM Sans', sans-serif",
  handFont: "'Caveat', cursive", // "Keep it real." tag
} as const;

export const landingCssVars = {
  '--landing-bg': landingTheme.colors.bg,
  '--landing-ink': landingTheme.colors.ink,
  '--landing-white': landingTheme.colors.white,
  '--landing-pink': landingTheme.colors.pink,
  '--landing-pink-soft': landingTheme.colors.pinkSoft,
  '--landing-pink-light': landingTheme.colors.pinkLight,
  '--landing-mint': landingTheme.colors.mint,
  '--landing-muted': landingTheme.colors.muted,
  '--landing-font': landingTheme.font,
  '--landing-display-font': landingTheme.displayFont,
  '--landing-hand-font': landingTheme.handFont,
} as CSSProperties;
