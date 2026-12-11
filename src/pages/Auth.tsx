import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { sendOtp, verifyOtp } from '../lib/checkApi.ts';
import { isLoggedIn } from '../lib/authStore.ts';
import { saveAuthNext, takeAuthNext } from '../lib/authRedirect.ts';
import { AGE_ERROR, PHONE_LENGTH, phoneError } from '../lib/signupChecks.ts';

const RESEND_SECONDS = 60;

const ui = {
  accent: '#D02E62',
  ink: '#1B1418',
  muted: 'rgba(27, 20, 24, 0.55)',
  label: '#5C3A3E',
  cream: '#FFF9F6',
  error: '#B42318',
  mint: '#E7F4EA',
  mintTitle: '#245C3A',
  border: 'rgba(27, 20, 24, 0.14)',
  heading: "'Bricolage Grotesque Bold', 'Outfit', sans-serif",
  body: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
};

function ShieldIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 3.2l7 2.6v5.4c0 4.4-2.9 7.6-7 9.2-4.1-1.6-7-4.8-7-9.2V5.8l7-2.6z"
        stroke={ui.mintTitle}
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function BackIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M15 5l-7 7 7 7" stroke={ui.ink} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function FieldError({ message }: { message: string }) {
  return (
    <p role="alert" style={{ margin: '12px 0 0', color: ui.error, fontSize: 14, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 }}>
      <span aria-hidden="true">⚠</span> {message}
    </p>
  );
}

type Phase = 'phone' | 'otp';

function formatPhoneDisplay(digits: string): string {
  if (digits.length <= 5) return digits;
  return `${digits.slice(0, 5)} ${digits.slice(5)}`;
}

function Shell({ children }: { children: ReactNode }) {
  return (
    <div style={{ minHeight: '100dvh', background: ui.cream, fontFamily: ui.body, color: ui.ink, display: 'flex', justifyContent: 'center' }}>
      <div style={{ width: '100%', maxWidth: 440, minHeight: '100dvh', boxSizing: 'border-box', padding: '14px 22px 28px', display: 'flex', flexDirection: 'column' }}>
        {children}
      </div>
    </div>
  );
}

const primaryBtn = (disabled: boolean): CSSProperties => ({
  width: '100%',
  height: 56,
  border: 'none',
  borderRadius: 999,
  background: ui.accent,
  color: '#fff',
  fontFamily: ui.body,
  fontSize: 17,
  fontWeight: 700,
  cursor: disabled ? 'default' : 'pointer',
  opacity: disabled ? 0.55 : 1,
});

