import { PhoneFrame } from './PhoneFrame.tsx';

const OPTIONS = [
  { letter: 'A', label: 'Never', selected: false },
  { letter: 'B', label: 'A week', selected: true },
  { letter: 'C', label: 'Already told', selected: false },
];

/** Mint "Trust Check" question screen (left phone in the hero). */
export function TrustCheckPhone({ className = '' }: { className?: string }) {
  return (
    <PhoneFrame className={`is-trust ${className}`}>
      <div className="landing-trust">
        <span className="landing-trust-tag">Keep it real.</span>
        <p className="landing-trust-title landing-display">Trust Check</p>
        <p className="landing-trust-question landing-display">
          If I told you a secret, how long before someone else knows?
        </p>

        <div className="landing-trust-options">
          {OPTIONS.map((o) => (
            <div key={o.letter} className={`landing-trust-option${o.selected ? ' is-selected' : ''}`}>
              <span className="landing-trust-letter">{o.letter}</span>
              {o.label}
            </div>
          ))}
        </div>

        <div className="landing-trust-cta landing-display">Ask my friends</div>
      </div>
    </PhoneFrame>
  );
}

export default TrustCheckPhone;
