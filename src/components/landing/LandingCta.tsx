import { StoreButtons } from './StoreButton.tsx';

/** Dark rounded "Download Yakku" card. */
export function LandingCta() {
  return (
    <section id="download" className="landing-cta">
      <div className="landing-cta-card">
        <h2 className="landing-cta-title landing-display">Download Yakku</h2>
        <p className="landing-cta-sub">
          Your first card takes 10 seconds. Your friends never see your number.
        </p>
        <StoreButtons tone="light" />
      </div>
    </section>
  );
}

export default LandingCta;
