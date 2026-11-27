import { isLoggedIn } from './authStore.ts';
import { saveAuthNext } from './authRedirect.ts';

/**
 * True while the 15-minute web session is valid. There is no refresh: once the token has expired this returns
 * false and the visitor signs in again from the start.
 */
export async function ensureAuthSession(): Promise<boolean> {
  return isLoggedIn();
}

/** Saves return path and builds the /auth URL. */
export function authPathFor(next: string): string {
  saveAuthNext(next);
  return `/auth?next=${encodeURIComponent(next)}`;
}
