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
        height: 36,
        padding: '0 16px',
        boxSizing: 'border-box',
        borderRadius: 999,
        border: 'none',
        background: '#D02E62',
        color: '#FFFFFF',
        fontSize: 13,
        fontWeight: 700,
        textDecoration: 'none',
        whiteSpace: 'nowrap',
        WebkitTapHighlightColor: 'transparent',
      }}
    >
      Open in app
    </a>
  );
}
