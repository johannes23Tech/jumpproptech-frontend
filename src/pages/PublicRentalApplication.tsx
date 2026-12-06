import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { AlertCircle, Calendar, CheckCircle2, Clock, FileText, Home, MapPin, Phone, ShieldCheck, User, XCircle } from 'lucide-react';
import { api } from '../utils/api';

const formatRand = (value: number) =>
  new Intl.NumberFormat('en-ZA', { style: 'currency', currency: 'ZAR', maximumFractionDigits: 2 }).format(value);

type RentalApplicationForm = {
  token: string;
  full_name: string;
  id_number: string;
  date_of_birth: string;
  contact_phone: string;
  whatsapp_phone: string;
  email: string;
  current_address: string;
  emergency_contact_name: string;
  emergency_contact_phone: string;
  move_in_date: string;
  lease_commencement_date: string;
  lease_duration: string;
  occupants: string;
  monthly_rent: string;
  security_deposit: string;
  rent_due_day: string;
  payment_method: string;
  employment_info: string;
  additional_info: string;
  documents: Array<{ type: string; url: string }>;
  terms_accepted: boolean;
};

export default function PublicRentalApplication() {
  const { token } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [unitId, setUnitId] = useState<number | null>(null);
  const [unitNumber, setUnitNumber] = useState('');
  const [propertyName, setPropertyName] = useState('');
  const [monthlyRent, setMonthlyRent] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // Form state
  const [form, setForm] = useState<RentalApplicationForm>({
    token: token || '',
    full_name: '',
    id_number: '',
    date_of_birth: '',
    contact_phone: '',
    whatsapp_phone: '',
    email: '',
    current_address: '',
    emergency_contact_name: '',
    emergency_contact_phone: '',
    move_in_date: '',
    lease_commencement_date: '',
    lease_duration: '12 months',
    occupants: '1',
    monthly_rent: '',
    security_deposit: '',
    rent_due_day: '1',
    payment_method: 'card_machine',
    employment_info: '',
    additional_info: '',
    documents: [],
    terms_accepted: false,
  });

  // Unit context from URL query params (fallback if no token)
  useEffect(() => {
    const id = searchParams.get('unit_id');
    if (id && !unitId) {
      setUnitId(Number(id));
    }
  }, [searchParams, unitId]);

  useEffect(() => {
    if (!token) {
      setError('Invalid application link.');
      setLoading(false);
      return;
    }
    let active = true;
    const load = async () => {
      try {
        const data = await api.getPublicUnit(token);
        if (active) {
          setUnitId(data.unit.id);
          setUnitNumber(data.unit.unit_number);
          setPropertyName(data.unit.property_name);
          setMonthlyRent(Number(data.unit.monthly_rent));
          setForm((prev) => ({
            ...prev,
            monthly_rent: String(data.unit.monthly_rent),
            security_deposit: String(data.unit.monthly_rent), // Default deposit = one month rent
          }));
        }
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : 'Unit details could not be loaded.');
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => { active = false; };
  }, [token]);

  const handleInput = (key: keyof RentalApplicationForm, value: any) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleDocument = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const url = await api.uploadImage(file);
      setForm((prev) => ({
        ...prev,
        documents: [...prev.documents, { type: 'id_document', url }].slice(0, 10),
      }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Document upload failed.');
    } finally {
      event.target.value = '';
    }
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');

    if (!form.full_name || !form.email || !form.contact_phone) {
      setError('Full name, email and contact phone are required.');
      return;
    }
    if (!form.terms_accepted) {
      setError('You must accept the rental terms and conditions.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await api.submitRentalApplication(form);
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Your application could not be submitted.');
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
        {loading ? (
          <div className="text-center py-20 text-sm text-gray-500">Loading application…</div>
        ) : error && !submitted ? (
          <div className="mx-auto max-w-lg rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
            <AlertCircle className="mx-auto mb-4 text-danger" size={40} />
            <h1 className="font-display text-2xl font-bold">Application Error</h1>
            <p className="mt-3 text-sm text-gray-600">{error}</p>
            <div className="mt-8">
              <button
                onClick={() => window.location.reload()}
                className="rounded-xl border border-gray-300 px-6 py-3 text-sm font-bold text-gray-700 hover:bg-gray-50"
              >
                Try again
              </button>
            </div>
          </div>
        ) : submitted ? (
          <div className="mx-auto max-w-lg rounded-2xl border border-gray-200 bg-white p-10 text-center shadow-sm">
            <CheckCircle2 className="mx-auto mb-4 text-success" size={44} />
            <h1 className="font-display text-2xl font-bold text-charcoal">Application Submitted</h1>
            <p className="mt-3 text-sm text-gray-600">
              Thank you for choosing Jump Living. Your application is now awaiting landlord review. You will receive
              an update once the landlord has reviewed your application.
            </p>
            {unitNumber && (
              <p className="mt-4 text-xs text-gray-500">
                Unit {unitNumber} · Reference{' '}
                <span className="font-bold text-charcoal">APP-{String(Date.now()).slice(-6)}</span>
              </p>
            )}
            <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={() => navigate('/apply-units')}
                className="rounded-xl border border-gray-300 px-6 py-3 text-sm font-bold text-gray-700 hover:bg-gray-50"
              >
                Browse other units
              </button>
            </div>
          </div>
        ) : unitId && (
          <>
            <div className="mb-8">
              <p className="text-xs font-bold uppercase tracking-[0.3em] text-gold">Digital Rental Application</p>
              <h1 className="mt-1 font-display text-2xl font-bold text-charcoal">
                Apply for Unit {unitNumber}
              </h1>
              <p className="mt-2 text-sm text-gray-600">
                {propertyName} · {formatMoney(monthlyRent || 0)} / month
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Section A: Personal Information */}
              <section className="rounded-xl border border-gray-200 bg-white p-6">
                <div className="flex items-center gap-2 mb-4">
                  <User size={16} className="text-gold" />
                  <h2 className="font-display text-lg font-bold text-charcoal">A. Personal Information</h2>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                      Full Name <span className="text-danger">*</span>
                    </label>
                    <input
                      required
                      maxLength={100}
                      value={form.full_name}
                      onChange={(e) => handleInput('full_name', e.target.value)}
                      className="w-full rounded-xl border border-gray-300 bg-white p-3 font-normal outline-none focus:border-gold"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                      SA ID / Passport Number <span className="text-danger">*</span>
                    </label>
                    <input
                      required
                      maxLength={50}
                      value={form.id_number}
                      onChange={(e) => handleInput('id_number', e.target.value)}
                      className="w-full rounded-xl border border-gray-300 bg-white p-3 font-normal outline-none focus:border-gold"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                      Date of Birth
                    </label>
                    <input
                      type="date"
                      value={form.date_of_birth}
                      onChange={(e) => handleInput('date_of_birth', e.target.value)}
                      className="w-full rounded-xl border border-gray-300 bg-white p-3 font-normal outline-none focus:border-gold"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                      Contact Number <span className="text-danger">*</span>
                    </label>
                    <input
                      type="tel"
                      required
                      maxLength={20}
                      value={form.contact_phone}
                      onChange={(e) => handleInput('contact_phone', e.target.value)}
                      className="w-full rounded-xl border border-gray-300 bg-white p-3 font-normal outline-none focus:border-gold"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                      WhatsApp Number
                    </label>
                    <input
                      type="tel"
                      maxLength={20}
                      value={form.whatsapp_phone}
                      onChange={(e) => handleInput('whatsapp_phone', e.target.value)}
                      className="w-full rounded-xl border border-gray-300 bg-white p-3 font-normal outline-none focus:border-gold"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                      Email Address <span className="text-danger">*</span>
                    </label>
                    <input
                      type="email"
                      required
                      maxLength={150}
                      value={form.email}
                      onChange={(e) => handleInput('email', e.target.value)}
                      className="w-full rounded-xl border border-gray-300 bg-white p-3 font-normal outline-none focus:border-gold"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                      Current Residential Address
                    </label>
                    <textarea
                      rows={3}
                      maxLength={255}
                      value={form.current_address}
                      onChange={(e) => handleInput('current_address', e.target.value)}
                      className="w-full rounded-xl border border-gray-300 bg-white p-3 font-normal outline-none focus:border-gold"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                      Emergency Contact Name
                    </label>
                    <input
                      maxLength={100}
                      value={form.emergency_contact_name}
                      onChange={(e) => handleInput('emergency_contact_name', e.target.value)}
                      className="w-full rounded-xl border border-gray-300 bg-white p-3 font-normal outline-none focus:border-gold"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                      Emergency Contact Number
                    </label>
                    <input
                      type="tel"
                      maxLength={20}
                      value={form.emergency_contact_phone}
                      onChange={(e) => handleInput('emergency_contact_phone', e.target.value)}
                      className="w-full rounded-xl border border-gray-300 bg-white p-3 font-normal outline-none focus:border-gold"
                    />
                  </div>
                </div>
              </section>

              {/* Section B: Rental Information */}
              <section className="rounded-xl border border-gray-200 bg-white p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Calendar size={16} className="text-gold" />
                  <h2 className="font-display text-lg font-bold text-charcoal">B. Rental Information</h2>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                      Unit
                    </label>
                    <p className="text-sm font-semibold text-charcoal">
                      Unit {unitNumber} · {propertyName}
                    </p>
                  </div>
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                      Monthly Rent <span className="text-danger">*</span>
                    </label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-bold">R</span>
                      <input
                        type="number"
                        step="0.01"
                        min="0.01"
                        required
                        value={form.monthly_rent}
                        onChange={(e) => handleInput('monthly_rent', e.target.value)}
                        className="w-full rounded-xl border border-gray-300 bg-white p-3 pl-9 font-normal outline-none focus:border-gold"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                      Security Deposit <span className="text-danger">*</span>
                    </label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-bold">R</span>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        required
                        value={form.security_deposit}
                        onChange={(e) => handleInput('security_deposit', e.target.value)}
                        className="w-full rounded-xl border border-gray-300 bg-white p-3 pl-9 font-normal outline-none focus:border-gold"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                      Expected Move-in Date
                    </label>
                    <input
                      type="date"
                      value={form.move_in_date}
                      onChange={(e) => handleInput('move_in_date', e.target.value)}
                      className="w-full rounded-xl border border-gray-300 bg-white p-3 font-normal outline-none focus:border-gold"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                      Lease Commencement Date
                    </label>
                    <input
                      type="date"
                      value={form.lease_commencement_date}
                      onChange={(e) => handleInput('lease_commencement_date', e.target.value)}
                      className="w-full rounded-xl border border-gray-300 bg-white p-3 font-normal outline-none focus:border-gold"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                      Lease Duration
                    </label>
                    <select
                      value={form.lease_duration}
                      onChange={(e) => handleInput('lease_duration', e.target.value)}
                      className="w-full rounded-xl border border-gray-300 bg-white p-3 font-normal outline-none focus:border-gold"
                    >
                      <option>6 months</option>
                      <option>12 months</option>
                      <option>24 months</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                      Number of Occupants <span className="text-danger">*</span>
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="20"
                      required
                      value={form.occupants}
                      onChange={(e) => handleInput('occupants', e.target.value)}
                      className="w-full rounded-xl border border-gray-300 bg-white p-3 font-normal outline-none focus:border-gold"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                      Rent Due Day
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="31"
                      value={form.rent_due_day}
                      onChange={(e) => handleInput('rent_due_day', e.target.value)}
                      className="w-full rounded-xl border border-gray-300 bg-white p-3 font-normal outline-none focus:border-gold"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                      Payment Method
                    </label>
                    <select
                      value={form.payment_method}
                      onChange={(e) => handleInput('payment_method', e.target.value)}
                      className="w-full rounded-xl border border-gray-300 bg-white p-3 font-normal outline-none focus:border-gold"
                    >
                      <option value="card_machine">Card Machine (In Person)</option>
                      <option value="ozow">Ozow Online</option>
                      <option value="eft">EFT</option>
                      <option value="cash">Cash</option>
                    </select>
                  </div>
                </div>
              </section>

              {/* Section C: Additional Information */}
              <section className="rounded-xl border border-gray-200 bg-white p-6">
                <div className="flex items-center gap-2 mb-4">
                  <FileText size={16} className="text-gold" />
                  <h2 className="font-display text-lg font-bold text-charcoal">C. Additional Information</h2>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                      Employment / Income Information
                    </label>
                    <textarea
                      rows={4}
                      maxLength={1000}
                      value={form.employment_info}
                      onChange={(e) => handleInput('employment_info', e.target.value)}
                      placeholder="Employer, position, monthly income..."
                      className="w-full rounded-xl border border-gray-300 bg-white p-3 font-normal outline-none focus:border-gold"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                      Additional Information for Landlord
                    </label>
                    <textarea
                      rows={4}
                      maxLength={1000}
                      value={form.additional_info}
                      onChange={(e) => handleInput('additional_info', e.target.value)}
                      placeholder="Anything else the landlord should know..."
                      className="w-full rounded-xl border border-gray-300 bg-white p-3 font-normal outline-none focus:border-gold"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                      Supporting Documents (Optional)
                    </label>
                    <p className="text-xs text-gray-500 mb-2">
                      Upload ID, proof of address, proof of income (Cloudinary URLs).
                    </p>
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50">
                      <FileText size={16} /> {submitting ? 'Uploading...' : 'Upload Document'}
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,application/pdf"
                        className="sr-only"
                        disabled={submitting}
                        onChange={handleDocument}
                      />
                    </label>
                    {form.documents.length > 0 && (
                      <ul className="space-y-1 mt-2">
                        {form.documents.map((doc, idx) => (
                          <li key={idx} className="flex items-center justify-between gap-3 rounded-lg bg-gray-50 px-3 py-2 text-xs text-gray-600">
                            <span className="truncate">{doc.type.replace(/_/g, ' ')}</span>
                            <button
                              type="button"
                              onClick={() =>
                                setForm((prev) => ({
                                  ...prev,
                                  documents: prev.documents.filter((_, i) => i !== idx),
                                }))
                              }
                              className="font-bold text-danger"
                            >
                              Remove
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              </section>

              {/* Section D: Terms and Conditions */}
              <section className="rounded-xl border border-gray-200 bg-white p-6">
                <div className="flex items-center gap-2 mb-4">
                  <ShieldCheck size={16} className="text-gold" />
                  <h2 className="font-display text-lg font-bold text-charcoal">D. Rental Terms and Conditions</h2>
                </div>
                <div className="rounded-lg border border-gray-200 bg-gray-50 p-4 max-h-64 overflow-y-auto">
                  <p className="text-xs text-gray-600 leading-relaxed">
                    By submitting this application, you agree to the following proposed residential rental terms:
                  </p>
                  <ul className="mt-3 text-xs text-gray-600 space-y-2 list-disc list-inside">
                    <li>Rental payment is due on the specified due date each month.</li>
                    <li>Security deposit is refundable upon lease termination, subject to property condition.</li>
                    <li>Electricity is prepaid; water may be included as specified in the lease.</li>
                    <li>Maintenance requests must be submitted through the tenant portal.</li>
                    <li>The property is for residential purposes only.</li>
                    <li>Occupancy is limited to the number of occupants declared in this application.</li>
                    <li>Lease duration is as specified above; renewal is subject to landlord agreement.</li>
                    <li>Termination requires written notice as specified in the lease agreement.</li>
                    <li>Your personal information is protected under POPIA and will not be shared with third parties.</li>
                  </ul>
                </div>
                <div className="mt-4 flex items-start gap-3">
                  <input
                    type="checkbox"
                    required
                    checked={form.terms_accepted}
                    onChange={(e) => handleInput('terms_accepted', e.target.checked)}
                    className="mt-1 h-4 w-4 rounded border-gray-300 text-gold focus:ring-gold"
                  />
                  <label className="text-sm text-gray-600 leading-relaxed">
                    I confirm that I have read and understood the proposed rental terms and conditions, and that the
                    information I provided is correct and complete.
                  </label>
                </div>
              </section>

              {/* Section E: Submission */}
              <div className="pt-4">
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
                      <Clock size={16} className="animate-spin" /> Submitting...
                    </>
                  ) : (
                    <>
                      <FileText size={16} /> Submit to Landlord
                    </>
                  )}
                </button>
                <p className="mt-3 text-xs text-gray-500 text-center">
                  Your application is NOT an approved tenancy. It awaits landlord review.
                </p>
              </div>
            </form>
          </>
        )}
      </main>
    </div>
  );
}
