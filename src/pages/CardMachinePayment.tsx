import { useEffect, useState, type FormEvent } from 'react';
import { CreditCard, Wallet, RefreshCw, Search, AlertCircle, CheckCircle2, ExternalLink } from 'lucide-react';
import { api } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { hasPermission } from '../config/roles';
import PremiumButton from '../components/PremiumButton';
import Modal from '../components/Modal';

type RentRecord = {
  id: number;
  tenant_id: number;
  tenant_name: string;
  tenant_email: string;
  unit_number: string;
  property_name: string;
  month_for: string;
  due_date: string | null;
  amount: number;
  status: string;
  payment_method: string | null;
  paid_date: string | null;
  receipt_number: string | null;
};

export default function CardMachinePayment() {
  const { user } = useAuth();
  const canRecord = hasPermission(user, 'payments.record_cash');

  const [records, setRecords] = useState<RentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [recording, setRecording] = useState(false);
  const [search, setSearch] = useState('');

  // Payment form state
  const [openPayment, setOpenPayment] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<RentRecord | null>(null);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'card_machine' | 'ozow'>('card_machine');
  const [paymentReference, setPaymentReference] = useState('');
  const [paymentNote, setPaymentNote] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.getRentRecords();
      setRecords(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Rent records could not be loaded.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void load(); }, []);

  const filtered = records.filter((r) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return [
      r.tenant_name,
      r.tenant_email,
      r.unit_number,
      r.property_name,
      r.month_for,
    ].some((v) => v.toLowerCase().includes(q));
  });

  const selectRecord = (record: RentRecord) => {
    setSelectedRecord(record);
    setPaymentAmount(String(record.amount));
    setPaymentMethod('card_machine');
    setPaymentReference('');
    setPaymentNote('');
    setOpenPayment(true);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    if (!selectedRecord) return;
    if (!paymentAmount || parseFloat(paymentAmount) <= 0) {
      setError('Please enter a valid amount.');
      return;
    }

    setRecording(true);
    try {
      await api.recordCardMachinePayment({
        tenant_id: selectedRecord.tenant_id,
        amount: parseFloat(paymentAmount),
        method: paymentMethod,
        reference: paymentReference || null,
        note: paymentNote || null,
      });
      setSuccess(`Card machine payment of R ${parseFloat(paymentAmount).toLocaleString('en-ZA', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} recorded.`);
      setOpenPayment(false);
      setSelectedRecord(null);
      setPaymentAmount('');
      setPaymentReference('');
      setPaymentNote('');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'The payment could not be recorded.');
    } finally {
      setRecording(false);
    }
  };

  const formatMoney = (value: number | string) =>
    `R ${Number(value).toLocaleString('en-ZA', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start md:items-center gap-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold">Card Machine / Ozow Payments</p>
          <h2 className="mt-1 font-display text-2xl font-bold text-charcoal">Record In-Person Payment</h2>
          <p className="mt-2 text-sm text-gray-600">
            Record rent payments made via physical card terminal or Ozow. No online gateway — the landlord takes
            the card in person and records the result here.
          </p>
        </div>
        <div className="flex gap-2">
          {canRecord && (
            <PremiumButton
              onClick={() => void load()}
              icon={<RefreshCw size={14} />}
              className="hidden sm:inline-flex"
            >
              Refresh
            </PremiumButton>
          )}
          {!canRecord && (
            <PremiumButton variant="secondary" disabled>Record payments</PremiumButton>
          )}
        </div>
      </div>

      {success && <div role="status" className="rounded-xl bg-success/10 border border-success/20 p-3 text-sm text-success">{success}</div>}
      {error && <div role="alert" className="rounded-xl border border-danger/20 bg-danger/10 p-3 text-sm text-danger">{error}</div>}

      {loading ? (
        <div className="rounded-2xl bg-white p-16 text-center text-sm text-gray-500">Loading rent records…</div>
      ) : (
        <section className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-ivory text-xs uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-4 py-3">Tenant</th>
                  <th className="px-4 py-3">Unit</th>
                  <th className="px-4 py-3">Property</th>
                  <th className="px-4 py-3">Month</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Method</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-gray-500">
                      No rent records found.
                    </td>
                  </tr>
                ) : (
                  filtered.map((record) => (
                    <tr key={record.id} className="border-t border-gray-100 hover:bg-ivory/60">
                      <td className="px-4 py-3">
                        <p className="font-semibold text-charcoal">{record.tenant_name}</p>
                        <p className="text-xs text-gray-500">{record.tenant_email}</p>
                      </td>
                      <td className="px-4 py-3 text-sm text-charcoal">{record.unit_number}</td>
                      <td className="px-4 py-3 text-sm text-gray-600">{record.property_name}</td>
                      <td className="px-4 py-3 text-sm text-gray-600">{record.month_for}</td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-charcoal">{formatMoney(record.amount)}</p>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                          record.status === 'Paid' ? 'bg-success/10 text-success' :
                          record.status === 'Pending' ? 'bg-warning/10 text-warning' :
                          'bg-gray-100 text-gray-500'
                        }`}>
                          {record.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-xs text-gray-500">{record.payment_method || '—'}</span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1.5">
                          {canRecord && (
                            <button
                              type="button"
                              onClick={() => selectRecord(record)}
                              className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-semibold text-gray-600 hover:bg-gray-50"
                            >
                              Record Payment
                            </button>
                          )}
                          {record.receipt_number && (
                            <button
                              type="button"
                              onClick={() => {}}
                              className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-semibold text-gray-600 hover:bg-gray-50"
                              title="View receipt"
                            >
                              <ExternalLink size={14} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Payment Record Modal */}
      <Modal
        isOpen={openPayment}
        onClose={() => setOpenPayment(false)}
        title="Record Card Machine Payment"
        subtitle={selectedRecord ? `${selectedRecord.tenant_name} · Unit ${selectedRecord.unit_number}` : undefined}
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          {selectedRecord && (
            <>
              <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-gray-400 font-bold mb-1">Tenant</p>
                    <p className="text-sm font-semibold text-charcoal">{selectedRecord.tenant_name}</p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-gray-400 font-bold mb-1">Unit</p>
                    <p className="text-sm font-semibold text-charcoal">{selectedRecord.unit_number}</p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-gray-400 font-bold mb-1">Month</p>
                    <p className="text-sm font-semibold text-charcoal">{selectedRecord.month_for}</p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-gray-400 font-bold mb-1">Amount Due</p>
                    <p className="text-sm font-semibold text-charcoal">{formatMoney(selectedRecord.amount)}</p>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Payment Amount (ZAR)</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-bold">R</span>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    value={paymentAmount}
                    onChange={(e) => setPaymentAmount(e.target.value)}
                    className="w-full rounded-xl border border-gray-300 bg-white p-3 pl-9 font-normal outline-none focus:border-gold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Payment Method</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value as 'card_machine' | 'ozow')}
                  className="w-full rounded-xl border border-gray-300 bg-white p-3 font-normal outline-none focus:border-gold"
                >
                  <option value="card_machine">Card Machine (Physical Terminal)</option>
                  <option value="ozow">Ozow</option>
                </select>
                <p className="text-xs text-gray-500 mt-1">
                  Payment is taken in person via card terminal. No online gateway used.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Reference (Optional)</label>
                <input
                  value={paymentReference}
                  onChange={(e) => setPaymentReference(e.target.value)}
                  placeholder="e.g. Card terminal ref #12345"
                  className="w-full rounded-xl border border-gray-300 bg-white p-3 font-normal outline-none focus:border-gold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Note (Optional)</label>
                <input
                  value={paymentNote}
                  onChange={(e) => setPaymentNote(e.target.value)}
                  placeholder="Any additional details..."
                  className="w-full rounded-xl border border-gray-300 bg-white p-3 font-normal outline-none focus:border-gold"
                />
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-gray-200 pt-4 sm:flex-row">
                <button
                  type="button"
                  onClick={() => setOpenPayment(false)}
                  disabled={recording}
                  className="flex-1 rounded-xl border border-gray-300 py-3 font-bold text-gray-600 hover:bg-gray-100 disabled:opacity-50 transition-colors"
                >
                  Cancel
                </button>
                <PremiumButton
                  type="submit"
                  loading={recording}
                  loadingText={recording ? 'Recording...' : undefined}
                >
                  Record Payment
                </PremiumButton>
              </div>
            </>
          )}
        </form>
      </Modal>

      {/* Search */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tenant, unit, property, month..."
            className="w-full rounded-xl border border-gray-200 bg-gray-50 pl-9 pr-3 py-2.5 text-sm outline-none focus:border-gold focus:bg-white transition-colors"
          />
        </div>
      </div>
    </div>
  );
}
