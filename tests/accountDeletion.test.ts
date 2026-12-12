import assert from 'node:assert/strict';
import test from 'node:test';
import { deleteAccount, verifyForDeletion } from '../src/lib/accountDeletionApi.ts';

const API = 'https://api.example';

type Call = { url: string; init: RequestInit };

/** Replaces fetch for one call and records what was sent. */
function reply(status: number, body: unknown): Call[] {
  const calls: Call[] = [];
  globalThis.fetch = (async (url: string, init: RequestInit) => {
    calls.push({ url, init });
    return new Response(typeof body === 'string' ? body : JSON.stringify(body), { status });
  }) as typeof fetch;
  return calls;
}

const failure = (code: string) => ({ success: false, errors: [{ code }] });
const offline = () => {
  globalThis.fetch = (async () => {
    throw new TypeError('offline');
  }) as typeof fetch;
};

test('verify uses the deletion route, sends no cookies and returns the token', async () => {
  const calls = reply(200, { success: true, data: { accessToken: 't', expiresInSeconds: 900, deletionScheduledFor: null } });
  const result = await verifyForDeletion(API, '+919876543210', '123456');
  assert.equal(result.kind, 'signed-in');
  assert.equal(calls[0].url, `${API}/api/v1/web/auth/verify-for-deletion`);
  assert.equal(calls[0].init.credentials, 'omit');
  assert.deepEqual(JSON.parse(calls[0].init.body as string), { phoneNumber: '+919876543210', otp: '123456' });
});

test('verify reports a scheduled deletion and a missing account without a token', async () => {
  reply(200, { success: true, data: { deletionScheduledFor: '2027-01-11T00:00:00Z' } });
  assert.deepEqual(await verifyForDeletion(API, '+91', '1'), { kind: 'already-scheduled', scheduledFor: '2027-01-11T00:00:00Z' });
  reply(404, failure('NOT_FOUND'));
  assert.equal((await verifyForDeletion(API, '+91', '1')).kind, 'no-account');
});

test('verify tells a wrong code from one that needs replacing, and hides server detail', async () => {
  const cases: [number, unknown, boolean][] = [
    [400, failure('OTP_INVALID'), false],
    [404, failure('OTP_NOT_FOUND'), true],
    [400, failure('OTP_ATTEMPTS_EXCEEDED'), true],
    [429, failure('RATE_LIMITED'), false],
    [500, 'System.Exception: secret', false],
    // A backend without the new route answers 404 with no envelope: not "no account".
    [404, '', false],
  ];
  for (const [status, body, needsNewCode] of cases) {
    reply(status, body);
    const result = await verifyForDeletion(API, '+91', '1');
    assert.equal(result.kind, 'error');
    assert.ok(result.kind === 'error' && result.needsNewCode === needsNewCode && !result.message.includes('secret'));
  }
  offline();
  assert.equal((await verifyForDeletion(API, '+91', '1')).kind, 'error');
});

test('delete sends the bearer token to the existing endpoint', async () => {
  const calls = reply(200, { success: true, data: { scheduledFor: '2027-01-11T00:00:00Z' } });
  assert.deepEqual(await deleteAccount(API, 'abc'), { kind: 'deleted', scheduledFor: '2027-01-11T00:00:00Z' });
  assert.equal(calls[0].url, `${API}/api/v1/users/me`);
  assert.equal(calls[0].init.method, 'DELETE');
  assert.equal((calls[0].init.headers as Record<string, string>).Authorization, 'Bearer abc');
});

test('delete failures are never reported as success', async () => {
  reply(401, failure('UNAUTHORIZED'));
  assert.equal((await deleteAccount(API, 'a')).kind, 'session-expired');
  reply(404, failure('NOT_FOUND'));
  assert.equal((await deleteAccount(API, 'a')).kind, 'already-deleted');
  for (const [status, body] of [[404, ''], [500, 'boom'], [200, '<html></html>']] as const) {
    reply(status, body);
    assert.equal((await deleteAccount(API, 'a')).kind, 'error');
  }
  offline();
  assert.equal((await deleteAccount(API, 'a')).kind, 'error');
});
