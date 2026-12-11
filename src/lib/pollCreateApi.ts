// Signed-in poll create for the web "Create your own" flow.
// POST /api/v1/polls then PATCH /api/v1/polls/{id}/my-answer (JWT) for the owner's guess — same as the app.
// The new poll is a draft: it takes no votes until it is shared (see shareTracking.ts).

import { clearTokens, getAccessToken } from './authStore.ts';
import { DEFAULT_CARD_THEME } from './defaultCardTheme.ts';
import { apiBase, guestHeaders } from './pollApi.ts';

export const QUESTION_MAX = 200;
export const OPTION_MAX = 120;
export const MIN_OPTIONS = 2;
export const MAX_OPTIONS = 3;

export interface CreatedPoll {
  id: string;
  shareCode: string;
  question: string;
  optionTexts: string[];
  /** In the same order as the options the user typed. */
  optionIds: string[];
  backgroundColor: string;
  minVotes: number;
}

export type CreatePollResult =
  | { ok: true; poll: CreatedPoll }
  | { ok: false; kind: 'auth-required' | 'invalid' | 'error'; message: string };

type Envelope = { success?: unknown; message?: unknown; data?: unknown };

async function readEnvelope(res: Response): Promise<Envelope | null> {
  try {
    return (await res.json()) as Envelope;
  } catch {
    return null;
  }
}

function message(body: Envelope | null, fallback: string): string {
  return body && typeof body.message === 'string' && body.message ? body.message : fallback;
}

function str(v: unknown): string {
  return typeof v === 'string' ? v : '';
}

async function authFetch(path: string, init: RequestInit): Promise<Response> {
  if (!getAccessToken()) throw new Error('auth-required');
  const res = await fetch(`${apiBase()}${path}`, {
    ...init,
    headers: {
      ...guestHeaders(null, { 'Content-Type': 'application/json' }),
      ...(init.headers as Record<string, string> | undefined),
    },
    credentials: 'include',
  });
  // The 15-minute session is over. There is no refresh: the visitor signs in again from the start.
  if (res.status === 401) clearTokens();
  return res;
}

/** Changes the owner's guess. Only possible before the poll is shared (409 after). */
export async function setPollAnswer(
  pollId: string,
  pollOptionId: string,
): Promise<{ ok: true } | { ok: false; kind: 'auth-required' | 'error'; message: string }> {
  try {
    const res = await authFetch(`/api/v1/polls/${encodeURIComponent(pollId)}/my-answer`, {
      method: 'PATCH',
      body: JSON.stringify({ pollOptionId }),
    });
    if (res.ok) return { ok: true };
    if (res.status === 401) return { ok: false, kind: 'auth-required', message: 'Please sign in again.' };
    return { ok: false, kind: 'error', message: message(await readEnvelope(res), "Couldn't save your answer. Please try again.") };
  } catch (err) {
    if (err instanceof Error && err.message === 'auth-required') {
      return { ok: false, kind: 'auth-required', message: 'Please sign in first.' };
    }
    return { ok: false, kind: 'error', message: "Couldn't reach Yakku. Check your connection and try again." };
  }
}

/** Removes an unshared poll that was replaced after its text changed. A failure only leaves a draft behind. */
export function deletePoll(pollId: string): void {
  void authFetch(`/api/v1/polls/${encodeURIComponent(pollId)}`, { method: 'DELETE' }).catch(() => undefined);
}

/**
 * Creates a text poll and saves the owner's guess (JWT), matching the app's createTextPoll.
 */
export async function createTextPoll(input: {
  question: string;
  options: string[];
  selectedOptionIndex: number;
}): Promise<CreatePollResult> {
  const question = input.question.trim();
  const options = input.options.map((o) => o.trim()).filter(Boolean);
  if (!question) return { ok: false, kind: 'invalid', message: 'Add a question first.' };
  if (question.length > QUESTION_MAX) {
    return { ok: false, kind: 'invalid', message: `Question must be at most ${QUESTION_MAX} characters.` };
  }
  if (options.length < MIN_OPTIONS || options.length > MAX_OPTIONS) {
    return { ok: false, kind: 'invalid', message: `Add ${MIN_OPTIONS}–${MAX_OPTIONS} options.` };
  }
  if (options.some((o) => o.length > OPTION_MAX)) {
    return { ok: false, kind: 'invalid', message: `Each option must be at most ${OPTION_MAX} characters.` };
  }
  if (input.selectedOptionIndex < 0 || input.selectedOptionIndex >= options.length) {
    return { ok: false, kind: 'invalid', message: 'Pick your guess first.' };
  }

  try {
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
    const createRes = await authFetch('/api/v1/polls', {
      method: 'POST',
      body: JSON.stringify({
        question,
        contentType: 'question',
        expiresAt,
        options: options.map((text, i) => ({ text, displayOrder: i + 1 })),
      }),
    });
    const createBody = await readEnvelope(createRes);
    if (createRes.status === 401) {
      return { ok: false, kind: 'auth-required', message: 'Please sign in first.' };
    }
    if (!createRes.ok) {
      return {
        ok: false,
        kind: createRes.status === 400 ? 'invalid' : 'error',
        message: message(createBody, "Couldn't create your card. Please try again."),
      };
    }

    const d = (createBody?.data ?? {}) as Record<string, unknown>;
    const shareCode = str(d.shareCode);
    if (!shareCode) {
      return { ok: false, kind: 'error', message: "Couldn't create your card. Please try again." };
    }

    const rawOptions = Array.isArray(d.options) ? (d.options as Record<string, unknown>[]) : [];
    const sorted = [...rawOptions].sort(
      (a, b) => Number(a.displayOrder ?? a.sortOrder ?? 0) - Number(b.displayOrder ?? b.sortOrder ?? 0),
    );
    const optionTexts = sorted.map((o) => str(o.text)).filter(Boolean);
    const picked = sorted[input.selectedOptionIndex];
    const optionId = picked && typeof picked.id === 'string' ? picked.id : null;

    if (optionId && str(d.id)) {
      const answerRes = await authFetch(`/api/v1/polls/${encodeURIComponent(str(d.id))}/my-answer`, {
        method: 'PATCH',
        body: JSON.stringify({ pollOptionId: optionId }),
      });
      // A failed save still leaves a shareable card; only an ended session stops the flow.
      if (answerRes.status === 401) {
        return { ok: false, kind: 'auth-required', message: 'Please sign in again.' };
      }
    }

    return {
      ok: true,
      poll: {
        id: str(d.id) || shareCode,
        shareCode,
        question: str(d.question) || question,
        optionTexts: optionTexts.length ? optionTexts : options,
        optionIds: sorted.map((o) => str(o.id)),
        backgroundColor: DEFAULT_CARD_THEME.backgroundColor,
        minVotes: Number(d.minVotes) > 0 ? Number(d.minVotes) : 3,
      },
    };
  } catch (err) {
    if (err instanceof Error && err.message === 'auth-required') {
      return { ok: false, kind: 'auth-required', message: 'Please sign in first.' };
    }
    return { ok: false, kind: 'error', message: "Couldn't reach Yakku. Check your connection and try again." };
  }
}
