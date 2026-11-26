import { TrustCheckPhone } from './TrustCheckPhone.tsx';
import { ResultsPhone } from './ResultsPhone.tsx';

/**
 * The two phone mockups on the right side of the hero.
 * Position and tilt of each phone live in `.landing-phone.is-trust` / `.is-results` (landing.css).
 */
export function HeroPhones() {
  return (
    <div className="landing-phones">
      <TrustCheckPhone />
      <ResultsPhone />
    </div>
  );
}

export default HeroPhones;
