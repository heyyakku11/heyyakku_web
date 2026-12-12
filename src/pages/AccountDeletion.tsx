import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Navbar } from '../components/Navbar.tsx';
import { Footer } from '../components/Footer.tsx';
import { clearPending, sendOtp } from '../lib/checkApi.ts';
import { apiBase } from '../lib/pollApi.ts';
import { clearTokens } from '../lib/authStore.ts';
import { deleteAccount, verifyForDeletion } from '../lib/accountDeletionApi.ts';
import { PHONE_LENGTH, phoneError } from '../lib/signupChecks.ts';
import './AccountDeletion.css';

const SUPPORT_EMAIL = 'contact@heyyakku.com';
const RESEND_SECONDS = 60;

/** Kept in React state only, so a refresh or "back" starts over and nothing is ever deleted by navigating. */
type Step =
  | { name: 'intro' }
  | { name: 'phone' }
  | { name: 'otp' }
  | { name: 'confirm' }
  | { name: 'done'; scheduledFor: string | null }
  | { name: 'already-scheduled'; scheduledFor: string }
  | { name: 'no-account' };

const HEADINGS: Record<Step['name'], string> = {
  intro: 'Delete your Yakku account',
  phone: 'Verify your number',
  otp: 'Enter the 6-digit code',
  confirm: 'Confirm account deletion',
  done: 'Deletion scheduled',
  'already-scheduled': 'Deletion already scheduled',
  'no-account': 'No account found',
};

const formatDate = (iso: string) => {
  const date = new Date(iso);
  return Number.isNaN(date.getTime())
    ? null
    : date.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
};

