import { useEffect, useState } from 'react';
import { QrCode, Copy, Check, RefreshCw } from 'lucide-react';
import { api } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { hasPermission } from '../config/roles';
import PremiumButton from '../components/PremiumButton';
import Modal from '../components/Modal';
import { QRCodeSVG } from 'qrcode.react';

type MarketingQr = {
  id: number;
  token: string;
  url: string;
  label: string;
  expires_at: string | null;
  is_active: boolean;
  created_at: string;
};

export default function MarketingQr() {
  const { user } = useAuth();
  const canManage = hasPermission(user, 'qr.manage') || hasPermission(user, 'units.manage');

  const [qr, setQr] = useState<MarketingQr | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [generating, setGenerating] = useState(false);
  const [copied, setCopied] = useState(false);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.getMarketingQr();
      setQr(Array.isArray(data) ? data[0] || null : data || null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Marketing QR code could not be loaded.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void load(); }, []);

  const generate = async () => {
    setGenerating(true);
    setError('');
    try {
      const data = await api.generateMarketingQr({ label: 'Main marketing poster', expires_in_days: 30 });
      const next = Array.isArray(data) ? data[0] || null : data || null;
      setQr(next);
      setSuccess('Main marketing QR code generated.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'The marketing QR code could not be generated.');
    } finally {
      setGenerating(false);
    }
  };

  const revoke = async () => {
    if (!qr || !window.confirm('Revoke the main marketing QR code? The poster link will stop working.')) return;
    setGenerating(true);
    try {
      await api.revokeMarketingQr(qr.id);
      setQr(null);
      setSuccess('Marketing QR code revoked.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'The marketing QR code could not be revoked.');
    } finally {
      setGenerating(false);
    }
  };

  const copyLink = async () => {
    if (!qr) return;
    try {
      await navigator.clipboard.writeText(qr.url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt('Copy this marketing link:', qr.url);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start md:items-center gap-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold">Marketing QR (poster / billboard)</p>
          <h2 className="mt-1 font-display text-2xl font-bold text-charcoal">Main marketing QR code</h2>
          <p className="mt-2 text-sm text-gray-600">
            One QR code for the property. Prospects scan it to see available units. When all units are occupied,
            the QR displays a full-occupation message instead.
          </p>
        </div>
        <div className="flex gap-2">
          {canManage && (
            <PremiumButton
              onClick={() => void generate()}
              disabled={generating || qr !== null}
              icon={<RefreshCw size={14} />}
              className="hidden sm:inline-flex"
            >
              {qr ? 'Regenerate' : 'Generate marketing QR'}
            </PremiumButton>
          )}
          {!canManage && (
            <PremiumButton variant="secondary" disabled>Manage QR codes</PremiumButton>
          )}
        </div>
      </div>

      {success && <div role="status" className="rounded-xl bg-success/10 border border-success/20 p-3 text-sm text-success">{success}</div>}
      {error && <div role="alert" className="rounded-xl border border-danger/20 bg-danger/10 p-3 text-sm text-danger">{error}</div>}

      {loading ? (
        <div className="rounded-2xl bg-white p-16 text-center text-sm text-gray-500">Loading marketing QR…</div>
      ) : qr ? (
        <section className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden">
          <div className="p-8 text-center">
            <div className="flex justify-center rounded-2xl border border-gray-200 bg-white p-6 mb-4 shadow-sm">
              <QRCodeSVG value={qr.url} size={260} level="M" bgColor="#ffffff" fgColor="#0a0a0a" />
            </div>
            <p className="text-sm text-gray-600 mb-2">Scan with a phone camera</p>
            <p className="break-all text-xs text-gray-500 mb-6">{qr.url}</p>

            <div className="flex gap-2 justify-center">
              <button
                type="button"
                onClick={() => void copyLink()}
                className="flex items-center justify-center gap-2 rounded-xl bg-gold px-5 py-2.5 text-sm font-bold text-black hover:opacity-90"
              >
                {copied ? <Check size={16} /> : <Copy size={16} />} {copied ? 'Copied' : 'Copy link'}
              </button>
              {canManage && (
                <button
                  type="button"
                  onClick={() => void revoke()}
                  disabled={generating}
                  className="rounded-xl border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-50"
                >
                  {generating ? 'Working...' : 'Revoke QR'}
                </button>
              )}
            </div>

            <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center text-xs text-gray-500">
              <span>Status: <span className="font-semibold text-black">{qr.is_active ? 'Active' : 'Inactive'}</span></span>
              <span>·</span>
              <span>{qr.expires_at ? `Expires ${new Date(qr.expires_at).toLocaleDateString('en-ZA')}` : 'No expiry'}</span>
              <span>·</span>
              <span>Created ${new Date(qr.created_at).toLocaleDateString('en-ZA')}</span>
            </div>
          </div>
        </section>
      ) : canManage ? (
        <section className="rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
          <QrCode size={48} className="mx-auto mb-4 text-gray-400" />
          <h3 className="font-display text-lg font-bold text-charcoal">No marketing QR code yet</h3>
          <p className="mt-2 text-sm text-gray-600">
            Generate the main marketing QR code to use on your poster or billboard. Prospects who scan it will see
            available units, book a viewing, and move straight to a digital contract.
          </p>
          <PremiumButton
            onClick={() => void generate()}
            disabled={generating}
            icon={<QrCode size={14} />}
            className="mt-4"
          >
            {generating ? 'Generating...' : 'Generate marketing QR'}
          </PremiumButton>
        </section>
      ) : (
        <section className="rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
          <p className="text-sm text-gray-600">You do not have permission to manage marketing QR codes.</p>
        </section>
      )}

      <Modal
        isOpen={qr !== null && canManage}
        onClose={() => {}}
        title="Marketing QR code details"
        subtitle={qr ? `Generated ${new Date(qr.created_at).toLocaleDateString('en-ZA')}` : undefined}
      >
        <div className="space-y-3 text-sm text-gray-600">
          <div className="flex justify-between border-b border-gray-100 pb-2">
            <span>Link</span>
            <span className="font-semibold text-charcoal truncate max-w-xs">{qr?.url}</span>
          </div>
          <div className="flex justify-between border-b border-gray-100 pb-2">
            <span>Status</span>
            <span className={`font-semibold ${qr?.is_active ? 'text-success' : 'text-gray-500'}`}>
              {qr?.is_active ? 'Active' : 'Inactive'}
            </span>
          </div>
          <div className="flex justify-between border-b border-gray-100 pb-2">
            <span>Expires</span>
            <span className="font-semibold text-charcoal">{qr?.expires_at ? new Date(qr.expires_at).toLocaleString('en-ZA') : 'Never'}</span>
          </div>
          <div className="flex justify-between border-b border-gray-100 pb-2">
            <span>Purpose</span>
            <span className="font-semibold text-charcoal">Poster / billboard marketing — available units</span>
          </div>
        </div>
      </Modal>
    </div>
  );
}
