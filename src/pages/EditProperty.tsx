import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Building2, Pencil } from 'lucide-react';
import { api } from '../utils/api';
import { SubmitButton } from '../components/FormFeedback';
import PropertyFormFields, {
  EMPTY_PROPERTY_FORM,
  PROPERTY_TYPES,
  type PropertyFormValues,
  type PropertyTypeValue,
} from '../components/PropertyFormFields';

const toFormValues = (property: any): PropertyFormValues => {
  const propertyType = PROPERTY_TYPES.some((t) => t.value === property.property_type)
    ? (property.property_type as PropertyTypeValue)
    : 'Apartment Block';
  return {
    name: property.name || '',
    address: property.address || '',
    city: property.city || '',
    suburb: property.suburb || '',
    province: property.province || '',
    postalCode: property.postal_code || '',
    propertyType,
    description: property.description || '',
  };
};

export default function EditProperty() {
  const { id = '' } = useParams();
  const navigate = useNavigate();

  const [property, setProperty] = useState<any>(null);
  const [form, setForm] = useState<PropertyFormValues>(EMPTY_PROPERTY_FORM);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const setField = <K extends keyof PropertyFormValues>(key: K, value: PropertyFormValues[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setLoadError('');
      try {
        const data = await api.getProperties();
        const list = Array.isArray(data) ? data : [];
        const match = list.find(
          (item: any) => String(item.id ?? item.legacy_id) === String(id),
        );
        if (!active) return;
        if (!match) {
          setProperty(null);
          setLoadError('Property not found. It may have been archived or removed.');
          return;
        }
        setProperty(match);
        setForm(toFormValues(match));
      } catch (err) {
        if (!active) return;
        setLoadError(err instanceof Error ? err.message : 'The property could not be loaded.');
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => { active = false; };
  }, [id]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!property) return;
    setSubmitting(true);
    setSubmitError('');
    try {
      await api.updateProperty({
        id: Number(property.id ?? property.legacy_id),
        name: form.name.trim(),
        address: form.address.trim(),
        city: form.city.trim(),
        province: form.province,
        suburb: form.suburb.trim(),
        postal_code: form.postalCode.trim(),
        property_type: form.propertyType,
        description: form.description.trim(),
      });
      navigate('/properties', { state: { successMessage: 'Property updated successfully.' } });
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'The property could not be updated. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="animate-fade-in max-w-3xl">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={() => navigate('/properties')}
            className="mb-3 inline-flex min-h-8 items-center gap-1.5 text-sm font-semibold text-gray-600 transition-colors hover:text-black"
          >
            <ArrowLeft size={16} /> Back to Properties
          </button>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold">Portfolio</p>
          <h2 className="mt-1 font-display text-2xl font-bold text-charcoal">Edit Property</h2>
          <p className="mt-1 text-sm text-gray-500">
            Update this property&apos;s details, address and notes. Changes are audited.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/20 bg-gold/10 px-3 py-1.5 text-xs font-bold text-gold">
          <Pencil size={13} /> Editing
        </span>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-gray-200 bg-white p-10 text-center text-sm text-gray-500 shadow-sm">
          Loading property…
        </div>
      ) : loadError || !property ? (
        <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
          <Building2 size={40} className="mx-auto mb-3 text-gray-300" />
          <p role="alert" className="text-sm text-danger">{loadError || 'Property not found.'}</p>
          <button
            type="button"
            onClick={() => navigate('/properties')}
            className="mt-5 inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-gold px-5 py-2.5 text-sm font-bold text-black hover:opacity-90"
          >
            <ArrowLeft size={16} /> Back to Properties
          </button>
        </div>
      ) : (
        <>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-gray-200 bg-ivory px-4 py-3 text-sm">
            <span className="font-semibold text-charcoal">{property.name}</span>
            <span className="text-xs font-semibold text-gray-500">
              {typeof property.unit_count === 'number' ? `${property.unit_count} unit${property.unit_count === 1 ? '' : 's'} linked` : `Property #${property.id}`}
            </span>
          </div>
          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm md:p-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              <PropertyFormFields form={form} setField={setField} mode="edit" />

              <div className="flex flex-col-reverse gap-3 border-t border-gray-200 pt-4 sm:flex-row sm:gap-4">
                <button
                  type="button"
                  onClick={() => navigate('/properties')}
                  className="flex-1 rounded-xl py-3.5 font-bold text-gray-600 transition-colors hover:bg-gray-200"
                >
                  Cancel
                </button>
                <SubmitButton loading={submitting} loadingText="Saving changes..." error={submitError}>
                  Save Changes
                </SubmitButton>
              </div>
            </form>
          </div>
        </>
      )}
    </div>
  );
}
