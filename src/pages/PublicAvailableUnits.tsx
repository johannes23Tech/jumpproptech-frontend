import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Building2, ChevronRight, Home, QrCode, XCircle } from 'lucide-react';
import { api } from '../utils/api';

const formatRand = (value: number) =>
  new Intl.NumberFormat('en-ZA', { style: 'currency', currency: 'ZAR', maximumFractionDigits: 2 }).format(value);

type AvailableUnit = {
  id: number;
  unit_number: string;
  property_name: string | null;
  building_name: string | null;
  size_dimensions: string | null;
  monthly_rent: number | string;
  status: string;
  prepaid_meter_number: string | null;
};

export default function PublicAvailableUnits() {
  const navigate = useNavigate();

  const [units, setUnits] = useState<AvailableUnit[]>([]);
  const [fullyOccupied, setFullyOccupied] = useState(false);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const data = await api.getAvailableUnits();
        if (active) {
          setUnits(Array.isArray(data?.units) ? data.units : []);
          setFullyOccupied(Boolean(data?.fully_occupied));
          setMessage(data?.message || '');
        }
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : 'Available units could not be loaded.');
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => { active = false; };
  }, []);

  const viewUnit = (unit: AvailableUnit) => {
    navigate(`/apply-viewing/${unit.id}`);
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
          <div className="text-center py-20 text-sm text-gray-500">Loading available units…</div>
        ) : error ? (
          <div className="mx-auto max-w-lg rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
            <AlertCircle className="mx-auto mb-4 text-danger" size={40} />
            <h1 className="font-display text-2xl font-bold">Unable to load units</h1>
            <p className="mt-3 text-sm text-gray-600">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-6 inline-block rounded-xl border border-gray-300 px-6 py-3 text-sm font-bold text-gray-700 hover:bg-gray-50"
            >
              Try again
            </button>
          </div>
        ) : fullyOccupied ? (
          <div className="mx-auto max-w-lg rounded-2xl border border-gray-200 bg-white p-10 text-center shadow-sm">
            <Building2 className="mx-auto mb-4 text-gray-400" size={48} />
            <h1 className="font-display text-2xl font-bold text-charcoal">All units are currently occupied</h1>
            <p className="mt-4 text-sm text-gray-600">{message || 'There are no vacant units available at the moment.'}</p>
            <p className="mt-3 text-xs text-gray-500">
              Please check back later or contact the property manager for upcoming availability.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={() => window.location.reload()}
                className="rounded-xl border border-gray-300 px-6 py-3 text-sm font-bold text-gray-700 hover:bg-gray-50"
              >
                Check again
              </button>
              <Link
                to="/login"
                className="rounded-xl bg-gold px-6 py-3 text-sm font-bold text-black hover:opacity-90"
              >
                Sign in
              </Link>
            </div>
          </div>
        ) : (
          <>
            <div className="mb-8 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.3em] text-gold">Available units</p>
                <h1 className="mt-1 font-display text-2xl font-bold text-charcoal">
                  Units available for viewing
                </h1>
                {message && <p className="mt-2 text-sm text-gray-500">{message}</p>}
              </div>
              <Link
                to="/login"
                className="rounded-xl border border-gray-300 px-4 py-2 text-sm font-bold text-gray-700 hover:bg-gray-50"
              >
                Sign in
              </Link>
            </div>

            <div className="space-y-3">
              {units.length === 0 ? (
                <div className="rounded-xl border border-dashed border-gray-300 bg-white p-10 text-center">
                  <XCircle className="mx-auto mb-3 text-gray-300" size={32} />
                  <p className="text-sm text-charcoal">No units available right now</p>
                  <p className="mt-1 text-xs text-gray-500">All units are currently occupied.</p>
                </div>
              ) : (
                units.map((unit) => (
                  <div
                    key={unit.id}
                    className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm hover:shadow-premium transition-shadow cursor-pointer"
                    onClick={() => viewUnit(unit)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => { if (e.key === 'Enter') viewUnit(unit); }}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div className="min-w-0">
                        <h3 className="font-display text-lg font-bold text-charcoal">
                          Unit {unit.unit_number}
                        </h3>
                        <p className="text-xs text-gray-500">
                          {unit.property_name || 'Property'}
                          {unit.building_name ? ` · ${unit.building_name}` : ''}
                        </p>
                      </div>
                      <span className="text-[10px] uppercase font-bold px-2 py-1 rounded-full bg-success/10 text-success">
                        Available
                      </span>
                    </div>
                    <div className="mt-3 space-y-1 text-sm text-gray-600">
                      <p className="flex justify-between">
                        <span>Monthly rent:</span>
                        <span className="font-bold text-charcoal">{formatRand(Number(unit.monthly_rent))}</span>
                      </p>
                      {unit.size_dimensions && (
                        <p className="flex justify-between"><span>Size:</span> <span>{unit.size_dimensions}</span></p>
                      )}
                      {unit.prepaid_meter_number && (
                        <p className="flex justify-between"><span>Prepaid meter:</span> <span>{unit.prepaid_meter_number}</span></p>
                      )}
                    </div>
                    <div className="mt-4 flex items-center gap-2 text-xs text-gray-500">
                      <QrCode size={14} className="shrink-0" />
                      <span>Tap to select this unit for viewing</span>
                      <ChevronRight size={14} className="ml-auto text-gray-400" />
                    </div>
                  </div>
                ))
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
