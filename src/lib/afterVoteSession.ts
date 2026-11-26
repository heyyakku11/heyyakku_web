const KEY = 'yakku:after-vote';

function slot(shareCode: string) {
  return `${KEY}:${shareCode}`;
}

/** Remember that this tab just finished voting, so Back can reopen the confirmation screen. */
export function rememberAfterVote(shareCode: string) {
  try {
    sessionStorage.setItem(slot(shareCode), '1');
  } catch {
    // Private mode can block storage. The screen still shows until this page unmounts.
  }
}

export function hasAfterVote(shareCode: string) {
  try {
    return sessionStorage.getItem(slot(shareCode)) === '1';
  } catch {
    return false;
  }
}

/** "Not now" leaves the flow, so a later visit shows the already-answered card. */
export function clearAfterVote(shareCode: string) {
  try {
    sessionStorage.removeItem(slot(shareCode));
  } catch {
    // Ignore. Nothing else depends on the flag being gone.
  }
}
