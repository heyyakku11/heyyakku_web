import { TruthSticker } from '../components/TruthSticker.tsx';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchWeeklyChecks, type WeeklyCheck } from '../lib/checkApi.ts';
import { androidStoreUrl, iosStoreUrl, mobilePlatform } from '../lib/openApp.ts';
import { authPathFor, ensureAuthSession } from '../lib/sessionAuth.ts';

/** After signup, return here to write a custom poll. */
const CREATE_OWN_NEXT = '/create';

const ui = {
  accent: '#D02E62',
  ink: '#1B1418',
  muted: 'rgba(27, 20, 24, 0.5)',
  cream: '#FFF9F6',
  cardInk: '#3A1818',
  border: '#111111',
  heading: "'Outfit', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
  body: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  script: "'Pacifico', cursive",
  display: "'Bricolage Grotesque Bold', 'Outfit', sans-serif",
};

function openStore(): void {
  const platform = mobilePlatform();
  window.open(platform === 'ios' ? iosStoreUrl : androidStoreUrl, '_blank', 'noopener,noreferrer');
}

function LockIcon({ size = 18, color = ui.ink }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M7 11V8a5 5 0 0110 0v3" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
      <rect x="5" y="11" width="14" height="10" rx="2.5" stroke={color} strokeWidth="1.8" />
    </svg>
  );
}

const cardShell: CSSProperties = {
  flex: '0 0 min(70vw, 286px)',
  width: 'min(70vw, 286px)',
  aspectRatio: '1 / 1.05',
  scrollSnapAlign: 'center',
  borderRadius: 32,
  boxSizing: 'border-box',
  display: 'flex',
  flexDirection: 'column',
};

/** Placeholder in the shape of the carousel and the button under it, shown while the checks load. */
function LiveCheckSkeleton() {
  return (
    <div role="status" aria-label="Loading">
      <div style={{ display: 'flex', gap: 16, overflow: 'hidden', padding: '6px 20px 14px' }}>
        {[0, 1].map((card) => (
          <div key={card} className="shimmer" style={cardShell} />
        ))}
      </div>
      <div className="shimmer" style={{ width: 60, height: 8, margin: '0 auto', borderRadius: 999 }} />
      <div style={{ padding: '22px 20px 0' }}>
        <div className="shimmer" style={{ height: 60, borderRadius: 999 }} />
      </div>
    </div>
  );
}

