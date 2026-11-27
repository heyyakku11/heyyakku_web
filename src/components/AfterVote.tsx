import type { ReactNode } from 'react';
import { ck } from './checkUi.tsx';

export interface AfterVoteProps {
  /** When the card closes. Drives "Your verdict lands in about N hours." */
  expiresAt?: string | null;
  /** Yellow card: ask what friends would say. */
  onFindOut: () => void;
  children?: ReactNode;
}

const display = "'Bricolage Grotesque Bold', 'Outfit', sans-serif";
const ink = '#161616';
const yellow = '#FFD000';
const cream = '#F6F1EC';

export function verdictWaitLine(expiresAt?: string | null, now = Date.now()): string {
  if (!expiresAt) return 'Your verdict lands in about 24 hours.';
  const ms = new Date(expiresAt).getTime() - now;
  if (!Number.isFinite(ms) || ms <= 0) return 'Your verdict lands soon.';
  const hours = Math.max(1, Math.round(ms / 3_600_000));
  return `Your verdict lands in about ${hours} ${hours === 1 ? 'hour' : 'hours'}.`;
}

function ClockBadge() {
  return (
    <span
      aria-hidden="true"
      style={{
        width: 36,
        height: 36,
        borderRadius: '50%',
        background: yellow,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={ink} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="8.25" />
        <path d="M12 7.5V12.2L14.8 14" />
      </svg>
    </span>
  );
}

/**
 * "You're in" wait screen, shown after sign-in (from /vote/result) while the card is still open.
 * The screen right after a vote is SentAnonymously.
 */
export function AfterVote({ expiresAt, onFindOut, children }: AfterVoteProps) {
  return (
    <div style={{ minHeight: '100vh', background: cream, display: 'flex', justifyContent: 'center', fontFamily: ck.body }}>
      <div
        style={{
          width: '100%',
          maxWidth: 440,
          minHeight: '100vh',
          boxSizing: 'border-box',
          padding: '28px 18px 32px',
          display: 'flex',
          flexDirection: 'column',
          gap: 26,
        }}
      >
        <section
          aria-label="You're in"
          style={{
            background: ink,
            color: '#fff',
            borderRadius: 28,
            padding: '22px 20px 20px',
            boxSizing: 'border-box',
          }}
        >
          <ClockBadge />
          <h1
            role="status"
            style={{
              margin: '16px 0 0',
              fontFamily: display,
              fontSize: 34,
              fontWeight: 700,
              letterSpacing: -0.8,
              lineHeight: 1.05,
            }}
          >
            You're in.
          </h1>
          <p style={{ margin: '8px 0 0', fontSize: 15, lineHeight: 1.4, color: 'rgba(255,255,255,0.62)' }}>
            {verdictWaitLine(expiresAt)}
          </p>
          <span
            style={{
              display: 'inline-flex',
              marginTop: 16,
              background: '#3A3538',
              color: 'rgba(255,255,255,0.9)',
              borderRadius: 999,
              padding: '7px 12px',
              fontSize: 13,
              fontWeight: 600,
              lineHeight: 1.2,
            }}
          >
            Nobody sees what you picked.
          </span>
        </section>

        {children}

        <button
          type="button"
          onClick={onFindOut}
          style={{
            position: 'relative',
            width: '100%',
            marginTop: 8,
            padding: '36px 18px 18px',
            border: `2.5px solid ${ink}`,
            borderRadius: 28,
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
              transform: 'rotate(-8deg)',
              background: '#fff',
              border: `2px solid ${ink}`,
              borderRadius: 12,
              padding: '3px 12px 5px',
              fontFamily: "'Caveat', cursive",
              fontSize: 22,
              fontWeight: 700,
              color: ink,
              lineHeight: 1,
            }}
          >
            While you wait...
          </span>
          <span
            style={{
              display: 'block',
              fontFamily: display,
              fontSize: 30,
              fontWeight: 700,
              letterSpacing: -0.7,
              lineHeight: 1.05,
              maxWidth: 300,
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
              marginTop: 18,
              height: 52,
              borderRadius: 999,
              background: ink,
              color: '#fff',
              fontSize: 16,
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
