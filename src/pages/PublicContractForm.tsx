import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AlertCircle, CheckCircle2, ExternalLink, FileText } from 'lucide-react';
import { api } from '../utils/api';

type ContractForm = {
  unit_id: number;
  unit_number: string;
  property_name: string | null;
  google_form_url: string;
  contract_id: number | null;
  contract_reference: string | null;
  title: string;
  description: string;
};

export default function PublicContractForm() {
  const { unitId } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState<ContractForm | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const id = Number(unitId);
    if (!id) {
      setError('Invalid unit.');
      setLoading(false);
      return;
    }
    let active = true;
    const load = async () => {
      try {
        const data = await api.getContractForm(id);
        if (active) {
          setForm(data || null);
          if (!data || !data.google_form_url) {
            setError('No digital contract form is available for this unit yet.');
          }
        }
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : 'The contract form could not be loaded.');
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => { active = false; };
  }, [unitId]);

  const openForm = () => {
    if (!form) return;
    window.open(form.google_form_url, '_blank');
    setSubmitted(true);
  };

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
          <div className="text-center py-20 text-sm text-gray-500">Loading digital contract…</div>
        ) : error && !form ? (
          <div className="mx-auto max-w-lg rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
            <AlertCircle className="mx-auto mb-4 text-danger" size={40} />
            <h1 className="font-display text-2xl font-bold">Contract form unavailable</h1>
            <p className="mt-3 text-sm text-gray-600">{error}</p>
            <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={() => window.location.reload()}
                className="rounded-xl border border-gray-300 px-6 py-3 text-sm font-bold text-gray-700 hover:bg-gray-50"
              >
                Try again
              </button>
              <button
                onClick={() => navigate('/apply-units')}
                className="rounded-xl border border-gray-300 px-6 py-3 text-sm font-bold text-gray-700 hover:bg-gray-50"
              >
                Back to units
              </button>
            </div>
          </div>
        ) : submitted ? (
          <div className="mx-auto max-w-lg rounded-2xl border border-gray-200 bg-white p-10 text-center shadow-sm">
            <CheckCircle2 className="mx-auto mb-4 text-success" size={44} />
            <h1 className="font-display text-2xl font-bold text-charcoal">Contract submitted</h1>
            <p className="mt-3 text-sm text-gray-600">
              Thank you. Your details have been sent to the landlord. They will review your application and be in
              touch about the next steps.
            </p>
            {form?.contract_reference && (
              <p className="mt-4 text-xs text-gray-500">
                Contract reference: <span className="font-bold text-charcoal">{form.contract_reference}</span>
              </p>
            )}
            <div className="mt-8">
              <button
                onClick={() => navigate('/apply-units')}
                className="rounded-xl border border-gray-300 px-6 py-3 text-sm font-bold text-gray-700 hover:bg-gray-50"
              >
                Back to available units
              </button>
            </div>
          </div>
        ) : form ? (
          <section className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden">
            <div className="p-8">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold">Digital lease contract</p>
                  <h2 className="mt-1 font-display text-2xl font-bold text-charcoal">
                    {form.title || 'Lease Agreement'}
                  </h2>
                  <p className="mt-2 text-sm text-gray-600">
                    Unit {form.unit_number} · {form.property_name || 'Property'}
                  </p>
                </div>
                {form.contract_reference && (
                  <span className="text-[10px] uppercase font-bold px-2 py-1 rounded-full bg-gray-100 text-gray-600">
                    {form.contract_reference}
                  </span>
                )}
              </div>

              <p className="mb-6 text-sm text-gray-600">
                {form.description || 'Complete the digital contract form below to proceed with your application.'}
              </p>

              <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm mb-6">
                <div className="flex items-center gap-3 mb-4">
                  <FileText size={20} className="text-gold" />
                  <h3 className="font-semibold text-charcoal">Fill in your details</h3>
                </div>
                <p className="text-sm text-gray-500 mb-4">
                  The contract is managed through a secure Google Form. Enter your personal and tenancy details
                  there. The landlord will receive your submission and contact you.
                </p>
                <div className="flex items-center justify-between rounded-xl border border-gray-200 bg-gray-50 p-4 mb-6">
                  <div>
                    <p className="text-xs font-semibold text-gray-700">Contract form</p>
                    <p className="text-sm text-charcoal truncate max-w-xs">{form.google_form_url}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void openForm()}
                    className="rounded-xl bg-gold px-5 py-2.5 text-sm font-bold text-black hover:opacity-90"
                  >
                    <ExternalLink size={14} className="mr-2" /> Open contract form
                  </button>
                </div>
                <p className="text-xs text-gray-500">
                  After submitting the form, mark this step as complete below so we can record your application.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSubmitted(true)}
                className="w-full rounded-xl bg-gold py-3.5 font-bold text-black hover:opacity-90"
              >
                I have submitted the contract form
              </button>

              <p className="mt-4 text-center">
                <button
                  type="button"
                  onClick={() => navigate('/apply-units')}
                  className="text-sm text-gray-500 hover:underline"
                >
                  Not ready yet — return to units
                </button>
              </p>
            </div>
          </section>
        ) : (
          <div className="mx-auto max-w-lg rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
            <AlertCircle className="mx-auto mb-4 text-danger" size={40} />
            <h1 className="font-display text-2xl font-bold">Contract form unavailable</h1>
            <p className="mt-3 text-sm text-gray-600">
              No digital contract form is available for this unit yet.
            </p>
            <div className="mt-8">
              <button
                onClick={() => navigate('/apply-units')}
                className="rounded-xl border border-gray-300 px-6 py-3 text-sm font-bold text-gray-700 hover:bg-gray-50"
              >
                Back to available units
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
