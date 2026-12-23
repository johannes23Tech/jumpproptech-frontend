import { useState, type FormEvent } from 'react';
import { api } from '../utils/api';
import { Link } from 'react-router-dom';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    try {
      const res = await api.forgotPassword(email);
      setMessage(res.message);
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
            <h1 className="auth-title">Forgot password?</h1>
            <p className="auth-subtitle">Enter your email address and we will send you a secure password reset link.</p>
          </div>

          {error && <div className="toast toast--error">{error}</div>}
          {message && <div className="toast toast--success">{message}</div>}

          <form onSubmit={handleSubmit}>
            <div className="field">
              <label className="field-label" htmlFor="forgot-email">Email address</label>
              <input
                type="email"
                id="forgot-email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </div>

            <button type="submit" disabled={loading} className="btn btn-primary">
              {loading ? 'Sending...' : 'Send reset link'}
            </button>
          </form>

          <p className="cta-row">Remember your password? <Link to="/login" className="link link-strong">Sign in</Link></p>
        </div>
      </div>
    </div>
  );
}
