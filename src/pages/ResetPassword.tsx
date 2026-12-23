import { useState, useEffect, type FormEvent } from 'react';
import { api } from '../utils/api';
import { validatePassword } from '../utils/security';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  // Read once. The token is single-use and must not stay in the URL, where it
  // can leak through history, screenshots or referrer headers.
  const [token] = useState(() => searchParams.get('token'));
  const navigate = useNavigate();

  useEffect(() => {
    if (token) {
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, [token]);

  const [newPassword, setNewPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) {
      setError('No reset token found in the URL.');
      return;
    }

    const passwordError = validatePassword(newPassword);
    if (passwordError) {
      setError(passwordError);
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await api.resetPassword({ token, password: newPassword });
      setMessage(res.message);
      setTimeout(() => navigate('/login'), 3000); // Redirect to login after 3 seconds
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="auth-wrap">
        <div className="auth-card">
          <div className="auth-header">
            <div className="brand">
              <div className="brand-mark">J</div>
              <div className="brand-name">JUMP<span>PROPTECH</span></div>
              <div className="brand-tagline">Property Management, Elevated.</div>
            </div>
            <h1 className="auth-title">Reset your password</h1>
            <p className="auth-subtitle">Enter your new password below.</p>
          </div>

          {error && <div className="toast toast--error">{error}</div>}
          {message && <div className="toast toast--success">{message}</div>}

          {token ? (
            <form onSubmit={handleSubmit}>
              <div className="field field-password">
                <label className="field-label" htmlFor="reset-password">New password</label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="reset-password"
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="field-toggle"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
              <button type="submit" disabled={loading} className="btn btn-primary">
                {loading ? 'Updating...' : 'Reset Password'}
              </button>
            </form>
          ) : (
            <p className="auth-subtitle">No reset token found in the URL.</p>
          )}

          <p className="cta-row">Remember your password? <Link to="/login" className="link link-strong">Sign in</Link></p>
        </div>
      </div>
    </div>
  );
}
