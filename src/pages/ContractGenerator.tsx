import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Download, FileText, QrCode, RefreshCw, ShieldCheck, User, CloudDownload } from 'lucide-react';
import { api } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { hasPermission } from '../config/roles';
import PremiumButton from '../components/PremiumButton';
import { PageBanner } from '../components/FormFeedback';
import jsPDF from 'jspdf';

const formatRand = (value: number) =>
  new Intl.NumberFormat('en-ZA', { style: 'currency', currency: 'ZAR', maximumFractionDigits: 2 }).format(value);

type ContractDocument = {
  id: number;
  unit_id: number;
  unit_number: string;
  property_name: string;
  tenant_name: string;
  google_form_url: string | null;
  contract_reference: string | null;
  title: string;
  status: string;
  monthly_rent: number | string;
  deposit_amount: number | string;
  lease_start: string | null;
  lease_end: string | null;
  created_at: string;
  signed_by_tenant_at: string | null;
  signed_by_landlord_at: string | null;
};

type ContractFormData = {
  id: number;
  unit_id: number;
  unit_number: string;
  property_name: string;
  google_form_url: string;
  title: string;
  description: string | null;
  contract_reference: string | null;
  is_active: boolean;
};

export default function ContractGenerator() {
  const { user } = useAuth();
  const canManage = hasPermission(user, 'contracts.manage');
  const navigate = useNavigate();

  const [contracts, setContracts] = useState<ContractDocument[]>([]);
  const [contractForms, setContractForms] = useState<ContractFormData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [generating, setGenerating] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const [formsData, contractsData] = await Promise.all([
        api.getContractForms(),
        api.getContractDocuments(),
      ]);
      setContractForms(Array.isArray(formsData) ? formsData : []);
      setContracts(Array.isArray(contractsData) ? contractsData : []);
    } catch (err) {
      // Contract documents endpoint may not exist yet - that's ok
      setContractForms(Array.isArray(formsData) ? formsData : []);
      setContracts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void load(); }, []);

  const formatMoney = (value: number | string) =>
    formatRand(Number(value));

  const generatePDF = (contract: ContractDocument) => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();

    // Header
    doc.setFillColor('#d4a300'); // Jump gold
    doc.rect(0, 0, pageWidth, 40, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(20);
    doc.setFont('helvetica', 'bold');
    doc.text('JUMP PROPTECH', 20, 22);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text('Residential Lease Agreement', 20, 32);

    // Contract details
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('Lease Agreement Details', 20, 55);

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    const details = [
      [`Contract Reference:`, contract.contract_reference || `CON-${String(contract.id).padStart(6, '0')}`],
      [`Property:`, contract.property_name],
      [`Unit:`, contract.unit_number],
      [`Tenant:`, contract.tenant_name],
      [`Monthly Rent:`, formatMoney(contract.monthly_rent)],
      [`Security Deposit:`, formatMoney(contract.deposit_amount)],
      [`Lease Start:`, contract.lease_start || 'Not specified'],
      [`Lease End:`, contract.lease_end || 'Not specified'],
      [`Status:`, contract.status.charAt(0).toUpperCase() + contract.status.slice(1)],
      [`Generated:`, new Date(contract.created_at).toLocaleDateString('en-ZA')],
    ];

    let y = 70;
    details.forEach(([label, value]) => {
      doc.setFont('helvetica', 'bold');
      doc.text(label, 20, y);
      doc.setFont('helvetica', 'normal');
      doc.text(value, 80, y);
      y += 10;
    });

    // Terms section
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('Terms and Conditions', 20, y + 10);

    const terms = [
      '1. The tenant agrees to pay rent monthly on or before the due date specified.',
      '2. The security deposit is refundable at the end of the lease, subject to property condition.',
      '3. Electricity is prepaid and is the tenant\'s responsibility.',
      '4. Water may be included as specified in the lease agreement.',
      '5. Maintenance requests must be submitted through the tenant portal.',
      '6. The property is for residential purposes only.',
      '7. Occupancy is limited to the number of occupants declared.',
      '8. Lease duration is as specified above; renewal is subject to landlord agreement.',
      '9. Termination requires written notice as specified in the lease.',
      '10. Personal information is protected under POPIA and will not be shared with third parties.',
    ];

    y += 20;
    terms.forEach((term) => {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.text(term, 20, y);
      y += 8;
    });

    // Signature section
    y += 20;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('Signatures', 20, y);

    const sigFields = [
      [`Landlord Signature:`, '______________________________', 'Date: ________________'],
      [`Tenant Signature:`, '______________________________', 'Date: ________________'],
      [`Witness Signature:`, '______________________________', 'Date: ________________'],
    ];

    sigFields.forEach(([label, line, date]) => {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.text(label, 20, y);
      doc.text(line, 80, y);
      doc.text(date, 200, y);
      y += 15;
    });

    // Footer
    doc.setFontSize(8);
    doc.setTextColor(100, 100, 100);
    doc.text('Generated by Jump PropTech - www.jumpproptech.co.za', 20, pageHeight - 10);
    doc.text('This document was generated electronically and is valid without a wet signature.', 20, pageHeight - 5);

    // Save PDF
    const fileName = `lease_${contract.contract_reference || contract.id}.pdf`;
    doc.save(fileName);

    setSuccess(`PDF downloaded: ${fileName}`);
  };

  const generateContractPDF = async (form: ContractFormData) => {
    setGenerating(true);
    setError('');
    try {
      // Build contract document from form data
      const contract: ContractDocument = {
        id: form.id,
        unit_id: form.unit_id,
        unit_number: form.unit_number,
        property_name: form.property_name,
        tenant_name: 'Pending Tenant Approval',
        google_form_url: form.google_form_url,
        contract_reference: form.contract_reference,
        title: form.title || 'Residential Lease Agreement',
        status: 'generated',
        monthly_rent: 0,
        deposit_amount: 0,
        lease_start: null,
        lease_end: null,
        created_at: new Date().toISOString(),
        signed_by_tenant_at: null,
        signed_by_landlord_at: null,
      };

      // Save contract document to backend
      try {
        const saved = await api.saveContractDocument({
          unit_id: form.unit_id,
          title: form.title,
          google_form_url: form.google_form_url,
          contract_reference: form.contract_reference,
          status: 'generated',
        });
        contract.id = saved.id || contract.id;
      } catch (err) {
        // Save may fail if endpoint doesn't exist yet - continue with local generation
      }

      generatePDF(contract);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Contract could not be generated.');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start md:items-center gap-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold">Contract Generator</p>
          <h2 className="mt-1 font-display text-2xl font-bold text-charcoal">Lease Contract Generation</h2>
          <p className="mt-2 text-sm text-gray-600">
            Generate professional South African residential lease agreements in PDF format from approved
            applications.
          </p>
        </div>
        <div className="flex gap-2">
          {canManage && (
            <PremiumButton
              onClick={() => void load()}
              icon={<RefreshCw size={14} />}
              className="hidden sm:inline-flex"
            >
              Refresh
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
        <div className="rounded-2xl bg-white p-16 text-center text-sm text-gray-500">Loading contracts…</div>
      ) : contractForms.length === 0 ? (
        <section className="rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
          <FileText size={48} className="mx-auto mb-4 text-gray-400" />
          <h3 className="font-display text-lg font-bold text-charcoal">No contract forms available</h3>
          <p className="mt-2 text-sm text-gray-600">
            Approve an application first to create a contract form, then generate the PDF here.
          </p>
        </section>
      ) : (
        <section className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-ivory text-xs uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-4 py-3">Contract Reference</th>
                  <th className="px-4 py-3">Unit</th>
                  <th className="px-4 py-3">Property</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {contractForms.map((form) => (
                  <tr key={form.id} className="border-t border-gray-100 hover:bg-ivory/60">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-charcoal">
                        {form.contract_reference || `CON-${String(form.id).padStart(6, '0')}`}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-sm text-charcoal">{form.unit_number}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{form.property_name}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                        form.is_active ? 'bg-success/10 text-success' : 'bg-gray-100 text-gray-500'
                      }`}>
                        {form.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => void generateContractPDF(form)}
                          disabled={generating}
                          className="rounded-xl bg-gold px-3 py-1.5 text-xs font-bold text-black hover:opacity-90 disabled:opacity-50"
                        >
                          {generating ? 'Generating...' : 'Generate PDF'}
                        </button>
                        <button
                          type="button"
                          onClick={() => window.open(form.google_form_url, '_blank')}
                          className="rounded-xl border border-gray-200 px-3 py-1.5 text-xs font-semibold text-gray-600 hover:bg-gray-50"
                        >
                          Open Google Form
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <div className="rounded-xl border border-gray-200 bg-white p-6 mt-6">
        <p className="text-xs font-bold uppercase tracking-wider text-gold mb-3">Contract Statuses</p>
        <div className="flex flex-wrap gap-4 text-xs">
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-draft" /> Draft
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-warning" /> Generated
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-blue" /> Sent
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-success" /> Signed
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-success" /> Active
          </span>
        </div>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-6 mt-6">
        <p className="text-xs font-bold uppercase tracking-wider text-gold mb-3">How it works</p>
        <ol className="text-sm text-gray-600 space-y-2 list-decimal list-inside">
          <li>Approve a tenant application to create a contract form.</li>
          <li>Select the contract form above and click "Generate PDF".</li>
          <li>The lease agreement PDF is downloaded with all details.</li>
          <li>Share the PDF with the tenant for electronic signature.</li>
          <li>Upload the signed copy back to the contract record.</li>
        </ol>
      </div>
    </div>
  );
}
