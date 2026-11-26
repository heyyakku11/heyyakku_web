import { StoreButtons } from './StoreButton.tsx';
import { HeroPhones } from './HeroPhones.tsx';
import { CloudEdge } from './CloudEdge.tsx';

/** Pink hero: wordmark, headline, store buttons, phone mockups and a cloud edge. */
export function LandingHero() {
  return (
    <section className="landing-hero" aria-labelledby="landing-hero-title">
      <div className="landing-hero-inner">
        <div className="landing-hero-copy">
          <p className="landing-wordmark landing-display" aria-label="Yakku">
            Yakku<span className="landing-wordmark-dot" />
          </p>
          <h1 id="landing-hero-title" className="landing-hero-title landing-display">
            Ask what you&rsquo;re
            <br />
            really thinking.
          </h1>
          <p className="landing-hero-sub">
            Your friends answer honestly. Nobody knows who said what.
          </p>
          <StoreButtons tone="dark" />
        </div>

        <HeroPhones />
      </div>

      <CloudEdge />
    </section>
  );
}

export default LandingHero;
