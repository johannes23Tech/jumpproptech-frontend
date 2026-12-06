import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AlertCircle, Building2, Calendar, CalendarClock, CheckCircle2, MapPin, Phone, QrCode, User, XCircle } from 'lucide-react';
import { api } from '../utils/api';

const formatRand = (value: number) =>
  new Intl.NumberFormat('en-ZA', { style: 'currency', currency: 'ZAR', maximumFractionDigits: 2 }).format(value);

type PublicUnit = {
  id: number;
  unit_number: string;
  property_id: number;
  property_name: string;
  property_address: string | null;
  building_id: number | null;
  building_name: string | null;
  size_dimensions: string | null;
  monthly_rent: number | string;
  prepaid_meter_number: string | null;
  status: string;
  photos: Array<{ id: number; photo_url: string; caption: string | null; is_primary: number }>;
  token: string;
};

export default function PublicUnitPage() {
  const { token } = useParams();
  const navigate = useNavigate();

  const [unit, setUnit] = useState<PublicUnit | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    if (!token) {
      setError('Invalid unit link.');
      setLoading(false);
      return;
    }
    let active = true;
    const load = async () => {
      try {
        const data = await api.getPublicUnit(token);
        if (active) {
          setUnit(data || null);
          if (!data) {
            setError('This unit QR link is invalid or has expired.');
          }
        }
      } catch (err) {
        if (active) {
          const msg = err instanceof Error ? err.message : 'Unit details could not be loaded.';
          if (msg.includes('no longer available')) {
            setUnavailable(true);
          } else {
            setError(msg);
          }
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => { active = false; };
  }, [token]);

  const bookViewing = () => {
    if (!unit) return;
    navigate(`/apply-viewing/${unit.id}`);
  };

  const applyNow = () => {
    if (!unit) return;
    navigate(`/apply-contract/${unit.id}?token=${unit.token}`);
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
          <div className="text-center py-20 text-sm text-gray-500">Loading unit details…</div>
        ) : unavailable ? (
          <div className="mx-auto max-w-lg rounded-2xl border border-gray-200 bg-white p-10 text-center shadow-sm">
            <Building2 className="mx-auto mb-4 text-gray-400" size={48} />
            <h1 className="font-display text-2xl font-bold text-charcoal">Unit No Longer Available</h1>
            <p className="mt-4 text-sm text-gray-600">
              This unit has been rented or is no longer available for viewing.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={() => window.location.reload()}
                className="rounded-xl border border-gray-300 px-6 py-3 text-sm font-bold text-gray-700 hover:bg-gray-50"
              >
                Check again
              </button>
              <button
                onClick={() => navigate('/apply-units')}
                className="rounded-xl bg-gold px-6 py-3 text-sm font-bold text-black hover:opacity-90"
              >
                Browse other units
              </button>
            </div>
          </div>
        ) : error ? (
          <div className="mx-auto max-w-lg rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
            <AlertCircle className="mx-auto mb-4 text-danger" size={40} />
            <h1 className="font-display text-2xl font-bold">Unable to load unit</h1>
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
        ) : unit && (
          <>
            {/* Unit Photos */}
            <div className="mb-6">
              {(unit.photos?.length ?? 0) > 0 ? (
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {unit.photos.map((photo) => (
                    <div
                      key={photo.id}
                      className={`rounded-xl overflow-hidden aspect-video bg-gray-100 ${
                        photo.is_primary ? 'border-2 border-gold' : 'border-transparent'
                      }`}
                    >
                      <img
                        src={photo.photo_url}
                        alt={photo.caption || `Unit ${unit.unit_number}`}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                      {photo.caption && (
                        <div className="absolute bottom-0 left-0 right-0 p-2 bg-black/60 text-xs text-white">
                          {photo.caption}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-xl aspect-video bg-gray-100 flex items-center justify-center">
                  <Building2 size={48} className="text-gray-400" />
                </div>
              )}
            </div>

            {/* Unit Details */}
            <div className="mb-8">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold">
                    Unit {unit.unit_number}
                  </p>
                  <h1 className="mt-1 font-display text-2xl font-bold text-charcoal">
                    {unit.building_name ? unit.building_name : unit.property_name}
                  </h1>
                  <p className="mt-2 text-sm text-gray-600">
                    <MapPin size={14} className="mr-1.5 text-gold" />
                    {unit.building_name ? `${unit.building_name}, ${unit.property_address || ''}` : unit.property_address || unit.property_name}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] uppercase tracking-wider text-gray-400 font-bold mb-1">Monthly Rent</p>
                  <p className="font-display text-3xl font-bold text-charcoal">
                    {formatRand(Number(unit.monthly_rent))}
                  </p>
                </div>
              </div>

              <div className="mt-4 grid gap-2 sm:grid-cols-3">
                <div className="rounded-xl border border-gray-200 bg-white p-4">
                  <p className="text-[10px] uppercase tracking-wider text-gray-400 font-bold mb-2">Size</p>
                  <p className="text-sm font-semibold text-charcoal">{unit.size_dimensions || '—'}</p>
                </div>
                <div className="rounded-xl border border-gray-200 bg-white p-4">
                  <p className="text-[10px] uppercase tracking-wider text-gray-400 font-bold mb-2">Deposit</p>
                  <p className="text-sm font-semibold text-charcoal">{formatRand(Number(unit.monthly_rent))}</p>
                </div>
                <div className="rounded-xl border border-gray-200 bg-white p-4">
                  <p className="text-[10px] uppercase tracking-wider text-gray-400 font-bold mb-2">Prepaid Meter</p>
                  <p className="text-sm font-semibold text-charcoal">
                    {unit.prepaid_meter_number || '—'}
                  </p>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mb-8 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => void bookViewing()}
                className="w-full rounded-xl bg-gold py-4 flex items-center justify-center gap-2 font-bold text-black hover:opacity-90 shadow-sm"
              >
                <CalendarClock size={16} /> Book a Viewing
              </button>
              <button
                type="button"
                onClick={() => void applyNow()}
                className="w-full rounded-xl border border-gray-200 py-4 flex items-center justify-center gap-2 font-bold text-charcoal hover:bg-gray-50"
              >
                <User size={16} /> Apply Now
              </button>
            </div>

            {/* Amenities / Details */}
            <div className="rounded-xl border border-gray-200 bg-white p-6">
              <p className="text-xs font-bold uppercase tracking-wider text-gold mb-4">Unit Details</p>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="flex items-center gap-3">
                  <Phone size={16} className="text-gold" />
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-gray-400 font-bold">Contact</p>
                    <p className="text-sm font-semibold text-charcoal">Property Manager</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <QrCode size={16} className="text-gold" />
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-gray-400 font-bold">QR Code</p>
                    <p className="text-sm font-semibold text-charcoal">Unit-scoped QR</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Building2 size={16} className="text-gold" />
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-gray-400 font-bold">Property</p>
                    <p className="text-sm font-semibold text-charcoal">{unit.property_name}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <MapPin size={16} className="text-gold" />
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-gray-400 font-bold">Address</p>
                    <p className="text-sm font-semibold text-charcoal truncate">
                      {unit.property_address || 'Address not specified'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 text-center">
              <p className="text-xs text-gray-500">
                Scanning this QR code is for first-time viewing and application only. It is not a login password.
              </p>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
