// Custom-scheme deep links handled by the Android app (declared in its AndroidManifest.xml):
//   yakku:///vote?share_code=CODE
//   yakku:///personality?share_code=CODE
// These are separate from the HTTPS App Links of the website, which stay unchanged.

export type AppDeepLinkRoute = 'vote' | 'personality';

const SCHEME = 'yakku';

export function yakkuSchemeUrl(route: AppDeepLinkRoute, shareCode: string): string {
  return `${SCHEME}:///${route}?share_code=${encodeURIComponent(shareCode)}`;
}
