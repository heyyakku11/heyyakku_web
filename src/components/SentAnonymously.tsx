import { ck } from './checkUi.tsx';

export interface SentAnonymouslyProps {
  /** Yellow card: ask what friends would say. */
  onAskYours: () => void;
  /** White card: sign in (if needed) and see how the vote compares. */
  onCrowd: () => void;
  /** Leave the flow. */
  onNotNow: () => void;
}

const display = "'Bricolage Grotesque Bold', 'Outfit', sans-serif";
const ink = '#231A1E';
const yellow = '#FFC93C';
const crimson = '#D6285F';

function CheckBadge() {
  return (
    <span
      aria-hidden="true"
      style={{
        width: 44,
        height: 44,
        borderRadius: 12,
        background: '#E4F2E6',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2E7D4F" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 12.5L10 17.5L19 7.5" />
      </svg>
    </span>
  );
}

/**
 * Shown right after any vote, signed in or not. Confirms the vote was sent anonymously and lets the
 * voter choose what to do next.
 */
export function SentAnonymously({ onAskYours, onCrowd, onNotNow }: SentAnonymouslyProps) {
  return (
    <div style={{ minHeight: '100dvh', background: crimson, display: 'flex', justifyContent: 'center', fontFamily: ck.body }}>
      <div
        style={{
          width: '100%',
          maxWidth: 440,
          minHeight: '100dvh',
          boxSizing: 'border-box',
          padding: '28px 18px 24px',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <CheckBadge />
        <h1
          role="status"
          style={{
            margin: '20px 0 0',
            fontFamily: display,
            fontSize: 34,
            fontWeight: 700,
            letterSpacing: -0.8,
            lineHeight: 1.05,
            color: '#fff',
          }}
        >
          Sent. Anonymously.
        </h1>
        <p style={{ margin: '8px 0 0', fontSize: 15, lineHeight: 1.4, color: 'rgba(255,255,255,0.8)' }}>
          They&apos;ll never know it was you.
        </p>

        <div style={{ flex: 1, minHeight: 32 }} />

        <button
          type="button"
          onClick={onAskYours}
          style={{
            position: 'relative',
            width: '100%',
            padding: '34px 18px 18px',
            border: `2.5px solid ${ink}`,
            borderRadius: 24,
            // Hard offset shadow: a thicker lower edge, nudged to the left.
            boxShadow: `-1px 6px 0 ${ink}`,
            background: yellow,
            color: ink,
            textAlign: 'left',
            cursor: 'pointer',
            fontFamily: ck.body,
            boxSizing: 'border-box',
          }}
        >
          <span
            aria-hidden="true"
            style={{
              position: 'absolute',
              top: -16,
              left: 16,
              transform: 'rotate(-6deg)',
              background: '#fff',
              border: `2px solid ${ink}`,
              borderRadius: 10,
              boxShadow: `-1px 4px 0 ${ink}`,
              padding: '3px 12px 5px',
              fontFamily: "'Caveat', cursive",
              fontSize: 22,
              fontWeight: 700,
              lineHeight: 1,
            }}
          >
            Your turn
          </span>
          <span
            style={{
              display: 'block',
              fontFamily: display,
              fontSize: 28,
              fontWeight: 700,
              letterSpacing: -0.6,
              lineHeight: 1.08,
              maxWidth: 280,
            }}
          >
            See what they really think.
          </span>
          <span
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              marginTop: 16,
              height: 50,
              borderRadius: 999,
              background: ink,
              color: '#fff',
              fontSize: 15,
              fontWeight: 700,
            }}
          >
            Ask yours
            <span aria-hidden="true">→</span>
          </span>
        </button>

        <button
          type="button"
          onClick={onCrowd}
          style={{
            width: '100%',
            marginTop: 20,
            padding: '16px 18px',
            border: 'none',
            borderRadius: 20,
            background: '#fff',
            color: ink,
            textAlign: 'center',
            cursor: 'pointer',
            fontFamily: ck.body,
            boxSizing: 'border-box',
          }}
        >
          <span style={{ display: 'block', fontSize: 17, fontWeight: 800, lineHeight: 1.2 }}>Are you with the crowd?</span>
          <span style={{ display: 'block', marginTop: 4, fontSize: 13, color: 'rgba(22,22,22,0.6)' }}>
            Find out when the card closes.
          </span>
        </button>

        <button
          type="button"
          onClick={onNotNow}
          style={{
            alignSelf: 'center',
            marginTop: 12,
            padding: '10px 16px',
            background: 'none',
            border: 'none',
            color: 'rgba(255,255,255,0.85)',
            fontSize: 14,
            fontWeight: 700,
            cursor: 'pointer',
            fontFamily: ck.body,
          }}
        >
          Not now
        </button>
      </div>
    </div>
  );
}

export default SentAnonymously;