function LiveCheckCard({ check, onAsk }: { check: WeeklyCheck; onAsk: () => void }) {
  const theme = check.theme;
  const heading = (theme.heading || check.title || 'Check').toUpperCase();
  return (
    <button
      type="button"
      onClick={onAsk}
      aria-label={`Ask this: ${check.question}`}
      style={{
        ...cardShell,
        position: 'relative',
        background: theme.background,
        border: `1.5px solid ${ui.border}`,
        boxShadow: `0 0 0 1px ${ui.border}, 5px 5px 0 0 ${ui.border}`,
        padding: '18px 16px 16px',
        color: theme.questionColor || ui.ink,
        textAlign: 'left',
        font: 'inherit',
        cursor: 'pointer',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
        <span
          style={{
            fontFamily: ui.display,
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: 0.8,
            color: theme.headingColor || ui.cardInk,
            maxWidth: '52%',
            overflowWrap: 'anywhere',
          }}
        >
          {heading}
        </span>
        <TruthSticker size={19} color={theme.stickerColor || ui.accent} />
      </div>
      <h2
        style={{
          margin: '20px 0 auto',
          fontFamily: ui.display,
          fontSize: 'clamp(25px, 5.6vw, 26px)',
          fontWeight: 800,
          lineHeight: 1.12,
          letterSpacing: -0.5,
          overflowWrap: 'anywhere',
        }}
      >
        {check.question}
      </h2>
      <span
        style={{
          alignSelf: 'flex-start',
          marginTop: 14,
          height: 48,
          padding: '0 22px',
          borderRadius: 999,
          background: ui.border,
          color: '#fff',
          fontFamily: ui.body,
          fontSize: 16,
          fontWeight: 700,
          display: 'inline-flex',
          alignItems: 'center',
        }}
      >
        Ask this
      </span>
    </button>
  );
}

/** The tilted labels on the "Want more?" card; `left` and `tilt` scatter them. */
const IDEA_STICKERS = [
  { label: 'Questions worth asking', bg: '#FFE1CC', color: '#231A1E', left: '0%', tilt: -4 },
  { label: 'Real talk', bg: '#DCE9FF', color: '#231A1E', left: '2%', tilt: 5 },
  { label: 'Love & crush ♥', bg: ui.accent, color: '#fff', left: '42%', tilt: -6 },
  { label: 'Just for fun', bg: '#FFC93C', color: '#231A1E', left: '7%', tilt: -3 },
];

function DownloadIdeasCard() {
  return (
    <article
      style={{
        ...cardShell,
        background: '#fff',
        border: '2px dashed #231A1E',
        padding: '18px 18px 16px',
        color: '#231A1E',
      }}
    >
      <h2 style={{ margin: 0, fontFamily: ui.display, fontSize: 28, fontWeight: 800, letterSpacing: -0.8, lineHeight: 1.1 }}>
        Want{' '}
        {/* Yellow marker stroke behind the lower half of the word. */}
        <span style={{ background: 'linear-gradient(transparent 56%, #FFC93C 56%, #FFC93C 94%, transparent 94%)', padding: '0 3px' }}>
          more?
        </span>
      </h2>
      <p style={{ margin: '4px 0 0', fontSize: 13, color: 'rgba(35, 26, 30, 0.65)' }}>The juicy ones are in the app.</p>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 7, padding: '6px 0' }}>
        {IDEA_STICKERS.map((sticker) => (
          <span
            key={sticker.label}
            style={{
              alignSelf: 'flex-start',
              marginLeft: sticker.left,
              transform: `rotate(${sticker.tilt}deg)`,
              background: sticker.bg,
              color: sticker.color,
              border: '1.5px solid #231A1E',
              borderRadius: 8,
              boxShadow: '-1px 3px 0 #231A1E',
              padding: '2px 10px 3px',
              fontFamily: "'Caveat', cursive",
              fontSize: 18,
              fontWeight: 700,
              lineHeight: 1.15,
              whiteSpace: 'nowrap',
            }}
          >
            {sticker.label}
          </span>
        ))}
      </div>

      <button
        type="button"
        onClick={openStore}
        style={{
          alignSelf: 'flex-start',
          flexShrink: 0,
          height: 42,
          padding: '0 20px',
          border: 'none',
          borderRadius: 999,
          background: ui.accent,
          color: '#fff',
          fontFamily: ui.body,
          fontSize: 15,
          fontWeight: 700,
          cursor: 'pointer',
        }}
      >
        Get Yakku
      </button>
    </article>
  );
}

function Dots({ count, active }: { count: number; active: number }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', gap: 7, padding: '10px 0 0' }} aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => (
        <span
          key={i}
          style={{
            width: i === active ? 20 : 7,
            height: 7,
            borderRadius: 999,
            background: i === active ? ui.accent : 'rgba(27, 20, 24, 0.16)',
            transition: 'width 160ms ease',
          }}
        />
      ))}
    </div>
  );
}

function PlusIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 5v14M5 12h14"
        stroke="#FFFFFF"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Live weekly checks carousel for post-vote "Pick a question". Shows every live check, including used ones. */
