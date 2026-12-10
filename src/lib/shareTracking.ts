// POST /api/v1/card-shares/track (JWT). A new card stays in draft/created, and nobody can
// vote on it, until its owner's first share is recorded here.

import { getAccessToken } from './authStore.ts';
import { apiBase, guestHeaders } from './pollApi.ts';

/** Mirrors the backend CardShareRoute enum. */
export const SHARE_ROUTE = { instagram: 0, whatsapp: 1, snapchat: 2, facebook: 3, copy: 4 } as const;

export type ShareDestination = keyof typeof SHARE_ROUTE;

/** Fire and forget: a failed call must never block the share itself. */
export function trackShare(shareCode: string, destination: ShareDestination): void {
  if (!shareCode || !getAccessToken()) return;
  void fetch(`${apiBase()}/api/v1/card-shares/track`, {
    method: 'POST',
    headers: guestHeaders(null, { 'Content-Type': 'application/json' }),
    credentials: 'include',
    keepalive: true,
    body: JSON.stringify({ shareCode, shareRoute: SHARE_ROUTE[destination] }),
  }).catch(() => undefined);
}
