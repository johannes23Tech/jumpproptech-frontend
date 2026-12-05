import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AlertCircle, Calendar, CheckCircle2, Clock, User, XCircle } from 'lucide-react';
import { api } from '../utils/api';

type ViewingSlot = {
  id: number;
  date: string;
  start_time: string;
  end_time: string;
  available: boolean;
};

export default function PublicViewingBooking() {
  const { unitId } = useParams();
  const navigate = useNavigate();

  const [unitIdNum, setUnitIdNum] = useState<number | null>(null);
  const [slots, setSlots] = useState<ViewingSlot[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [tenantName, setTenantName] = useState('');
  const [tenantEmail, setTenantEmail] = useState('');
  const [tenantPhone, setTenantPhone] = useState('');
  const [selectedSlot, setSelectedSlot] = useState<ViewingSlot | null>(null);
  const [booking, setBooking] = useState(false);

  useEffect(() => {
    const id = Number(unitId);
    if (!id) {
      setError('Invalid unit.');
      setLoading(false);
      return;
    }
    setUnitIdNum(id);
    let active = true;
    const load = async () => {
      try {
        const data = await api.getViewingSlots(id);
        if (active) setSlots(Array.isArray(data) ? data : []);
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : 'Viewing slots could not be loaded.');
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => { active = false; };
  }, [unitId]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    if (!selectedSlot || !unitIdNum) return;
    if (!tenantName || !tenantEmail || !tenantPhone) {
      setError('Please fill in your name, email and phone.');
      return;
    }
    setBooking(true);
    try {
      await api.bookViewing({
        unit_id: unitIdNum,
        tenant_name: tenantName,
        tenant_email: tenantEmail,
        tenant_phone: tenantPhone,
        slot_id: selectedSlot.id,
      });
      setSuccess('Viewing booked successfully.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'The viewing could not be booked.');
    } finally {
      setBooking(false);
    }
  };

  const formatTime = (time: string) => {
    return new Date(`1970-01-01T${time}`).toLocaleTimeString('en-ZA', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-ZA', { weekday: 'short', month: 'short', day: 'numeric' });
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
          <div className="text-center py-20 text-sm text-gray-500">Loading viewing slots…</div>
        ) : error && !success ? (
          <div className="mx-auto max-w-lg rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
            <AlertCircle className="mx-auto mb-4 text-danger" size={40} />
            <h1 className="font-display text-2xl font-bold">Unable to load slots</h1>
            <p className="mt-3 text-sm text-gray-600">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-6 inline-block rounded-xl border border-gray-300 px-6 py-3 text-sm font-bold text-gray-700 hover:bg-gray-50"
            >
              Try again
            </button>
          </div>
        ) : success ? (
          <div className="mx-auto max-w-lg rounded-2xl border border-gray-200 bg-white p-10 text-center shadow-sm">
            <CheckCircle2 className="mx-auto mb-4 text-success" size={44} />
            <h1 className="font-display text-2xl font-bold text-charcoal">Viewing booked</h1>
            <p className="mt-3 text-sm text-gray-600">
              Your viewing has been requested. The landlord will confirm your appointment shortly.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={() => navigate('/apply-contract')}
                className="rounded-xl bg-gold px-6 py-3 text-sm font-bold text-black hover:opacity-90"
              >
                Proceed to digital contract
              </button>
              <button
                onClick={() => window.location.reload()}
                className="rounded-xl border border-gray-300 px-6 py-3 text-sm font-bold text-gray-700 hover:bg-gray-50"
              >
                Back to units
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="mb-8">
              <p className="text-xs font-bold uppercase tracking-[0.3em] text-gold">Book a viewing</p>
              <h1 className="mt-1 font-display text-2xl font-bold text-charcoal">Select an available appointment</h1>
              <p className="mt-2 text-sm text-gray-600">Choose a date and time offered by the landlord.</p>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
              <p className="text-sm text-gray-600 mb-4">Available slots</p>
              {slots.length === 0 ? (
                <p className="text-sm text-gray-500">No viewing slots are currently available for this unit.</p>
              ) : (
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {slots.map((slot) => (
                    <button
                      key={slot.id}
                      type="button"
                      disabled={!slot.available || selectedSlot?.id === slot.id && false}
                      onClick={() => (slot.available ? setSelectedSlot(slot) : null)}
                      className={`flex flex-col items-center gap-2 rounded-xl border px-4 py-4 text-sm transition-colors ${
                        slot.available
                          ? selectedSlot?.id === slot.id
                            ? 'bg-gold border-gold text-black'
                            : 'border-gray-200 text-gray-700 hover:bg-gray-50 hover:border-gold/50'
                          : 'border-gray-100 bg-gray-50 text-gray-400'
                      }`}
                    >
                      <Calendar size={16} className="mb-1" />
                      <span className="font-semibold text-charcoal">{formatDate(slot.date)}</span>
                      <span className="text-[11px] text-gray-500">{formatTime(slot.start_time)} – {formatTime(slot.end_time)}</span>
                      {!slot.available && <span className="text-[10px] font-bold text-danger">Unavailable</span>}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {selectedSlot && (
              <div className="mt-6 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-gray-500">Your details</p>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-2">
                        <label className="block text-xs font-semibold text-gray-700">Full name</label>
                        <input
                          required
                          value={tenantName}
                          onChange={(e) => setTenantName(e.target.value)}
                          placeholder="Your full name"
                          className="w-full rounded-xl border border-gray-300 bg-white p-3 font-normal outline-none focus:border-gold"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="block text-xs font-semibold text-gray-700">Email</label>
                        <input
                          type="email"
                          required
                          value={tenantEmail}
                          onChange={(e) => setTenantEmail(e.target.value)}
                          placeholder="you@example.com"
                          className="w-full rounded-xl border border-gray-300 bg-white p-3 font-normal outline-none focus:border-gold"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="block text-xs font-semibold text-gray-700">Phone</label>
                        <input
                          type="tel"
                          required
                          value={tenantPhone}
                          onChange={(e) => setTenantPhone(e.target.value)}
                          placeholder="Phone number"
                          className="w-full rounded-xl border border-gray-300 bg-white p-3 font-normal outline-none focus:border-gold"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 rounded-lg border border-gray-200 bg-gray-50 p-4">
                    <div>
                      <p className="text-xs font-semibold text-gray-700">Selected appointment</p>
                      <p className="text-sm text-charcoal">
                        {formatDate(selectedSlot.date)} · {formatTime(selectedSlot.start_time)} – {formatTime(selectedSlot.end_time)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedSlot(null)}
                      className="text-xs font-bold text-danger hover:underline"
                    >
                      Change
                    </button>
                  </div>

                  {error && (
                    <div role="alert" className="rounded-xl border border-danger/20 bg-danger/10 p-3 text-sm text-danger">
                      <AlertCircle size={16} className="mt-0.5 shrink-0" /> {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={booking}
                    className="w-full rounded-xl bg-gold py-3.5 font-bold text-black hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {booking ? 'Booking...' : 'Book viewing appointment'}
                  </button>
                </form>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
