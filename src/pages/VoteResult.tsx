import { useEffect, useState, type ReactNode } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { isLoggedIn } from '../lib/authStore.ts';
import { saveAuthNext } from '../lib/authRedirect.ts';
import {
  fetchSharedContent,
  isShareCode,
  resultsLocked,
  type SharedContentDto,
} from '../lib/pollApi.ts';
import { voteResultPath } from '../lib/voteLinks.ts';
import { AfterVote } from '../components/AfterVote.tsx';

type Load = { kind: 'loading' } | { kind: 'not-found' } | { kind: 'error' } | { kind: 'ok'; content: SharedContentDto };

const ui = {
  accent: '#D02E62',
  ink: '#1B1418',
  muted: 'rgba(27, 20, 24, 0.55)',
  cream: '#F7F2EE',
  heading: "'Outfit', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
  body: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
};

function Shell({ children }: { children: ReactNode }) {
  return (
    <div style={{ minHeight: '100dvh', background: ui.cream, fontFamily: ui.body, color: ui.ink, display: 'flex', justifyContent: 'center' }}>
      <div style={{ width: '100%', maxWidth: 440, minHeight: '100dvh', boxSizing: 'border-box', padding: '22px 18px 28px', display: 'flex', flexDirection: 'column', gap: 16 }}>
        {children}
      </div>
    </div>
  );
}

/**
 * Whether the voter picked what most people picked (a tie for the top counts). A written answer is
 * their own, so it is never the crowd's. Null while results are locked or the pick is unknown.
 */
export function isWithCrowd(content: SharedContentDto): boolean | null {
  const my = content.voting.myVote;
  if (resultsLocked(content) || !content.voting.hasVoted || !my) return null;
  const mine = content.options.find((o) => o.id === my.optionId);
  if (!mine) return false;
  const top = Math.max(...content.options.map((o) => o.voteCount ?? 0));
  return (mine.voteCount ?? 0) >= top;
}

/**
 * Post-signup voter result for a share link: with the crowd or not once unlocked, or the wait card.
 * Requires a signed-in session so the API can return this voter's pick and unlocked tallies.
 */
export function VoteResult() {
  const [searchParams] = useSearchParams();
  const shareCode = searchParams.get('share_code') ?? undefined;
  const isPersonality = searchParams.get('card') === 'personality';
  const navigate = useNavigate();
  const [load, setLoad] = useState<Load>({ kind: 'loading' });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!isShareCode(shareCode) || !isLoggedIn() || isPersonality) return;
    const controller = new AbortController();
    fetchSharedContent(shareCode, controller.signal, 'session').then((result) => {
      if (controller.signal.aborted) return;
      setLoad(result.kind === 'ok' ? result : { kind: result.kind });
    });
    return () => controller.abort();
  }, [shareCode, reloadKey, isPersonality]);

  if (!isShareCode(shareCode)) {
    return <Navigate to="/" replace />;
  }

  if (!isLoggedIn()) {
    const next = voteResultPath(shareCode, { personality: isPersonality });
    saveAuthNext(next);
    return <Navigate to={`/auth?next=${encodeURIComponent(next)}`} replace />;
  }

  // Personality cards have no result endpoint: signed in means "You're in".
  if (isPersonality) {
    return <AfterVote onFindOut={() => navigate('/live-check')} />;
  }

  if (load.kind === 'loading') {
    return (
      <Shell>
        <p role="status" style={{ textAlign: 'center', color: ui.muted, marginTop: 48 }}>
          Loading…
        </p>
      </Shell>
    );
  }

  if (load.kind === 'not-found') {
    return (
      <Shell>
        <h1 style={{ fontFamily: ui.heading, fontSize: 24, fontWeight: 800 }}>Not found</h1>
        <p style={{ color: ui.muted }}>This link may have been removed or might be broken.</p>
        <Link to="/" style={{ color: ui.accent, fontWeight: 700 }}>
          Back to Yakku
        </Link>
      </Shell>
    );
  }

  if (load.kind === 'error') {
    return (
      <Shell>
        <h1 style={{ fontFamily: ui.heading, fontSize: 24, fontWeight: 800 }}>Couldn&apos;t load this</h1>
        <p style={{ color: ui.muted }}>Something went wrong. Please try again.</p>
        <button
          type="button"
          onClick={() => {
            setLoad({ kind: 'loading' });
            setReloadKey((k) => k + 1);
          }}
          style={{ height: 48, borderRadius: 999, border: 'none', background: ui.accent, color: '#fff', fontWeight: 700, cursor: 'pointer' }}
        >
          Try again
        </button>
      </Shell>
    );
  }

  const { content } = load;

  // Results still locked (or this voter's pick is unknown) leaves it undefined: the wait card.
  return (
    <AfterVote
      expiresAt={content.expiresAt}
      withCrowd={isWithCrowd(content) ?? undefined}
      onFindOut={() => navigate('/live-check')}
    />
  );
}

export default VoteResult;
