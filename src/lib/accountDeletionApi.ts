// Client for the account deletion page (/account/delete).
//
//   POST   /api/v1/web/auth/send                  send the code (shared with sign-in: sendOtp in checkApi.ts)
//   POST   /api/v1/web/auth/verify-for-deletion   verify it; never creates an account or cancels a scheduled deletion
//   DELETE /api/v1/users/me                       schedule the account for deletion (Bearer token)
//
// The token is only returned to the caller, which keeps it in memory: it is never written to browser storage, so a
// refresh or a closed tab forgets it. No cookies are sent with these requests.

type Envelope = {
  success?: unknown;
  data?: Record<string, unknown> | null;
  errors?: { code?: unknown }[] | null;
};

export type DeletionSignIn =
  | { kind: 'signed-in'; accessToken: string; expiresAt: number }
  | { kind: 'already-scheduled'; scheduledFor: string }
  | { kind: 'no-account' }
  | { kind: 'error'; message: string; needsNewCode: boolean };

export type DeletionResult =
  | { kind: 'deleted'; scheduledFor: string | null }
  | { kind: 'already-deleted' }
  | { kind: 'session-expired' }
  | { kind: 'error'; message: string };

const OFFLINE = "We couldn't reach Yakku. Check your connection and try again.";
const TOO_MANY = 'Too many requests. Wait a minute and try again.';

async function readEnvelope(res: Response): Promise<Envelope | null> {
  try {
    return (await res.json()) as Envelope;
  } catch {
    return null;
  }
}

function errorCode(body: Envelope | null): string {
  const code = body?.errors?.[0]?.code;
  return typeof code === 'string' ? code : '';
}

export async function verifyForDeletion(apiBaseUrl: string, phoneNumber: string, otp: string): Promise<DeletionSignIn> {
  const fail = (message: string, needsNewCode = false): DeletionSignIn => ({ kind: 'error', message, needsNewCode });
  let res: Response;
  try {
    res = await fetch(`${apiBaseUrl}/api/v1/web/auth/verify-for-deletion`, {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      credentials: 'omit',
      body: JSON.stringify({ phoneNumber, otp }),
    });
  } catch {
    // The code may or may not have been used up: a second attempt says which.
    return fail(OFFLINE);
  }
  const body = await readEnvelope(res);

  if (res.ok) {
    const data = body?.data ?? {};
    if (typeof data.deletionScheduledFor === 'string') {
      return { kind: 'already-scheduled', scheduledFor: data.deletionScheduledFor };
    }
    if (typeof data.accessToken === 'string' && data.accessToken) {
      const seconds = Number(data.expiresInSeconds) || 900;
      return { kind: 'signed-in', accessToken: data.accessToken, expiresAt: Date.now() + seconds * 1000 };
    }
    return fail('Verification failed. Request a new code and try again.', true);
  }

  switch (errorCode(body)) {
    case 'OTP_INVALID':
    case 'VALIDATION_ERROR':
      return fail("That code isn't right. Check it and try again.");
    case 'OTP_NOT_FOUND':
    case 'OTP_EXPIRED':
      return fail('That code has expired. Request a new one.', true);
    case 'OTP_ATTEMPTS_EXCEEDED':
      return fail('Too many wrong codes. Request a new one.', true);
    case 'NOT_FOUND':
      return { kind: 'no-account' };
  }
  if (res.status === 429) return fail(TOO_MANY);
  return fail("We couldn't verify the code right now. Please try again later.");
}

export async function deleteAccount(apiBaseUrl: string, accessToken: string): Promise<DeletionResult> {
  let res: Response;
  try {
    res = await fetch(`${apiBaseUrl}/api/v1/users/me`, {
      method: 'DELETE',
      headers: { Accept: 'application/json', Authorization: `Bearer ${accessToken}` },
      credentials: 'omit',
    });
  } catch {
    // Safe to repeat: the backend keeps the first schedule when it is asked again.
    return { kind: 'error', message: OFFLINE };
  }
  const body = await readEnvelope(res);

  if (res.ok && body?.success === true) {
    const scheduledFor = body.data?.scheduledFor;
    return { kind: 'deleted', scheduledFor: typeof scheduledFor === 'string' ? scheduledFor : null };
  }
  if (res.status === 401) return { kind: 'session-expired' };
  if (res.status === 404 && errorCode(body) === 'NOT_FOUND') return { kind: 'already-deleted' };
  if (res.status === 429) return { kind: 'error', message: TOO_MANY };
  return { kind: 'error', message: "Your account wasn't deleted. Please try again." };
}
