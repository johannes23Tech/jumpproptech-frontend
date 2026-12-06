import { useEffect, useState } from 'react';
import { Bell, CheckCircle2, Mail, Phone, RefreshCw } from 'lucide-react';
import { api } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { hasPermission } from '../config/roles';
import PremiumButton from '../components/PremiumButton';
import { PageBanner } from '../components/FormFeedback';

type Notification = {
  id: number;
  user_id: number | null;
  email: string | null;
  phone: string | null;
  type: string;
  subject: string | null;
  message: string;
  channel: string;
  status: string;
  sent_at: string | null;
  created_at: string;
};

const CHANNEL_ICONS: Record<string, React.ReactNode> = {
  email: <Mail size={14} />,
  sms: <Phone size={14} />,
  in_app: <Bell size={14} />,
};

const TYPE_LABELS: Record<string, string> = {
  viewing_confirmed: 'Viewing Confirmed',
  viewing_rescheduled: 'Viewing Rescheduled',
  application_submitted: 'Application Submitted',
  application_approved: 'Application Approved',
  application_rejected: 'Application Rejected',
  corrections_requested: 'Corrections Requested',
  invitation_sent: 'Invitation Sent',
  contract_ready: 'Contract Ready',
  payment_received: 'Payment Received',
  lease_active: 'Lease Active',
};

export default function Notifications() {
  const { user } = useAuth();
  const canManage = hasPermission(user, 'notifications.manage');
  const userId = user?.user_id;

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [unreadOnly, setUnreadOnly] = useState(false);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.getNotifications(unreadOnly);
      setNotifications(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Notifications could not be loaded.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void load(); }, [unreadOnly]);

  const markRead = async (id: number) => {
    try {
      await api.markNotificationRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, status: 'sent', sent_at: new Date().toISOString() } : n))
      );
      setSuccess('Notification marked as read.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not mark notification as read.');
    }
  };

  const markAllRead = async () => {
    try {
      await api.markAllNotificationsRead();
      setNotifications((prev) =>
        prev.map((n) => ({ ...n, status: 'sent', sent_at: new Date().toISOString() }))
      );
      setSuccess('All notifications marked as read.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not mark notifications as read.');
    }
  };

  const unreadCount = notifications.filter((n) => n.status === 'pending' || n.status === 'sent').length;

  const formatDate = (dateString: string | null) => {
    if (!dateString) return '—';
    return new Date(dateString).toLocaleString('en-ZA', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start md:items-center gap-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold">Notifications</p>
          <h2 className="mt-1 font-display text-2xl font-bold text-charcoal">Notification Center</h2>
          <p className="mt-2 text-sm text-gray-600">
            Automated notifications for viewings, applications, contracts, and payments.
          </p>
        </div>
        <div className="flex gap-2">
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={() => void markAllRead()}
              disabled={loading}
              className="rounded-xl border border-gray-200 px-3 py-1.5 text-xs font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-50"
            >
              Mark all as read
            </button>
          )}
          <button
            type="button"
            onClick={() => void load()}
            disabled={loading}
            className="rounded-xl bg-gold px-3 py-1.5 text-xs font-bold text-black hover:opacity-90 disabled:opacity-50"
          >
            Refresh
          </button>
        </div>
      </div>

      {success && <div role="status" className="rounded-xl bg-success/10 border border-success/20 p-3 text-sm text-success">{success}</div>}
      {error && <div role="alert" className="rounded-xl border border-danger/20 bg-danger/10 p-3 text-sm text-danger">{error}</div>}

      <div className="flex items-center gap-4 mb-4">
        <label className="flex items-center gap-2 text-sm font-semibold text-gray-600">
          <input
            type="checkbox"
            checked={unreadOnly}
            onChange={(e) => setUnreadOnly(e.target.checked)}
            className="w-4 h-4 rounded border-gray-300 text-gold focus:ring-gold"
          />
          Unread only
        </label>
        <span className="ml-auto text-xs font-bold text-gray-500">
          {unreadCount} unread
        </span>
      </div>

      {loading ? (
        <div className="rounded-2xl bg-white p-16 text-center text-sm text-gray-500">Loading notifications…</div>
      ) : notifications.length === 0 ? (
        <section className="rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
          <Bell size={48} className="mx-auto mb-4 text-gray-400" />
          <h3 className="font-display text-lg font-bold text-charcoal">No notifications</h3>
          <p className="mt-2 text-sm text-gray-600">
            {unreadOnly ? 'No unread notifications.' : 'No notifications yet.'}
          </p>
        </section>
      ) : (
        <section className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-ivory text-xs uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Channel</th>
                  <th className="px-4 py-3">Message</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Created</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {notifications.map((notification) => (
                  <tr key={notification.id} className="border-t border-gray-100 hover:bg-ivory/60">
                    <td className="px-4 py-3">
                      <span className="font-semibold text-charcoal">
                        {TYPE_LABELS[notification.type] || notification.type}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="flex items-center gap-1 text-xs">
                        {CHANNEL_ICONS[notification.channel]}
                        {notification.channel}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {notification.subject ? (
                        <div>
                          <p className="font-semibold text-charcoal">{notification.subject}</p>
                          <p className="text-[11px] text-gray-500">{notification.message}</p>
                        </div>
                      ) : (
                        notification.message
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        notification.status === 'sent' ? 'bg-success/10 text-success' :
                        notification.status === 'pending' ? 'bg-warning/10 text-warning' :
                        'bg-danger/10 text-danger'
                      }`}>
                        {notification.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-500">
                      {formatDate(notification.created_at)}
                    </td>
                    <td className="px-4 py-3">
                      {notification.status !== 'sent' && (
                        <button
                          type="button"
                          onClick={() => void markRead(notification.id)}
                          className="rounded-lg border border-gray-200 px-3 py-1 text-xs font-semibold text-gray-600 hover:bg-gray-50"
                        >
                          Mark read
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
