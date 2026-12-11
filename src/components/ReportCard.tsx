import { useEffect, useState } from 'react';
import { reportCard } from '../lib/reportApi.ts';

const REASONS = ['Bullying or hurtful', 'Sexual', 'Hate or slurs', 'About someone else', 'Spam or scam'];

/**
 * A flag button that asks why, then reports the card behind a share link. The options open as a
 * bottom sheet on phones and as a popup on wider screens. Picking one sends it.
 */
export function ReportCard({ shareCode, onReported }: { shareCode: string; onReported: () => void }) {
  const [open, setOpen] = useState(false);
  const [sending, setSending] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  const close = () => {
    if (sending) return;
    setOpen(false);
    setFailed(false);
  };

  useEffect(() => {
    if (!open || sending) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        setFailed(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, sending]);

  const send = async (reason: string) => {
    if (sending) return;
    setSending(reason);
    setFailed(false);
    if (await reportCard(shareCode, reason)) {
      onReported();
      return;
    }
    setSending(null);
    setFailed(true);
  };

  return (
    <>
      <button type="button" className="report-flag" aria-label="Report this card" onClick={() => setOpen(true)}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M5 21V4h13l-2.5 4.5L18 13H5" />
        </svg>
      </button>

      {open && (
        <div className="report-overlay" onClick={close}>
          <div
            className="report-sheet"
            role="dialog"
            aria-modal="true"
            aria-labelledby="report-title"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="report-handle" aria-hidden="true" />
            <h2 id="report-title">Report this card</h2>
            <p className="report-note">Your report is anonymous.</p>
            {REASONS.map((reason) => (
              <button
                key={reason}
                type="button"
                className="report-option"
                disabled={sending !== null}
                onClick={() => void send(reason)}
              >
                {sending === reason ? 'Sending…' : reason}
              </button>
            ))}
            {failed && (
              <p role="alert" className="report-error">
                Could not send your report. Try again.
              </p>
            )}
            <button type="button" className="report-cancel" disabled={sending !== null} onClick={close}>
              Cancel
            </button>
          </div>
        </div>
      )}
    </>
  );
}
