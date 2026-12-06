import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Eye, EyeOff, ShieldCheck, User } from 'lucide-react';
import { api } from '../utils/api';

const formatRand = (value: number) =>
  new Intl.NumberFormat('en-ZA', { style: 'currency', currency: 'ZAR', maximumFractionDigits: 2 }).format(value);

type InvitationData = {
  valid: boolean;
  invitation_id: number;
  email: string;
  full_name: string;
  unit_number: string;
  property_name: string;
  property_address: string | null;
  expires_at: string;
  existing_account: boolean;
  existing_role: string | null;
  application_data: {
    id_number: string | null;
    date_of_birth: string | null;
    contact_phone: string | null;
    whatsapp_phone: string | null;
    current_address: string | null;
    emergency_contact_name: string | null;
    emergency_contact_phone: string | null;
    move_in_date: string | null;
    lease_commencement_date: string | null;
    lease_duration: string | null;
    occupants: number;
    monthly_rent: number;
    security_deposit: number;
    rent_due_day: number;
    payment_method: string;
    employment_info: string | null;
    additional_info: string | null;
  };
};

type ActivationForm = {
  token: string;
  password: string;
  confirm_password: string;
};

export default function TenantInvitationActivation() {
  const { token } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [invite, setInvite] = useState<InvitationData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [activated, setActivated] = useState(false);

  const [form, setForm] = useState<ActivationForm>({
    token: token || '',
    password: '',
    confirm_password: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  useEffect(() => {
    if (!token) {
      // Check if token was passed as query param (from email link)
      const qToken = searchParams.get('token');
      if (qToken) {
        // Navigate to proper route
        navigate(`/activate-invitation/${qToken}`);
        return;
      }
      setError('Invalid invitation link.');
      setLoading(false);
      return;
    }
    let active = true;
    const load = async () => {
      try {
        const data = await api.verifyInvitationToken(token);
        if (active) {
          setInvite(data || null);
          if (!data || !data.valid) {
            setError('This invitation link is invalid or has expired.');
          }
        }
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : 'Invitation could not be verified.');
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => { active = false; };
  }, [token, searchParams]);

  const handleInput = (key: keyof ActivationForm, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');

    if (!form.password || !form.confirm_password) {
      setError('Password and confirm password are required.');
      return;
    }
    if (form.password !== form.confirm_password) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await api.activateTenantAccount({
        token: form.token,
        password: form.password,
        confirm_password: form.confirm_password,
      });
      setActivated(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Account activation failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const formatMoney = (value: number | string) =>
    formatRand(Number(value));

  return (
    <div className="min-h-screen bg-white">
      <header className="border-b border-gray-100 px-4 py-4 sm:px-8">
        <div className="mx-auto flex max-w-3xl items-center gap-3">
          <img src="/icons/icon-512.png" alt="" className="h-10 w-10 rounded-xl object-contain" />
          <div>
            <p className="font-display text-lg font-bold leading-none">JUMP</p>
            <p className="text-[10px] font-bold uppercase tracking-[0.35em] text-gold">PropTech</p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-8">
        {loading && (
          <div className="text-center py-20 text-sm text-gray-500">Verifying invitation…</div>
        )}
        {!loading && error && !activated && (
          <div className="mx-auto max-w-lg rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
            <AlertCircle className="mx-auto mb-4 text-danger" size={40} />
            <h1 className="font-display text-2xl font-bold">Invalid Invitation</h1>
            <p className="mt-3 text-sm text-gray-600">{error}</p>
            <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={() => navigate('/apply-units')}
                className="rounded-xl border border-gray-300 px-6 py-3 text-sm font-bold text-gray-700 hover:bg-gray-50"
              >
                Browse available units
              </button>
              <button
                onClick={() => navigate('/login')}
                className="rounded-xl bg-gold px-6 py-3 text-sm font-bold text-black hover:opacity-90"
              >
                Sign in
              </button>
            </div>
          </div>
        )}
        {!loading && !error && activated && (
          <div className="mx-auto max-w-lg rounded-2xl border border-gray-200 bg-white p-10 text-center shadow-sm">
            <CheckCircle2 className="mx-auto mb-4 text-success" size={44} />
            <h1 className="font-display text-2xl font-bold text-charcoal">Account Activated</h1>
            <p className="mt-3 text-sm text-gray-600">
              Your tenant account has been created successfully. You can now sign in to the tenant portal.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={() => navigate('/login')}
                className="rounded-xl bg-gold px-6 py-3 text-sm font-bold text-black hover:opacity-90"
              >
                Sign in to Tenant Portal
              </button>
            </div>
          </div>
        )}
        {!loading && !error && !activated && invite && (
          <>
            <div className="mb-8">
              <p className="text-xs font-bold uppercase tracking-[0.3em] text-gold">Tenant Invitation</p>
              <h1 className="mt-1 font-display text-2xl font-bold text-charcoal">Activate Your Account</h1>
              <p className="mt-2 text-sm text-gray-600">
                You have been invited to become a tenant at <strong>{invite.property_name}</strong>.
              </p>
            </div>

            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
              <div className="mb-6">
                <p className="text-xs font-bold uppercase tracking-wider text-gold mb-2">Invitation Details</p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="bg-gray-50 rounded-xl p-3">
                    <p className="text-[10px] uppercase tracking-wider text-gray-400 font-bold">Property</p>
                    <p className="text-sm text-charcoal">{invite.property_name}</p>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-3">
                    <p className="text-[10px] uppercase tracking-wider text-gray-400 font-bold">Unit</p>
                    <p className="text-sm font-semibold text-charcoal">{invite.unit_number}</p>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-3">
                    <p className="text-[10px] uppercase tracking-wider text-gray-400 font-bold">Email</p>
                    <p className="text-sm text-charcoal truncate">{invite.email}</p>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-3">
                    <p className="text-[10px] uppercase tracking-wider text-gray-400 font-bold">Monthly Rent</p>
                    <p className="text-sm font-semibold text-charcoal">{formatMoney(invite.application_data.monthly_rent)}</p>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-3">
                    <p className="text-[10px] uppercase tracking-wider text-gray-400 font-bold">Security Deposit</p>
                    <p className="text-sm font-semibold text-charcoal">{formatMoney(invite.application_data.security_deposit)}</p>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-3">
                    <p className="text-[10px] uppercase tracking-wider text-gray-400 font-bold">Expires</p>
                    <p className="text-sm text-charcoal">
                      {new Date(invite.expires_at).toLocaleDateString('en-ZA')}
                    </p>
                  </div>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                    Password <span className="text-danger">*</span>
                  </label>
                  <div className="relative mt-2">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={8}
                      maxLength={12}
                      value={form.password}
                      onChange={(e) => handleInput('password', e.target.value)}
                      placeholder="Create a password"
                      className="w-full rounded-xl border border-gray-300 bg-white p-3 pr-12 font-normal outline-none focus:border-gold"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-500 hover:text-black"
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    8–12 characters with uppercase, lowercase, a number and a symbol.
                  </p>
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                    Confirm Password <span className="text-danger">*</span>
                  </label>
                  <div className="relative mt-2">
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      required
                      minLength={8}
                      maxLength={12}
                      value={form.confirm_password}
                      onChange={(e) => handleInput('confirm_password', e.target.value)}
                      placeholder="Confirm your password"
                      className="w-full rounded-xl border border-gray-300 bg-white p-3 pr-12 font-normal outline-none focus:border-gold"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((v) => !v)}
                      className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-500 hover:text-black"
                    >
                      {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <div className="pt-4 border-t border-gray-200">
                  <p className="text-xs text-gray-500 mb-3">
                    By activating your account, you agree to the lease terms and conditions. Your account will be
                    linked to Unit {invite.unit_number} at {invite.property_name}.
                  </p>
                  {error && (
                    <div role="alert" className="rounded-xl border border-danger/20 bg-danger/10 p-3 text-sm text-danger">
                      <AlertCircle size={16} className="mt-0.5 shrink-0" /> {error}
                    </div>
                  )}
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full rounded-xl bg-gold py-4 flex items-center justify-center gap-2 font-bold text-black hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 shadow-sm"
                  >
                    {submitting ? (
                      <>
                        <ShieldCheck size={16} className="animate-spin" /> Activating...
                      </>
                    ) : (
                      <>
                        <ShieldCheck size={16} /> Activate Account
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>

            <div className="mt-6 text-center">
              <p className="text-xs text-gray-500">
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => navigate('/login')}
                  className="text-gold font-bold hover:underline"
                >
                  Sign in
                </button>
              </p>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
