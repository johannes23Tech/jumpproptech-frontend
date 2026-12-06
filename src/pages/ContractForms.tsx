import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { QrCode, Copy, Check, RefreshCw, FileText, XCircle, ExternalLink } from 'lucide-react';
import { api } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { hasPermission } from '../config/roles';
import PremiumButton from '../components/PremiumButton';
import Modal from '../components/Modal';

type ContractForm = {
  id: number;
  unit_id: number;
  unit_number: string;
  property_name: string;
  google_form_url: string;
  title: string;
  description: string | null;
  contract_reference: string | null;
  is_active: boolean;
  created_at: string;
};

export default function ContractForms() {
  const { user } = useAuth();
  const canManage = hasPermission(user, 'contracts.manage');
  const canView = hasPermission(user, 'contracts.view');

  const [forms, setForms] = useState<ContractForm[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const [units, setUnits] = useState<{ id: number; unit_number: string; property_name: string | null }[]>([]);

  // Form state
  const [openForm, setOpenForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formUnitId, setFormUnitId] = useState<number | null>(null);
  const [formUrl, setFormUrl] = useState('');
  const [formTitle, setFormTitle] = useState('Residential Lease Agreement');
  const [formReference, setFormReference] = useState('');
  const [formActive, setFormActive] = useState(true);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const [formsData, unitsData] = await Promise.all([
        api.getContractForms(),
        api.getUnits(),
      ]);
      setForms(Array.isArray(formsData) ? formsData : []);
      const allUnits = Array.isArray(unitsData) ? unitsData : [];
      setUnits(
        allUnits
          .filter((u: any) => u.status === 'Vacant' && !u.archived_at)
          .map((u: any) => ({
            id: u.id,
            unit_number: u.unit_number,
            property_name: u.property_name,
          }))
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Contract forms could not be loaded.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void load(); }, []);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    if (!formUnitId || !formUrl) {
      setError('Please select a unit and enter a Google Form URL.');
      return;
    }
    setSaving(true);
    try {
      if (editingId) {
        await api.upsertContractForm({
          unit_id: formUnitId,
          google_form_url: formUrl,
          title: formTitle,
          contract_reference: formReference || null,
          is_active: formActive,
        });
        setSuccess('Contract form updated.');
      } else {
        await api.upsertContractForm({
          unit_id: formUnitId,
          google_form_url: formUrl,
          title: formTitle,
          contract_reference: formReference || null,
          is_active: formActive,
        });
        setSuccess('Contract form created.');
      }
      setOpenForm(false);
      setEditingId(null);
      setFormUnitId(null);
      setFormUrl('');
      setFormTitle('Residential Lease Agreement');
      setFormReference('');
      setFormActive(true);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'The contract form could not be saved.');
    } finally {
      setSaving(false);
    }
  };

  const editForm = (form: ContractForm) => {
    setEditingId(form.id);
    setFormUnitId(form.unit_id);
    setFormUrl(form.google_form_url);
    setFormTitle(form.title);
    setFormReference(form.contract_reference || '');
    setFormActive(form.is_active);
    setOpenForm(true);
  };

  const revoke = async (id: number) => {
    if (!window.confirm('Deactivate this contract form? Tenants will no longer see it.')) return;
    try {
      await api.revokeContractForm(id);
      setSuccess('Contract form deactivated.');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'The contract form could not be deactivated.');
    }
  };

  const copyLink = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt('Copy this link:', url);
    }
  };

  const openGoogleForm = (url: string) => {
    window.open(url, '_blank');
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start md:items-center gap-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold">Contract Form Management</p>
          <h2 className="mt-1 font-display text-2xl font-bold text-charcoal">Digital Contract Forms</h2>
          <p className="mt-2 text-sm text-gray-600">
            Manage Google Form contract links for each unit. Tenants access these after booking a viewing.
          </p>
        </div>
        <div className="flex gap-2">
          {canManage && (
            <PremiumButton
              onClick={() => {
                setEditingId(null);
                setFormUnitId(null);
                setFormUrl('');
                setFormTitle('Residential Lease Agreement');
                setFormReference('');
                setFormActive(true);
                setOpenForm(true);
              }}
              icon={<FileText size={14} />}
              className="hidden sm:inline-flex"
            >
              Add Contract Form
            </PremiumButton>
          )}
          {!canManage && (
            <PremiumButton variant="secondary" disabled>Manage contracts</PremiumButton>
          )}
        </div>
      </div>

      {success && <div role="status" className="rounded-xl bg-success/10 border border-success/20 p-3 text-sm text-success">{success}</div>}
      {error && <div role="alert" className="rounded-xl border border-danger/20 bg-danger/10 p-3 text-sm text-danger">{error}</div>}

      {loading ? (
        <div className="rounded-2xl bg-white p-16 text-center text-sm text-gray-500">Loading contract forms…</div>
      ) : forms.length === 0 ? (
        <section className="rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
          <FileText size={48} className="mx-auto mb-4 text-gray-400" />
          <h3 className="font-display text-lg font-bold text-charcoal">No contract forms yet</h3>
          <p className="mt-2 text-sm text-gray-600">
            Add a Google Form contract link for a unit so tenants can complete their digital lease agreement.
          </p>
          {canManage && (
            <PremiumButton
              onClick={() => setOpenForm(true)}
              icon={<FileText size={14} />}
              className="mt-4"
            >
              Add Contract Form
            </PremiumButton>
          )}
        </section>
      ) : (
        <section className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-ivory text-xs uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-4 py-3">Unit</th>
                  <th className="px-4 py-3">Property</th>
                  <th className="px-4 py-3">Contract Reference</th>
                  <th className="px-4 py-3">Form URL</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {forms.map((form) => (
                  <tr key={form.id} className="border-t border-gray-100 hover:bg-ivory/60">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-charcoal">Unit {form.unit_number}</p>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">{form.property_name}</td>
                    <td className="px-4 py-3">
                      {form.contract_reference ? (
                        <span className="text-xs font-semibold text-charcoal">{form.contract_reference}</span>
                      ) : (
                        <span className="text-xs text-gray-400">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-xs text-gray-600 truncate max-w-xs">{form.google_form_url}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                        form.is_active ? 'bg-success/10 text-success' : 'bg-gray-100 text-gray-500'
                      }`}>
                        {form.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => void openGoogleForm(form.google_form_url)}
                          className="rounded-lg border border-gray-200 p-1.5 hover:border-gold text-gray-600"
                          title="Open Google Form"
                        >
                          <ExternalLink size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => void copyLink(form.google_form_url)}
                          className={`rounded-lg border border-gray-200 p-1.5 text-gray-600 ${
                            copied ? 'bg-gold text-black' : 'hover:bg-gray-50'
                          }`}
                          title="Copy link"
                        >
                          {copied ? <Check size={14} /> : <Copy size={14} />}
                        </button>
                        {canManage && (
                          <button
                            type="button"
                            onClick={() => editForm(form)}
                            className="rounded-lg border border-gray-200 p-1.5 hover:border-gold text-gray-600"
                            title="Edit"
                          >
                            <FileText size={14} />
                          </button>
                        )}
                        {canManage && (
                          <button
                            type="button"
                            onClick={() => void revoke(form.id)}
                            className={`rounded-lg border border-gray-200 p-1.5 ${
                              form.is_active ? 'text-danger hover:bg-danger/50 border-danger/30' : 'text-gray-600 hover:bg-gray-50'
                            }`}
                            title={form.is_active ? 'Deactivate' : 'Reactivate'}
                          >
                            {form.is_active ? <XCircle size={14} /> : <RefreshCw size={14} />}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Add/Edit Form Modal */}
      <Modal
        isOpen={openForm}
        onClose={() => setOpenForm(false)}
        title={editingId ? 'Edit Contract Form' : 'Add Contract Form'}
        subtitle={editingId ? 'Update the Google Form link for a unit' : 'Link a Google Form to a unit for digital leasing'}
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Unit</label>
            <select
              value={formUnitId ? String(formUnitId) : ''}
              onChange={(e) => setFormUnitId(Number(e.target.value))}
              required
              className="w-full rounded-xl border border-gray-300 bg-white p-3 font-normal outline-none focus:border-gold"
            >
              <option value="">Select a unit…</option>
              {units.map((u) => (
                <option key={u.id} value={u.id}>
                  Unit {u.unit_number}{u.property_name ? ` · ${u.property_name}` : ''}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Google Form URL</label>
            <input
              type="url"
              required
              value={formUrl}
              onChange={(e) => setFormUrl(e.target.value)}
              placeholder="https://forms.google.com/..."
              className="w-full rounded-xl border border-gray-300 bg-white p-3 font-normal outline-none focus:border-gold"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Contract Title</label>
            <input
              value={formTitle}
              onChange={(e) => setFormTitle(e.target.value)}
              className="w-full rounded-xl border border-gray-300 bg-white p-3 font-normal outline-none focus:border-gold"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Contract Reference (Optional)</label>
            <input
              value={formReference}
              onChange={(e) => setFormReference(e.target.value)}
              placeholder="e.g. CONTRACT-001"
              className="w-full rounded-xl border border-gray-300 bg-white p-3 font-normal outline-none focus:border-gold"
            />
          </div>

          <div className="flex items-center gap-2 pt-2">
            <input
              type="checkbox"
              id="form-active"
              checked={formActive}
              onChange={(e) => setFormActive(e.target.checked)}
              className="w-4 h-4 text-gold bg-gray-100 border-gray-300 rounded focus:ring-gold"
            />
            <label htmlFor="form-active" className="text-sm font-semibold text-gray-700">
              Active (tenants can see this form)
            </label>
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-gray-200 pt-4 sm:flex-row">
            <button
              type="button"
              onClick={() => setOpenForm(false)}
              disabled={saving}
              className="flex-1 rounded-xl border border-gray-300 py-3 font-bold text-gray-600 hover:bg-gray-100 disabled:opacity-50 transition-colors"
            >
              Cancel
            </button>
            <PremiumButton
              type="submit"
              loading={saving}
              loadingText={saving ? 'Saving...' : undefined}
            >
              {editingId ? 'Update Form' : 'Create Form'}
            </PremiumButton>
          </div>
        </form>
      </Modal>
    </div>
  );
}
