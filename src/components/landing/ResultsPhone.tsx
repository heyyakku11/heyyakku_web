import { PhoneFrame } from './PhoneFrame.tsx';

/** Cream "Results" screen (right phone in the hero). */
export function ResultsPhone({ className = '' }: { className?: string }) {
  return (
    <PhoneFrame className={`is-results ${className}`}>
      <div className="landing-results">
        <p className="landing-results-heading">Results</p>
        <p className="landing-results-question landing-display">
          Do people like me, or just like having me around?
        </p>

        {/* You vs crowd */}
        <div className="landing-results-compare">
          <div className="landing-results-pair">
            <div className="landing-results-card is-you">
              <span className="landing-results-label">You</span>
              <span className="landing-results-value landing-display">Genuinely like you</span>
            </div>
            <div className="landing-results-card is-crowd">
              <span className="landing-results-label">
                Crowd <b>46%</b>
              </span>
              <span className="landing-results-value landing-display">Like having you around</span>
            </div>
          </div>
          <p className="landing-results-twist">Plot twist. They like having you around.</p>
        </div>

        {/* Answer rows */}
        <div className="landing-results-row is-top">
          <span className="landing-results-fill" />
          <span className="landing-results-row-label">Like having you around</span>
          <b>46%</b>
        </div>
        <div className="landing-results-row">
          <span className="landing-results-row-label">Genuinely like you</span>
          <b className="is-blur">9%</b>
        </div>

        {/* Anonymous reasons */}
        <div className="landing-results-reasons">
          <p className="landing-results-reasons-head">
            <b className="landing-display">Anonymous reasons</b>
            <span>1 free · 27 hidden</span>
          </p>
          <p className="landing-results-quote">
            &ldquo;You&rsquo;re the first person I call for plans. Never for problems.&rdquo;
          </p>
          <p className="landing-results-quote is-blur">
            &ldquo;Honestly the group feels different when you&rsquo;re there.&rdquo;
          </p>
          <p className="landing-results-quote is-blur">
            &ldquo;You make people feel like they can show up as themselves.&rdquo;
          </p>
          <span className="landing-results-more">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="4.5" y="10.5" width="15" height="10" rx="2.5" />
              <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
            </svg>
            27 more reasons
          </span>
        </div>
      </div>
    </PhoneFrame>
  );
}

export default ResultsPhone;
