import { useState, useEffect, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { api } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { hasPermission } from '../config/roles';
import { Plus, Building2, MapPin, Pencil } from 'lucide-react';
import PremiumButton from '../components/PremiumButton';
import { PageBanner, SubmitButton } from '../components/FormFeedback';
import Modal from '../components/Modal';
import PropertyFormFields, {
  EMPTY_PROPERTY_FORM,
  PROPERTY_TYPES,
  type PropertyFormValues,
} from '../components/PropertyFormFields';

export default function Properties() {
  const { user } = useAuth();
  const canManage = hasPermission(user, 'properties.manage');
  const location = useLocation();
  const navigate = useNavigate();

  const [properties, setProperties] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [form, setForm] = useState<PropertyFormValues>(EMPTY_PROPERTY_FORM);

  const setField = <K extends keyof PropertyFormValues>(key: K, value: PropertyFormValues[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const fetchProperties = async () => {
    try {
      const data = await api.getProperties();
      setProperties(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void fetchProperties(); }, []);

  useEffect(() => {
    const message = (location.state as { successMessage?: string } | null)?.successMessage;
    if (message) {
      setSuccessMessage(message);
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.state, location.pathname, navigate]);

  const openModal = () => {
    setSubmitError('');
    setSuccessMessage('');
    setForm(EMPTY_PROPERTY_FORM);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError('');
    try {
      await api.createProperty({
        name: form.name.trim(),
        address: form.address.trim(),
        city: form.city.trim(),
        province: form.province,
        suburb: form.suburb.trim(),
        postal_code: form.postalCode.trim(),
        property_type: form.propertyType,
        description: form.description.trim(),
      });
      setIsModalOpen(false);
      setForm(EMPTY_PROPERTY_FORM);
      setSuccessMessage('Property added successfully.');
      await fetchProperties();
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'The property could not be saved. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="animate-fade-in">
      {successMessage && <PageBanner message={successMessage} onDismiss={() => setSuccessMessage('')} />}
      <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
        <h2 className="font-display text-2xl font-bold">My Properties</h2>
        {canManage && (
          <PremiumButton onClick={openModal} icon={<Plus size={18} />}>
            Add Property
          </PremiumButton>
        )}
      </div>

      {loading ? (
        <p className="text-gray-500">Loading...</p>
      ) : properties.length === 0 ? (
        <div className="bg-white p-8 rounded-xl border border-gray-200 text-center shadow-sm">
          <Building2 size={48} className="mx-auto text-gray-300 mb-4" />
          <p className="text-gray-500 mb-4">No properties added yet.</p>
          {canManage && (
            <button onClick={openModal} className="text-gold font-bold hover:underline">Add your first property</button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {properties.map((p) => (
            <div key={p.id} className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm hover:shadow-premium transition-shadow duration-300 flex flex-col">
              <div className="flex justify-between items-start gap-2 mb-2">
                <h3 className="font-display text-lg font-bold">{p.name}</h3>
                <span className="text-[10px] uppercase font-bold bg-gold/10 text-gold px-2 py-1 rounded-full shrink-0 text-center">
                  {PROPERTY_TYPES.find((t) => t.value === p.property_type)?.label || p.property_type}
                </span>
              </div>
              <p className="text-sm text-gray-500 flex items-start gap-1">
                <MapPin size={14} className="mt-0.5 shrink-0" />
                <span>
                  {[p.address, p.suburb, p.city].filter(Boolean).join(', ') || 'No address details'}
                </span>
              </p>
              {p.description && <p className="text-xs text-gray-400 mt-2 line-clamp-2">{p.description}</p>}
              <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between gap-3">
                <span className="text-xs font-semibold text-gray-500">
                  {typeof p.unit_count === 'number' ? `${p.unit_count} unit${p.unit_count === 1 ? '' : 's'}` : ''}
                </span>
                {canManage && (
                  <Link
                    to={`/properties/${p.id}/edit`}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-4 py-2 text-xs font-bold text-charcoal hover:border-gold hover:bg-gold/5 transition-colors"
                    aria-label={`Edit ${p.name}`}
                  >
                    <Pencil size={14} className="text-gold" /> Edit Property
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Add Property"
        subtitle="Register a company-owned property or site"
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          <PropertyFormFields form={form} setField={setField} mode="create" />

          <div className="flex gap-4 pt-4 border-t border-gray-200 mt-2">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="flex-1 py-3.5 text-gray-600 font-bold hover:bg-gray-200 rounded-xl transition-colors"
            >
              Cancel
            </button>
            <SubmitButton loading={submitting} loadingText="Saving property..." error={submitError}>
              Save Property
            </SubmitButton>
          </div>
        </form>
      </Modal>
    </div>
  );
}
