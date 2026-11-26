import { androidStoreUrl, iosStoreUrl } from '../../lib/openApp.ts';

type StoreKind = 'ios' | 'android';
type StoreTone = 'dark' | 'light';

const STORES: Record<StoreKind, { eyebrow: string; name: string; href: string }> = {
  ios: { eyebrow: 'Download for iPhone', name: 'App Store', href: iosStoreUrl },
  android: { eyebrow: 'Download for Android', name: 'Google Play', href: androidStoreUrl },
};

function StoreIcon({ kind }: { kind: StoreKind }) {
  if (kind === 'ios') {
    // Phone outline
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="6.5" y="2.5" width="11" height="19" rx="2.5" />
        <line x1="11" y1="18.5" x2="13" y2="18.5" />
      </svg>
    );
  }
  // Play triangle outline
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7 4.5v15l12-7.5z" />
    </svg>
  );
}

/** App Store / Google Play button. `tone` is the button color: dark on pink, light on the dark card. */
export function StoreButton({ kind, tone = 'dark' }: { kind: StoreKind; tone?: StoreTone }) {
  const store = STORES[kind];
  return (
    <a
      href={store.href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${store.eyebrow} on ${store.name}`}
      className={`landing-store-btn is-${tone}`}
    >
      <StoreIcon kind={kind} />
      <span className="landing-store-text">
        <span className="landing-store-eyebrow">{store.eyebrow}</span>
        <span className="landing-store-name">{store.name}</span>
      </span>
    </a>
  );
}

/** The App Store button is hidden for now (not removed). Set to `true` to show it again. */
const SHOW_APP_STORE_BUTTON = false;

/** Store buttons side by side. */
export function StoreButtons({ tone = 'dark' }: { tone?: StoreTone }) {
  return (
    <div className="landing-store-row">
      {SHOW_APP_STORE_BUTTON && <StoreButton kind="ios" tone={tone} />}
      <StoreButton kind="android" tone={tone} />
    </div>
  );
}

export default StoreButtons;
