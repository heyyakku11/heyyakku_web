import { LandingHero } from '../components/landing/LandingHero.tsx';
import { LandingCta } from '../components/landing/LandingCta.tsx';
import { LandingFooter } from '../components/landing/LandingFooter.tsx';
import { landingCssVars } from '../lib/landingTheme.ts';
import '../components/landing/landing.css';

/**
 * Landing page (`/`).
 * Composed from landing-only components in `src/components/landing/`.
 * Colors and fonts come from `src/lib/landingTheme.ts`. Other pages are not affected.
 */
export function Landing() {
  return (
    <div className="landing-root" style={landingCssVars}>
      <LandingHero />
      <LandingCta />
      <LandingFooter />
    </div>
  );
}

export default Landing;