export function LiveCheck() {
  const navigate = useNavigate();
  const scroller = useRef<HTMLDivElement>(null);
  const [checks, setChecks] = useState<WeeklyCheck[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    fetchWeeklyChecks(controller.signal).then((list) => {
      if (controller.signal.aborted) return;
      setFailed(list === null);
      setChecks(list);
    });
    return () => controller.abort();
  }, [reloadKey]);

  const openCreateOwn = () => {
    void ensureAuthSession().then((ok) => {
      if (ok) navigate(CREATE_OWN_NEXT);
      else navigate(authPathFor(CREATE_OWN_NEXT));
    });
  };

  const slideCount = (checks?.length ?? 0) + 1; // + download CTA

  const onScroll = () => {
    const el = scroller.current;
    if (!el || !checks) return;
    const children = Array.from(el.children) as HTMLElement[];
    if (children.length === 0) return;
    const mid = el.scrollLeft + el.clientWidth / 2;
    let best = 0;
    let bestDist = Infinity;
    children.forEach((child, i) => {
      const center = child.offsetLeft + child.offsetWidth / 2;
      const dist = Math.abs(center - mid);
      if (dist < bestDist) {
        bestDist = dist;
        best = i;
      }
    });
    setActive(best);
  };

  return (
    <div
      style={{
        minHeight: '100dvh',
        background: ui.cream,
        fontFamily: ui.body,
        color: ui.ink,
        display: 'flex',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 480,
          minHeight: '100dvh',
          boxSizing: 'border-box',
          padding: '12px 0 24px',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <div style={{ padding: '0 20px' }}>
          <button
            type="button"
            aria-label="Back"
            onClick={() => navigate('/', { replace: true })}
            style={{ background: 'none', border: 'none', fontSize: 28, cursor: 'pointer', color: ui.ink, padding: 0, lineHeight: 1 }}
          >
            ‹
          </button>
          <h1 style={{ margin: '14px 0 6px', fontFamily: ui.heading, fontSize: 30, fontWeight: 800, letterSpacing: -0.7, lineHeight: 1.15 }}>
            Pick a question for your friends
          </h1>
          <p style={{ margin: 0, fontSize: 14, color: ui.muted }}>Swipe through. Tap one to ask it.</p>
        </div>

        <div style={{ marginTop: 26, display: 'flex', flexDirection: 'column' }}>
          {failed && (
            <div style={{ padding: '40px 20px', textAlign: 'center' }}>
              <p style={{ color: ui.muted, marginBottom: 12 }}>Could not load live checks.</p>
              <button
                type="button"
                onClick={() => {
                  setChecks(null);
                  setFailed(false);
                  setReloadKey((k) => k + 1);
                }}
                style={{
                  height: 44,
                  padding: '0 18px',
                  borderRadius: 999,
                  border: `1.5px solid ${ui.accent}`,
                  background: 'transparent',
                  color: ui.accent,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Try again
              </button>
            </div>
          )}

          {!failed && checks === null && <LiveCheckSkeleton />}

          {!failed && checks && (
            <>
              <div
                ref={scroller}
                onScroll={onScroll}
                style={{
                  display: 'flex',
                  gap: 16,
                  overflowX: 'auto',
                  // Extra right/bottom padding so the hard offset border is not clipped.
                  padding: '6px 20px 14px',
                  scrollSnapType: 'x mandatory',
                  WebkitOverflowScrolling: 'touch',
                  scrollbarWidth: 'none',
                }}
              >
                {checks.map((check) => (
                  <LiveCheckCard
                    key={check.id}
                    check={check}
                    onAsk={() => {
                      const createPath = `/check/${check.id}/create`;
                      void ensureAuthSession().then((ok) => {
                        if (ok) navigate(createPath, { state: { check } });
                        else navigate(authPathFor(createPath), { state: { check } });
                      });
                    }}
                  />
                ))}
                <DownloadIdeasCard />
              </div>
              <Dots count={slideCount} active={Math.min(active, slideCount - 1)} />

              {/* Sits directly under the carousel + dots, not pinned to the page footer. */}
              <div style={{ padding: '22px 20px 0' }}>
                <button
                  type="button"
                  onClick={openCreateOwn}
                  style={{
                    width: '100%',
                    alignItems: 'center',
                    justifyContent: 'center',
                    height: 60,
                    display: 'flex',
                    gap: 12,
                    background: '#fff',
                    border: '1px solid rgba(27, 20, 24, 0.12)',
                    borderRadius: 60,
                    padding: '10px 12px',
                    cursor: 'pointer',
                    fontFamily: ui.body,
                    color: ui.ink,
                    boxSizing: 'border-box',
                  }}
                >
                  <span
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: 50,
                      background: ui.accent,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <PlusIcon />
        
                  </span>
                  <span style={{textAlign: 'center', fontSize: 20, fontWeight: 800 }}>write your own</span>
                </button>

                
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 12 }}>
            <LockIcon size={14} color={ui.ink} />
            <span style={{ fontSize: 12, fontWeight: 700, color: ui.ink }}>They answer anonymously, just like you did.</span>
          </div>
              </div>
            </>
          )}
        </div>
      </div>

    </div>
  );
}

export default LiveCheck;
