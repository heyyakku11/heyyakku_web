// Session token for a signed-in Yakku web user (issued by POST /api/v1/web/auth/verify).
// One access token, valid for 15 minutes, and no refresh token: when it ends the visitor signs in again from the
// start. It lives in sessionStorage only (cleared when the tab or window closes).
// Visitors who never sign in keep using the guest token managed in pollApi.ts.

const ACCESS_KEY = 'yakku_access_token';
const ACCESS_EXPIRES_KEY = 'yakku_access_expires_at';
/** Left by older builds that stored a refresh token. Removed so it never lingers in the browser. */
const LEGACY_REFRESH_KEY = 'yakku_refresh_token';

export interface AuthTokens {
  accessToken: string;
  accessTokenExpiresInSeconds: number;
}

function read(key: string): string | null {
  try {
    return sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

let memoryAccess: string | null = null;
let memoryExpiresAt = 0;

function clearLegacyTokens(): void {
  try {
    localStorage.removeItem(ACCESS_KEY);
    localStorage.removeItem(LEGACY_REFRESH_KEY);
    localStorage.removeItem(ACCESS_EXPIRES_KEY);
    sessionStorage.removeItem(LEGACY_REFRESH_KEY);
  } catch {
    /* ignore */
  }
}

export function saveTokens(tokens: AuthTokens): void {
  clearLegacyTokens();
  const expiresAt = Date.now() + tokens.accessTokenExpiresInSeconds * 1000;
  memoryAccess = tokens.accessToken;
  memoryExpiresAt = expiresAt;
  try {
    sessionStorage.setItem(ACCESS_KEY, tokens.accessToken);
    sessionStorage.setItem(ACCESS_EXPIRES_KEY, String(expiresAt));
  } catch {
    /* storage unavailable: the session lasts only for this page view */
  }
}

/** The access token while it is still valid. Once it has expired it is dropped and null is returned. */
export function getAccessToken(): string | null {
  const token = read(ACCESS_KEY) ?? memoryAccess;
  if (!token) return null;
  const expiresAt = Number(read(ACCESS_EXPIRES_KEY)) || memoryExpiresAt;
  if (!expiresAt || expiresAt <= Date.now()) {
    clearTokens();
    return null;
  }
  return token;
}

export function isLoggedIn(): boolean {
  return !!getAccessToken();
}

export function clearTokens(): void {
  memoryAccess = null;
  memoryExpiresAt = 0;
  try {
    sessionStorage.removeItem(ACCESS_KEY);
    sessionStorage.removeItem(ACCESS_EXPIRES_KEY);
  } catch {
    /* storage unavailable */
  }
  clearLegacyTokens();
}
