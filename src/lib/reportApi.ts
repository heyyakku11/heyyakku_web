// POST /api/v1/shares/{shareCode}/report (anonymous). Personality cards cannot be reported.

import { apiBase } from './pollApi.ts';

export async function reportCard(shareCode: string, reason: string): Promise<boolean> {
  try {
    const res = await fetch(`${apiBase()}/api/v1/shares/${encodeURIComponent(shareCode)}/report`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason }),
    });
    return res.ok;
  } catch {
    return false;
  }
}
