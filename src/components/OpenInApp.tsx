import { yakkuSchemeUrl, type AppDeepLinkRoute } from '../lib/appDeepLink.ts';
import { mobilePlatform } from '../lib/openApp.ts';

// Shown on phones only, next to a loaded shared card; desktop visitors just vote on the web.
//
// This is a plain link so the custom-scheme navigation starts from the user's own tap (the most
// reliable path in Instagram's in-app browser, Samsung Internet and Chrome). Nothing runs on page
// load, and there are no timers or redirects: if the app is missing or the browser blocks the
// scheme, the visitor simply stays on this page. Browsers do not report whether the app launched.
export function OpenInApp({ route, shareCode }: { route: AppDeepLinkRoute; shareCode: string }) {
  if (!shareCode || mobilePlatform() === null) return null;
  return (
    <a
      href={yakkuSchemeUrl(route, shareCode)}
      rel="nofollow"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 8,
        height: 44,
        padding: '0 14px 0 8px',
        boxSizing: 'border-box',
        borderRadius: 999,
        border: '1.5px solid #D02E62',
        background: 'rgba(208, 46, 98, 0.08)',
        color: '#D02E62',
        fontSize: 14,
        fontWeight: 700,
        textDecoration: 'none',
        whiteSpace: 'nowrap',
        WebkitTapHighlightColor: 'transparent',
      }}
    >
      <img src="/appIcon.png" alt="" width={28} height={28} style={{ borderRadius: 8, display: 'block' }} />
      Open in Yakku
    </a>
  );
}
