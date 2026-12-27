import { useState, type FormEvent } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../utils/api';
import { validatePassword } from '../utils/security';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';

// South African phone normalisation. Accepts 7-10 digits or a leading 0
// (e.g. 0821234567). The backend re-validates via sms_normalize_phone.
function normalizeSaPhone(raw: string): string | null {
  const digits = raw.replace(/\D/g, '');
  if (digits.length < 7 || digits.length > 10) {
    return null;
  }
  if (digits.startsWith('0')) {
    return '+27' + digits.slice(1);
  }
  return '+27' + digits;
}

export default function Login() {
  const [isRegistering, setIsRegistering] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [globalError, setGlobalError] = useState('');
  const [loading, setLoading] = useState(false);
  const [mfaRequired, setMfaRequired] = useState(false);
  const [mfaToken, setMfaToken] = useState('');
  const [mfaCode, setMfaCode] = useState('');

  const { login, loginMfa } = useAuth();
  const navigate = useNavigate();

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};

    if (isRegistering) {
      if (!fullName.trim()) newErrors.fullName = 'Full name is required.';
      if (!/^\S+@\S+\.\S+$/.test(email)) newErrors.email = 'Please enter a valid email address.';
      if (normalizeSaPhone(phone) === null) newErrors.phone = 'Enter a valid South African phone number.';
      const passwordError = validatePassword(password);
      if (passwordError) newErrors.password = passwordError;
      if (password !== confirmPassword) newErrors.confirmPassword = 'Passwords do not match.';
      if (!agreeTerms) newErrors.agreeTerms = 'You must accept the terms to proceed.';
    } else {
      if (!email) newErrors.email = 'Email is required.';
      if (!password) newErrors.password = 'Password is required.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setGlobalError('');
    if (!validateForm()) return;

    setLoading(true);

    try {
      if (isRegistering) {
        const phoneNumber = normalizeSaPhone(phone);
        if (phoneNumber === null) {
          setGlobalError('Enter a valid South African phone number.');
          setLoading(false);
          return;
        }
        await api.register({
          full_name: fullName.trim(),
          email: email.trim().toLowerCase(),
          password,
          phone_number: phoneNumber,
          role: 'tenant',
        });

        // Registration creates an unverified account. The email verification
        // code is collected on the OTP screen before sign-in is allowed.
        navigate(`/verify-email-otp?email=${encodeURIComponent(email.trim().toLowerCase())}`);
      } else {
        const res = await login(email.trim().toLowerCase(), password);
        if (res?.mfa_required) {
          setMfaToken(res.mfa_token);
          setMfaCode('');
          setMfaRequired(true);
        }
      }
    } catch (err) {
      setGlobalError(err instanceof Error ? err.message : 'Could not complete sign in. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleMfaSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setGlobalError('');

    if (!mfaCode.trim()) {
      setGlobalError('Enter the code from your authenticator app.');
      return;
    }

    setLoading(true);
    try {
      await loginMfa(mfaToken, mfaCode.trim());
    } catch (err) {
      setGlobalError(err instanceof Error ? err.message : 'Could not verify your sign-in code. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Second factor step: password already accepted, no session yet.
  if (mfaRequired) {
    return (
      <div>
        <div className="auth-wrap">
          <div className="auth-card">
            <div className="auth-header">
              <div className="brand">
                <img src="/192.png" alt="JUMP PROPTECH" className="brand-logo" />
              </div>
              <h1 className="auth-title">Two-factor authentication</h1>
              <p className="auth-subtitle">Enter the 6-digit code from your authenticator app.</p>
            </div>
            {globalError && <div className="toast toast--error">{globalError}</div>}
            <form onSubmit={handleMfaSubmit}>
              <div className="field">
                <label className="field-label" htmlFor="mfa-code">6-digit code</label>
                <input
                  type="text"
                  id="mfa-code"
                  inputMode="numeric"
                  value={mfaCode}
                  onChange={(e) => setMfaCode(e.target.value.replace(/\D/g, ''))}
                  placeholder="123456"
                  maxLength={14}
                  autoFocus
                />
              </div>
              <button type="submit" disabled={loading} className="btn btn-primary">Verify and sign in</button>
            </form>
            <p className="cta-row"><a className="link" href="#" onClick={(e) => { e.preventDefault(); setMfaRequired(false); setMfaToken(''); setMfaCode(''); setGlobalError(''); }}>Back to sign in</a></p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="auth-wrap">
        <div className="auth-card">
          <div className="auth-header">
            <div className="brand">
              <img src="/192.png" alt="JUMP PROPTECH" className="brand-logo" />
            </div>
            <h1 className="auth-title">{isRegistering ? 'Create your account.' : 'Welcome back!'}</h1>
            <p className="auth-subtitle">
              {isRegistering
                ? 'Create your account to view your unit, lease, rent and maintenance requests.'
                : 'Sign in to continue to your Jump account.'}
            </p>
          </div>

          {globalError && <div className="toast toast--error">{globalError}</div>}

          <form onSubmit={handleSubmit} noValidate>
            {isRegistering && (
              <div className="field">
                <label className="field-label" htmlFor="login-fullname">Full name</label>
                <input
                  type="text"
                  id="login-fullname"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  autoComplete="name"
                />
                {errors.fullName && <small style={{ marginTop: 4, color: 'var(--color-error)' }}>{errors.fullName}</small>}
              </div>
            )}

            <div className="field">
              <label className="field-label" htmlFor="login-email">Email address</label>
              <input
                type="email"
                id="login-email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
              />
              {errors.email && <small style={{ marginTop: 4, color: 'var(--color-error)' }}>{errors.email}</small>}
            </div>

            {isRegistering && (
              <div className="field">
                <label className="field-label" htmlFor="login-phone">South African phone number</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ color: 'var(--color-text-muted)' }}>+27</span>
                  <input
                    type="tel"
                    id="login-phone"
                    inputMode="numeric"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="82 123 4567"
                  />
                </div>
                {errors.phone && <small style={{ marginTop: 4, color: 'var(--color-error)' }}>{errors.phone}</small>}
              </div>
            )}

            <div className="field field-password">
              <label className="field-label" htmlFor="login-password">Password</label>
              <div className="field-password-input">
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="login-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete={isRegistering ? 'new-password' : 'current-password'}
                />
                <button
                  type="button"
                  className="field-toggle"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
            {errors.password && <small style={{ marginTop: 4, color: 'var(--color-error)' }}>{errors.password}</small>}
            {isRegistering && (
              <p style={{ margin: 0, fontSize: 'var(--fs-hint)', color: 'var(--color-text-muted)' }}>
                Use 8–12 characters with uppercase and lowercase letters, a number, and a symbol.
              </p>
            )}

            {isRegistering && (
              <div className="field field-password">
                <label className="field-label" htmlFor="login-confirm">Confirm password</label>
                <div className="field-password-input">
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    id="login-confirm"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    className="field-toggle"
                    onClick={() => setShowConfirmPassword((v) => !v)}
                    aria-label={showConfirmPassword ? 'Hide confirmation password' : 'Show confirmation password'}
                    aria-pressed={showConfirmPassword}
                  >
                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
            )}
            {errors.confirmPassword && <small style={{ marginTop: 4, color: 'var(--color-error)' }}>{errors.confirmPassword}</small>}

            {!isRegistering && (
              <div className="field field-remember">
                <input
                  type="checkbox"
                  id="login-remember"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <label className="field-checkbox" htmlFor="login-remember">Remember me</label>
              </div>
            )}

            {isRegistering && (
              <div>
                <label style={{ display: 'flex', alignItems: 'flex-start', gap: 8, cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    className="field-terms-checkbox"
                    checked={agreeTerms}
                    onChange={(e) => setAgreeTerms(e.target.checked)}
                    style={{ marginTop: 2 }}
                  />
                  <span className="field-checkbox" style={{ fontSize: 'var(--fs-label)', color: 'var(--color-text-muted)' }}>
                    I agree to the{' '}
                    <a className="link" href="#" onClick={(e) => e.preventDefault()}>Terms of Service</a>,{' '}
                    <a className="link" href="#" onClick={(e) => e.preventDefault()}>Privacy Policy</a>, and authorize automatic rent disclosures as required by POPIA.
                  </span>
                </label>
              </div>
            )}
            {errors.agreeTerms && <small style={{ marginTop: 4, color: 'var(--color-error)' }}>{errors.agreeTerms}</small>}

            <p className="forgot-row" style={{ marginTop: -8 }}>
              {!isRegistering && (
                <a className="link" href="#" onClick={(e) => { e.preventDefault(); navigate('/forgot-password'); }}>Forgot password?</a>
              )}
            </p>

            <button type="submit" disabled={loading} className="btn btn-primary">
              {loading ? 'Processing...' : isRegistering ? 'Create account' : 'Sign In'}
            </button>
          </form>

          <div className="divider"><span>Or continue with</span></div>
          <div className="social-row">
            <button type="button" className="btn btn-social" disabled>Google</button>
            <button type="button" className="btn btn-social" disabled>Apple</button>
          </div>

          <p className="cta-row">
            {isRegistering ? (
              <>Already have an account? <a className="link link-strong" href="#" onClick={(e) => { e.preventDefault(); setIsRegistering(false); setErrors({}); setGlobalError(''); }}>Sign in</a></>
            ) : (
              <>Don't have an account? <a className="link link-strong" href="#" onClick={(e) => { e.preventDefault(); setIsRegistering(true); setErrors({}); setGlobalError(''); }}>Create account</a></>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
