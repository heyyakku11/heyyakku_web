import type { ReactNode } from 'react';

/**
 * Black phone body with a rounded screen. Shared by the hero mockups.
 * Everything inside is sized in em, so a phone scales with the font-size of its parent.
 * `className` sets the size, position and tilt (see `.landing-phone.*` in landing.css).
 */
export function PhoneFrame({ className = '', children }: { className?: string; children: ReactNode }) {
  return (
    <div className={`landing-phone ${className}`} aria-hidden="true">
      <div className="landing-phone-screen">{children}</div>
    </div>
  );
}

export default PhoneFrame;
