import { ck } from './checkUi.tsx';

export interface AfterVoteProps {
  /** When the card closes. Drives "Your verdict lands in about N hours." */
  expiresAt?: string | null;
  /** Set once results are in: did the voter pick what most people picked? No counts are shown. */
  withCrowd?: boolean;
  /** Yellow card: ask what friends would say. */
  onFindOut: () => void;
}

const display = "'Bricolage Grotesque Bold', 'Outfit', sans-serif";
const ink = '#231A1E';
const yellow = '#FFC93C';
const cream = '#FFF9F6';

export function verdictWaitLine(expiresAt?: string | null, now = Date.now()): string {
  if (!expiresAt) return 'Your verdict lands in about 24 hours.';
  const ms = new Date(expiresAt).getTime() - now;
  if (!Number.isFinite(ms) || ms <= 0) return 'Your verdict lands soon.';
  const hours = Math.max(1, Math.round(ms / 3_600_000));
  return `Your verdict lands in about ${hours} ${hours === 1 ? 'hour' : 'hours'}.`;
}

function StatusIcon({ done }: { done: boolean }) {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={yellow} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <path d={done ? 'M7.5 12.3l3 3 6-6.3' : 'M12 6.5V12l3.5 2'} />
    </svg>
  );
}

/**
 * "Are you with the crowd?", shown after sign-in (from /vote/result): a wait card while the card is
 * still open, then only whether the voter went with the crowd.
 * The screen right after a vote is SentAnonymously.
 */
export function AfterVote({ expiresAt, withCrowd, onFindOut }: AfterVoteProps) {
  const done = withCrowd !== undefined;
  const title = !done ? "You're in." : withCrowd ? "You're with the crowd." : 'You went your own way.';
  const line = !done
    ? verdictWaitLine(expiresAt)
    : withCrowd
      ? 'Most people picked the same as you.'
      : 'Most people picked something else.';

  return (
    <div style={{ minHeight: '100dvh', background: cream, display: 'flex', justifyContent: 'center', fontFamily: ck.body }}>
      <div
        style={{
          width: '100%',
          maxWidth: 440,
          minHeight: '100dvh',
          boxSizing: 'border-box',
          padding: '20px 18px 32px',
          display: 'flex',
          flexDirection: 'column',
          gap: 28,
        }}
      >
        <section
          aria-label={title}
          style={{
            background: ink,
            color: '#fff',
            borderRadius: 22,
            padding: '20px 18px 18px',
            boxSizing: 'border-box',
          }}
        >
          <StatusIcon done={done} />
          <h1
            role="status"
            style={{
              margin: '12px 0 0',
              fontFamily: display,
              fontSize: 26,
              fontWeight: 700,
              letterSpacing: -0.6,
              lineHeight: 1.1,
            }}
          >
            {title}
          </h1>
          <p style={{ margin: '12px 0 0', fontSize: 14, lineHeight: 1.4, color: 'rgba(255,255,255,0.75)' }}>{line}</p>
          <span
            style={{
              display: 'inline-flex',
              marginTop: 14,
              background: 'rgba(255,255,255,0.14)',
              color: '#fff',
              borderRadius: 999,
              padding: '6px 10px',
              fontSize: 12,
              fontWeight: 700,
              lineHeight: 1.2,
            }}
          >
            Nobody sees what you picked.
          </span>
        </section>

        <button
          type="button"
          onClick={onFindOut}
          style={{
            position: 'relative',
            width: '100%',
            padding: '28px 18px 18px',
            border: `2px solid ${ink}`,
            borderRadius: 22,
            // Hard offset shadow, as on the "Your turn" card.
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
              left: 18,
              transform: 'rotate(-5deg)',
              background: '#fff',
              border: `2px solid ${ink}`,
              borderRadius: 10,
              boxShadow: `-1px 4px 0 ${ink}`,
              padding: '3px 12px 5px',
              fontFamily: "'Caveat', cursive",
              fontSize: 22,
              fontWeight: 700,
              color: ink,
              lineHeight: 1,
            }}
          >
            {done ? 'Your turn' : 'While you wait...'}
          </span>
          <span
            style={{
              display: 'block',
              fontFamily: display,
              fontSize: 23,
              fontWeight: 700,
              letterSpacing: -0.5,
              lineHeight: 1.08,
              maxWidth: 280,
            }}
          >
            What do they really think about you?
          </span>
          <span
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              marginTop: 16,
              height: 46,
              borderRadius: 999,
              background: ink,
              color: '#fff',
              fontSize: 15,
              fontWeight: 700,
            }}
          >
            Find out
            <span aria-hidden="true">→</span>
          </span>
        </button>
      </div>
    </div>
  );
}

export default AfterVote;
