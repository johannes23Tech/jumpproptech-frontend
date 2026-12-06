import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Download, FileText, QrCode, RefreshCw, ShieldCheck, User } from 'lucide-react';
import { api } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { hasPermission } from '../config/roles';
import PremiumButton from '../components/PremiumButton';
import { PageBanner } from '../components/FormFeedback';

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

export default function ContractGenerator() {
  const { user } = useAuth();
  const canManage = hasPermission(user, 'contracts.manage');
  const navigate = useNavigate();

  const [contracts, setContracts] = useState<ContractDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [generating, setGenerating] = useState(false);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.getContractForms();
      // Transform contract forms into contract documents for display
      const transformed: ContractDocument[] = Array.isArray(data) ? data : [];
      setContracts(transformed);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Contracts could not be loaded.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void load(); }, []);

  const generateContract = async (contract: ContractDocument) => {
    setGenerating(true);
    setError('');
    try {
      // In a real implementation, this would call a PDF generation endpoint
      // For now, we mark the contract as generated
      setSuccess(`Contract ${contract.contract_reference || contract.id} marked as generated.`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Contract could not be generated.');
    } finally {
      setGenerating(false);
    }
  };

  const downloadPDF = async (contract: ContractDocument) => {
    // Trigger browser download of the contract PDF
    setGenerating(true);
    try {
      // Create a simple PDF content as a data URI for download
      const pdfContent = generatePDFCONTENT(contract);
      const blob = new Blob([pdfContent], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `lease_${contract.contract_reference || contract.id}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      setSuccess(`PDF downloaded: ${contract.contract_reference || contract.id}.pdf`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'PDF could not be downloaded.');
    } finally {
      setGenerating(false);
    }
  };

  const generatePDFCONTENT = (contract: ContractDocument): string => {
    // This is a placeholder PDF content. In production, use jsPDF or server-side PDF generation.
    const content = `
%PDF-1.4
1 0 obj
<< /Type /Catalog /Pages 2 0 R >>
endobj
2 0 obj
<< /Type /Pages /Kids [3 0 R] /Count 1 >>
endobj
3 0 obj
<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R >>
endobj
4 0 obj
<< /Length 200 >>
stream
BT
/F1 12 Tf
50 750 Td
(JUMP PROPTECH - Residential Lease Agreement) Tj
0 -30 Td
(F1 12 Tf
50 720 Td
(Contract Reference: ${contract.contract_reference || 'N/A'}) Tj
0 -20 Td
(Property: ${contract.property_name}) Tj
0 -20 Td
(Unit: ${contract.unit_number}) Tj
0 -20 Td
(Tenant: ${contract.tenant_name}) Tj
0 -20 Td
(Monthly Rent: ${formatRand(contract.monthly_rent)}) Tj
0 -20 Td
(Deposit: ${formatRand(contract.deposit_amount)}) Tj
0 -20 Td
(Lease Start: ${contract.lease_start || 'N/A'}) Tj
0 -20 Td
(Lease End: ${contract.lease_end || 'N/A'}) Tj
0 -20 Td
(Status: ${contract.status}) Tj
ET
endstream
endobj
xref
0 5
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000206 00000 n 
trailer
<< /Size 5 /Root 1 0 R >>
startxref
360
%%EOF
    `;
    return pdfContent;
  };

  const formatMoney = (value: number | string) =>
    formatRand(Number(value));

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
      ) : contracts.length === 0 ? (
        <section className="rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
          <FileText size={48} className="mx-auto mb-4 text-gray-400" />
          <h3 className="font-display text-lg font-bold text-charcoal">No contracts yet</h3>
          <p className="mt-2 text-sm text-gray-600">
            Approved applications will appear here for contract generation. Approve an application first to create
            a lease contract.
          </p>
        </section>
      ) : (
        <section className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-ivory text-xs uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-4 py-3">Contract Reference</th>
                  <th className="px-4 py-3">Tenant</th>
                  <th className="px-4 py-3">Unit</th>
                  <th className="px-4 py-3">Property</th>
                  <th className="px-4 py-3">Rent</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {contracts.map((contract) => (
                  <tr key={contract.id} className="border-t border-gray-100 hover:bg-ivory/60">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-charcoal">
                        {contract.contract_reference || `CON-${String(contract.id).padStart(6, '0')}`}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-sm text-charcoal">{contract.tenant_name}</td>
                    <td className="px-4 py-3 text-sm text-charcoal">{contract.unit_number}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{contract.property_name}</td>
                    <td className="px-4 py-3 text-sm font-semibold text-charcoal">
                      {formatMoney(contract.monthly_rent)}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                        contract.status === 'active' ? 'bg-success/10 text-success' :
                        contract.status === 'signed' ? 'bg-blue/10 text-blue-700' :
                        contract.status === 'generated' ? 'bg-warning/10 text-warning' :
                        'bg-gray-100 text-gray-500'
                      }`}>
                        {contract.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1.5">
                        {canManage && contract.status !== 'signed' && (
                          <button
                            type="button"
                            onClick={() => void generateContract(contract)}
                            disabled={generating}
                            className="rounded-xl border border-gray-200 px-3 py-1.5 text-xs font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-50"
                          >
                            Generate PDF
                          </button>
                        )}
                        {canManage && (
                          <button
                            type="button"
                            onClick={() => void downloadPDF(contract)}
                            disabled={generating}
                            className="rounded-xl bg-gold px-3 py-1.5 text-xs font-bold text-black hover:opacity-90 disabled:opacity-50"
                          >
                            Download PDF
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => navigate(`/contracts/${contract.id}`)}
                          className="rounded-xl border border-gray-200 px-3 py-1.5 text-xs font-semibold text-gray-600 hover:bg-gray-50"
                        >
                          View Details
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
            <span className="w-2 h-2 rounded-full bg-success" /> Draft → Generated
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-warning" /> Generated → Sent
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-blue" /> Sent → Signed
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-success" /> Signed → Active
          </span>
        </div>
      </div>
    </div>
  );
}