/** Post-vote signup: phone + age consent, then OTP. No ask-back checkbox. */
export function Auth() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [phase, setPhase] = useState<Phase>('phone');
  const [phone, setPhone] = useState('');
  const [adult, setAdult] = useState(false);
  const [otp, setOtp] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Errors stay hidden until "Send code" is tapped.
  const [showPhoneError, setShowPhoneError] = useState(false);
  const [showAgeError, setShowAgeError] = useState(false);
  const phoneInput = useRef<HTMLInputElement>(null);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const otpInput = useRef<HTMLInputElement>(null);
  const inFlight = useRef(false);

  // Capture return path from ?next= on first load.
  useEffect(() => {
    const next = params.get('next');
    if (next && next.startsWith('/') && !next.startsWith('//')) saveAuthNext(next);
  }, [params]);

  useEffect(() => {
    if (isLoggedIn()) {
      navigate(takeAuthNext('/'), { replace: true });
    }
  }, [navigate]);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const id = window.setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearInterval(id);
  }, [secondsLeft]);

  useEffect(() => {
    if (phase === 'otp') otpInput.current?.focus();
  }, [phase]);

  const finish = () => {
    navigate(takeAuthNext('/'), { replace: true });
  };

  const requestCode = async () => {
    setError(null);
    // The phone number first, then the age box.
    if (phoneError(phone)) {
      setShowPhoneError(true);
      setShowAgeError(false);
      phoneInput.current?.focus();
      return;
    }
    if (!adult) {
      setShowAgeError(true);
      return;
    }
    setBusy(true);
    const result = await sendOtp(`+91${phone}`);
    setBusy(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    setOtp('');
    setSecondsLeft(RESEND_SECONDS);
    setPhase('otp');
  };

  const verify = async (code: string) => {
    if (inFlight.current || code.length !== 6) return;
    inFlight.current = true;
    setBusy(true);
    setError(null);
    const result = await verifyOtp(`+91${phone}`, code);
    inFlight.current = false;
    setBusy(false);
    if (!result.ok) {
      setOtp('');
      otpInput.current?.focus();
      if (result.kind === 'too-many') {
        setError(result.message);
        setPhase('phone');
        return;
      }
      setError(result.kind === 'invalid' ? 'Wrong code. Check it and try again.' : result.message);
      return;
    }
    finish();
  };

  const resend = async () => {
    if (secondsLeft > 0 || busy) return;
    setError(null);
    setBusy(true);
    const result = await sendOtp(`+91${phone}`);
    setBusy(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    setOtp('');
    setSecondsLeft(RESEND_SECONDS);
  };

  const otpError = !!error && phase === 'otp';

  if (phase === 'otp') {
    return (
      <Shell>
        <button
          type="button"
          aria-label="Back"
          onClick={() => {
            setPhase('phone');
            setError(null);
            setOtp('');
          }}
          style={{ alignSelf: 'flex-start', background: 'none', border: 'none', fontSize: 28, cursor: 'pointer', color: ui.ink, padding: 0, lineHeight: 1 }}
        >
          ‹
        </button>
        <h1 style={{ margin: '18px 0 8px', fontFamily: ui.heading, fontSize: 30, fontWeight: 800, letterSpacing: -0.6 }}>
          Enter the code
        </h1>
        <p style={{ margin: 0, fontSize: 14, color: ui.muted }}>
          Sent to +91 {formatPhoneDisplay(phone)} ·{' '}
          <button
            type="button"
            onClick={() => {
              setPhase('phone');
              setError(null);
              setOtp('');
            }}
            style={{ background: 'none', border: 'none', padding: 0, color: ui.accent, fontWeight: 700, cursor: 'pointer', fontSize: 14 }}
          >
            Edit
          </button>
        </p>

        <div
          style={{ position: 'relative', display: 'flex', gap: 8, marginTop: 28, justifyContent: 'space-between' }}
          onClick={() => otpInput.current?.focus()}
        >
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              style={{
                flex: 1,
                height: 56,
                borderRadius: 14,
                border: `1.6px solid ${otpError ? ui.error : i === Math.min(otp.length, 5) ? ui.accent : ui.border}`,
                background: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: ui.heading,
                fontSize: 22,
                fontWeight: 800,
                color: ui.ink,
              }}
            >
              {otp[i] ?? ''}
            </div>
          ))}
          <input
            ref={otpInput}
            value={otp}
            inputMode="numeric"
            autoComplete="one-time-code"
            aria-label="One-time code"
            onChange={(e) => {
              const digits = e.target.value.replace(/\D/g, '').slice(0, 6);
              setOtp(digits);
              setError(null);
              if (digits.length === 6) void verify(digits);
            }}
            style={{ position: 'absolute', inset: 0, opacity: 0, caretColor: 'transparent' }}
          />
        </div>

        {otpError && (
          <p role="alert" style={{ margin: '12px 0 0', color: ui.error, fontSize: 14, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
            <span aria-hidden="true">⚠</span> {error}
          </p>
        )}

        <div style={{ marginTop: 16, textAlign: 'center', fontSize: 14, color: ui.muted, fontWeight: 600 }}>
          {secondsLeft > 0 ? (
            <span>
              Resend in {Math.floor(secondsLeft / 60)}:{String(secondsLeft % 60).padStart(2, '0')}
            </span>
          ) : (
            <button type="button" onClick={() => void resend()} disabled={busy} style={{ background: 'none', border: 'none', color: ui.accent, fontWeight: 700, cursor: 'pointer', fontSize: 14 }}>
              Resend code
            </button>
          )}
        </div>

        <div style={{ flex: 1 }} />
        <button type="button" disabled={busy || otp.length !== 6} onClick={() => void verify(otp)} style={primaryBtn(busy || otp.length !== 6)}>
          {busy ? 'Checking…' : 'Continue'}
        </button>
      </Shell>
    );
  }

  return (
    <Shell>
      <button
        type="button"
        aria-label="Back"
        onClick={() => navigate(-1)}
        style={{ alignSelf: 'flex-start', background: 'none', border: 'none', cursor: 'pointer', color: ui.ink, padding: '4px 4px 4px 0', lineHeight: 0 }}
      >
        <BackIcon />
      </button>

      <h1 style={{ margin: '16px 0 10px', fontFamily: ui.heading, fontSize: 'clamp(26px, 8vw, 32px)', fontWeight: 800, letterSpacing: -1, lineHeight: 1.1 }}>
        You&rsquo;re one step away
      </h1>
      <p style={{ margin: '0 0 18px', fontSize: 14, lineHeight: 1.4, color: ui.muted }}>
        Sign up to send your card. Takes 10 seconds.
      </p>

      <div style={{ background: ui.mint, borderRadius: 18, padding: '14px 16px', display: 'flex', gap: 14, alignItems: 'flex-start' }}>
        <span style={{ flexShrink: 0, lineHeight: 0 }}>
          <ShieldIcon />
        </span>
        <div>
          <p style={{ margin: 0, fontSize: 14, fontWeight: 800, lineHeight: 1.35 }}>They&rsquo;ll never know it&rsquo;s you.</p>
          <p style={{ margin: '4px 0 0', fontSize: 13, lineHeight: 1.35, color: ui.mintTitle }}>
            Not your number. Not what you picked.
          </p>
        </div>
      </div>

      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          void requestCode();
        }}
        style={{ display: 'flex', flexDirection: 'column', flex: 1, marginTop: 18 }}
      >
        <span style={{ display: 'block', fontSize: 13, fontWeight: 800, color: ui.ink, marginBottom: 8 }}>
          Phone number
        </span>
        <div style={{ display: 'flex', gap: 8, alignItems: 'stretch' }}>
          <div
            aria-hidden="true"
            style={{
              width: 62,
              height: 54,
              flexShrink: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: '#fff',
              borderRadius: 16,
              border: `1.4px solid ${ui.border}`,
              fontSize: 16,
              fontWeight: 700,
              boxSizing: 'border-box',
            }}
          >
            +91
          </div>
          <input
            ref={phoneInput}
            value={formatPhoneDisplay(phone)}
            onChange={(e) => {
              setPhone(e.target.value.replace(/\D/g, '').slice(0, PHONE_LENGTH));
              setShowPhoneError(false);
              setError(null);
            }}
            inputMode="numeric"
            autoComplete="tel-national"
            placeholder="98765 43210"
            aria-label="Phone number"
            aria-invalid={showPhoneError}
            style={{
              flex: 1,
              minWidth: 0,
              height: 54,
              boxSizing: 'border-box',
              padding: '0 18px',
              background: '#fff',
              borderRadius: 16,
              border: `1.4px solid ${ui.accent}`,
              outline: 'none',
              fontFamily: ui.body,
              fontSize: 16,
              fontWeight: 500,
              color: ui.ink,
              letterSpacing: 0.2,
            }}
          />
        </div>
        {showPhoneError && <FieldError message={phoneError(phone) ?? ''} />}

        <label style={{ position: 'relative', alignSelf: 'flex-start', display: 'flex', alignItems: 'center', gap: 12, marginTop: 18, fontSize: 14, fontWeight: 800, cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={adult}
            onChange={(e) => {
              setAdult(e.target.checked);
              setShowAgeError(false);
            }}
            style={{ position: 'absolute', opacity: 0, width: 1, height: 1 }}
          />
          <span
            aria-hidden="true"
            style={{
              width: 26,
              height: 26,
              flexShrink: 0,
              borderRadius: 8,
              boxSizing: 'border-box',
              background: adult ? ui.accent : '#fff',
              // An unticked box keeps the raspberry outline: it's required.
              border: `1.5px solid ${ui.accent}`,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {adult && (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                <path d="M5 12.5l4.2 4.2L19 7.5" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </span>
          I&apos;m 18 or older
        </label>
        {showAgeError && <FieldError message={AGE_ERROR} />}

        {error && <FieldError message={error} />}

        <div style={{ flex: 1, minHeight: 24 }} />

        <button type="submit" disabled={busy} style={primaryBtn(busy)}>
          {busy ? 'Sending…' : 'Send code'}
        </button>
        <p style={{ margin: '14px 0 0', fontSize: 11.5, color: ui.muted, textAlign: 'center', lineHeight: 1.5 }}>
          By signing up you agree to the{' '}
          <Link to="/terms" style={{ color: ui.accent, textDecoration: 'underline' }}>
            Terms
          </Link>{' '}
          and{' '}
          <Link to="/policy" style={{ color: ui.accent, textDecoration: 'underline', whiteSpace: 'nowrap' }}>
            Privacy policy
          </Link>
          .
        </p>
      </form>
    </Shell>
  );
}

export default Auth;
