import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent, type ClipboardEvent } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { api } from '../utils/api';

const OTP_EXPIRY_SECONDS = 10 * 60; // 10 minutes, mirrors the backend email OTP TTL

export default function VerifyEmailOtp() {
  const [searchParams] = useSearchParams();
  const email = searchParams.get('email') || '';
  const navigate = useNavigate();

  const [digits, setDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [secondsLeft, setSecondsLeft] = useState(OTP_EXPIRY_SECONDS);
  const [loading, setLoading] = useState(false);
  const [sendLoading, setSendLoading] = useState(false);
  const [toast, setToast] = useState<{ type: 'error' | 'success' | 'info'; message: string } | null>(null);

  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  // Countdown ticker.
  useEffect(() => {
    if (secondsLeft <= 0) return;
    const t = setInterval(() => {
      setSecondsLeft((s) => Math.max(0, s - 1));
    }, 1000);
    return () => clearInterval(t);
  }, [secondsLeft > 0]); // eslint-disable-line react-hooks/exhaustive-deps

  // Send the verification code once the screen opens.
  const initialSendRef = useRef(false);
  useEffect(() => {
    if (!email || initialSendRef.current) return;
    initialSendRef.current = true;
    api.sendEmailOtp(email).catch((err: any) => {
      // The screen still allows the user to retry via "Resend code".
      setToast({ type: 'error', message: err?.message || 'Could not send the verification code.' });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setDigit = (index: number, value: string) => {
    setDigits((prev) => {
      const next = [...prev];
      next[index] = value;
      return next;
    });
  };

  const handleDigitChange = (index: number, raw: string) => {
    const val = raw.replace(/\D/g, '').slice(0, 1);
    setDigit(index, val);
    if (val && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleDigitKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = (e.clipboardData.getData('text') || '').replace(/\D/g, '').slice(0, 6);
    for (let i = 0; i < 6; i++) {
      setDigit(i, pasted[i] || '');
    }
    inputRefs.current[pasted.length > 0 ? Math.min(pasted.length, 5) : 0]?.focus();
  };

  const getCode = () => digits.join('');

  const handleResend = async () => {
    if (!email) return;
    setSendLoading(true);
    setToast(null);
    try {
      const res = await api.sendEmailOtp(email);
      setToast({ type: 'success', message: res?.message || 'Verification code sent.' });
      // Restart the countdown.
      setSecondsLeft(OTP_EXPIRY_SECONDS);
    } catch (err: any) {
      setToast({ type: 'error', message: err?.message || 'Could not resend the code.' });
    } finally {
      setSendLoading(false);
    }
  };

  const handleVerify = async (e: FormEvent) => {
    e.preventDefault();
    if (!email) {
      setToast({ type: 'error', message: 'Missing email address.' });
      return;
    }
    const code = getCode();
    if (code.length !== 6 || !/^\d{6}$/.test(code)) {
      setToast({ type: 'error', message: 'Please enter the 6-digit code.' });
      return;
    }

    setLoading(true);
    setToast(null);
    try {
      await api.verifyEmailOtp({ email, code });
      setToast({ type: 'success', message: 'Email verified successfully.' });
      setTimeout(() => navigate('/login'), 1500);
    } catch (err: any) {
      setToast({ type: 'error', message: err?.message || 'Invalid or expired code.' });
    } finally {
      setLoading(false);
    }
  };

  const mm = Math.floor(secondsLeft / 60);
  const ss = secondsLeft % 60;

  return (
    <div>
      <div className="auth-wrap">
        <div className="auth-card">
          <div className="auth-header">
            <div className="brand">
              <img src="/192.png" alt="JUMP PROPTECH" className="brand-logo" />
            </div>
            <h1 className="auth-title">Verify your email</h1>
            <p className="auth-subtitle">A 6-digit code has been sent to <strong>{email || '—'}</strong>. Enter it below.</p>
          </div>

          {toast && (
            <div className={`toast toast--${toast.type}`}>{toast.message}</div>
          )}

          <form onSubmit={handleVerify}>
            <input type="hidden" value={email} />

            <div className="otp-wrap">
              {digits.map((d, i) => (
                <input
                  key={i}
                  ref={(el) => { inputRefs.current[i] = el; }}
                  type="text"
                  className="otp-digit"
                  maxLength={1}
                  inputMode="numeric"
                  value={d}
                  onChange={(e) => handleDigitChange(i, e.target.value)}
                  onKeyDown={(e) => handleDigitKeyDown(i, e)}
                  onPaste={handlePaste}
                  autoComplete="one-time-code"
                />
              ))}
            </div>

            <p className="otp-timer">Code expires in <span id="otp-countdown">{String(mm).padStart(2, '0')}:{String(ss).padStart(2, '0')}</span></p>

            <button type="submit" disabled={loading} className="btn btn-primary">Verify account</button>

            <div className="otp-actions">
              <button type="button" className="btn btn-text" onClick={handleResend} disabled={sendLoading}>
                {sendLoading ? 'Resending...' : 'Resend code'}
              </button>
              <span className="otp-separator">·</span>
              <a
                className="link link-small"
                href="#"
                onClick={(e) => { e.preventDefault(); navigate('/login'); }}
              >
                Change email address
              </a>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
