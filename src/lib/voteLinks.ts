/** Canonical web vote URLs use a query param: /vote?share_code=… */

export function votePath(shareCode: string): string {
  return `/vote?share_code=${encodeURIComponent(shareCode)}`;
}

/** Personality cards have no result endpoint, so they pass `card=personality`. */
export function voteResultPath(shareCode: string, options?: { personality?: boolean }): string {
  const base = `/vote/result?share_code=${encodeURIComponent(shareCode)}`;
  return options?.personality ? `${base}&card=personality` : base;
}

export function voteAbsoluteUrl(shareCode: string, origin = typeof window !== 'undefined' ? window.location.origin : ''): string {
  return `${origin}${votePath(shareCode)}`;
}