export function AccountDeletion() {
  const [step, setStep] = useState<Step>({ name: 'intro' });
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [understood, setUnderstood] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resendIn, setResendIn] = useState(0);
  // Blocks a second submit before React has re-rendered the disabled button.
  const inFlight = useRef(false);
  const session = useRef<{ accessToken: string; expiresAt: number } | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const firstStep = useRef(true);

  useEffect(() => {
    document.title = 'Delete your account — Yakku';
  }, []);

  // Screen readers and keyboard users land on the new step's heading.
  useEffect(() => {
    if (firstStep.current && step.name === 'intro') return;
    firstStep.current = false;
    heading.current?.focus();
    window.scrollTo(0, 0);
  }, [step.name]);

  useEffect(() => {
    if (resendIn <= 0) return;
    const timer = window.setTimeout(() => setResendIn(resendIn - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [resendIn]);

  const go = (next: Step, message: string | null = null) => {
    setError(message);
    setStep(next);
  };

  const run = async (work: () => Promise<void>) => {
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setError(null);
    try {
      await work();
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  };

  const startOver = (message: string | null = null) => {
    session.current = null;
    setOtp('');
    setUnderstood(false);
    go({ name: 'phone' }, message);
  };

  const requestCode = () =>
    run(async () => {
      const invalid = phoneError(phone);
      if (invalid) {
        setError(invalid);
        return;
      }
      const result = await sendOtp(`+91${phone}`);
      if (!result.ok) {
        setError(result.message);
        return;
      }
      setOtp('');
      setResendIn(RESEND_SECONDS);
      go({ name: 'otp' });
    });

  const verify = () =>
    run(async () => {
      if (otp.length !== 6) {
        setError('Enter all 6 digits of the code.');
        return;
      }
      const result = await verifyForDeletion(apiBase(), `+91${phone}`, otp);
      switch (result.kind) {
        case 'signed-in':
          session.current = { accessToken: result.accessToken, expiresAt: result.expiresAt };
          go({ name: 'confirm' });
          return;
        case 'already-scheduled':
          go({ name: 'already-scheduled', scheduledFor: result.scheduledFor });
          return;
        case 'no-account':
          go({ name: 'no-account' });
          return;
        case 'error':
          setOtp('');
          if (result.needsNewCode) setResendIn(0);
          setError(result.message);
      }
    });

  const confirmDeletion = () =>
    run(async () => {
      if (!understood) return;
      const current = session.current;
      if (!current || current.expiresAt <= Date.now()) {
        startOver('Your verification expired. Verify your number again.');
        return;
      }
      const result = await deleteAccount(apiBase(), current.accessToken);
      if (result.kind === 'session-expired') {
        startOver('Your verification expired. Verify your number again.');
        return;
      }
      if (result.kind === 'error') {
        setError(result.message);
        return;
      }
      // The account's sessions are revoked: forget every token and saved number in this browser.
      session.current = null;
      clearTokens();
      clearPending();
      go({ name: 'done', scheduledFor: result.kind === 'deleted' ? result.scheduledFor : null });
    });

  const masked = `+91 ••••• •${phone.slice(-4)}`;
  const errorText = error && (
    <p id="del-error" role="alert" className="del-error">
      {error}
    </p>
  );

  return (
    <div className="del-page">
      <Navbar />
      <main className="del-main">
        <h1 ref={heading} tabIndex={-1}>
          {HEADINGS[step.name]}
        </h1>

        {step.name === 'intro' && (
          <>
            <p>You can delete your Yakku account and its data here, without installing the app.</p>
            <p className="del-warning">
              Deletion is permanent. Your account is scheduled for deletion and permanently removed 30 days later. If you
              sign in during those 30 days, the deletion is cancelled.
            </p>

            <h2>What is deleted</h2>
            <ul>
              <li>Your account information, phone number sign-in and anonymous name</li>
              <li>Your cards and questions, your guesses and your Yakku Profile</li>
              <li>Votes, answers and reasons you gave on other people’s cards</li>
              <li>Your queued Community questions and notifications</li>
              <li>
                Your link to ask back chats. The other person may still see the chat, with you shown as “Deleted user”.
              </li>
            </ul>

            <h2>What may be kept</h2>
            <ul>
              <li>
                Records of purchases (plan, amount, date, transaction ID and payment status) with your phone number, only
                as long as tax, accounting and legal obligations require
              </li>
              <li>Limited log and security records, for fraud prevention and legal compliance</li>
              <li>Backup copies, until they are replaced in the normal cycle</li>
            </ul>
            <p>Deleting your account does not refund passes you have bought.</p>

            <button type="button" className="del-button" onClick={() => go({ name: 'phone' })}>
              Start account deletion
            </button>
          </>
        )}

        {step.name === 'phone' && (
          <form
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              void requestCode();
            }}
          >
            <p>Enter the phone number registered to your Yakku account. We’ll send it a one-time code.</p>
            <label className="del-label" htmlFor="del-phone">
              Phone number
            </label>
            <div className="del-field">
              <span aria-hidden="true">+91</span>
              <input
                id="del-phone"
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                value={phone}
                aria-invalid={!!error}
                aria-describedby={error ? 'del-error' : undefined}
                onChange={(e) => {
                  setPhone(e.target.value.replace(/\D/g, '').slice(0, PHONE_LENGTH));
                  setError(null);
                }}
              />
            </div>
            {errorText}
            <button type="submit" className="del-button" disabled={busy}>
              {busy ? 'Sending…' : 'Send code'}
            </button>
            <button type="button" className="del-link" disabled={busy} onClick={() => go({ name: 'intro' })}>
              Cancel
            </button>
          </form>
        )}

        {step.name === 'otp' && (
          <form
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              void verify();
            }}
          >
            <p>We sent a code to {masked}. Verifying it does not delete anything yet.</p>
            <label className="del-label" htmlFor="del-otp">
              6-digit code
            </label>
            <div className="del-field">
              <input
                id="del-otp"
                inputMode="numeric"
                autoComplete="one-time-code"
                value={otp}
                aria-invalid={!!error}
                aria-describedby={error ? 'del-error' : undefined}
                onChange={(e) => {
                  setOtp(e.target.value.replace(/\D/g, '').slice(0, 6));
                  setError(null);
                }}
              />
            </div>
            {errorText}
            <button type="submit" className="del-button" disabled={busy}>
              {busy ? 'Please wait…' : 'Verify code'}
            </button>
            <button type="button" className="del-link" disabled={busy || resendIn > 0} onClick={() => void requestCode()}>
              {resendIn > 0 ? `Resend code in ${resendIn}s` : 'Resend code'}
            </button>
            <button type="button" className="del-link" disabled={busy} onClick={() => startOver()}>
              Wrong number?
            </button>
          </form>
        )}

        {step.name === 'confirm' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void confirmDeletion();
            }}
          >
            <p role="status">
              Verified. You are deleting the account for <strong>{masked}</strong>.
            </p>
            <p className="del-warning">
              Deleting your Yakku account is permanent. Your account and associated data will be deleted according to our
              data deletion policy. This action cannot be undone.
            </p>
            <p className="del-muted">
              Permanent removal happens 30 days from now. Signing in before then cancels the request.
            </p>
            <label className="del-check">
              <input type="checkbox" checked={understood} disabled={busy} onChange={(e) => setUnderstood(e.target.checked)} />
              <span>I understand and want to delete my Yakku account.</span>
            </label>
            {errorText}
            <button type="submit" className="del-button is-danger" disabled={busy || !understood}>
              {busy ? 'Deleting…' : error ? 'Try again' : 'Delete my account'}
            </button>
            <button type="button" className="del-link" disabled={busy} onClick={() => startOver()}>
              Cancel
            </button>
          </form>
        )}

        {step.name === 'done' && (
          <>
            <p role="status">
              Your Yakku account deletion request has been completed successfully. You have been signed out everywhere.
            </p>
            {step.scheduledFor && formatDate(step.scheduledFor) && (
              <p>
                Your account will be permanently deleted on <strong>{formatDate(step.scheduledFor)}</strong>. Signing in
                before that date cancels the deletion.
              </p>
            )}
            <Link to="/" className="del-button">
              Back to Yakku home
            </Link>
          </>
        )}

        {step.name === 'already-scheduled' && (
          <>
            <p role="status">
              This account is already scheduled to be permanently deleted
              {formatDate(step.scheduledFor) && (
                <>
                  {' '}
                  on <strong>{formatDate(step.scheduledFor)}</strong>
                </>
              )}
              . There is nothing more you need to do. Signing in to Yakku before then cancels the deletion.
            </p>
            <Link to="/" className="del-button">
              Back to Yakku home
            </Link>
          </>
        )}

        {step.name === 'no-account' && (
          <>
            <p role="status">
              There is no Yakku account for {masked}. It may already have been deleted. No account was created and nothing
              was changed.
            </p>
            <button type="button" className="del-button" onClick={() => { setPhone(''); startOver(); }}>
              Try another number
            </button>
          </>
        )}

        <p className="del-muted" style={{ marginTop: 28 }}>
          <Link to="/policy">Privacy Policy</Link> · Need help, or can’t receive the code? Email{' '}
          <a href={`mailto:${SUPPORT_EMAIL}?subject=Delete%20my%20Yakku%20account`}>{SUPPORT_EMAIL}</a> with the subject
          “Delete my Yakku account” and your registered mobile number.
        </p>
      </main>
      <Footer minimal />
    </div>
  );
}

export default AccountDeletion;
